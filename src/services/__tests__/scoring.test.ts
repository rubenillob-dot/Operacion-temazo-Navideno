import { describe, expect, it } from 'vitest';
import type { DuelMatch } from '../../types/tournament';
import {
  ARI_WEIGHT,
  CHAT_WEIGHT,
  calculateMatchBreakdown,
  clamp,
  formatPercent,
  formatRating10,
  round2,
} from '../scoring';

function createBaseMatch(overrides: Partial<DuelMatch> = {}): DuelMatch {
  return {
    id: 'oct-1',
    bracket: 'main',
    round: 'octavos',
    roundLabel: 'Octavos 1vs1 (16 → 8)',
    matchNumber: 1,
    songAId: 'song-01',
    songBId: 'song-02',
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
    status: 'ready',
    tieBreakerWinner: null,
    ...overrides,
  };
}

describe('scoring helpers', () => {
  it('mantiene constantes de ponderación exactas 60/40', () => {
    expect(ARI_WEIGHT).toBe(60);
    expect(CHAT_WEIGHT).toBe(40);
  });

  it('redondea, acota y formatea correctamente', () => {
    expect(round2(84.126)).toBe(84.13);
    expect(round2(-0)).toBe(0);
    expect(clamp(12, 0, 10)).toBe(10);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(formatPercent(84)).toBe('84.0%');
    expect(formatPercent(33.333, 2)).toBe('33.33%');
    expect(formatRating10(8.5)).toBe('8.5');
    expect(formatRating10(null)).toBe('—');
  });
});

describe('calculateMatchBreakdown — modo rating-1-10 (60% Ari / 40% Chat)', () => {
  it('calcula exactamente 60/40 (Ari 8 + Chat 9 => 48% + 36% = 84%)', () => {
    const match = createBaseMatch({
      scoringMode: 'rating-1-10',
      ariScoreA: 8,
      chatAvgA: 9,
      chatVotesA: 42,
      ariScoreB: 7,
      chatAvgB: 8,
      chatVotesB: 38,
    });

    const result = calculateMatchBreakdown(match);

    expect(result.mode).toBe('rating-1-10');
    expect(result.ariWeight).toBe(60);
    expect(result.chatWeight).toBe(40);

    expect(result.songA).toEqual({
      ariRaw: 8,
      ariPercent: 48,
      chatRaw: 9,
      chatPercent: 36,
      chatVoteCount: 42,
      finalScore: 84,
    });

    expect(result.songB).toEqual({
      ariRaw: 7,
      ariPercent: 42,
      chatRaw: 8,
      chatPercent: 32,
      chatVoteCount: 38,
      finalScore: 74,
    });

    expect(result.winnerSlot).toBe('A');
  });

  it('permite que el Chat (40%) dé la vuelta a un duelo reñido donde Ari prefería la otra canción', () => {
    // Canción A: Ari 8.0 (48%) + Chat 5.5 (22%) = 70%
    // Canción B: Ari 7.5 (45%) + Chat 9.5 (38%) = 83% -> B remonta gracias al chat
    const match = createBaseMatch({
      scoringMode: 'rating-1-10',
      ariScoreA: 8,
      chatAvgA: 5.5,
      chatVotesA: 60,
      ariScoreB: 7.5,
      chatAvgB: 9.5,
      chatVotesB: 65,
    });

    const result = calculateMatchBreakdown(match);

    expect(result.songA.ariPercent).toBe(48);
    expect(result.songA.chatPercent).toBe(22);
    expect(result.songA.finalScore).toBe(70);

    expect(result.songB.ariPercent).toBe(45);
    expect(result.songB.chatPercent).toBe(38);
    expect(result.songB.finalScore).toBe(83);

    expect(result.winnerSlot).toBe('B');
  });

  it('detecta empate exacto y lo resuelve cuando existe tieBreakerWinner', () => {
    // A: Ari 8 (48%) + Chat 7 (28%) = 76%
    // B: Ari 7 (42%) + Chat 8.5 (34%) = 76%
    const tiedMatch = createBaseMatch({
      scoringMode: 'rating-1-10',
      ariScoreA: 8,
      chatAvgA: 7,
      ariScoreB: 7,
      chatAvgB: 8.5,
    });

    const tieResult = calculateMatchBreakdown(tiedMatch);
    expect(tieResult.songA.finalScore).toBe(76);
    expect(tieResult.songB.finalScore).toBe(76);
    expect(tieResult.winnerSlot).toBe('tie');

    const resolvedMatch = createBaseMatch({
      ...tiedMatch,
      tieBreakerWinner: 'B',
    });
    const resolvedResult = calculateMatchBreakdown(resolvedMatch);
    expect(resolvedResult.winnerSlot).toBe('B');
  });

  it('devuelve winnerSlot null si falta puntuar alguna de las dos canciones', () => {
    const matchOnlyA = createBaseMatch({
      ariScoreA: 9,
      chatAvgA: 8,
      ariScoreB: null,
      chatAvgB: null,
    });
    expect(calculateMatchBreakdown(matchOnlyA).winnerSlot).toBeNull();

    const emptyMatch = createBaseMatch();
    expect(calculateMatchBreakdown(emptyMatch).winnerSlot).toBeNull();
  });

  it('aplica clamping a puntuaciones fuera de rango [0..10]', () => {
    const match = createBaseMatch({
      ariScoreA: 15,
      chatAvgA: 12.5,
      chatVotesA: -5,
      ariScoreB: -4,
      chatAvgB: -1,
      chatVotesB: 10,
    });

    const result = calculateMatchBreakdown(match);

    expect(result.songA.ariRaw).toBe(10);
    expect(result.songA.ariPercent).toBe(60);
    expect(result.songA.chatRaw).toBe(10);
    expect(result.songA.chatPercent).toBe(40);
    expect(result.songA.chatVoteCount).toBe(0);
    expect(result.songA.finalScore).toBe(100);

    expect(result.songB.ariRaw).toBe(0);
    expect(result.songB.ariPercent).toBe(0);
    expect(result.songB.chatRaw).toBe(0);
    expect(result.songB.chatPercent).toBe(0);
    expect(result.songB.finalScore).toBe(0);
    expect(result.winnerSlot).toBe('A');
  });
});

