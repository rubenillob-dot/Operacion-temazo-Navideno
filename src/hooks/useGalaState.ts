import { useCallback, useEffect, useMemo, useState } from 'react';
import { createInitialSongs, DEFAULT_HALL_OF_FAME } from '../data/songs';
import {
  advanceWinnerInBracket,
  calculateFinalScore,
  clampScore,
  compareSongsByScore,
  createConsolationBracketMatches,
  createMainBracketMatches,
  derivePodium,
  MAX_MAGIC_STARS,
  rankSongsForFinalPhase,
  round1,
  round2,
} from '../services/scoring';
import type { BracketType, DuelMatch, GalaSong, PodiumEntry, RevealStage } from '../types/gala';

export const GALA_STORAGE_KEY = 'operacion-temazo-navidad-v3';
export const MAX_PASE_DE_ORO = MAX_MAGIC_STARS;

export interface ChampionModalState {
  bracket: BracketType;
  songId: string;
}

interface PersistedGalaState {
  songs: GalaSong[];
  matches: DuelMatch[];
  finalPhaseStarted: boolean;
  copaPhaseStarted: boolean;
  qualifiedIds: string[];
  eliminatedIds: string[];
}

export interface GalaStateStore {
  // Estado principal
  songs: GalaSong[];
  matches: DuelMatch[];
  finalPhaseStarted: boolean;
  copaPhaseStarted: boolean;
  qualifiedIds: string[];
  eliminatedIds: string[];
  latestChampionModal: ChampionModalState | null;

  // Acciones de revelación y votación
  advanceReveal: (songId: string) => void;
  revertReveal: (songId: string) => void;
  revealAll: () => void;
  hideAll: () => void;
  togglePaseDeOro: (songId: string) => void;
  setAriScore: (songId: string, score: number | null) => void;
  setTwitchScore: (songId: string, average: number | null, totalVotes: number) => void;

  // Acciones de Fase Final, Copa Villancico y duelos
  startFinalPhase: () => void;
  hideFinalPhase: () => void;
  reshuffleFinalPhase: () => void;
  startCopaPhase: () => void;
  hideCopaPhase: () => void;
  reshuffleCopaPhase: () => void;
  toggleMatchReveal: (matchId: string) => void;
  revealAllBracketMatches: (bracket: BracketType) => void;
  hideAllBracketMatches: (bracket: BracketType) => void;
  recordBattleVotes: (matchId: string, votesA: number, votesB: number) => void;
  selectMatchWinner: (matchId: string, winnerId: string) => void;
  dismissChampionModal: () => void;
  resetGala: () => void;

  // Selectores computados
  songsById: Record<string, GalaSong>;
  mainMatches: DuelMatch[];
  consolationMatches: DuelMatch[];
  qualifiedSongs: GalaSong[];
  eliminatedSongs: GalaSong[];
  mainChampion: GalaSong | null;
  consolationChampion: GalaSong | null;
  podiumEntries: PodiumEntry[];
  paseDeOroCount: number;
  scoredSongsCount: number;
  podiumSource: 'tournament' | 'live-ranking' | 'hall-of-fame';
}

function createEmptyPersistedState(): PersistedGalaState {
  return {
    songs: createInitialSongs(),
    matches: [],
    finalPhaseStarted: false,
    copaPhaseStarted: false,
    qualifiedIds: [],
    eliminatedIds: [],
  };
}

function sanitizeRevealStage(value: unknown): RevealStage {
  if (value === 0 || value === 1 || value === 2 || value === 3) {
    return value;
  }
  return 0;
}

function sanitizeOptionalScore(value: unknown, decimals: 1 | 2): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const clamped = clampScore(value, 0, 10);
  return decimals === 1 ? round1(clamped) : round2(clamped);
}

