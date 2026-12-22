import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveVotingSession,
  ChatVoteMessage,
  TwitchConnectionStatus,
  VotingMode,
  VotingSummary,
} from '../types/gala';
import { clearAllChatStars, spawnChatStar } from '../services/chatStarsStore';
import {
  DEFAULT_TWITCH_CHANNEL,
  extractChatVote,
  normalizeTwitchChannel,
  TwitchIrcClient,
  type ParsedIrcPrivmsg,
} from '../services/twitchIrc';
import { useCountdown } from './useCountdown';

export interface UseTwitchVotingOptions {
  /**
   * Callback ejecutado automáticamente al terminar los 30s (o al pulsar "Cerrar y aplicar nota"),
   * recibiendo la sesión activa y el resumen final para actualizar la canción/duelo y el cálculo 60/40.
   */
  onRoundComplete?: (session: ActiveVotingSession, summary: VotingSummary) => void;
  defaultDurationSeconds?: number;
}

export interface UseTwitchVotingReturn {
  channel: string;
  setChannel: (channel: string) => void;
  connectionStatus: TwitchConnectionStatus;
  connectionError: string | null;
  connect: (channelOverride?: string) => void;
  disconnect: () => void;

  isOpen: boolean;
  isVotingOpen: boolean;
  hasApplied: boolean;
  activeSession: ActiveVotingSession | null;

  secondsLeft: number;
  progress: number;
  totalSeconds: number;
  isTimerRunning: boolean;
  isTimerFinished: boolean;

  recentMessages: ChatVoteMessage[];
  lastVoter: ChatVoteMessage | null;
  summary: VotingSummary;
  isSimulatingWave: boolean;

  openSessionAndStart: (session: ActiveVotingSession, autoConnect?: boolean) => void;
  restartRound: (durationSeconds?: number) => void;
  applyAndClose: () => void;
  closeOverlay: () => void;
  simulateSingleVote: (overrideValue?: number, overrideUsername?: string) => void;
  simulateWave: (count?: number) => void;
  clearStars: () => void;
}

const DEFAULT_ROUND_SECONDS = 30;
const MAX_RECENT_MESSAGES = 30;

/** Paleta de colores de respaldo para usuarios de Twitch sin color IRC configurado. */
const FALLBACK_USER_COLORS = [
  '#F5DB96',
  '#56CCF2',
  '#34D399',
  '#F472B6',
  '#FB923C',
  '#C084FC',
  '#E63946',
  '#FDE047',
] as const;

/** Viewers navideños para el simulador local sin necesidad de directo abierto. */
const SIMULATED_VIEWERS: readonly { name: string; color: string }[] = [
  { name: 'NieveMusical', color: '#56CCF2' },
  { name: 'ElfoDelChat', color: '#34D399' },
  { name: 'PolvoronHD', color: '#F5DB96' },
  { name: 'VillancicoPro', color: '#F472B6' },
  { name: 'RenoEstelar', color: '#FB923C' },
  { name: 'NavidadConAri', color: '#E63946' },
  { name: 'MazapanTV', color: '#C084FC' },
  { name: 'TurronBlando', color: '#F59E0B' },
  { name: 'Cascabelito', color: '#56CCF2' },
  { name: 'ReyesMagosFC', color: '#F5DB96' },
  { name: 'EstrellaFugaz', color: '#FFF3D1' },
  { name: 'ZambombaLive', color: '#FB7185' },
  { name: 'GalletaJengibre', color: '#F59E0B' },
  { name: 'PinoNavideno', color: '#34D399' },
  { name: 'BrindisFestivo', color: '#F472B6' },
  { name: 'CopitoDeOro', color: '#FDE047' },
];

const SIMULATED_RATING_SAMPLES = [
  '8,5',
  '9.2',
  '7',
  '10',
  '6,5',
  '9,25 temazo!',
  '8.75',
  '7,5',
  '9.5 brutal',
  '8',
  '10 🎄',
  '6.8',
  '9,0',
  '8,25',
  '5.5',
] as const;