describe('calculateMatchBreakdown — modo duel-1-2 (60% Ari / 40% Chat)', () => {
  it('Ari elige A (60%) y chat vota 25% A / 75% B (10% vs 30%) => A gana 70% vs 30%', () => {
    const match = createBaseMatch({
      scoringMode: 'duel-1-2',
      ariPickDuel: 'A',
      chatVotesA: 25,
      chatVotesB: 75,
    });

    const result = calculateMatchBreakdown(match);

    expect(result.mode).toBe('duel-1-2');
    expect(result.songA).toEqual({
      ariRaw: 60,
      ariPercent: 60,
      chatRaw: 25,
      chatPercent: 10,
      chatVoteCount: 25,
      finalScore: 70,
    });
    expect(result.songB).toEqual({
      ariRaw: 0,
      ariPercent: 0,
      chatRaw: 75,
      chatPercent: 30,
      chatVoteCount: 75,
      finalScore: 30,
    });
    expect(round2(result.songA.finalScore + result.songB.finalScore)).toBe(100);
    expect(result.winnerSlot).toBe('A');
  });

  it('en modo split de Ari (30%/30%) el chat decide al ganador', () => {
    const match = createBaseMatch({
      scoringMode: 'duel-1-2',
      ariPickDuel: 'split',
      ariSplitA: 30,
      chatVotesA: 40,
      chatVotesB: 60,
    });

    const result = calculateMatchBreakdown(match);

    expect(result.songA.ariPercent).toBe(30);
    expect(result.songA.chatRaw).toBe(40);
    expect(result.songA.chatPercent).toBe(16);
    expect(result.songA.finalScore).toBe(46);

    expect(result.songB.ariPercent).toBe(30);
    expect(result.songB.chatRaw).toBe(60);
    expect(result.songB.chatPercent).toBe(24);
    expect(result.songB.finalScore).toBe(54);

    expect(result.winnerSlot).toBe('B');
  });

  it('maneja correctamente el caso sin votos del chat todavía', () => {
    const matchAriOnly = createBaseMatch({
      scoringMode: 'duel-1-2',
      ariPickDuel: 'B',
      chatVotesA: 0,
      chatVotesB: 0,
    });

    const resAriOnly = calculateMatchBreakdown(matchAriOnly);
    expect(resAriOnly.songA.ariPercent).toBe(0);
    expect(resAriOnly.songA.chatPercent).toBe(0);
    expect(resAriOnly.songA.finalScore).toBe(0);
    expect(resAriOnly.songB.ariPercent).toBe(60);
    expect(resAriOnly.songB.chatPercent).toBe(0);
    expect(resAriOnly.songB.finalScore).toBe(60);
    expect(resAriOnly.winnerSlot).toBe('B');

    const matchEmpty = createBaseMatch({
      scoringMode: 'duel-1-2',
      ariPickDuel: null,
      chatVotesA: 0,
      chatVotesB: 0,
    });
    expect(calculateMatchBreakdown(matchEmpty).winnerSlot).toBeNull();
  });

  it('acota ariSplitA al rango [0..60] y soporta empate + desempate en duel-1-2', () => {
    const clampedMatch = createBaseMatch({
      scoringMode: 'duel-1-2',
      ariPickDuel: 'split',
      ariSplitA: 90,
      chatVotesA: 0,
      chatVotesB: 100,
    });
    const clampedRes = calculateMatchBreakdown(clampedMatch);
    expect(clampedRes.songA.ariPercent).toBe(60);
    expect(clampedRes.songB.ariPercent).toBe(0);
    expect(clampedRes.songA.finalScore).toBe(60);
    expect(clampedRes.songB.finalScore).toBe(40);

    const tiedDuel = createBaseMatch({
      scoringMode: 'duel-1-2',
      ariPickDuel: 'split',
      ariSplitA: 30,
      chatVotesA: 50,
      chatVotesB: 50,
    });
    expect(calculateMatchBreakdown(tiedDuel).winnerSlot).toBe('tie');

    const brokenTieDuel = createBaseMatch({
      ...tiedDuel,
      tieBreakerWinner: 'A',
    });
    expect(calculateMatchBreakdown(brokenTieDuel).winnerSlot).toBe('A');
  });
});
