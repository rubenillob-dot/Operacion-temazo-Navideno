import type { BracketType, DuelMatch, GalaSong, PodiumEntry, RoundId } from '../types/gala';

export const ARI_WEIGHT = 0.6;
export const CHAT_WEIGHT = 0.4;
export const QUALIFIED_COUNT = 8;
export const CONSOLATION_COUNT = 4;
export const MAX_MAGIC_STARS = 2;

export function clampScore(value: number, min = 0, max = 10): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function round1(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isValidScore(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Calcula la nota final ponderada de la gala:
 *   notaFinal = (notaAri * 0.60) + (notaChat * 0.40)
 *
 * - Devuelve `null` únicamente cuando tanto `notaAri` como `notaChat` son `null`.
 * - Si solo uno de los dos lados ha votado, trata el lado faltante como `0` para
 *   actualizar el marcador en vivo inmediatamente:
 *   - Ej.: `notaAri = 8`, `notaChat = 9` -> `8 * 0.6 + 9 * 0.4 = 4.8 + 3.6 = 8.4`.
 *   - Ej.: `notaAri = 8`, `notaChat = null` -> `8 * 0.6 + 0 = 4.8`.
 */
export function calculateFinalScore(
  notaAri: number | null,
  notaChat: number | null,
): number | null {
  const hasAri = isValidScore(notaAri);
  const hasChat = isValidScore(notaChat);
  if (!hasAri && !hasChat) return null;

  const ari = hasAri ? clampScore(notaAri) : 0;
  const chat = hasChat ? clampScore(notaChat) : 0;
  return round2(ari * ARI_WEIGHT + chat * CHAT_WEIGHT);
}

/**
 * Versión estricta: solo devuelve nota final cuando tanto Ari como el chat
 * tienen puntuación numérica válida.
 */
export function calculateStrictFinalScore(
  notaAri: number | null,
  notaChat: number | null,
): number | null {
  if (!isValidScore(notaAri) || !isValidScore(notaChat)) return null;
  return round2(clampScore(notaAri) * ARI_WEIGHT + clampScore(notaChat) * CHAT_WEIGHT);
}

/**
 * Siempre devuelve un número (0 si nadie ha votado todavía) para ordenar rankings
 * de forma determinista en cualquier momento de la gala.
 */
export function calculatePartialFinalScore(
  notaAri: number | null,
  notaChat: number | null,
): number {
  const ari = isValidScore(notaAri) ? clampScore(notaAri) : 0;
  const chat = isValidScore(notaChat) ? clampScore(notaChat) : 0;
  return round2(ari * ARI_WEIGHT + chat * CHAT_WEIGHT);
}

/**
 * Comparador descendente por puntuación:
 * 1. Nota final ponderada (desc)
 * 2. Nota de Ari (desc)
 * 3. Nota del Chat (desc)
 * 4. Número de canción (asc) como desempate determinista
 */
export function compareSongsByScore(a: GalaSong, b: GalaSong): number {
  const scoreDiff =
    calculatePartialFinalScore(b.notaAri, b.notaChat) -
    calculatePartialFinalScore(a.notaAri, a.notaChat);
  if (scoreDiff !== 0) return scoreDiff;

  const ariA = isValidScore(a.notaAri) ? clampScore(a.notaAri) : -1;
  const ariB = isValidScore(b.notaAri) ? clampScore(b.notaAri) : -1;
  if (ariB !== ariA) return ariB - ariA;

  const chatA = isValidScore(a.notaChat) ? clampScore(a.notaChat) : -1;
  const chatB = isValidScore(b.notaChat) ? clampScore(b.notaChat) : -1;
  if (chatB !== chatA) return chatB - chatA;

  return a.numero - b.numero;
}

/**
 * Clasifica las 12 canciones para la Fase Final:
 * - Hasta `MAX_MAGIC_STARS` (2) canciones con `paseDeOro === true` tienen prioridad absoluta,
 *   sin necesidad de tener puntuación, y pasan directamente a Semifinales saltándose Cuartos.
 * - Cada Estrella Mágica ocupa 1 de las 4 ramas de Cuartos (como pase directo), dejando
 *   `(4 - estrellas) * 2` plazas de Cuartos para las mejores canciones puntuadas:
 *   - 0 estrellas -> 8 clasificadas (4 cruces de Cuartos) y 4 a Copa Villancico
 *   - 1 estrella  -> 7 clasificadas (1 directa a Semis + 6 en 3 cruces de Cuartos) y 5 eliminadas (top 4 a Copa Villancico)
 *   - 2 estrellas -> 6 clasificadas (2 directas distribuidas en Semis + 4 en 2 cruces de Cuartos) y 6 eliminadas (top 4 a Copa Villancico)
 * - Las canciones restantes pasan a `eliminated` (las 4 mejores disputan la **Copa Villancico**).
 */
export function rankSongsForFinalPhase(songs: GalaSong[]): {
  qualified: GalaSong[];
  eliminated: GalaSong[];
} {
  const goldenPassSongs = songs
    .filter((song) => song.paseDeOro)
    .sort(compareSongsByScore)
    .slice(0, MAX_MAGIC_STARS);
  const goldenPassIds = new Set(goldenPassSongs.map((song) => song.id));
  const regularSongs = songs.filter((song) => !goldenPassIds.has(song.id)).sort(compareSongsByScore);

  const regularSlots = Math.max(0, QUALIFIED_COUNT - goldenPassSongs.length * 2);
  const qualified = [...goldenPassSongs, ...regularSongs.slice(0, regularSlots)];
  const eliminated = regularSongs.slice(regularSlots);

  return { qualified, eliminated };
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

/**
 * Emparejamiento clásico de cuartos (1 vs 8, 4 vs 5, 2 vs 7, 3 vs 6) cuando no hay sorteo,
 * o secuencial por pares tras mezclar cuando `shuffle` está activo.
 */
function buildQuarterfinalPairs(ids: string[], shuffle: boolean): Array<[string | null, string | null]> {
  const pool = shuffle ? shuffleIds(ids) : [...ids];

  if (!shuffle && pool.length >= 8) {
    return [
      [pool[0] ?? null, pool[7] ?? null],
      [pool[3] ?? null, pool[4] ?? null],
      [pool[1] ?? null, pool[6] ?? null],
      [pool[2] ?? null, pool[5] ?? null],
    ];
  }

  return [
    [pool[0] ?? null, pool[1] ?? null],
    [pool[2] ?? null, pool[3] ?? null],
    [pool[4] ?? null, pool[5] ?? null],
    [pool[6] ?? null, pool[7] ?? null],
  ];
}

function createSingleBracket(
  ids: string[],
  bracket: BracketType,
  shuffle: boolean,
  goldenPassIds: string[] = [],
): DuelMatch[] {
  const isMain = bracket === 'main';
  const prefix = isMain ? '' : 'copa-';
  const quartersRound: RoundId = isMain ? 'cuartos' : 'copa-cuartos';
  const semisRound: RoundId = isMain ? 'semis' : 'copa-semis';
  const finalRound: RoundId = isMain ? 'final' : 'copa-final';

  const quartersLabel = isMain
    ? 'Duelos bajo el Muérdago · Cuartos'
    : 'Copa Villancico · Cuartos Duendes';
  const semisLabel = isMain
    ? 'Duelos bajo el Muérdago · Semifinales'
    : 'Copa Villancico · Semis Duendes';
  const finalLabel = isMain ? 'Gran Final bajo el Muérdago' : 'Final · Copa Villancico';

  const idSet = new Set(ids);
  const rawStars = isMain
    ? goldenPassIds.filter((id) => idSet.has(id)).slice(0, MAX_MAGIC_STARS)
    : [];
  const stars = shuffle && rawStars.length > 1 ? shuffleIds(rawStars) : [...rawStars];
  const starSet = new Set(stars);

  // Distribución equilibrada de Estrellas Mágicas en ramas opuestas de Semifinales:
  // - cua-1 alimenta sem-1.songAId
  // - cua-3 alimenta sem-2.songAId
  const byeByQuarterIndex = new Map<number, string>();
  if (stars.length === 2) {
    byeByQuarterIndex.set(0, stars[0]);
    byeByQuarterIndex.set(2, stars[1]);
  } else if (stars.length === 1) {
    const targetBranch = shuffle && Math.random() >= 0.5 ? 2 : 0;
    byeByQuarterIndex.set(targetBranch, stars[0]);
  }

  let quarters: DuelMatch[];

  if (byeByQuarterIndex.size === 0) {
    const pairs = buildQuarterfinalPairs(ids, shuffle);
    quarters = pairs.map(([songAId, songBId], idx) => ({
      id: `${prefix}cua-${idx + 1}`,
      bracket,
      round: quartersRound,
      roundLabel: quartersLabel,
      matchNumber: idx + 1,
      songAId,
      songBId,
      winnerId: null,
      loserId: null,
      status: songAId && songBId ? 'ready' : 'pending',
      isBye: false,
      battleVotesA: 0,
      battleVotesB: 0,
    }));
  } else {
    const regularIds = ids.filter((id) => !starSet.has(id));
    const regularPool = shuffle ? shuffleIds(regularIds) : [...regularIds];
    let cursor = 0;

    quarters = [0, 1, 2, 3].map((idx) => {
      const byeStarId = byeByQuarterIndex.get(idx);
      if (byeStarId) {
        return {
          id: `${prefix}cua-${idx + 1}`,
          bracket,
          round: quartersRound,
          roundLabel: quartersLabel,
          matchNumber: idx + 1,
          songAId: byeStarId,
          songBId: null,
          winnerId: byeStarId,
          loserId: null,
          status: 'completed',
          isBye: true,
          battleVotesA: 0,
          battleVotesB: 0,
        };
      }

      const songAId = regularPool[cursor] ?? null;
      const songBId = regularPool[cursor + 1] ?? null;
      cursor += 2;

      return {
        id: `${prefix}cua-${idx + 1}`,
        bracket,
        round: quartersRound,
        roundLabel: quartersLabel,
        matchNumber: idx + 1,
        songAId,
        songBId,
        winnerId: null,
        loserId: null,
        status: songAId && songBId ? 'ready' : 'pending',
        isBye: false,
        battleVotesA: 0,
        battleVotesB: 0,
      };
    });
  }

  const semi1SongA = quarters[0]?.isBye ? quarters[0].winnerId : null;
  const semi1SongB = quarters[1]?.isBye ? quarters[1].winnerId : null;
  const semi2SongA = quarters[2]?.isBye ? quarters[2].winnerId : null;
  const semi2SongB = quarters[3]?.isBye ? quarters[3].winnerId : null;

  const semis: DuelMatch[] = [
    {
      id: `${prefix}sem-1`,
      bracket,
      round: semisRound,
      roundLabel: semisLabel,
      matchNumber: 1,
      songAId: semi1SongA,
      songBId: semi1SongB,
      winnerId: null,
      loserId: null,
      status: semi1SongA && semi1SongB ? 'ready' : 'pending',
      battleVotesA: 0,
      battleVotesB: 0,
    },
    {
      id: `${prefix}sem-2`,
      bracket,
      round: semisRound,
      roundLabel: semisLabel,
      matchNumber: 2,
      songAId: semi2SongA,
      songBId: semi2SongB,
      winnerId: null,
      loserId: null,
      status: semi2SongA && semi2SongB ? 'ready' : 'pending',
      battleVotesA: 0,
      battleVotesB: 0,
    },
  ];

  const finalMatch: DuelMatch = {
    id: `${prefix}fin-1`,
    bracket,
    round: finalRound,
    roundLabel: finalLabel,
    matchNumber: 1,
    songAId: null,
    songBId: null,
    winnerId: null,
    loserId: null,
    status: 'pending',
    battleVotesA: 0,
    battleVotesB: 0,
  };

  return [...quarters, ...semis, finalMatch];
}

/**
 * Crea los 7 nodos del cuadro principal **Árbol del Muérdago** (`cua-1..cua-4`, `sem-1..sem-2`, `fin-1`),
 * colocando las canciones con Estrella Mágica (`goldenPassIds`) directamente en Semifinales de forma
 * distribuida (una por semifinal) y marcando su rama de Cuartos como `isBye`.
 */
export function createMainBracketMatches(
  qualifiedIds: string[],
  shuffle = false,
  goldenPassIds: string[] = [],
): DuelMatch[] {
  return createSingleBracket(qualifiedIds, 'main', shuffle, goldenPassIds);
}

/**
 * Crea los 3 duelos del cuadro de consolación **Copa Villancico · Árbol de los Duendes**
 * (Semifinales Duendes -> Final Villancico) con las 4 mejores canciones no clasificadas
 * al cuadro principal (perfecto para un concurso de 12 participantes: 8 + 4).
 */
export function createConsolationBracketMatches(
  eliminatedIds: string[],
  shuffle = false,
): DuelMatch[] {
  const pool = shuffle
    ? shuffleIds(eliminatedIds.slice(0, CONSOLATION_COUNT))
    : eliminatedIds.slice(0, CONSOLATION_COUNT);

  const pairs: Array<[string | null, string | null]> =
    !shuffle && pool.length >= 4
      ? [
          [pool[0] ?? null, pool[3] ?? null],
          [pool[1] ?? null, pool[2] ?? null],
        ]
      : [
          [pool[0] ?? null, pool[1] ?? null],
          [pool[2] ?? null, pool[3] ?? null],
        ];

  const semis: DuelMatch[] = pairs.map(([songAId, songBId], idx) => ({
    id: `copa-sem-${idx + 1}`,
    bracket: 'consolation',
    round: 'copa-semis',
    roundLabel: 'Copa Villancico · Semis Duendes',
    matchNumber: idx + 1,
    songAId,
    songBId,
    winnerId: null,
    loserId: null,
    status: songAId && songBId ? 'ready' : 'pending',
    battleVotesA: 0,
    battleVotesB: 0,
  }));

  const finalMatch: DuelMatch = {
    id: 'copa-fin-1',
    bracket: 'consolation',
    round: 'copa-final',
    roundLabel: 'Final · Copa Villancico',
    matchNumber: 1,
    songAId: null,
    songBId: null,
    winnerId: null,
    loserId: null,
    status: 'pending',
    battleVotesA: 0,
    battleVotesB: 0,
  };

  return [...semis, finalMatch];
}

/**
 * Crea los 10 duelos de la Fase Final (edición de 12 participantes):
 * - 7 nodos del cuadro principal (`cua-1..cua-4`, `sem-1..sem-2`, `fin-1`)
 * - 3 duelos de consolación **Copa Villancico** con los 4 mejores eliminados (`copa-sem-1..copa-fin-1`).
 */
export function createBracketMatches(
  qualifiedIds: string[],
  eliminatedIds: string[],
  shuffle = false,
  goldenPassIds: string[] = [],
): DuelMatch[] {
  return [
    ...createMainBracketMatches(qualifiedIds, shuffle, goldenPassIds),
    ...createConsolationBracketMatches(eliminatedIds, shuffle),
  ];
}

interface NextMatchLink {
  nextMatchId: string;
  slot: 'songAId' | 'songBId';
}

const BRACKET_PROGRESSION: Record<string, NextMatchLink> = {
  'cua-1': { nextMatchId: 'sem-1', slot: 'songAId' },
  'cua-2': { nextMatchId: 'sem-1', slot: 'songBId' },
  'cua-3': { nextMatchId: 'sem-2', slot: 'songAId' },
  'cua-4': { nextMatchId: 'sem-2', slot: 'songBId' },
  'sem-1': { nextMatchId: 'fin-1', slot: 'songAId' },
  'sem-2': { nextMatchId: 'fin-1', slot: 'songBId' },
  'copa-cua-1': { nextMatchId: 'copa-sem-1', slot: 'songAId' },
  'copa-cua-2': { nextMatchId: 'copa-sem-1', slot: 'songBId' },
  'copa-cua-3': { nextMatchId: 'copa-sem-2', slot: 'songAId' },
  'copa-cua-4': { nextMatchId: 'copa-sem-2', slot: 'songBId' },
  'copa-sem-1': { nextMatchId: 'copa-fin-1', slot: 'songAId' },
  'copa-sem-2': { nextMatchId: 'copa-fin-1', slot: 'songBId' },
};

function clearDownstreamFrom(
  byId: Map<string, DuelMatch>,
  sourceMatchId: string,
): void {
  const link = BRACKET_PROGRESSION[sourceMatchId];
  if (!link) return;

  const target = byId.get(link.nextMatchId);
  if (!target) return;

  const updated: DuelMatch = {
    ...target,
    [link.slot]: null,
    winnerId: null,
    loserId: null,
    battleVotesA: 0,
    battleVotesB: 0,
    status: 'pending',
  };

  byId.set(target.id, updated);
  clearDownstreamFrom(byId, target.id);
}

/**
 * Marca un duelo como completado, asigna ganador/perdedor y propaga al ganador
 * al siguiente cruce. Si se modifica el ganador de una ronda anterior, limpia
 * automáticamente los resultados dependientes de rondas posteriores.
 */
export function advanceWinnerInBracket(
  matches: DuelMatch[],
  matchId: string,
  winnerId: string,
): DuelMatch[] {
  const current = matches.find((m) => m.id === matchId);
  if (!current || current.isBye) return matches;

  const isValidParticipant =
    winnerId !== '' && (winnerId === current.songAId || winnerId === current.songBId);
  if (!isValidParticipant) return matches;

  const loserId = winnerId === current.songAId ? current.songBId : current.songAId;
  const byId = new Map<string, DuelMatch>(matches.map((m) => [m.id, { ...m }]));

  byId.set(matchId, {
    ...current,
    winnerId,
    loserId,
    status: 'completed',
  });

  const nextLink = BRACKET_PROGRESSION[matchId];
  if (nextLink) {
    const nextMatch = byId.get(nextLink.nextMatchId);
    if (nextMatch) {
      const previousSlotOccupant = nextMatch[nextLink.slot];
      const occupantChanged = previousSlotOccupant !== winnerId;

      const nextWithWinner: DuelMatch = {
        ...nextMatch,
        [nextLink.slot]: winnerId,
      };

      if (occupantChanged) {
        nextWithWinner.winnerId = null;
        nextWithWinner.loserId = null;
        nextWithWinner.battleVotesA = 0;
        nextWithWinner.battleVotesB = 0;
        nextWithWinner.status =
          nextWithWinner.songAId && nextWithWinner.songBId ? 'ready' : 'pending';
        byId.set(nextMatch.id, nextWithWinner);
        clearDownstreamFrom(byId, nextMatch.id);
      } else {
        if (nextWithWinner.status !== 'completed') {
          nextWithWinner.status =
            nextWithWinner.songAId && nextWithWinner.songBId ? 'ready' : 'pending';
        }
        byId.set(nextMatch.id, nextWithWinner);
      }
    }
  }

  return matches.map((m) => byId.get(m.id) ?? m);
}

function toPodiumEntry(song: GalaSong, rank: 1 | 2 | 3, badge: string): PodiumEntry {
  return {
    rank,
    songId: song.id,
    titulo: song.titulo,
    autor: song.autor,
    caratula: song.caratula,
    audio: song.audio,
    notaFinal: calculateFinalScore(song.notaAri, song.notaChat),
    badge,
  };
}

/**
 * Deriva el podio oficial cuando la Gran Final (`fin-1`) está completada:
 * - 1º: Campeón de `fin-1`
 * - 2º: Subcampeón (perdedor de `fin-1`)
 * - 3º: Mejor semifinalista perdedor de `sem-1`/`sem-2` por nota final
 *       (o campeón de la Copa Villancico si ambos semifinalistas empatan en nota final).
 */
export function derivePodium(
  matches: DuelMatch[],
  songsById: Record<string, GalaSong>,
): PodiumEntry[] | null {
  const finalMatch = matches.find((m) => m.id === 'fin-1');
  if (
    !finalMatch ||
    finalMatch.status !== 'completed' ||
    !finalMatch.winnerId ||
    !finalMatch.loserId
  ) {
    return null;
  }

  const champion = songsById[finalMatch.winnerId];
  const runnerUp = songsById[finalMatch.loserId];
  if (!champion || !runnerUp) return null;

  const entries: PodiumEntry[] = [
    toPodiumEntry(champion, 1, 'Campeón Navideño'),
    toPodiumEntry(runnerUp, 2, 'Subcampeón de Gala'),
  ];

  const semi1 = matches.find((m) => m.id === 'sem-1');
  const semi2 = matches.find((m) => m.id === 'sem-2');
  const copaFinal = matches.find((m) => m.id === 'copa-fin-1');

  const semiLosers = [semi1?.loserId, semi2?.loserId]
    .filter((id): id is string => Boolean(id && id !== champion.id && id !== runnerUp.id))
    .map((id) => songsById[id])
    .filter((song): song is GalaSong => Boolean(song));

  const copaWinner =
    copaFinal?.status === 'completed' &&
    copaFinal.winnerId &&
    copaFinal.winnerId !== champion.id &&
    copaFinal.winnerId !== runnerUp.id
      ? songsById[copaFinal.winnerId] ?? null
      : null;

  let thirdPlace: { song: GalaSong; badge: string } | null = null;

  if (semiLosers.length === 2) {
    const scoreA = calculatePartialFinalScore(semiLosers[0].notaAri, semiLosers[0].notaChat);
    const scoreB = calculatePartialFinalScore(semiLosers[1].notaAri, semiLosers[1].notaChat);

    if (scoreA === scoreB && copaWinner) {
      thirdPlace = { song: copaWinner, badge: '3º Puesto · Copa Villancico' };
    } else {
      const sortedLosers = [...semiLosers].sort(compareSongsByScore);
      thirdPlace = { song: sortedLosers[0], badge: 'Bronce de Navidad' };
    }
  } else if (semiLosers.length === 1) {
    thirdPlace = { song: semiLosers[0], badge: 'Bronce de Navidad' };
  } else if (copaWinner) {
    thirdPlace = { song: copaWinner, badge: '3º Puesto · Copa Villancico' };
  }

  if (thirdPlace) {
    entries.push(toPodiumEntry(thirdPlace.song, 3, thirdPlace.badge));
  }

  return entries;
}