const SIMULATED_DUEL_SAMPLES = [
  '1',
  '2',
  '1 sin duda',
  '2!',
  '1 temazo',
  '2 🎄',
  '!voto 1',
  '!voto 2',
] as const;

let messageSeq = 0;
function nextMessageId(): string {
  messageSeq += 1;
  return `chat-${Date.now().toString(36)}-${messageSeq}`;
}

function pickFallbackColor(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i += 1) {
    hash = (hash * 31 + username.charCodeAt(i)) | 0;
  }
  return FALLBACK_USER_COLORS[Math.abs(hash) % FALLBACK_USER_COLORS.length];
}

function createEmptySummary(): VotingSummary {
  return {
    totalVotes: 0,
    average: null,
    votesFor1: 0,
    votesFor2: 0,
    percent1: 0,
    percent2: 0,
  };
}

/** Acumulador incremental O(1) con 1 voto único por usuario (ignora votos repetidos del mismo usuario). */
export interface VoteLedger {
  mode: VotingMode;
  byUser: Map<string, number>;
  sum: number;
  votesFor1: number;
  votesFor2: number;
}

export function createVoteLedger(mode: VotingMode): VoteLedger {
  return {
    mode,
    byUser: new Map<string, number>(),
    sum: 0,
    votesFor1: 0,
    votesFor2: 0,
  };
}

/**
 * Registra el primer voto válido de un usuario en la ronda actual.
 * Devuelve `true` si el voto se ha contabilizado o `false` si ese usuario ya había votado.
 */
export function recordUniqueVote(ledger: VoteLedger, username: string, value: number): boolean {
  const key = username.trim().toLowerCase();
  if (!key || ledger.byUser.has(key)) {
    return false;
  }

  ledger.byUser.set(key, value);
  ledger.sum += value;
  if (value === 1) ledger.votesFor1 += 1;
  if (value === 2) ledger.votesFor2 += 1;
  return true;
}

export function snapshotLedger(ledger: VoteLedger): VotingSummary {
  const totalVotes = ledger.byUser.size;
  const average = totalVotes > 0 ? Math.round((ledger.sum / totalVotes) * 100) / 100 : null;
  const duelTotal = ledger.votesFor1 + ledger.votesFor2;
  const percent1 = duelTotal > 0 ? Math.round((ledger.votesFor1 / duelTotal) * 1000) / 10 : 0;
  const percent2 = duelTotal > 0 ? Math.round((100 - percent1) * 10) / 10 : 0;

  return {
    totalVotes,
    average,
    votesFor1: ledger.votesFor1,
    votesFor2: ledger.votesFor2,
    percent1,
    percent2,
  };
}

/**
 * Hook integral de votación en directo para `#imarixu`:
 * - Conexión anónima Twitch IRC WebSocket con reconexión automática.
 * - Ledger O(1) con 1 voto único por usuario (solo cuenta el primer voto válido de cada usuario por canción/ronda).
 * - Dispara `spawnChatStar` por cada voto numérico aceptado (real o simulado) sin re-renderizar `App`.
 * - Auto-aplica la nota/resumen final vía `onRoundComplete(session, summary)` al llegar la cuenta atrás a 0.
 */
