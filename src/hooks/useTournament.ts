import { useCallback, useEffect, useMemo, useState } from 'react';
import { createInitialSongs } from '../data/songs';
import { calculateMatchBreakdown, clamp, round2 } from '../services/scoring';
import type {
  BracketType,
  DiscordSongImportEntry,
  DuelMatch,
  DuelMatchStatus,
  RevealStage,
  RoundId,
  ScoringMode,
  Song,
} from '../types/tournament';
import type { VotingSummary } from '../types/twitch';

export const TOURNAMENT_STORAGE_KEY = 'operacion-temazo-navidad-v2';

interface PropagationTarget {
  targetMatchId: string;
  slot: 'A' | 'B';
}

const WINNER_NEXT_MAP: Record<string, PropagationTarget> = {
  'oct-1': { targetMatchId: 'cua-1', slot: 'A' },
  'oct-2': { targetMatchId: 'cua-1', slot: 'B' },
  'oct-3': { targetMatchId: 'cua-2', slot: 'A' },
  'oct-4': { targetMatchId: 'cua-2', slot: 'B' },
  'oct-5': { targetMatchId: 'cua-3', slot: 'A' },
  'oct-6': { targetMatchId: 'cua-3', slot: 'B' },
  'oct-7': { targetMatchId: 'cua-4', slot: 'A' },
  'oct-8': { targetMatchId: 'cua-4', slot: 'B' },
  'cua-1': { targetMatchId: 'sem-1', slot: 'A' },
  'cua-2': { targetMatchId: 'sem-1', slot: 'B' },
  'cua-3': { targetMatchId: 'sem-2', slot: 'A' },
  'cua-4': { targetMatchId: 'sem-2', slot: 'B' },
  'sem-1': { targetMatchId: 'fin-1', slot: 'A' },
  'sem-2': { targetMatchId: 'fin-1', slot: 'B' },
  'copa-cua-1': { targetMatchId: 'copa-sem-1', slot: 'A' },
  'copa-cua-2': { targetMatchId: 'copa-sem-1', slot: 'B' },
  'copa-cua-3': { targetMatchId: 'copa-sem-2', slot: 'A' },
  'copa-cua-4': { targetMatchId: 'copa-sem-2', slot: 'B' },
  'copa-sem-1': { targetMatchId: 'copa-fin-1', slot: 'A' },
  'copa-sem-2': { targetMatchId: 'copa-fin-1', slot: 'B' },
};

const LOSER_CONSOLATION_MAP: Record<string, PropagationTarget> = {
  'oct-1': { targetMatchId: 'copa-cua-1', slot: 'A' },
  'oct-2': { targetMatchId: 'copa-cua-1', slot: 'B' },
  'oct-3': { targetMatchId: 'copa-cua-2', slot: 'A' },
  'oct-4': { targetMatchId: 'copa-cua-2', slot: 'B' },
  'oct-5': { targetMatchId: 'copa-cua-3', slot: 'A' },
  'oct-6': { targetMatchId: 'copa-cua-3', slot: 'B' },
  'oct-7': { targetMatchId: 'copa-cua-4', slot: 'A' },
  'oct-8': { targetMatchId: 'copa-cua-4', slot: 'B' },
};

function createEmptyMatch(
  id: string,
  bracket: BracketType,
  round: RoundId,
  roundLabel: string,
  matchNumber: number,
  songAId: string | null = null,
  songBId: string | null = null,
): DuelMatch {
  return {
    id,
    bracket,
    round,
    roundLabel,
    matchNumber,
    songAId,
    songBId,
    scoringMode: 'rating-1-10',
    ariScoreA: null,
    ariScoreB: null,
    ariPickDuel: null,
    ariSplitA: 30,
    chatAvgA: null,
    chatVotesA: 0,
    chatAvgB: null,
    chatVotesB: 0,
    winnerId: null,
    loserId: null,
    status: songAId && songBId ? 'ready' : 'pending',
    tieBreakerWinner: null,
  };
}

function resetMatchScores(match: DuelMatch): DuelMatch {
  return {
    ...match,
    ariScoreA: null,
    ariScoreB: null,
    ariPickDuel: null,
    ariSplitA: 30,
    chatAvgA: null,
    chatVotesA: 0,
    chatAvgB: null,
    chatVotesB: 0,
    winnerId: null,
    loserId: null,
    tieBreakerWinner: null,
    status: match.songAId && match.songBId ? 'ready' : 'pending',
  };
}

