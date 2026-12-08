import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ScoringMode } from '../types/tournament';
import type {
  ChatMessageEvent,
  TwitchConnectionStatus,
  VoteTarget,
  VotingSummary,
} from '../types/twitch';
import { clearAllChatStars, spawnChatStar } from '../services/chatStarsStore';
import {
  DEFAULT_TWITCH_CHANNEL,
  extractNumericVote,
  normalizeTwitchChannel,
  TwitchIrcClient,
  type ParsedIrcPrivmsg,
} from '../services/twitchIrc';
import { useCountdown, type UseCountdownReturn } from './useCountdown';

export interface StartVotingRoundOptions {
  mode?: ScoringMode;
  target?: VoteTarget;
  targetSongId?: string | null;
  label?: string;
  duration?: number;
}

/** Nombres simpáticos de viewers para el simulador local de oleadas del chat. */
const SIMULATED_VIEWERS: readonly { name: string; color: string }[] = [
  { name: 'NieveMusical', color: '#56CCF2' },
  { name: 'ElfoDelChat', color: '#22C55E' },
  { name: 'PolvoronHD', color: '#F5C451' },
  { name: 'VillancicoPro', color: '#F48FB1' },
  { name: 'RenoEstelar', color: '#FB923C' },
  { name: 'TurronBlando', color: '#E8C468' },
  { name: 'NavidadConAri', color: '#E63946' },
  { name: 'MazapanTV', color: '#C084FC' },
  { name: 'EstrellaFugaz', color: '#FFF3C4' },
  { name: 'Cascabelito', color: '#56CCF2' },
  { name: 'ChurroCaliente', color: '#FB923C' },
  { name: 'ReyesMagosFC', color: '#F5C451' },
  { name: 'PinoNavideno', color: '#34D399' },
  { name: 'GalletaJengibre', color: '#F59E0B' },
  { name: 'BolaDeNieve', color: '#93C5FD' },
  { name: 'BrindisFestivo', color: '#F472B6' },
  { name: 'LucesDeGala', color: '#FDE047' },
  { name: 'TrineoTurbo', color: '#F87171' },
  { name: 'CopitoDeOro', color: '#FBBF24' },
  { name: 'CampanillaPop', color: '#A78BFA' },
  { name: 'UvasDeLaSuerte', color: '#4ADE80' },
  { name: 'ZambombaLive', color: '#FB7185' },
];

const SIMULATED_FLAIR_1_10 = ['', '', '', ' temazo!', ' brutal', '!!', ' 🎄', ' navideñísima'];
const SIMULATED_FLAIR_1_2 = ['', '', '!', ' sin duda', ' temazo', ' 🎄'];

const MAX_RECENT_MESSAGES = 40;
const DEFAULT_ROUND_SECONDS = 30;
const UI_BATCH_INTERVAL_MS = 100;

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

let msgSeq = 0;
function createMsgId(): string {
  msgSeq += 1;
  return `msg-${Date.now().toString(36)}-${msgSeq}`;
}

function createEmptyDistribution(mode: ScoringMode): Record<number, number> {
  const distribution: Record<number, number> = {};
  if (mode === 'duel-1-2') {
    distribution[1] = 0;
    distribution[2] = 0;
  } else {
    for (let i = 1; i <= 10; i += 1) {
      distribution[i] = 0;
    }
  }
  return distribution;
}

function createEmptySummary(mode: ScoringMode): VotingSummary {
  return {
    totalVotes: 0,
    average: null,
    votesFor1: 0,
    votesFor2: 0,
    percent1: 0,
    percent2: 0,
    distribution: createEmptyDistribution(mode),
  };
}

function getBucket(value: number, mode: ScoringMode): number {
  return mode === 'duel-1-2'
    ? value === 2
      ? 2
      : 1
    : Math.max(1, Math.min(10, Math.round(value)));
}

/** Acumulador incremental O(1) para soportar ráfagas masivas de votos sin degración O(n²). */
interface VoteLedger {
  mode: ScoringMode;
  byUser: Map<string, number>;
  totalVotes: number;
  sum: number;
  votesFor1: number;
  votesFor2: number;
  distribution: Record<number, number>;
}

function createVoteLedger(mode: ScoringMode): VoteLedger {
  return {
    mode,
    byUser: new Map(),
    totalVotes: 0,
    sum: 0,
    votesFor1: 0,
    votesFor2: 0,
    distribution: createEmptyDistribution(mode),
  };
}