export function useTwitchVoting(options: UseTwitchVotingOptions = {}): UseTwitchVotingReturn {
  const defaultDuration = options.defaultDurationSeconds ?? DEFAULT_ROUND_SECONDS;

  const [channel, setChannelState] = useState<string>(DEFAULT_TWITCH_CHANNEL);
  const [connectionStatus, setConnectionStatus] = useState<TwitchConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isVotingOpen, setIsVotingOpen] = useState<boolean>(false);
  const [hasApplied, setHasApplied] = useState<boolean>(false);
  const [activeSession, setActiveSession] = useState<ActiveVotingSession | null>(null);

  const [recentMessages, setRecentMessages] = useState<ChatVoteMessage[]>([]);
  const [lastVoter, setLastVoter] = useState<ChatVoteMessage | null>(null);
  const [summary, setSummary] = useState<VotingSummary>(() => createEmptySummary());
  const [isSimulatingWave, setIsSimulatingWave] = useState<boolean>(false);

  const onRoundCompleteRef = useRef(options.onRoundComplete);
  const channelRef = useRef(channel);
  const connectionStatusRef = useRef(connectionStatus);
  const isVotingOpenRef = useRef(isVotingOpen);
  const hasAppliedRef = useRef(hasApplied);
  const activeSessionRef = useRef<ActiveVotingSession | null>(activeSession);

  const clientRef = useRef<TwitchIrcClient | null>(null);
  const ledgerRef = useRef<VoteLedger>(createVoteLedger('rating-0-10'));
  const waveTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const simCursorRef = useRef<number>(0);

  useEffect(() => {
    onRoundCompleteRef.current = options.onRoundComplete;
  }, [options.onRoundComplete]);

  useEffect(() => {
    channelRef.current = channel;
  }, [channel]);

  useEffect(() => {
    connectionStatusRef.current = connectionStatus;
  }, [connectionStatus]);

  useEffect(() => {
    isVotingOpenRef.current = isVotingOpen;
  }, [isVotingOpen]);

  useEffect(() => {
    hasAppliedRef.current = hasApplied;
  }, [hasApplied]);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  const clearWaveTimers = useCallback(() => {
    for (const timer of waveTimersRef.current) {
      clearTimeout(timer);
    }
    waveTimersRef.current.clear();
    setIsSimulatingWave(false);
  }, []);

  /** Finaliza la ronda y aplica el resultado exactamente una vez a través de `onRoundComplete`. */
  const finalizeAndApplyIfPending = useCallback(() => {
    setIsVotingOpen(false);
    isVotingOpenRef.current = false;

    const finalSummary = snapshotLedger(ledgerRef.current);
    setSummary(finalSummary);

    const session = activeSessionRef.current;
    if (session && !hasAppliedRef.current) {
      hasAppliedRef.current = true;
      setHasApplied(true);
      onRoundCompleteRef.current?.(session, finalSummary);
    }
  }, []);

  const handleTimerComplete = useCallback(() => {
    finalizeAndApplyIfPending();
  }, [finalizeAndApplyIfPending]);

  const countdown = useCountdown(defaultDuration, handleTimerComplete);
  const { start: startTimer, stop: stopTimer, reset: resetTimer } = countdown;

  const resetLedgerForMode = useCallback((mode: VotingMode) => {
    ledgerRef.current = createVoteLedger(mode);
    setSummary(createEmptySummary());
    setLastVoter(null);
    setRecentMessages([]);
    hasAppliedRef.current = false;
    setHasApplied(false);
  }, []);

  /** Procesa un mensaje entrante de chat (real de Twitch o simulado). */
  const handleIncomingChat = useCallback(
    (
      payload: {
        username: string;
        displayName: string;
        message: string;
        color?: string;
        isSimulated?: boolean;
      },
      forceRecord = false,
    ) => {
      const currentMode: VotingMode = activeSessionRef.current?.mode ?? 'rating-0-10';
      const normalizedUsername = payload.username.trim().toLowerCase();
      const rawParsedValue = extractChatVote(payload.message, currentMode);
      const color = payload.color?.trim() || pickFallbackColor(normalizedUsername);
      const canRecordVote = isVotingOpenRef.current || forceRecord;

      let acceptedValue: number | null = null;
      let isDuplicateVote = false;

      if (rawParsedValue !== null && canRecordVote) {
        const wasAccepted = recordUniqueVote(ledgerRef.current, normalizedUsername, rawParsedValue);
        if (wasAccepted) {
          acceptedValue = rawParsedValue;
        } else {
          isDuplicateVote = true;
        }
      }

      const chatMsg: ChatVoteMessage = {
        id: nextMessageId(),
        username: normalizedUsername,
        displayName: payload.displayName,
        message: payload.message,
        timestamp: Date.now(),
        color,
        parsedValue: acceptedValue,
        isDuplicateVote,
        isSimulated: payload.isSimulated,
      };

      setRecentMessages((prev) => [chatMsg, ...prev].slice(0, MAX_RECENT_MESSAGES));

      if (acceptedValue !== null) {
        // Lanzamos estrella navideña solo cuando el voto único es aceptado
        spawnChatStar(acceptedValue, chatMsg.displayName);
        setLastVoter(chatMsg);
        setSummary(snapshotLedger(ledgerRef.current));
      }
    },
    [],
  );

  // Limpieza al desmontar
  useEffect(() => {
    const waveTimers = waveTimersRef.current;
    return () => {
      clientRef.current?.disconnect();
      clientRef.current = null;
      for (const timer of waveTimers) {
        clearTimeout(timer);
      }
      waveTimers.clear();
      clearAllChatStars();
    };
  }, []);

  const setChannel = useCallback((nextChannel: string) => {
    setChannelState(nextChannel);
  }, []);

  const connect = useCallback(
    (channelOverride?: string) => {
      const normalized = normalizeTwitchChannel(channelOverride ?? channelRef.current);
      setChannelState(normalized);
      channelRef.current = normalized;
      setConnectionError(null);

      clientRef.current?.disconnect();

      const client = new TwitchIrcClient({
        channel: normalized,
        onStatusChange: (status, errMsg) => {
          setConnectionStatus(status);
          connectionStatusRef.current = status;
          setConnectionError(errMsg ?? null);
        },
        onMessage: (ircMsg: ParsedIrcPrivmsg) => {
          handleIncomingChat({
            username: ircMsg.username,
            displayName: ircMsg.displayName,
            message: ircMsg.message,
            color: ircMsg.color,
            isSimulated: false,
          });
        },
      });

      clientRef.current = client;
      client.connect(normalized);
    },
    [handleIncomingChat],
  );

  const disconnect = useCallback(() => {
    clientRef.current?.disconnect();
    setConnectionStatus('disconnected');
    connectionStatusRef.current = 'disconnected';
    setConnectionError(null);
  }, []);

  const openSessionAndStart = useCallback(
    (session: ActiveVotingSession, autoConnect = true) => {
      clearWaveTimers();
      setActiveSession(session);
      activeSessionRef.current = session;
      setIsOpen(true);

      resetLedgerForMode(session.mode);
      setIsVotingOpen(true);
      isVotingOpenRef.current = true;
      startTimer(defaultDuration);

      if (
        autoConnect &&
        (connectionStatusRef.current === 'disconnected' || connectionStatusRef.current === 'error')
      ) {
        connect(channelRef.current);
      }
    },
    [clearWaveTimers, connect, defaultDuration, resetLedgerForMode, startTimer],
  );

  const restartRound = useCallback(
    (durationSeconds?: number) => {
      clearWaveTimers();
      const mode: VotingMode = activeSessionRef.current?.mode ?? 'rating-0-10';
      resetLedgerForMode(mode);
      setIsVotingOpen(true);
      isVotingOpenRef.current = true;
      startTimer(durationSeconds ?? defaultDuration);
    },
    [clearWaveTimers, defaultDuration, resetLedgerForMode, startTimer],
  );

  const applyAndClose = useCallback(() => {
    clearWaveTimers();
    stopTimer();
    finalizeAndApplyIfPending();
    setIsOpen(false);
  }, [clearWaveTimers, finalizeAndApplyIfPending, stopTimer]);

  const closeOverlay = useCallback(() => {
    clearWaveTimers();
    stopTimer();
    resetTimer(defaultDuration);
    setIsVotingOpen(false);
    isVotingOpenRef.current = false;
    setIsOpen(false);
  }, [clearWaveTimers, defaultDuration, resetTimer, stopTimer]);

  const simulateSingleVote = useCallback(
    (overrideValue?: number, overrideUsername?: string) => {
      const mode: VotingMode = activeSessionRef.current?.mode ?? 'rating-0-10';
      const cursor = simCursorRef.current;
      const viewer = SIMULATED_VIEWERS[cursor % SIMULATED_VIEWERS.length];
      const cycle = Math.floor(cursor / SIMULATED_VIEWERS.length);
      simCursorRef.current += 1;

      const displayName =
        overrideUsername?.trim() || (cycle > 0 ? `${viewer.name}${cycle + 1}` : viewer.name);
      let rawMessage: string;

      if (overrideValue !== undefined) {
        rawMessage = String(overrideValue);
      } else if (mode === 'duel-1-2') {
        rawMessage =
          SIMULATED_DUEL_SAMPLES[Math.floor(Math.random() * SIMULATED_DUEL_SAMPLES.length)];
      } else {
        rawMessage =
          SIMULATED_RATING_SAMPLES[Math.floor(Math.random() * SIMULATED_RATING_SAMPLES.length)];
      }

      handleIncomingChat(
        {
          username: displayName.toLowerCase(),
          displayName,
          message: rawMessage,
          color: viewer.color,
          isSimulated: true,
        },
        true,
      );
    },
    [handleIncomingChat],
  );

  const simulateWave = useCallback(
    (count = 12) => {
      clearWaveTimers();
      const total = Math.max(1, Math.min(32, Math.round(count)));
      setIsSimulatingWave(true);

      const shuffled = [...SIMULATED_VIEWERS].sort(() => Math.random() - 0.5);
      const totalSpanMs = 2200;
      let maxDelay = 0;

      for (let i = 0; i < total; i += 1) {
        const baseDelay = (i / Math.max(1, total - 1)) * totalSpanMs;
        const jitter = i === 0 ? 0 : (Math.random() - 0.5) * 140;
        const delayMs = Math.max(0, Math.round(baseDelay + jitter));
        maxDelay = Math.max(maxDelay, delayMs);

        const viewer = shuffled[i % shuffled.length];
        const suffix = i >= shuffled.length ? `${i + 1}` : '';

        const timerId = setTimeout(() => {
          waveTimersRef.current.delete(timerId);
          simulateSingleVote(undefined, `${viewer.name}${suffix}`);
        }, delayMs);

        waveTimersRef.current.add(timerId);
      }

      const endTimer = setTimeout(() => {
        waveTimersRef.current.delete(endTimer);
        setIsSimulatingWave(false);
      }, maxDelay + 120);
      waveTimersRef.current.add(endTimer);
    },
    [clearWaveTimers, simulateSingleVote],
  );

  const clearStars = useCallback(() => {
    clearAllChatStars();
  }, []);

  return useMemo(
    () => ({
      channel,
      setChannel,
      connectionStatus,
      connectionError,
      connect,
      disconnect,
      isOpen,
      isVotingOpen,
      hasApplied,
      activeSession,
      secondsLeft: countdown.secondsLeft,
      progress: countdown.progress,
      totalSeconds: countdown.totalSeconds,
      isTimerRunning: countdown.isRunning,
      isTimerFinished: countdown.isFinished,
      recentMessages,
      lastVoter,
      summary,
      isSimulatingWave,
      openSessionAndStart,
      restartRound,
      applyAndClose,
      closeOverlay,
      simulateSingleVote,
      simulateWave,
      clearStars,
    }),
    [
      channel,
      setChannel,
      connectionStatus,
      connectionError,
      connect,
      disconnect,
      isOpen,
      isVotingOpen,
      hasApplied,
      activeSession,
      countdown.secondsLeft,
      countdown.progress,
      countdown.totalSeconds,
      countdown.isRunning,
      countdown.isFinished,
      recentMessages,
      lastVoter,
      summary,
      isSimulatingWave,
      openSessionAndStart,
      restartRound,
      applyAndClose,
      closeOverlay,
      simulateSingleVote,
      simulateWave,
      clearStars,
    ],
  );
}