/**
 * Genera la estructura completa de 22 duelos:
 * - Bracket principal: 8 Octavos (16→8), 4 Cuartos (8→4), 2 Semifinales (4→2), 1 Gran Final
 * - Copa Villancico (Consolación): 4 Cuartos (8→4), 2 Semifinales (4→2), 1 Final Copa Villancico
 */
export function createInitialMatches(orderedSongIds: string[]): DuelMatch[] {
  const octavos: DuelMatch[] = Array.from({ length: 8 }, (_, idx) => {
    const songAId = orderedSongIds[idx * 2] ?? null;
    const songBId = orderedSongIds[idx * 2 + 1] ?? null;
    return createEmptyMatch(
      `oct-${idx + 1}`,
      'main',
      'octavos',
      'Octavos 1vs1 (16 → 8)',
      idx + 1,
      songAId,
      songBId,
    );
  });

  const cuartos: DuelMatch[] = Array.from({ length: 4 }, (_, idx) =>
    createEmptyMatch(
      `cua-${idx + 1}`,
      'main',
      'cuartos',
      'Cuartos de Final (8 → 4)',
      idx + 1,
    ),
  );

  const semis: DuelMatch[] = Array.from({ length: 2 }, (_, idx) =>
    createEmptyMatch(
      `sem-${idx + 1}`,
      'main',
      'semis',
      'Semifinales (4 → 2)',
      idx + 1,
    ),
  );

  const finalMatch: DuelMatch = createEmptyMatch(
    'fin-1',
    'main',
    'final',
    'Gran Final Navideña',
    1,
  );

  const copaCuartos: DuelMatch[] = Array.from({ length: 4 }, (_, idx) =>
    createEmptyMatch(
      `copa-cua-${idx + 1}`,
      'consolation',
      'copa-cuartos',
      'Cuartos Copa Villancico (8 → 4)',
      idx + 1,
    ),
  );

  const copaSemis: DuelMatch[] = Array.from({ length: 2 }, (_, idx) =>
    createEmptyMatch(
      `copa-sem-${idx + 1}`,
      'consolation',
      'copa-semis',
      'Semifinales Copa Villancico (4 → 2)',
      idx + 1,
    ),
  );

  const copaFinal: DuelMatch = createEmptyMatch(
    'copa-fin-1',
    'consolation',
    'copa-final',
    'Final Copa Villancico',
    1,
  );

  return [
    ...octavos,
    ...cuartos,
    ...semis,
    finalMatch,
    ...copaCuartos,
    ...copaSemis,
    copaFinal,
  ];
}

function clearDownstreamSlot(
  matches: DuelMatch[],
  targetMatchId: string,
  slot: 'A' | 'B',
): DuelMatch[] {
  const target = matches.find((m) => m.id === targetMatchId);
  if (!target) return matches;

  let nextMatches = matches.map((m) => {
    if (m.id !== targetMatchId) return m;
    const updated: DuelMatch = {
      ...m,
      songAId: slot === 'A' ? null : m.songAId,
      songBId: slot === 'B' ? null : m.songBId,
    };
    return resetMatchScores(updated);
  });

  const nextWinnerTarget = WINNER_NEXT_MAP[targetMatchId];
  if (nextWinnerTarget) {
    nextMatches = clearDownstreamSlot(
      nextMatches,
      nextWinnerTarget.targetMatchId,
      nextWinnerTarget.slot,
    );
  }

  return nextMatches;
}