function recordVoteInLedger(
  ledger: VoteLedger,
  username: string,
  value: number,
  uniquePerUser: boolean,
): void {
  const normalizedUser = username.toLowerCase();
  const nextBucket = getBucket(value, ledger.mode);

  if (uniquePerUser) {
    const previous = ledger.byUser.get(normalizedUser);
    if (previous !== undefined) {
      // Restar voto anterior en O(1)
      ledger.sum -= previous;
      if (previous === 1) ledger.votesFor1 -= 1;
      if (previous === 2) ledger.votesFor2 -= 1;
      const prevBucket = getBucket(previous, ledger.mode);
      ledger.distribution[prevBucket] = Math.max(0, (ledger.distribution[prevBucket] ?? 0) - 1);
      ledger.totalVotes -= 1;
    }
    ledger.byUser.set(normalizedUser, value);
  }

  ledger.totalVotes += 1;
  ledger.sum += value;
  if (value === 1) ledger.votesFor1 += 1;
  if (value === 2) ledger.votesFor2 += 1;
  ledger.distribution[nextBucket] = (ledger.distribution[nextBucket] ?? 0) + 1;
}

function snapshotLedger(ledger: VoteLedger): VotingSummary {
  const { totalVotes, sum, votesFor1, votesFor2 } = ledger;
  const average = totalVotes > 0 ? Math.round((sum / totalVotes) * 100) / 100 : null;
  const duelTotal = votesFor1 + votesFor2;
  const percent1 = duelTotal > 0 ? Math.round((votesFor1 / duelTotal) * 1000) / 10 : 0;
  const percent2 = duelTotal > 0 ? Math.round((100 - percent1) * 10) / 10 : 0;

  return {
    totalVotes,
    average,
    votesFor1,
    votesFor2,
    percent1,
    percent2,
    distribution: { ...ledger.distribution },
  };
}

/** Genera un voto realista para el simulador local según el modo. */
function pickRealisticSimulatedVote(mode: ScoringMode): number {
  if (mode === 'duel-1-2') {
    return Math.random() < 0.54 ? 1 : 2;
  }
  const pool = [4, 5, 6, 6, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 8.5, 9.5];
  return pool[Math.floor(Math.random() * pool.length)];
}

export interface UseTwitchVotingReturn {
  channel: string;
  setChannel: (channel: string) => void;
  connectionStatus: TwitchConnectionStatus;
  connectionError: string | null;
  connect: (channelOverride?: string) => void;
  disconnect: () => void;
  isVotingOpen: boolean;
  voteMode: ScoringMode;
  setVoteMode: (mode: ScoringMode) => void;
  voteTarget: VoteTarget;
  setVoteTarget: (target: VoteTarget) => void;
  voteSongId: string | null;
  voteContextLabel: string;
  setVoteContextLabel: (label: string) => void;
  uniquePerUser: boolean;
  setUniquePerUser: (unique: boolean) => void;
  toggleUniquePerUser: () => void;
  alwaysSpawnStars: boolean;
  setAlwaysSpawnStars: (enabled: boolean) => void;
  toggleAlwaysSpawnStars: () => void;
  countdown: UseCountdownReturn;
  recentMessages: ChatMessageEvent[];
  votingSummary: VotingSummary;
  isSimulatingWave: boolean;
  startVotingRound: (options?: StartVotingRoundOptions) => void;
  stopVotingRound: () => void;
  resetVotingRound: () => void;
  simulateVote: (value?: number, username?: string) => void;
  simulateChatWave: (count?: number) => void;
  clearStars: () => void;
}

/**
 * Hook principal de integración con Twitch IRC (`#imarixu`), rondas de votación de 30s,
 * cálculo incremental O(1) del 40% del chat con batching (60 FPS bajo ráfagas),
 * simulador local y estrellas festivas desacopladas en `chatStarsStore`.
 */
