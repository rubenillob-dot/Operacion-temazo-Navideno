import { describe, expect, it } from 'vitest';
import { createInitialSongs, DEFAULT_HALL_OF_FAME, INITIAL_SONGS } from '../../data/songs';
import type { GalaSong } from '../../types/gala';
import {
  advanceWinnerInBracket,
  calculateFinalScore,
  calculatePartialFinalScore,
  calculateStrictFinalScore,
  createBracketMatches,
  derivePodium,
  rankSongsForFinalPhase,
} from '../scoring';

function buildScoredCatalog(overrides: Partial<Record<number, Partial<GalaSong>>> = {}): GalaSong[] {
  return createInitialSongs().map((song) => {
    const baseScore = Number(((17 - song.numero) * 0.5).toFixed(1)); // 8.0 down to 0.5
    return {
      ...song,
      notaAri: baseScore,
      notaChat: baseScore,
      ...overrides[song.numero],
    };
  });
}

describe('calculateFinalScore (60% Ari + 40% Chat)', () => {
  it('calculates exact weighted average with integers and decimals', () => {
    expect(calculateFinalScore(8, 9)).toBe(8.4);
    expect(calculateFinalScore(8.5, 7.25)).toBe(8);
    expect(calculateFinalScore(10, 10)).toBe(10);
    expect(calculateFinalScore(0, 0)).toBe(0);
    expect(calculateFinalScore(9.3, 6.45)).toBe(8.16);
  });

  it('returns null only when both sides are null, and updates live when one side votes', () => {
    expect(calculateFinalScore(null, null)).toBeNull();
    expect(calculateFinalScore(8, null)).toBe(4.8);
    expect(calculateFinalScore(null, 10)).toBe(4);
    expect(calculatePartialFinalScore(null, null)).toBe(0);
  });

  it('enforces both scores in strict mode and clamps out-of-range inputs', () => {
    expect(calculateStrictFinalScore(8, null)).toBeNull();
    expect(calculateStrictFinalScore(null, 9)).toBeNull();
    expect(calculateStrictFinalScore(8.5, 7.25)).toBe(8);
    expect(calculateFinalScore(15, -3)).toBe(6); // clamped to 10*0.6 + 0*0.4
  });
});