function sanitizeNonNegativeInt(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

function isValidMatch(value: unknown): value is DuelMatch {
  if (!value || typeof value !== 'object') return false;
  const m = value as Partial<DuelMatch>;
  return (
    typeof m.id === 'string' &&
    (m.bracket === 'main' || m.bracket === 'consolation') &&
    typeof m.round === 'string' &&
    typeof m.roundLabel === 'string' &&
    typeof m.matchNumber === 'number' &&
    (m.status === 'pending' || m.status === 'ready' || m.status === 'completed')
  );
}

function loadPersistedState(): PersistedGalaState {
  const fallback = createEmptyPersistedState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(GALA_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;

    const record = parsed as Partial<PersistedGalaState>;
    const savedSongsById = new Map<string, Partial<GalaSong>>();

    if (Array.isArray(record.songs)) {
      for (const item of record.songs) {
        if (item && typeof item === 'object' && typeof item.id === 'string') {
          savedSongsById.set(item.id, item);
        }
      }
    }

    let hydratedGoldenPasses = 0;
    const hydratedSongs = createInitialSongs().map((baseSong) => {
      const saved = savedSongsById.get(baseSong.id);
      if (!saved) return baseSong;
      const wantsGoldenPass = Boolean(saved.paseDeOro);
      const paseDeOro = wantsGoldenPass && hydratedGoldenPasses < MAX_PASE_DE_ORO;
      if (paseDeOro) {
        hydratedGoldenPasses += 1;
      }
      return {
        ...baseSong,
        revealStage: sanitizeRevealStage(saved.revealStage),
        notaAri: sanitizeOptionalScore(saved.notaAri, 1),
        notaChat: sanitizeOptionalScore(saved.notaChat, 2),
        votosChat: sanitizeNonNegativeInt(saved.votosChat),
        paseDeOro,
      };
    });

    const validSongIds = new Set(hydratedSongs.map((s) => s.id));

    const qualifiedIds = Array.isArray(record.qualifiedIds)
      ? record.qualifiedIds.filter((id): id is string => typeof id === 'string' && validSongIds.has(id))
      : [];

    const eliminatedIds = Array.isArray(record.eliminatedIds)
      ? record.eliminatedIds.filter((id): id is string => typeof id === 'string' && validSongIds.has(id))
      : [];

    const matches = Array.isArray(record.matches)
      ? record.matches.filter(isValidMatch).map((m) => ({
          ...m,
          songAId: typeof m.songAId === 'string' && validSongIds.has(m.songAId) ? m.songAId : null,
          songBId: typeof m.songBId === 'string' && validSongIds.has(m.songBId) ? m.songBId : null,
          winnerId:
            typeof m.winnerId === 'string' && validSongIds.has(m.winnerId) ? m.winnerId : null,
          loserId: typeof m.loserId === 'string' && validSongIds.has(m.loserId) ? m.loserId : null,
          isBye: Boolean(m.isBye),
          revealed: Boolean(m.revealed),
          battleVotesA: sanitizeNonNegativeInt(m.battleVotesA),
          battleVotesB: sanitizeNonNegativeInt(m.battleVotesB),
        }))
      : [];

    const mainMatches = matches.filter((m) => m.bracket === 'main');
    const copaMatches = matches.filter((m) => m.bracket === 'consolation');
    const finalPhaseStarted = Boolean(record.finalPhaseStarted) && mainMatches.length > 0;
    const copaPhaseStarted = Boolean(record.copaPhaseStarted) && copaMatches.length > 0;
    const activeMatches = [
      ...(finalPhaseStarted ? mainMatches : []),
      ...(copaPhaseStarted ? copaMatches : []),
    ];

    return {
      songs: hydratedSongs,
      matches: activeMatches,
      finalPhaseStarted,
      copaPhaseStarted,
      qualifiedIds: finalPhaseStarted ? qualifiedIds : [],
      eliminatedIds: finalPhaseStarted || copaPhaseStarted ? eliminatedIds : [],
    };
  } catch {
    return fallback;
  }
}

interface InternalGalaState extends PersistedGalaState {
  latestChampionModal: ChampionModalState | null;
}

export function useGalaState(): GalaStateStore {
  const [state, setState] = useState<InternalGalaState>(() => ({
    ...loadPersistedState(),
    latestChampionModal: null,
  }));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const toPersist: PersistedGalaState = {
        songs: state.songs,
        matches: state.matches,
        finalPhaseStarted: state.finalPhaseStarted,
        copaPhaseStarted: state.copaPhaseStarted,
        qualifiedIds: state.qualifiedIds,
        eliminatedIds: state.eliminatedIds,
      };
      window.localStorage.setItem(GALA_STORAGE_KEY, JSON.stringify(toPersist));
    } catch {
      // Ignorar errores de cuota o modo privado
    }
  }, [
    state.songs,
    state.matches,
    state.finalPhaseStarted,
    state.copaPhaseStarted,
    state.qualifiedIds,
    state.eliminatedIds,
  ]);

  const advanceReveal = useCallback((songId: string) => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => {
        if (song.id !== songId) return song;
        return song.revealStage === 3 ? song : { ...song, revealStage: 3 as RevealStage };
      }),
    }));
  }, []);

  const revertReveal = useCallback((songId: string) => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => {
        if (song.id !== songId) return song;
        return song.revealStage === 0 ? song : { ...song, revealStage: 0 as RevealStage };
      }),
    }));
  }, []);

  const revealAll = useCallback(() => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => (song.revealStage === 3 ? song : { ...song, revealStage: 3 })),
    }));
  }, []);

  const hideAll = useCallback(() => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => (song.revealStage === 0 ? song : { ...song, revealStage: 0 })),
    }));
  }, []);

  const togglePaseDeOro = useCallback((songId: string) => {
    setState((prev) => {
      const target = prev.songs.find((song) => song.id === songId);
      if (!target) return prev;

      if (!target.paseDeOro) {
        const activeCount = prev.songs.filter((song) => song.paseDeOro).length;
        if (activeCount >= MAX_PASE_DE_ORO) {
          return prev;
        }
      }

      return {
        ...prev,
        songs: prev.songs.map((song) =>
          song.id === songId ? { ...song, paseDeOro: !song.paseDeOro } : song,
        ),
      };
    });
  }, []);

  const setAriScore = useCallback((songId: string, score: number | null) => {
    const normalized =
      score === null || !Number.isFinite(score) ? null : round1(clampScore(score, 0, 10));

    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) =>
        song.id === songId ? { ...song, notaAri: normalized } : song,
      ),
    }));
  }, []);

  const setTwitchScore = useCallback(
    (songId: string, average: number | null, totalVotes: number) => {
      const normalizedAvg =
        average === null || !Number.isFinite(average) ? null : round2(clampScore(average, 0, 10));
      const normalizedVotes = sanitizeNonNegativeInt(totalVotes);

      setState((prev) => ({
        ...prev,
        songs: prev.songs.map((song) =>
          song.id === songId
            ? { ...song, notaChat: normalizedAvg, votosChat: normalizedVotes }
            : song,
        ),
      }));
    },
    [],
  );

  const startFinalPhase = useCallback(() => {
    setState((prev) => {
      const { qualified, eliminated } = rankSongsForFinalPhase(prev.songs);
      const qualifiedIds = qualified.map((s) => s.id);
      const eliminatedIds = eliminated.map((s) => s.id);
      const goldenPassIds = qualified.filter((s) => s.paseDeOro).map((s) => s.id);
      const mainMatches = createMainBracketMatches(qualifiedIds, true, goldenPassIds);
      const existingCopaMatches = prev.copaPhaseStarted
        ? prev.matches.filter((m) => m.bracket === 'consolation')
        : [];

      return {
        ...prev,
        matches: [...mainMatches, ...existingCopaMatches],
        finalPhaseStarted: true,
        qualifiedIds,
        eliminatedIds: prev.copaPhaseStarted && prev.eliminatedIds.length > 0 ? prev.eliminatedIds : eliminatedIds,
        latestChampionModal: null,
      };
    });
  }, []);

  const hideFinalPhase = useCallback(() => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.bracket !== 'main'),
      finalPhaseStarted: false,
      qualifiedIds: [],
      eliminatedIds: prev.copaPhaseStarted ? prev.eliminatedIds : [],
      latestChampionModal:
        prev.latestChampionModal?.bracket === 'main' ? null : prev.latestChampionModal,
    }));
  }, []);

  const reshuffleFinalPhase = useCallback(() => {
    setState((prev) => {
      const { qualified, eliminated } = rankSongsForFinalPhase(prev.songs);
      const qualifiedIds = qualified.map((s) => s.id);
      const eliminatedIds = eliminated.map((s) => s.id);
      const goldenPassIds = qualified.filter((s) => s.paseDeOro).map((s) => s.id);
      const mainMatches = createMainBracketMatches(qualifiedIds, true, goldenPassIds);
      const existingCopaMatches = prev.copaPhaseStarted
        ? prev.matches.filter((m) => m.bracket === 'consolation')
        : [];

      return {
        ...prev,
        matches: [...mainMatches, ...existingCopaMatches],
        finalPhaseStarted: true,
        qualifiedIds,
        eliminatedIds: prev.copaPhaseStarted && prev.eliminatedIds.length > 0 ? prev.eliminatedIds : eliminatedIds,
        latestChampionModal: null,
      };
    });
  }, []);

  const startCopaPhase = useCallback(() => {
    setState((prev) => {
      const ranking = rankSongsForFinalPhase(prev.songs);
      const eliminatedIds =
        prev.finalPhaseStarted && prev.eliminatedIds.length > 0
          ? prev.eliminatedIds
          : ranking.eliminated.map((s) => s.id);
      const copaMatches = createConsolationBracketMatches(eliminatedIds, true);
      const existingMainMatches = prev.finalPhaseStarted
        ? prev.matches.filter((m) => m.bracket === 'main')
        : [];

      return {
        ...prev,
        matches: [...existingMainMatches, ...copaMatches],
        copaPhaseStarted: true,
        eliminatedIds,
        latestChampionModal: null,
      };
    });
  }, []);

  const hideCopaPhase = useCallback(() => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.bracket !== 'consolation'),
      copaPhaseStarted: false,
      eliminatedIds: prev.finalPhaseStarted ? prev.eliminatedIds : [],
      latestChampionModal:
        prev.latestChampionModal?.bracket === 'consolation' ? null : prev.latestChampionModal,
    }));
  }, []);

  const reshuffleCopaPhase = useCallback(() => {
    setState((prev) => {
      const ranking = rankSongsForFinalPhase(prev.songs);
      const eliminatedIds =
        prev.finalPhaseStarted && prev.eliminatedIds.length > 0
          ? prev.eliminatedIds
          : ranking.eliminated.map((s) => s.id);
      const copaMatches = createConsolationBracketMatches(eliminatedIds, true);
      const existingMainMatches = prev.finalPhaseStarted
        ? prev.matches.filter((m) => m.bracket === 'main')
        : [];

      return {
        ...prev,
        matches: [...existingMainMatches, ...copaMatches],
        copaPhaseStarted: true,
        eliminatedIds,
        latestChampionModal: null,
      };
    });
  }, []);

  const toggleMatchReveal = useCallback((matchId: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((match) =>
        match.id === matchId ? { ...match, revealed: !match.revealed } : match,
      ),
    }));
  }, []);

  const revealAllBracketMatches = useCallback((bracket: BracketType) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((match) =>
        match.bracket === bracket ? { ...match, revealed: true } : match,
      ),
    }));
  }, []);

  const hideAllBracketMatches = useCallback((bracket: BracketType) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((match) =>
        match.bracket === bracket ? { ...match, revealed: false } : match,
      ),
    }));
  }, []);

  const recordBattleVotes = useCallback((matchId: string, votesA: number, votesB: number) => {
    const safeA = sanitizeNonNegativeInt(votesA);
    const safeB = sanitizeNonNegativeInt(votesB);

    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((match) =>
        match.id === matchId
          ? { ...match, battleVotesA: safeA, battleVotesB: safeB }
          : match,
      ),
    }));
  }, []);

  const selectMatchWinner = useCallback((matchId: string, winnerId: string) => {
    setState((prev) => {
      const nextMatches = advanceWinnerInBracket(prev.matches, matchId, winnerId);
      const updatedFinal = nextMatches.find((m) => m.id === matchId);

      const triggeredChampion: ChampionModalState | null =
        updatedFinal &&
        updatedFinal.status === 'completed' &&
        updatedFinal.winnerId === winnerId &&
        (matchId === 'fin-1' || matchId === 'copa-fin-1')
          ? {
              bracket: matchId === 'fin-1' ? 'main' : 'consolation',
              songId: winnerId,
            }
          : prev.latestChampionModal;

      return {
        ...prev,
        matches: nextMatches,
        latestChampionModal: triggeredChampion,
      };
    });
  }, []);

  const dismissChampionModal = useCallback(() => {
    setState((prev) =>
      prev.latestChampionModal === null ? prev : { ...prev, latestChampionModal: null },
    );
  }, []);

  const resetGala = useCallback(() => {
    const fresh = createEmptyPersistedState();
    setState({
      ...fresh,
      latestChampionModal: null,
    });

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(GALA_STORAGE_KEY);
      } catch {
        // Ignorar errores de almacenamiento
      }
    }
  }, []);

  // Selectores computados
  const songsById = useMemo<Record<string, GalaSong>>(() => {
    const map: Record<string, GalaSong> = {};
    for (const song of state.songs) {
      map[song.id] = song;
    }
    return map;
  }, [state.songs]);

  const mainMatches = useMemo(
    () => state.matches.filter((m) => m.bracket === 'main'),
    [state.matches],
  );

  const consolationMatches = useMemo(
    () => state.matches.filter((m) => m.bracket === 'consolation'),
    [state.matches],
  );

  const liveRanking = useMemo(() => rankSongsForFinalPhase(state.songs), [state.songs]);

  const qualifiedSongs = useMemo(() => {
    if (state.finalPhaseStarted && state.qualifiedIds.length > 0) {
      return state.qualifiedIds
        .map((id) => songsById[id])
        .filter((s): s is GalaSong => Boolean(s));
    }
    return liveRanking.qualified;
  }, [state.finalPhaseStarted, state.qualifiedIds, songsById, liveRanking.qualified]);

  const eliminatedSongs = useMemo(() => {
    if ((state.finalPhaseStarted || state.copaPhaseStarted) && state.eliminatedIds.length > 0) {
      return state.eliminatedIds
        .map((id) => songsById[id])
        .filter((s): s is GalaSong => Boolean(s));
    }
    return liveRanking.eliminated;
  }, [
    state.finalPhaseStarted,
    state.copaPhaseStarted,
    state.eliminatedIds,
    songsById,
    liveRanking.eliminated,
  ]);

  const mainChampion = useMemo(() => {
    const finalMatch = state.matches.find((m) => m.id === 'fin-1');
    if (!finalMatch || finalMatch.status !== 'completed' || !finalMatch.winnerId) return null;
    return songsById[finalMatch.winnerId] ?? null;
  }, [state.matches, songsById]);

  const consolationChampion = useMemo(() => {
    const copaFinal = state.matches.find((m) => m.id === 'copa-fin-1');
    if (!copaFinal || copaFinal.status !== 'completed' || !copaFinal.winnerId) return null;
    return songsById[copaFinal.winnerId] ?? null;
  }, [state.matches, songsById]);

  const scoredSongs = useMemo(
    () =>
      state.songs.filter((song) => calculateFinalScore(song.notaAri, song.notaChat) !== null),
    [state.songs],
  );

  const { podiumEntries, podiumSource } = useMemo<{
    podiumEntries: PodiumEntry[];
    podiumSource: 'tournament' | 'live-ranking' | 'hall-of-fame';
  }>(() => {
    const tournamentPodium = derivePodium(state.matches, songsById);
    if (tournamentPodium && tournamentPodium.length > 0) {
      return { podiumEntries: tournamentPodium, podiumSource: 'tournament' };
    }

    if (scoredSongs.length >= 3) {
      const top3 = [...scoredSongs].sort(compareSongsByScore).slice(0, 3);
      const badges = ['Top 1 Provisional', 'Top 2 Provisional', 'Top 3 Provisional'] as const;
      const ranks = [1, 2, 3] as const;

      return {
        podiumEntries: top3.map((song, idx) => ({
          rank: ranks[idx],
          songId: song.id,
          titulo: song.titulo,
          autor: song.autor,
          caratula: song.caratula,
          audio: song.audio,
          notaFinal: calculateFinalScore(song.notaAri, song.notaChat),
          badge: badges[idx],
        })),
        podiumSource: 'live-ranking',
      };
    }

    return {
      podiumEntries: DEFAULT_HALL_OF_FAME,
      podiumSource: 'hall-of-fame',
    };
  }, [state.matches, songsById, scoredSongs]);

  const evaluatedSongsCount = useMemo(
    () =>
      state.songs.filter(
        (song) => song.paseDeOro || calculateFinalScore(song.notaAri, song.notaChat) !== null,
      ).length,
    [state.songs],
  );

  const paseDeOroCount = useMemo(
    () => state.songs.filter((song) => song.paseDeOro).length,
    [state.songs],
  );

  return {
    songs: state.songs,
    matches: state.matches,
    finalPhaseStarted: state.finalPhaseStarted,
    copaPhaseStarted: state.copaPhaseStarted,
    qualifiedIds: state.qualifiedIds,
    eliminatedIds: state.eliminatedIds,
    latestChampionModal: state.latestChampionModal,

    advanceReveal,
    revertReveal,
    revealAll,
    hideAll,
    togglePaseDeOro,
    setAriScore,
    setTwitchScore,

    startFinalPhase,
    hideFinalPhase,
    reshuffleFinalPhase,
    startCopaPhase,
    hideCopaPhase,
    reshuffleCopaPhase,
    toggleMatchReveal,
    revealAllBracketMatches,
    hideAllBracketMatches,
    recordBattleVotes,
    selectMatchWinner,
    dismissChampionModal,
    resetGala,

    songsById,
    mainMatches,
    consolationMatches,
    qualifiedSongs,
    eliminatedSongs,
    mainChampion,
    consolationChampion,
    podiumEntries,
    paseDeOroCount,
    scoredSongsCount: evaluatedSongsCount,
    podiumSource,
  };
}
