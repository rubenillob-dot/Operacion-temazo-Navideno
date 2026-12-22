import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_TWITCH_CHANNEL,
  extractChatVote,
  normalizeTwitchChannel,
  parseIrcPrivmsg,
} from '../twitchIrc';
import {
  clearAllChatStars,
  FESTIVE_STAR_PALETTE,
  getChatStarsSnapshot,
  MAX_CONCURRENT_STARS,
  spawnChatStar,
} from '../chatStarsStore';
import {
  createVoteLedger,
  recordUniqueVote,
  snapshotLedger,
} from '../../hooks/useTwitchVoting';

describe('normalizeTwitchChannel', () => {
  it('normalizes hashes, whitespace, uppercase, and falls back to imarixu', () => {
    expect(DEFAULT_TWITCH_CHANNEL).toBe('imarixu');
    expect(normalizeTwitchChannel('#ImArixu')).toBe('imarixu');
    expect(normalizeTwitchChannel('  ##Mi_Canal_24  ')).toBe('mi_canal_24');
    expect(normalizeTwitchChannel('   ###  ')).toBe('imarixu');
  });
});

describe('extractChatVote — rating-0-10 mode', () => {
  it('accepts integers from 0 to 10 inclusive', () => {
    expect(extractChatVote('0', 'rating-0-10')).toBe(0);
    expect(extractChatVote('1', 'rating-0-10')).toBe(1);
    expect(extractChatVote('8', 'rating-0-10')).toBe(8);
    expect(extractChatVote('10', 'rating-0-10')).toBe(10);
  });

  it('accepts both dot and comma decimals and rounds cleanly to 2 decimal places', () => {
    expect(extractChatVote('8.5', 'rating-0-10')).toBe(8.5);
    expect(extractChatVote('8,5', 'rating-0-10')).toBe(8.5);
    expect(extractChatVote('9,25', 'rating-0-10')).toBe(9.25);
    expect(extractChatVote('0,5', 'rating-0-10')).toBe(0.5);
    expect(extractChatVote('10,0', 'rating-0-10')).toBe(10);
    expect(extractChatVote('9.256', 'rating-0-10')).toBe(9.26);
  });

  it('accepts prefixes, short festive flair, and /10 notation', () => {
    expect(extractChatVote('8,5 temazo!', 'rating-0-10')).toBe(8.5);
    expect(extractChatVote('9,25 temazo!', 'rating-0-10')).toBe(9.25);
    expect(extractChatVote('!voto 7,5', 'rating-0-10')).toBe(7.5);
    expect(extractChatVote('#9', 'rating-0-10')).toBe(9);
    expect(extractChatVote('8/10 brutal', 'rating-0-10')).toBe(8);
    expect(extractChatVote('10 🎄', 'rating-0-10')).toBe(10);
  });

  it('rejects out-of-range numbers, negatives, timestamps, URLs, and digit-attached words', () => {
    expect(extractChatVote('11', 'rating-0-10')).toBeNull();
    expect(extractChatVote('10.01', 'rating-0-10')).toBeNull();
    expect(extractChatVote('100', 'rating-0-10')).toBeNull();
    expect(extractChatVote('-1', 'rating-0-10')).toBeNull();
    expect(extractChatVote('!voto -0.5', 'rating-0-10')).toBeNull();
    expect(extractChatVote('1:30', 'rating-0-10')).toBeNull();
    expect(extractChatVote('02:45', 'rating-0-10')).toBeNull();
    expect(extractChatVote('https://twitch.tv/imarixu', 'rating-0-10')).toBeNull();
    expect(extractChatVote('8 https://example.com', 'rating-0-10')).toBeNull();
    expect(extractChatVote('song2', 'rating-0-10')).toBeNull();
    expect(extractChatVote('2pac', 'rating-0-10')).toBeNull();
    expect(extractChatVote('8k', 'rating-0-10')).toBeNull();
    expect(extractChatVote('100%', 'rating-0-10')).toBeNull();
    expect(extractChatVote('1.2.3', 'rating-0-10')).toBeNull();
    expect(extractChatVote('hola 8', 'rating-0-10')).toBeNull();
  });
});

describe('extractChatVote — duel-1-2 mode', () => {
  it('accepts only 1 or 2 with optional prefix or short flair', () => {
    expect(extractChatVote('1', 'duel-1-2')).toBe(1);
    expect(extractChatVote('2', 'duel-1-2')).toBe(2);
    expect(extractChatVote('2!', 'duel-1-2')).toBe(2);
    expect(extractChatVote('1 sin duda', 'duel-1-2')).toBe(1);
    expect(extractChatVote('!voto 2', 'duel-1-2')).toBe(2);
    expect(extractChatVote('#1', 'duel-1-2')).toBe(1);
  });

  it('rejects 0, 3+, decimals, negatives, timestamps, and attached letters', () => {
    expect(extractChatVote('0', 'duel-1-2')).toBeNull();
    expect(extractChatVote('3', 'duel-1-2')).toBeNull();
    expect(extractChatVote('10', 'duel-1-2')).toBeNull();
    expect(extractChatVote('-1', 'duel-1-2')).toBeNull();
    expect(extractChatVote('1.5', 'duel-1-2')).toBeNull();
    expect(extractChatVote('2,0', 'duel-1-2')).toBeNull();
    expect(extractChatVote('1:30', 'duel-1-2')).toBeNull();
    expect(extractChatVote('1st', 'duel-1-2')).toBeNull();
  });
});