describe('rankSongsForFinalPhase & Copa Villancico routing', () => {
  it('qualifies the top 8 songs by score and routes the remaining 8 to Copa Villancico', () => {
    const songs = buildScoredCatalog();
    const { qualified, eliminated } = rankSongsForFinalPhase(songs);

    expect(qualified).toHaveLength(8);
    expect(eliminated).toHaveLength(8);
    expect(qualified.map((s) => s.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(eliminated.map((s) => s.numero)).toEqual([9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it('prioritizes up to 2 unscored Magic Star songs and reserves Quarterfinal slots for top regular songs', () => {
    const songs = buildScoredCatalog({
      15: { notaAri: null, notaChat: null, paseDeOro: true },
      16: { notaAri: null, notaChat: null, paseDeOro: true },
    });

    const { qualified, eliminated } = rankSongsForFinalPhase(songs);

    // 2 Magic Stars (direct to Semis) + 4 regular songs (2 Quarterfinal duels) = 6 qualified
    expect(qualified).toHaveLength(6);
    expect(eliminated).toHaveLength(10);
    expect(qualified.slice(0, 2).map((s) => s.numero)).toEqual([15, 16]);
    expect(qualified.map((s) => s.numero)).toEqual([15, 16, 1, 2, 3, 4]);
    expect(eliminated.map((s) => s.numero)).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  });

  it('caps Magic Star direct-to-semis priority at 2 even if more songs have paseDeOro', () => {
    const songs = buildScoredCatalog({
      10: { notaAri: null, notaChat: null, paseDeOro: true },
      11: { notaAri: null, notaChat: null, paseDeOro: true },
      12: { notaAri: null, notaChat: null, paseDeOro: true },
      13: { notaAri: null, notaChat: null, paseDeOro: true },
    });

    const { qualified, eliminated } = rankSongsForFinalPhase(songs);
    expect(qualified).toHaveLength(6);
    expect(eliminated).toHaveLength(10);
    // First 2 stars by deterministic tie-break (#10, #11) take the 2 Magic Star spots; top 4 regular (#1..#4) take Quarterfinals
    expect(qualified.map((s) => s.numero)).toEqual([10, 11, 1, 2, 3, 4]);
  });

  it('handles 1 Magic Star by qualifying 7 songs (1 direct to Semi + 6 in 3 Quarterfinal duels)', () => {
    const songs = buildScoredCatalog({
      16: { notaAri: null, notaChat: null, paseDeOro: true },
    });

    const { qualified, eliminated } = rankSongsForFinalPhase(songs);
    expect(qualified).toHaveLength(7);
    expect(eliminated).toHaveLength(9);
    expect(qualified.map((s) => s.numero)).toEqual([16, 1, 2, 3, 4, 5, 6]);
  });
});

describe('Magic Star distributed Semifinal placement', () => {
  it('places 2 Magic Stars directly into opposite Semifinals (sem-1 & sem-2) and skips Quarterfinals', () => {
    const songs = buildScoredCatalog({
      15: { notaAri: null, notaChat: null, paseDeOro: true },
      16: { notaAri: null, notaChat: null, paseDeOro: true },
    });
    const { qualified, eliminated } = rankSongsForFinalPhase(songs);
    const goldenPassIds = qualified.filter((s) => s.paseDeOro).map((s) => s.id);

    let matches = createBracketMatches(
      qualified.map((s) => s.id),
      eliminated.map((s) => s.id),
      false,
      goldenPassIds,
    );

    const getMatch = (id: string) => matches.find((m) => m.id === id)!;

    // BYE branches in Cuartos (cua-1 -> sem-1, cua-3 -> sem-2)
    expect(getMatch('cua-1').isBye).toBe(true);
    expect(getMatch('cua-1').status).toBe('completed');
    expect(getMatch('cua-1').winnerId).toBe('song-15');
    expect(getMatch('cua-3').isBye).toBe(true);
    expect(getMatch('cua-3').status).toBe('completed');
    expect(getMatch('cua-3').winnerId).toBe('song-16');

    // Stars are already placed in opposite Semifinals!
    expect(getMatch('sem-1').songAId).toBe('song-15');
    expect(getMatch('sem-1').songBId).toBeNull();
    expect(getMatch('sem-1').status).toBe('pending');
    expect(getMatch('sem-2').songAId).toBe('song-16');
    expect(getMatch('sem-2').songBId).toBeNull();
    expect(getMatch('sem-2').status).toBe('pending');

    // Remaining 2 Quarterfinals are playable 1vs1 duels with the top 4 regular songs
    const cua2 = getMatch('cua-2');
    const cua4 = getMatch('cua-4');
    expect(cua2.isBye).toBe(false);
    expect(cua2.status).toBe('ready');
    expect(cua4.isBye).toBe(false);
    expect(cua4.status).toBe('ready');
    expect(new Set([cua2.songAId, cua2.songBId, cua4.songAId, cua4.songBId])).toEqual(
      new Set(['song-01', 'song-02', 'song-03', 'song-04']),
    );

    // Completing cua-2 unlocks sem-1 vs Magic Star #1 without touching sem-1.songAId
    matches = advanceWinnerInBracket(matches, 'cua-2', cua2.songAId!);
    expect(getMatch('sem-1').songAId).toBe('song-15');
    expect(getMatch('sem-1').songBId).toBe(cua2.songAId);
    expect(getMatch('sem-1').status).toBe('ready');

    // Trying to alter a BYE match is ignored
    const afterByeAttempt = advanceWinnerInBracket(matches, 'cua-1', 'song-01');
    expect(afterByeAttempt.find((m) => m.id === 'cua-1')?.winnerId).toBe('song-15');

    // Copa Villancico still fills all 4 Quarterfinals with 8 eliminated songs
    const copaQuarterIds = matches
      .filter((m) => m.round === 'copa-cuartos')
      .flatMap((m) => [m.songAId, m.songBId]);
    expect(copaQuarterIds).toHaveLength(8);
    expect(new Set(copaQuarterIds).size).toBe(8);
  });
});

describe('Bracket generation, propagation, downstream reset, and podium', () => {
  it('creates 14 matches (7 main + 7 Copa Villancico) with all 16 songs placed', () => {
    const songs = buildScoredCatalog();
    const { qualified, eliminated } = rankSongsForFinalPhase(songs);
    const qualifiedIds = qualified.map((s) => s.id);
    const eliminatedIds = eliminated.map((s) => s.id);

    const matches = createBracketMatches(qualifiedIds, eliminatedIds, false);
    expect(matches).toHaveLength(14);

    const mainMatches = matches.filter((m) => m.bracket === 'main');
    const copaMatches = matches.filter((m) => m.bracket === 'consolation');
    expect(mainMatches).toHaveLength(7);
    expect(copaMatches).toHaveLength(7);

    const mainQuarterIds = mainMatches
      .filter((m) => m.round === 'cuartos')
      .flatMap((m) => [m.songAId, m.songBId]);
    const copaQuarterIds = copaMatches
      .filter((m) => m.round === 'copa-cuartos')
      .flatMap((m) => [m.songAId, m.songBId]);

    expect(new Set(mainQuarterIds)).toEqual(new Set(qualifiedIds));
    expect(new Set(copaQuarterIds)).toEqual(new Set(eliminatedIds));
  });

  it('propagates winners from Cuartos -> Semis -> Final -> Champion and resets downstream on winner change', () => {
    const songs = buildScoredCatalog();
    const songsById = Object.fromEntries(songs.map((s) => [s.id, s]));
    const { qualified, eliminated } = rankSongsForFinalPhase(songs);

    let matches = createBracketMatches(
      qualified.map((s) => s.id),
      eliminated.map((s) => s.id),
      false,
    );

    const getMatch = (id: string) => matches.find((m) => m.id === id)!;

    // Quarterfinals winners (main)
    const cua1 = getMatch('cua-1');
    const cua2 = getMatch('cua-2');
    const cua3 = getMatch('cua-3');
    const cua4 = getMatch('cua-4');

    matches = advanceWinnerInBracket(matches, 'cua-1', cua1.songAId!);
    matches = advanceWinnerInBracket(matches, 'cua-2', cua2.songAId!);
    matches = advanceWinnerInBracket(matches, 'cua-3', cua3.songAId!);
    matches = advanceWinnerInBracket(matches, 'cua-4', cua4.songAId!);

    expect(getMatch('sem-1').songAId).toBe(cua1.songAId);
    expect(getMatch('sem-1').songBId).toBe(cua2.songAId);
    expect(getMatch('sem-1').status).toBe('ready');
    expect(getMatch('sem-2').status).toBe('ready');

    // Semifinals winners
    matches = advanceWinnerInBracket(matches, 'sem-1', cua1.songAId!);
    matches = advanceWinnerInBracket(matches, 'sem-2', cua3.songAId!);

    expect(getMatch('fin-1').songAId).toBe(cua1.songAId);
    expect(getMatch('fin-1').songBId).toBe(cua3.songAId);
    expect(getMatch('fin-1').status).toBe('ready');

    // Final winner
    matches = advanceWinnerInBracket(matches, 'fin-1', cua1.songAId!);
    expect(getMatch('fin-1').status).toBe('completed');
    expect(getMatch('fin-1').winnerId).toBe(cua1.songAId);
    expect(getMatch('fin-1').loserId).toBe(cua3.songAId);

    const podium = derivePodium(matches, songsById);
    expect(podium).not.toBeNull();
    expect(podium?.map((p) => p.rank)).toEqual([1, 2, 3]);
    expect(podium?.[0].songId).toBe(cua1.songAId);
    expect(podium?.[1].songId).toBe(cua3.songAId);

    // Changing an earlier quarterfinal winner resets dependent semi + final slots cleanly
    matches = advanceWinnerInBracket(matches, 'cua-1', cua1.songBId!);
    expect(getMatch('cua-1').winnerId).toBe(cua1.songBId);
    expect(getMatch('sem-1').songAId).toBe(cua1.songBId);
    expect(getMatch('sem-1').winnerId).toBeNull();
    expect(getMatch('sem-1').status).toBe('ready');
    expect(getMatch('fin-1').songAId).toBeNull();
    expect(getMatch('fin-1').songBId).toBe(cua3.songAId); // untouched sibling branch!
    expect(getMatch('fin-1').winnerId).toBeNull();
    expect(getMatch('fin-1').status).toBe('pending');
    expect(derivePodium(matches, songsById)).toBeNull();
  });

  it('uses Copa Villancico champion for 3rd place when semifinal losers tie on final score', () => {
    const songs = buildScoredCatalog({
      3: { notaAri: 7.0, notaChat: 7.0 },
      4: { notaAri: 7.0, notaChat: 7.0 },
    });
    const songsById = Object.fromEntries(songs.map((s) => [s.id, s]));
    const { qualified, eliminated } = rankSongsForFinalPhase(songs);

    let matches = createBracketMatches(
      qualified.map((s) => s.id),
      eliminated.map((s) => s.id),
      false,
    );
    const getMatch = (id: string) => matches.find((m) => m.id === id)!;

    // Complete main bracket so songs 3 and 4 lose in semis
    matches = advanceWinnerInBracket(matches, 'cua-1', getMatch('cua-1').songAId!); // #1
    matches = advanceWinnerInBracket(matches, 'cua-2', getMatch('cua-2').songAId!); // #4
    matches = advanceWinnerInBracket(matches, 'cua-3', getMatch('cua-3').songAId!); // #2
    matches = advanceWinnerInBracket(matches, 'cua-4', getMatch('cua-4').songAId!); // #3
    matches = advanceWinnerInBracket(matches, 'sem-1', getMatch('sem-1').songAId!); // #1 beats #4
    matches = advanceWinnerInBracket(matches, 'sem-2', getMatch('sem-2').songAId!); // #2 beats #3
    matches = advanceWinnerInBracket(matches, 'fin-1', getMatch('fin-1').songAId!); // #1 wins final

    // Complete Copa Villancico bracket
    matches = advanceWinnerInBracket(matches, 'copa-cua-1', getMatch('copa-cua-1').songAId!);
    matches = advanceWinnerInBracket(matches, 'copa-cua-2', getMatch('copa-cua-2').songAId!);
    matches = advanceWinnerInBracket(matches, 'copa-cua-3', getMatch('copa-cua-3').songAId!);
    matches = advanceWinnerInBracket(matches, 'copa-cua-4', getMatch('copa-cua-4').songAId!);
    matches = advanceWinnerInBracket(matches, 'copa-sem-1', getMatch('copa-sem-1').songAId!);
    matches = advanceWinnerInBracket(matches, 'copa-sem-2', getMatch('copa-sem-2').songAId!);
    const copaWinnerId = getMatch('copa-fin-1').songAId!;
    matches = advanceWinnerInBracket(matches, 'copa-fin-1', copaWinnerId);

    const podium = derivePodium(matches, songsById);
    expect(podium?.[2].songId).toBe(copaWinnerId);
  });
});

describe('Initial 16-song catalog integrity', () => {
  it('returns 16 hidden songs with valid relative cover & audio paths and isolated clones', () => {
    const songsA = createInitialSongs();
    const songsB = createInitialSongs();

    expect(INITIAL_SONGS).toHaveLength(16);
    expect(songsA).toHaveLength(16);
    expect(DEFAULT_HALL_OF_FAME).toHaveLength(3);

    songsA[0].notaAri = 9.5;
    expect(songsB[0].notaAri).toBeNull();

    songsB.forEach((song, index) => {
      const expectedNum = index + 1;
      const padded = String(expectedNum).padStart(2, '0');

      expect(song.id).toBe(`song-${padded}`);
      expect(song.numero).toBe(expectedNum);
      expect(song.revealStage).toBe(0);
      expect(song.notaAri).toBeNull();
      expect(song.notaChat).toBeNull();
      expect(song.votosChat).toBe(0);
      expect(song.paseDeOro).toBe(false);
      expect(song.caratula).toMatch(
        new RegExp(`^\\./assets/imagen/cover-${padded}\\.(svg|png|jpe?g|webp)$`),
      );
      expect(song.audio).toBe(`./assets/musica/cancion-${padded}.mp3`);
      expect(song.letra.length).toBeGreaterThan(80);
      expect(song.pista.length).toBeGreaterThan(15);
    });

    expect(new Set(songsB.map((song) => song.accent)).size).toBe(16);
  });
});