function assignDownstreamSlot(
  matches: DuelMatch[],
  targetMatchId: string,
  slot: 'A' | 'B',
  songId: string,
): DuelMatch[] {
  const target = matches.find((m) => m.id === targetMatchId);
  if (!target) return matches;

  const existingSongInSlot = slot === 'A' ? target.songAId : target.songBId;
  let nextMatches = matches;

  // Si ya había otro participante o estaba completado, limpiamos aguas abajo para evitar datos incoherentes.
  if (
    (existingSongInSlot !== null && existingSongInSlot !== songId) ||
    target.status === 'completed'
  ) {
    const nextWinnerTarget = WINNER_NEXT_MAP[targetMatchId];
    if (nextWinnerTarget) {
      nextMatches = clearDownstreamSlot(
        nextMatches,
        nextWinnerTarget.targetMatchId,
        nextWinnerTarget.slot,
      );
    }
  }

  return nextMatches.map((m): DuelMatch => {
    if (m.id !== targetMatchId) return m;
    const updatedSongA = slot === 'A' ? songId : m.songAId;
    const updatedSongB = slot === 'B' ? songId : m.songBId;
    const hasChangedSong = existingSongInSlot !== null && existingSongInSlot !== songId;
    if (hasChangedSong || m.status === 'completed') {
      return resetMatchScores({ ...m, songAId: updatedSongA, songBId: updatedSongB });
    }
    const nextStatus: DuelMatchStatus =
      updatedSongA && updatedSongB
        ? m.status === 'active'
          ? 'active'
          : 'ready'
        : 'pending';
    return {
      ...m,
      songAId: updatedSongA,
      songBId: updatedSongB,
      status: nextStatus,
    };
  });
}

function shuffleIds(ids: string[]): string[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

interface PersistedTournamentState {
  songs: Song[];
  matches: DuelMatch[];
  activeMatchId: string | null;
}

function createDefaultState(): PersistedTournamentState {
  const songs = createInitialSongs();
  const orderedIds = [...songs]
    .sort((a, b) => a.slotNumber - b.slotNumber)
    .map((s) => s.id);
  const matches = createInitialMatches(orderedIds);
  return {
    songs,
    matches,
    activeMatchId: 'oct-1',
  };
}

function normalizeDiscordAuthor(raw: string): string {
  const trimmed = raw.trim().replace(/\s*·\s*SUNO\s*AI$/i, '').trim();
  if (!trimmed) return '@ComunidadDiscord';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

function loadPersistedState(): PersistedTournamentState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultState();
    }
    const raw = window.localStorage.getItem(TOURNAMENT_STORAGE_KEY);
    if (!raw) return createDefaultState();

    const parsed = JSON.parse(raw) as Partial<PersistedTournamentState>;
    if (
      !Array.isArray(parsed.songs) ||
      parsed.songs.length !== 16 ||
      !Array.isArray(parsed.matches) ||
      parsed.matches.length !== 22
    ) {
      return createDefaultState();
    }

    const normalizedSongs: Song[] = parsed.songs.map((song) => ({
      ...song,
      discordAuthor:
        typeof song.discordAuthor === 'string' && song.discordAuthor.trim()
          ? song.discordAuthor
          : normalizeDiscordAuthor(song.artist ?? ''),
      sunoUrl: typeof song.sunoUrl === 'string' ? song.sunoUrl : '',
      ariScore:
        typeof song.ariScore === 'number' && Number.isFinite(song.ariScore)
          ? round2(clamp(song.ariScore, 0, 10))
          : null,
      chatAvg:
        typeof song.chatAvg === 'number' && Number.isFinite(song.chatAvg)
          ? round2(clamp(song.chatAvg, 0, 10))
          : null,
      chatVotes:
        typeof song.chatVotes === 'number' && Number.isFinite(song.chatVotes)
          ? Math.max(0, Math.floor(song.chatVotes))
          : 0,
    }));

    return {
      songs: normalizedSongs,
      matches: parsed.matches,
      activeMatchId:
        typeof parsed.activeMatchId === 'string' || parsed.activeMatchId === null
          ? parsed.activeMatchId
          : 'oct-1',
    };
  } catch {
    return createDefaultState();
  }
}