describe('parseIrcPrivmsg', () => {
  it('parses IRCv3 PRIVMSG tags including display-name, color, and message', () => {
    const raw =
      '@badge-info=;badges=broadcaster/1;color=#FF69B4;display-name=ImArixu;id=abc-123 :imarixu!imarixu@imarixu.tmi.twitch.tv PRIVMSG #imarixu :9,5 temazo: me encanta!';
    const parsed = parseIrcPrivmsg(raw);

    expect(parsed).not.toBeNull();
    expect(parsed?.username).toBe('imarixu');
    expect(parsed?.displayName).toBe('ImArixu');
    expect(parsed?.color).toBe('#FF69B4');
    expect(parsed?.channel).toBe('imarixu');
    expect(parsed?.message).toBe('9,5 temazo: me encanta!');
  });

  it('falls back to username when display-name is empty and omits empty color', () => {
    const raw = '@color=;display-name= :elfo_chat!elfo_chat@elfo_chat.tmi.twitch.tv PRIVMSG #imarixu :8.5';
    const parsed = parseIrcPrivmsg(raw);

    expect(parsed).toMatchObject({
      username: 'elfo_chat',
      displayName: 'elfo_chat',
      color: undefined,
      channel: 'imarixu',
      message: '8.5',
    });
  });

  it('returns null for non-PRIVMSG IRC protocol lines', () => {
    expect(parseIrcPrivmsg('PING :tmi.twitch.tv')).toBeNull();
    expect(parseIrcPrivmsg(':tmi.twitch.tv 001 justinfan12345 :Welcome, GLHF!')).toBeNull();
    expect(parseIrcPrivmsg(':justinfan12345!justinfan12345@justinfan12345.tmi.twitch.tv JOIN #imarixu')).toBeNull();
    expect(parseIrcPrivmsg('')).toBeNull();
  });
});

describe('chatStarsStore', () => {
  afterEach(() => {
    clearAllChatStars();
    vi.useRealTimers();
  });

  it('spawns stars within expected viewport, size, duration, and palette bounds', () => {
    const star = spawnChatStar(9.5, 'NieveMusical');
    const stars = getChatStarsSnapshot();

    expect(stars).toHaveLength(1);
    expect(star.value).toBe(9.5);
    expect(star.username).toBe('NieveMusical');
    expect(star.x).toBeGreaterThanOrEqual(6);
    expect(star.x).toBeLessThanOrEqual(94);
    expect(star.y).toBeGreaterThanOrEqual(10);
    expect(star.y).toBeLessThanOrEqual(88);
    expect(star.size).toBeGreaterThanOrEqual(58);
    expect(star.size).toBeLessThanOrEqual(82);
    expect(star.durationMs).toBeGreaterThanOrEqual(2200);
    expect(star.durationMs).toBeLessThanOrEqual(3000);
    expect(FESTIVE_STAR_PALETTE.map((p) => p.color)).toContain(star.color);
  });

  it('strictly enforces MAX_CONCURRENT_STARS by evicting the oldest stars', () => {
    expect(MAX_CONCURRENT_STARS).toBe(32);

    for (let i = 1; i <= MAX_CONCURRENT_STARS + 10; i += 1) {
      spawnChatStar(8, `Viewer${i}`);
    }

    const stars = getChatStarsSnapshot();
    expect(stars).toHaveLength(MAX_CONCURRENT_STARS);
    expect(stars[0].username).toBe('Viewer11');
    expect(stars[stars.length - 1].username).toBe(`Viewer${MAX_CONCURRENT_STARS + 10}`);
  });

  it('auto-removes stars after their animation duration and clears cleanly', () => {
    vi.useFakeTimers();

    spawnChatStar(10, 'EstrellaFugaz');
    expect(getChatStarsSnapshot()).toHaveLength(1);

    vi.advanceTimersByTime(3200);
    expect(getChatStarsSnapshot()).toHaveLength(0);

    spawnChatStar(7.5, 'ElfoDelChat');
    spawnChatStar(9, 'RenoEstelar');
    expect(getChatStarsSnapshot()).toHaveLength(2);

    clearAllChatStars();
    expect(getChatStarsSnapshot()).toHaveLength(0);
  });
});

describe('VoteLedger — 1 vote per user per song/round', () => {
  it('accepts only the first vote per user (case-insensitive) in rating-0-10 mode and ignores repeats', () => {
    const ledger = createVoteLedger('rating-0-10');

    expect(recordUniqueVote(ledger, 'rubencillo_04', 7)).toBe(true);
    expect(recordUniqueVote(ledger, 'rubencillo_04', 6)).toBe(false);
    expect(recordUniqueVote(ledger, 'Rubencillo_04', 2)).toBe(false);
    expect(recordUniqueVote(ledger, '  rubencillo_04  ', 10)).toBe(false);

    expect(snapshotLedger(ledger)).toEqual({
      totalVotes: 1,
      average: 7,
      votesFor1: 0,
      votesFor2: 0,
      percent1: 0,
      percent2: 0,
    });

    expect(recordUniqueVote(ledger, 'Raquelvete', 9)).toBe(true);
    expect(snapshotLedger(ledger)).toMatchObject({
      totalVotes: 2,
      average: 8,
    });
  });

  it('locks the first vote per user in duel-1-2 mode without allowing vote switching', () => {
    const ledger = createVoteLedger('duel-1-2');

    expect(recordUniqueVote(ledger, 'Adri_Sandok', 1)).toBe(true);
    expect(recordUniqueVote(ledger, 'adri_sandok', 2)).toBe(false);
    expect(recordUniqueVote(ledger, 'Raquelvete', 2)).toBe(true);
    expect(recordUniqueVote(ledger, 'Raquelvete', 1)).toBe(false);

    expect(snapshotLedger(ledger)).toEqual({
      totalVotes: 2,
      average: 1.5,
      votesFor1: 1,
      votesFor2: 1,
      percent1: 50,
      percent2: 50,
    });
  });
});