export function useTwitchVoting(): UseTwitchVotingReturn {
  const [channel, setChannelState] = useState<string>(DEFAULT_TWITCH_CHANNEL);
  const [connectionStatus, setConnectionStatus] = useState<TwitchConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [isVotingOpen, setIsVotingOpen] = useState<boolean>(false);
  const [voteMode, setVoteModeState] = useState<ScoringMode>('rating-1-10');
  const [voteTarget, setVoteTargetState] = useState<VoteTarget>('songA');
  const [voteSongId, setVoteSongId] = useState<string | null>(null);
  const [voteContextLabel, setVoteContextLabel] = useState<string>('Votación en directo del chat');
  const [uniquePerUser, setUniquePerUser] = useState<boolean>(true);
  const [alwaysSpawnStars, setAlwaysSpawnStars] = useState<boolean>(true);

  const [votingSummary, setVotingSummary] = useState<VotingSummary>(() =>
    createEmptySummary('rating-1-10'),
  );
  const [recentMessages, setRecentMessages] = useState<ChatMessageEvent[]>([]);
  const [isSimulatingWave, setIsSimulatingWave] = useState<boolean>(false);

  // Refs estables para lectura fresca en WebSocket y batching de alta frecuencia
  const channelRef = useRef(channel);
  const isVotingOpenRef = useRef(isVotingOpen);
  const voteModeRef = useRef(voteMode);
  const voteTargetRef = useRef(voteTarget);
  const uniquePerUserRef = useRef(uniquePerUser);
  const alwaysSpawnStarsRef = useRef(alwaysSpawnStars);
  const clientRef = useRef<TwitchIrcClient | null>(null);
  const waveTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const simViewerCursorRef = useRef<number>(0);

  const ledgerRef = useRef<VoteLedger>(createVoteLedger('rating-1-10'));
  const pendingMessagesRef = useRef<ChatMessageEvent[]>([]);
  const summaryDirtyRef = useRef<boolean>(false);
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    channelRef.current = channel;
  }, [channel]);

  useEffect(() => {
    isVotingOpenRef.current = isVotingOpen;
  }, [isVotingOpen]);

  useEffect(() => {
    voteModeRef.current = voteMode;
  }, [voteMode]);

  useEffect(() => {
    voteTargetRef.current = voteTarget;
  }, [voteTarget]);

  useEffect(() => {
    uniquePerUserRef.current = uniquePerUser;
  }, [uniquePerUser]);

  useEffect(() => {
    alwaysSpawnStarsRef.current = alwaysSpawnStars;
  }, [alwaysSpawnStars]);

  const handleCountdownComplete = useCallback(() => {
    setIsVotingOpen(false);
    isVotingOpenRef.current = false;
  }, []);

  const countdown = useCountdown(DEFAULT_ROUND_SECONDS, handleCountdownComplete);
  const { start: startCountdown, pause: pauseCountdown, reset: resetCountdown } = countdown;

  const flushUiBatch = useCallback(() => {
    if (flushTimerRef.current !== null) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }

    if (pendingMessagesRef.current.length > 0) {
      const incoming = pendingMessagesRef.current;
      pendingMessagesRef.current = [];
      setRecentMessages((prev) => [...incoming, ...prev].slice(0, MAX_RECENT_MESSAGES));
    }

    if (summaryDirtyRef.current) {
      summaryDirtyRef.current = false;
      setVotingSummary(snapshotLedger(ledgerRef.current));
    }
  }, []);

  const scheduleUiFlush = useCallback(() => {
    if (flushTimerRef.current !== null) return;
    flushTimerRef.current = setTimeout(flushUiBatch, UI_BATCH_INTERVAL_MS);
  }, [flushUiBatch]);

  const resetLedger = useCallback(
    (mode: ScoringMode) => {
      ledgerRef.current = createVoteLedger(mode);
      summaryDirtyRef.current = false;
      setVotingSummary(createEmptySummary(mode));
    },
    [],
  );

  /** Procesa cualquier mensaje entrante (real de Twitch IRC o simulado). */
  const processChatMessage = useCallback(
    (
      payload: {
        username: string;
        displayName: string;
        message: string;
        color?: string;
        isSimulated?: boolean;
      },
      options?: { forceRecordVote?: boolean; immediateFlush?: boolean },
    ) => {
      const parsedNumber = extractNumericVote(payload.message, voteModeRef.current);

      const event: ChatMessageEvent = {
        id: createMsgId(),
        username: payload.username,
        displayName: payload.displayName,
        message: payload.message,
        timestamp: Date.now(),
        color: payload.color,
        parsedNumber,
        isSimulated: payload.isSimulated,
      };

      pendingMessagesRef.current.unshift(event);
      if (pendingMessagesRef.current.length > MAX_RECENT_MESSAGES) {
        pendingMessagesRef.current.length = MAX_RECENT_MESSAGES;
      }

      if (parsedNumber !== null) {
        const shouldRecord = isVotingOpenRef.current || Boolean(options?.forceRecordVote);
        if (shouldRecord) {
          recordVoteInLedger(
            ledgerRef.current,
            payload.username,
            parsedNumber,
            uniquePerUserRef.current,
          );
          summaryDirtyRef.current = true;
        }

        if (isVotingOpenRef.current || alwaysSpawnStarsRef.current || options?.forceRecordVote) {
          spawnChatStar(parsedNumber, payload.displayName, {
            immediate: Boolean(options?.immediateFlush),
          });
        }
      }

      if (options?.immediateFlush) {
        flushUiBatch();
      } else {
        scheduleUiFlush();
      }
    },
    [flushUiBatch, scheduleUiFlush],
  );

  /** Limpia todos los timers de oleadas simuladas en curso. */
  const clearWaveTimers = useCallback(() => {
    for (const timer of waveTimersRef.current) {
      clearTimeout(timer);
    }
    waveTimersRef.current.clear();
    setIsSimulatingWave(false);
  }, []);

  /** Limpia todas las estrellas visibles en pantalla. */
  const clearStars = useCallback(() => {
    clearAllChatStars();
  }, []);

  // Limpieza general al desmontar el hook
  useEffect(() => {
    const waveTimers = waveTimersRef.current;

    return () => {
      clientRef.current?.disconnect();
      clientRef.current = null;
      if (flushTimerRef.current !== null) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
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
        onStatusChange: (status, errorMessage) => {
          setConnectionStatus(status);
          setConnectionError(errorMessage ?? null);
        },
        onMessage: (ircMsg: ParsedIrcPrivmsg) => {
          processChatMessage({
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
    [processChatMessage],
  );

  const disconnect = useCallback(() => {
    clientRef.current?.disconnect();
    setConnectionStatus('disconnected');
    setConnectionError(null);
  }, []);

  const setVoteMode = useCallback(
    (nextMode: ScoringMode) => {
      setVoteModeState(nextMode);
      voteModeRef.current = nextMode;
      resetLedger(nextMode);
      setVoteTargetState((currentTarget) => {
        if (nextMode === 'duel-1-2' && (currentTarget === 'songA' || currentTarget === 'songB')) {
          return 'duel-1-2';
        }
        if (nextMode === 'rating-1-10' && currentTarget === 'duel-1-2') {
          return 'songA';
        }
        return currentTarget;
      });
    },
    [resetLedger],
  );

  const setVoteTarget = useCallback(
    (nextTarget: VoteTarget) => {
      setVoteTargetState(nextTarget);
      voteTargetRef.current = nextTarget;
      if (nextTarget !== 'song') {
        setVoteSongId(null);
      }
      if (nextTarget === 'duel-1-2' && voteModeRef.current !== 'duel-1-2') {
        setVoteModeState('duel-1-2');
        voteModeRef.current = 'duel-1-2';
        resetLedger('duel-1-2');
      } else if (
        (nextTarget === 'songA' || nextTarget === 'songB' || nextTarget === 'song') &&
        voteModeRef.current !== 'rating-1-10'
      ) {
        setVoteModeState('rating-1-10');
        voteModeRef.current = 'rating-1-10';
        resetLedger('rating-1-10');
      }
    },
    [resetLedger],
  );

  const toggleUniquePerUser = useCallback(() => {
    setUniquePerUser((prev) => !prev);
  }, []);

  const toggleAlwaysSpawnStars = useCallback(() => {
    setAlwaysSpawnStars((prev) => !prev);
  }, []);

  const startVotingRound = useCallback(
    (options?: StartVotingRoundOptions) => {
      clearWaveTimers();

      const resolvedTarget = options?.target ?? voteTargetRef.current;
      let resolvedMode = options?.mode;
      if (!resolvedMode) {
        if (options?.target === 'duel-1-2') {
          resolvedMode = 'duel-1-2';
        } else if (
          options?.target === 'songA' ||
          options?.target === 'songB' ||
          options?.target === 'song'
        ) {
          resolvedMode = 'rating-1-10';
        } else {
          resolvedMode = voteModeRef.current;
        }
      }

      setVoteModeState(resolvedMode);
      voteModeRef.current = resolvedMode;
      setVoteTargetState(resolvedTarget);
      voteTargetRef.current = resolvedTarget;
      setVoteSongId(resolvedTarget === 'song' ? (options?.targetSongId ?? null) : null);

      if (options?.label !== undefined) {
        setVoteContextLabel(options.label);
      }

      resetLedger(resolvedMode);
      setIsVotingOpen(true);
      isVotingOpenRef.current = true;
      startCountdown(options?.duration ?? DEFAULT_ROUND_SECONDS);
    },
    [clearWaveTimers, resetLedger, startCountdown],
  );

  const stopVotingRound = useCallback(() => {
    setIsVotingOpen(false);
    isVotingOpenRef.current = false;
    pauseCountdown();
    flushUiBatch();
  }, [flushUiBatch, pauseCountdown]);

  const resetVotingRound = useCallback(() => {
    clearWaveTimers();
    resetLedger(voteModeRef.current);
    setIsVotingOpen(false);
    isVotingOpenRef.current = false;
    resetCountdown(DEFAULT_ROUND_SECONDS);
  }, [clearWaveTimers, resetCountdown, resetLedger]);

  const simulateVote = useCallback(
    (value?: number, username?: string) => {
      const mode = voteModeRef.current;
      const resolvedValue = value ?? pickRealisticSimulatedVote(mode);
      const viewerIndex = simViewerCursorRef.current % SIMULATED_VIEWERS.length;
      simViewerCursorRef.current += 1;
      const viewer = SIMULATED_VIEWERS[viewerIndex];
      const displayName = username?.trim() || viewer.name;
      const flairList = mode === 'duel-1-2' ? SIMULATED_FLAIR_1_2 : SIMULATED_FLAIR_1_10;
      const flair = flairList[Math.floor(Math.random() * flairList.length)];

      processChatMessage(
        {
          username: displayName.toLowerCase(),
          displayName,
          message: `${resolvedValue}${flair}`,
          color: viewer.color,
          isSimulated: true,
        },
        { forceRecordVote: true, immediateFlush: true },
      );
    },
    [processChatMessage],
  );

  const simulateChatWave = useCallback(
    (count = 18) => {
      clearWaveTimers();
      const total = Math.max(1, Math.min(40, Math.round(count)));
      setIsSimulatingWave(true);

      const shuffledViewers = [...SIMULATED_VIEWERS].sort(() => Math.random() - 0.5);
      const totalSpanMs = 4400;
      let maxScheduledDelay = 0;

      for (let i = 0; i < total; i += 1) {
        const baseDelay = (i / Math.max(1, total - 1)) * totalSpanMs;
        const jitter = i === 0 ? 0 : randomInRange(-90, 90);
        const delayMs = Math.max(0, Math.round(baseDelay + jitter));
        maxScheduledDelay = Math.max(maxScheduledDelay, delayMs);

        const viewer = shuffledViewers[i % shuffledViewers.length];
        const suffix = i >= shuffledViewers.length ? `${i + 1}` : '';

        const timerId = setTimeout(() => {
          waveTimersRef.current.delete(timerId);
          simulateVote(undefined, `${viewer.name}${suffix}`);
        }, delayMs);

        waveTimersRef.current.add(timerId);
      }

      const endTimer = setTimeout(() => {
        waveTimersRef.current.delete(endTimer);
        setIsSimulatingWave(false);
      }, maxScheduledDelay + 120);
      waveTimersRef.current.add(endTimer);
    },
    [clearWaveTimers, simulateVote],
  );

  return useMemo(
    () => ({
      channel,
      setChannel,
      connectionStatus,
      connectionError,
      connect,
      disconnect,
      isVotingOpen,
      voteMode,
      setVoteMode,
      voteTarget,
      setVoteTarget,
      voteSongId,
      voteContextLabel,
      setVoteContextLabel,
      uniquePerUser,
      setUniquePerUser,
      toggleUniquePerUser,
      alwaysSpawnStars,
      setAlwaysSpawnStars,
      toggleAlwaysSpawnStars,
      countdown,
      recentMessages,
      votingSummary,
      isSimulatingWave,
      startVotingRound,
      stopVotingRound,
      resetVotingRound,
      simulateVote,
      simulateChatWave,
      clearStars,
    }),
    [
      channel,
      setChannel,
      connectionStatus,
      connectionError,
      connect,
      disconnect,
      isVotingOpen,
      voteMode,
      setVoteMode,
      voteTarget,
      setVoteTarget,
      voteSongId,
      voteContextLabel,
      uniquePerUser,
      toggleUniquePerUser,
      alwaysSpawnStars,
      toggleAlwaysSpawnStars,
      countdown,
      recentMessages,
      votingSummary,
      isSimulatingWave,
      startVotingRound,
      stopVotingRound,
      resetVotingRound,
      simulateVote,
      simulateChatWave,
      clearStars,
    ],
  );
}
