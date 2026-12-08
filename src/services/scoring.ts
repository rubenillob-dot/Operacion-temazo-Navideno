import type {
  DuelMatch,
  MatchScoreBreakdown,
  SongScoreBreakdown,
} from '../types/tournament';

export const ARI_WEIGHT = 60 as const;
export const CHAT_WEIGHT = 40 as const;

/** Redondea un número a 2 decimales evitando -0. */
export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Limita un valor numérico dentro del rango [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/** Formatea un porcentaje ponderado para UI (ej. 84 -> "84.0%"). */
export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? round2(value) : 0;
  return `${safe.toFixed(decimals)}%`;
}

/** Formatea una nota sobre 10 (ej. 8.5 -> "8.5"). */
export function formatRating10(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const clamped = clamp(value, 0, 10);
  return Number.isInteger(clamped) ? clamped.toFixed(1) : round2(clamped).toFixed(1);
}

function resolveWinnerSlot(
  scoreA: number,
  scoreB: number,
  canDecide: boolean,
  tieBreakerWinner?: 'A' | 'B' | null,
): 'A' | 'B' | 'tie' | null {
  if (!canDecide) return null;
  if (scoreA > scoreB) return 'A';
  if (scoreB > scoreA) return 'B';
  if (tieBreakerWinner === 'A' || tieBreakerWinner === 'B') {
    return tieBreakerWinner;
  }
  return 'tie';
}

function calculateRatingModeBreakdown(match: DuelMatch): MatchScoreBreakdown {
  const ariRawA = match.ariScoreA === null ? 0 : round2(clamp(match.ariScoreA, 0, 10));
  const ariPercentA = round2((ariRawA / 10) * ARI_WEIGHT);
  const chatRawA = match.chatAvgA === null ? 0 : round2(clamp(match.chatAvgA, 0, 10));
  const chatPercentA = round2((chatRawA / 10) * CHAT_WEIGHT);
  const chatVoteCountA = Math.max(0, Math.floor(match.chatVotesA || 0));
  const finalScoreA = round2(ariPercentA + chatPercentA);

  const ariRawB = match.ariScoreB === null ? 0 : round2(clamp(match.ariScoreB, 0, 10));
  const ariPercentB = round2((ariRawB / 10) * ARI_WEIGHT);
  const chatRawB = match.chatAvgB === null ? 0 : round2(clamp(match.chatAvgB, 0, 10));
  const chatPercentB = round2((chatRawB / 10) * CHAT_WEIGHT);
  const chatVoteCountB = Math.max(0, Math.floor(match.chatVotesB || 0));
  const finalScoreB = round2(ariPercentB + chatPercentB);

  const songA: SongScoreBreakdown = {
    ariRaw: ariRawA,
    ariPercent: ariPercentA,
    chatRaw: chatRawA,
    chatPercent: chatPercentA,
    chatVoteCount: chatVoteCountA,
    finalScore: finalScoreA,
  };

  const songB: SongScoreBreakdown = {
    ariRaw: ariRawB,
    ariPercent: ariPercentB,
    chatRaw: chatRawB,
    chatPercent: chatPercentB,
    chatVoteCount: chatVoteCountB,
    finalScore: finalScoreB,
  };

  const hasScoreA = match.ariScoreA !== null || match.chatAvgA !== null;
  const hasScoreB = match.ariScoreB !== null || match.chatAvgB !== null;
  const winnerSlot = resolveWinnerSlot(
    songA.finalScore,
    songB.finalScore,
    hasScoreA && hasScoreB,
    match.tieBreakerWinner,
  );

  return {
    mode: 'rating-1-10',
    ariWeight: ARI_WEIGHT,
    chatWeight: CHAT_WEIGHT,
    songA,
    songB,
    winnerSlot,
  };
}

function calculateDuelModeBreakdown(match: DuelMatch): MatchScoreBreakdown {
  let ariPercentA = 0;
  let ariPercentB = 0;

  if (match.ariPickDuel === 'A') {
    ariPercentA = ARI_WEIGHT;
    ariPercentB = 0;
  } else if (match.ariPickDuel === 'B') {
    ariPercentA = 0;
    ariPercentB = ARI_WEIGHT;
  } else if (match.ariPickDuel === 'split') {
    ariPercentA = round2(clamp(match.ariSplitA, 0, ARI_WEIGHT));
    ariPercentB = round2(ARI_WEIGHT - ariPercentA);
  }

  const votesA = Math.max(0, Math.floor(match.chatVotesA || 0));
  const votesB = Math.max(0, Math.floor(match.chatVotesB || 0));
  const totalChat = votesA + votesB;

  const chatRawA = totalChat > 0 ? round2((votesA / totalChat) * 100) : 0;
  const chatRawB = totalChat > 0 ? round2((votesB / totalChat) * 100) : 0;
  const chatPercentA = totalChat > 0 ? round2((votesA / totalChat) * CHAT_WEIGHT) : 0;
  const chatPercentB = totalChat > 0 ? round2((votesB / totalChat) * CHAT_WEIGHT) : 0;

  const finalScoreA = round2(ariPercentA + chatPercentA);
  const finalScoreB = round2(ariPercentB + chatPercentB);

  const songA: SongScoreBreakdown = {
    ariRaw: ariPercentA,
    ariPercent: ariPercentA,
    chatRaw: chatRawA,
    chatPercent: chatPercentA,
    chatVoteCount: votesA,
    finalScore: finalScoreA,
  };

  const songB: SongScoreBreakdown = {
    ariRaw: ariPercentB,
    ariPercent: ariPercentB,
    chatRaw: chatRawB,
    chatPercent: chatPercentB,
    chatVoteCount: votesB,
    finalScore: finalScoreB,
  };

  const canDecide = match.ariPickDuel !== null || totalChat > 0;
  const winnerSlot = resolveWinnerSlot(
    songA.finalScore,
    songB.finalScore,
    canDecide,
    match.tieBreakerWinner,
  );

  return {
    mode: 'duel-1-2',
    ariWeight: ARI_WEIGHT,
    chatWeight: CHAT_WEIGHT,
    songA,
    songB,
    winnerSlot,
  };
}

/**
 * Calcula el desglose ponderado exacto (60% Ari / 40% Chat de Twitch) de un duelo.
 */
export function calculateMatchBreakdown(match: DuelMatch): MatchScoreBreakdown {
  if (match.scoringMode === 'duel-1-2') {
    return calculateDuelModeBreakdown(match);
  }
  return calculateRatingModeBreakdown(match);
}