export interface UseTournamentReturn {
  songs: Song[];
  matches: DuelMatch[];
  activeMatchId: string | null;
  songsById: Record<string, Song>;
  mainMatches: DuelMatch[];
  consolationMatches: DuelMatch[];
  activeMatch: DuelMatch | null;
  qualifiedSongs: Song[];
  eliminatedSongs: Song[];
  mainChampion: Song | null;
  consolationChampion: Song | null;
  advanceSongReveal: (songId: string) => void;
  revertSongReveal: (songId: string) => void;
  revealAllSongs: () => void;
  hideAllSongs: () => void;
  updateSong: (songId: string, updates: Partial<Song>) => void;
  setSongAriScore: (songId: string, score: number) => void;
  applyChatVotesToSong: (songId: string, summary: VotingSummary) => void;
  importDiscordSongs: (entries: DiscordSongImportEntry[]) => number;
  resetSongsToDefault: () => void;
  shuffleOctavos: () => void;
  selectMatch: (matchId: string | null) => void;
  setMatchScoringMode: (matchId: string, mode: ScoringMode) => void;
  setAriScore: (matchId: string, slot: 'A' | 'B', score: number) => void;
  setAriDuelPick: (matchId: string, pick: 'A' | 'B' | 'split', splitA?: number) => void;
  applyChatVotesToMatch: (
    matchId: string,
    target: 'songA' | 'songB' | 'duel-1-2',
    summary: VotingSummary,
  ) => void;
  setTieBreaker: (matchId: string, slot: 'A' | 'B') => void;
  confirmMatchWinner: (matchId: string) => void;
  reopenMatch: (matchId: string) => void;
  resetBrackets: () => void;
}

export function useTournament(): UseTournamentReturn {
  const [state, setState] = useState<PersistedTournamentState>(() => loadPersistedState());

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // Silenciosamente ignoramos errores de cuota o modo privado
    }
  }, [state]);

  const advanceSongReveal = useCallback((songId: string) => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => {
        if (song.id !== songId) return song;
        const nextStage = Math.min(3, song.revealStage + 1) as RevealStage;
        return { ...song, revealStage: nextStage };
      }),
    }));
  }, []);

  const revertSongReveal = useCallback((songId: string) => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => {
        if (song.id !== songId) return song;
        const prevStage = Math.max(0, song.revealStage - 1) as RevealStage;
        return { ...song, revealStage: prevStage };
      }),
    }));
  }, []);

  const revealAllSongs = useCallback(() => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => ({ ...song, revealStage: 3 as RevealStage })),
    }));
  }, []);

  const hideAllSongs = useCallback(() => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) => ({ ...song, revealStage: 0 as RevealStage })),
    }));
  }, []);

  const updateSong = useCallback((songId: string, updates: Partial<Song>) => {
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) =>
        song.id === songId ? { ...song, ...updates, id: song.id } : song,
      ),
    }));
  }, []);

  const setSongAriScore = useCallback((songId: string, score: number) => {
    const safeScore = round2(clamp(score, 0, 10));
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) =>
        song.id === songId ? { ...song, ariScore: safeScore } : song,
      ),
      matches: prev.matches.map((m) => {
        if (m.status === 'completed') return m;
        const matchesA = m.songAId === songId;
        const matchesB = m.songBId === songId;
        if (!matchesA && !matchesB) return m;
        return {
          ...m,
          ariScoreA: matchesA ? safeScore : m.ariScoreA,
          ariScoreB: matchesB ? safeScore : m.ariScoreB,
          tieBreakerWinner: null,
        };
      }),
    }));
  }, []);

  const applyChatVotesToSong = useCallback((songId: string, summary: VotingSummary) => {
    const safeAvg =
      summary.average !== null ? round2(clamp(summary.average, 0, 10)) : null;
    const safeVotes = Math.max(0, Math.floor(summary.totalVotes));
    setState((prev) => ({
      ...prev,
      songs: prev.songs.map((song) =>
        song.id === songId
          ? { ...song, chatAvg: safeAvg, chatVotes: safeVotes }
          : song,
      ),
      matches: prev.matches.map((m) => {
        if (m.status === 'completed' || m.scoringMode !== 'rating-1-10') return m;
        const matchesA = m.songAId === songId;
        const matchesB = m.songBId === songId;
        if (!matchesA && !matchesB) return m;
        return {
          ...m,
          chatAvgA: matchesA ? safeAvg : m.chatAvgA,
          chatVotesA: matchesA ? safeVotes : m.chatVotesA,
          chatAvgB: matchesB ? safeAvg : m.chatAvgB,
          chatVotesB: matchesB ? safeVotes : m.chatVotesB,
          tieBreakerWinner: null,
        };
      }),
    }));
  }, []);

  const importDiscordSongs = useCallback(
    (entries: DiscordSongImportEntry[]): number => {
      const validEntries = entries
        .map((entry) => ({
          title: entry.title.trim(),
          discordAuthor: normalizeDiscordAuthor(entry.discordAuthor || ''),
          genre: entry.genre?.trim() ?? '',
          vibe: entry.vibe?.trim() ?? '',
          clue: entry.clue?.trim() ?? '',
          funFact: entry.funFact?.trim() ?? '',
          sunoUrl: entry.sunoUrl?.trim() ?? '',
        }))
        .filter((entry) => entry.title.length > 0)
        .slice(0, 16);

      if (validEntries.length === 0) {
        return 0;
      }

      setState((prev) => {
        const sortedIdsBySlot = [...prev.songs]
          .sort((a, b) => a.slotNumber - b.slotNumber)
          .map((song) => song.id);
        const entryBySongId = new Map<string, (typeof validEntries)[number]>();

        validEntries.forEach((entry, index) => {
          const targetSongId = sortedIdsBySlot[index];
          if (targetSongId) {
            entryBySongId.set(targetSongId, entry);
          }
        });

        return {
          ...prev,
          songs: prev.songs.map((song) => {
            const imported = entryBySongId.get(song.id);
            if (!imported) return song;

            const nextGenre = imported.genre
              ? /suno\s*ai/i.test(imported.genre)
                ? imported.genre
                : `${imported.genre} · SUNO AI`
              : song.genre;
            const nextVibe = imported.vibe || song.vibe;
            const nextClue =
              imported.clue ||
              `Propuesta navideña enviada desde Discord y creada en SUNO AI (${nextGenre}).`;
            const nextFunFact =
              imported.funFact ||
              `Enviada por ${imported.discordAuthor} en Discord y creada con SUNO AI para Operación Temazo: Edición Navidad.`;

            return {
              ...song,
              title: imported.title,
              discordAuthor: imported.discordAuthor,
              artist: `${imported.discordAuthor} · SUNO AI`,
              genre: nextGenre,
              vibe: nextVibe,
              clue: nextClue,
              funFact: nextFunFact,
              sunoUrl: imported.sunoUrl,
              youtubeQuery: `${imported.discordAuthor} ${imported.title} SUNO AI`,
              revealStage: 0 as RevealStage,
              ariScore: null,
              chatAvg: null,
              chatVotes: 0,
            };
          }),
        };
      });

      return validEntries.length;
    },
    [],
  );

  const resetSongsToDefault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      songs: createInitialSongs(),
    }));
  }, []);

  const shuffleOctavos = useCallback(() => {
    setState((prev) => {
      const shuffledIds = shuffleIds(prev.songs.map((s) => s.id));
      const freshMatches = createInitialMatches(shuffledIds);
      return {
        ...prev,
        matches: freshMatches,
        activeMatchId: 'oct-1',
      };
    });
  }, []);

  const resetBrackets = useCallback(() => {
    setState((prev) => {
      const orderedIds = [...prev.songs]
        .sort((a, b) => a.slotNumber - b.slotNumber)
        .map((s) => s.id);
      return {
        ...prev,
        matches: createInitialMatches(orderedIds),
        activeMatchId: 'oct-1',
      };
    });
  }, []);

  const selectMatch = useCallback((matchId: string | null) => {
    setState((prev) => ({
      ...prev,
      activeMatchId: matchId,
      matches: prev.matches.map((m) => {
        if (m.status === 'completed') return m;
        if (m.id === matchId && m.songAId && m.songBId) {
          return { ...m, status: 'active' };
        }
        if (m.status === 'active' && m.id !== matchId) {
          return { ...m, status: m.songAId && m.songBId ? 'ready' : 'pending' };
        }
        return m;
      }),
    }));
  }, []);

  const setMatchScoringMode = useCallback((matchId: string, mode: ScoringMode) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId || m.status === 'completed') return m;
        return {
          ...m,
          scoringMode: mode,
          tieBreakerWinner: null,
        };
      }),
    }));
  }, []);

  const setAriScore = useCallback((matchId: string, slot: 'A' | 'B', score: number) => {
    const safeScore = round2(clamp(score, 0, 10));
    setState((prev) => {
      const targetMatch = prev.matches.find((m) => m.id === matchId);
      if (!targetMatch || targetMatch.status === 'completed') return prev;

      const affectedSongId = slot === 'A' ? targetMatch.songAId : targetMatch.songBId;

      return {
        ...prev,
        songs: affectedSongId
          ? prev.songs.map((song) =>
              song.id === affectedSongId ? { ...song, ariScore: safeScore } : song,
            )
          : prev.songs,
        matches: prev.matches.map((m) => {
          if (m.id !== matchId || m.status === 'completed') return m;
          return {
            ...m,
            ariScoreA: slot === 'A' ? safeScore : m.ariScoreA,
            ariScoreB: slot === 'B' ? safeScore : m.ariScoreB,
            tieBreakerWinner: null,
          };
        }),
      };
    });
  }, []);

  const setAriDuelPick = useCallback(
    (matchId: string, pick: 'A' | 'B' | 'split', splitA?: number) => {
      setState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => {
          if (m.id !== matchId || m.status === 'completed') return m;
          const nextSplitA =
            pick === 'A'
              ? 60
              : pick === 'B'
                ? 0
                : round2(clamp(splitA ?? m.ariSplitA ?? 30, 0, 60));
          return {
            ...m,
            ariPickDuel: pick,
            ariSplitA: nextSplitA,
            tieBreakerWinner: null,
          };
        }),
      }));
    },
    [],
  );

  const applyChatVotesToMatch = useCallback(
    (
      matchId: string,
      target: 'songA' | 'songB' | 'duel-1-2',
      summary: VotingSummary,
    ) => {
      setState((prev) => {
        const targetMatch = prev.matches.find((m) => m.id === matchId);
        if (!targetMatch || targetMatch.status === 'completed') return prev;

        const safeAvg =
          summary.average !== null ? round2(clamp(summary.average, 0, 10)) : null;
        const safeTotalVotes = Math.max(0, Math.floor(summary.totalVotes));
        const affectedSongId =
          target === 'songA'
            ? targetMatch.songAId
            : target === 'songB'
              ? targetMatch.songBId
              : null;

        return {
          ...prev,
          songs:
            affectedSongId && (target === 'songA' || target === 'songB')
              ? prev.songs.map((song) =>
                  song.id === affectedSongId
                    ? { ...song, chatAvg: safeAvg, chatVotes: safeTotalVotes }
                    : song,
                )
              : prev.songs,
          matches: prev.matches.map((m) => {
            if (m.id !== matchId || m.status === 'completed') return m;
            if (target === 'duel-1-2') {
              return {
                ...m,
                scoringMode: 'duel-1-2',
                chatVotesA: Math.max(0, Math.floor(summary.votesFor1)),
                chatVotesB: Math.max(0, Math.floor(summary.votesFor2)),
                tieBreakerWinner: null,
              };
            }
            if (target === 'songA') {
              return {
                ...m,
                scoringMode: 'rating-1-10',
                chatAvgA: safeAvg,
                chatVotesA: safeTotalVotes,
                tieBreakerWinner: null,
              };
            }
            return {
              ...m,
              scoringMode: 'rating-1-10',
              chatAvgB: safeAvg,
              chatVotesB: safeTotalVotes,
              tieBreakerWinner: null,
            };
          }),
        };
      });
    },
    [],
  );

  const setTieBreaker = useCallback((matchId: string, slot: 'A' | 'B') => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId || m.status === 'completed') return m;
        return {
          ...m,
          tieBreakerWinner: slot,
        };
      }),
    }));
  }, []);

  const confirmMatchWinner = useCallback((matchId: string) => {
    setState((prev) => {
      const targetMatch = prev.matches.find((m) => m.id === matchId);
      if (!targetMatch || !targetMatch.songAId || !targetMatch.songBId) {
        return prev;
      }

      const breakdown = calculateMatchBreakdown(targetMatch);
      if (breakdown.winnerSlot !== 'A' && breakdown.winnerSlot !== 'B') {
        return prev;
      }

      const winnerId =
        breakdown.winnerSlot === 'A' ? targetMatch.songAId : targetMatch.songBId;
      const loserId =
        breakdown.winnerSlot === 'A' ? targetMatch.songBId : targetMatch.songAId;

      let nextMatches = prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              winnerId,
              loserId,
              status: 'completed' as const,
            }
          : m,
      );

      // Propagar ganador a la siguiente ronda del mismo bracket
      const winnerNext = WINNER_NEXT_MAP[matchId];
      if (winnerNext) {
        nextMatches = assignDownstreamSlot(
          nextMatches,
          winnerNext.targetMatchId,
          winnerNext.slot,
          winnerId,
        );
      }

      // Si era Octavos (16→8), enviar automáticamente al perdedor a la Copa Villancico
      const loserConsolation = LOSER_CONSOLATION_MAP[matchId];
      if (targetMatch.round === 'octavos' && loserConsolation) {
        nextMatches = assignDownstreamSlot(
          nextMatches,
          loserConsolation.targetMatchId,
          loserConsolation.slot,
          loserId,
        );
      }

      return {
        ...prev,
        matches: nextMatches,
      };
    });
  }, []);

  const reopenMatch = useCallback((matchId: string) => {
    setState((prev) => {
      const targetMatch = prev.matches.find((m) => m.id === matchId);
      if (!targetMatch) return prev;

      let nextMatches = prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              winnerId: null,
              loserId: null,
              status: m.songAId && m.songBId ? ('active' as const) : ('pending' as const),
            }
          : m,
      );

      // Limpiamos el hueco aguas abajo para evitar incoherencias en el árbol
      const winnerNext = WINNER_NEXT_MAP[matchId];
      if (winnerNext) {
        nextMatches = clearDownstreamSlot(
          nextMatches,
          winnerNext.targetMatchId,
          winnerNext.slot,
        );
      }

      const loserConsolation = LOSER_CONSOLATION_MAP[matchId];
      if (targetMatch.round === 'octavos' && loserConsolation) {
        nextMatches = clearDownstreamSlot(
          nextMatches,
          loserConsolation.targetMatchId,
          loserConsolation.slot,
        );
      }

      return {
        ...prev,
        matches: nextMatches,
        activeMatchId: matchId,
      };
    });
  }, []);

  const songsById = useMemo<Record<string, Song>>(() => {
    const map: Record<string, Song> = {};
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

  const activeMatch = useMemo(
    () => state.matches.find((m) => m.id === state.activeMatchId) ?? null,
    [state.matches, state.activeMatchId],
  );

  const qualifiedSongs = useMemo<Song[]>(() => {
    const result: Song[] = [];
    for (const m of mainMatches) {
      if (m.round === 'octavos' && m.status === 'completed' && m.winnerId) {
        const song = songsById[m.winnerId];
        if (song) result.push(song);
      }
    }
    return result;
  }, [mainMatches, songsById]);

  const eliminatedSongs = useMemo<Song[]>(() => {
    const result: Song[] = [];
    for (const m of mainMatches) {
      if (m.round === 'octavos' && m.status === 'completed' && m.loserId) {
        const song = songsById[m.loserId];
        if (song) result.push(song);
      }
    }
    return result;
  }, [mainMatches, songsById]);

  const mainChampion = useMemo<Song | null>(() => {
    const finalMatch = mainMatches.find((m) => m.id === 'fin-1');
    if (!finalMatch || finalMatch.status !== 'completed' || !finalMatch.winnerId) {
      return null;
    }
    return songsById[finalMatch.winnerId] ?? null;
  }, [mainMatches, songsById]);

  const consolationChampion = useMemo<Song | null>(() => {
    const finalMatch = consolationMatches.find((m) => m.id === 'copa-fin-1');
    if (!finalMatch || finalMatch.status !== 'completed' || !finalMatch.winnerId) {
      return null;
    }
    return songsById[finalMatch.winnerId] ?? null;
  }, [consolationMatches, songsById]);

  return {
    songs: state.songs,
    matches: state.matches,
    activeMatchId: state.activeMatchId,
    songsById,
    mainMatches,
    consolationMatches,
    activeMatch,
    qualifiedSongs,
    eliminatedSongs,
    mainChampion,
    consolationChampion,
    advanceSongReveal,
    revertSongReveal,
    revealAllSongs,
    hideAllSongs,
    updateSong,
    setSongAriScore,
    applyChatVotesToSong,
    importDiscordSongs,
    resetSongsToDefault,
    shuffleOctavos,
    selectMatch,
    setMatchScoringMode,
    setAriScore,
    setAriDuelPick,
    applyChatVotesToMatch,
    setTieBreaker,
    confirmMatchWinner,
    reopenMatch,
    resetBrackets,
  };
}
