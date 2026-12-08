import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  extractNumericVote,
  normalizeTwitchChannel,
  parseIrcLine,
  TwitchIrcClient,
} from '../twitchIrc';

describe('normalizeTwitchChannel', () => {
  it('normaliza canal quitando #, espacios y mayúsculas', () => {
    expect(normalizeTwitchChannel('  #ImArixu  ')).toBe('imarixu');
    expect(normalizeTwitchChannel('##ARIXU_LIVE')).toBe('arixu_live');
  });

  it('usa imarixu por defecto si el canal está vacío', () => {
    expect(normalizeTwitchChannel('')).toBe('imarixu');
    expect(normalizeTwitchChannel('   ###  ')).toBe('imarixu');
  });
});

describe('parseIrcLine', () => {
  it('parsea PRIVMSG con tags IRCv3 completos de Twitch (color y display-name)', () => {
    const raw =
      '@badge-info=subscriber/12;badges=broadcaster/1;color=#FF4500;display-name=ImArixu;emotes=;id=abc-123 :imarixu!imarixu@imarixu.tmi.twitch.tv PRIVMSG #imarixu :9\r\n';

    const parsed = parseIrcLine(raw);

    expect(parsed).not.toBeNull();
    expect(parsed?.username).toBe('imarixu');
    expect(parsed?.displayName).toBe('ImArixu');
    expect(parsed?.color).toBe('#FF4500');
    expect(parsed?.channel).toBe('imarixu');
    expect(parsed?.message).toBe('9');
    expect(parsed?.tags['id']).toBe('abc-123');
  });

  it('parsea PRIVMSG sin bloque de tags usando username como displayName', () => {
    const raw = ':elfonavideno!elfonavideno@elfonavideno.tmi.twitch.tv PRIVMSG #imarixu :10';

    const parsed = parseIrcLine(raw);

    expect(parsed).toEqual({
      username: 'elfonavideno',
      displayName: 'elfonavideno',
      color: undefined,
      channel: 'imarixu',
      message: '10',
      tags: {},
    });
  });

  it('mantiene correctamente mensajes que contienen dos puntos (:) en el contenido', () => {
    const raw =
      '@color=#1E90FF;display-name=TurronFan :turronfan!turronfan@turronfan.tmi.twitch.tv PRIVMSG #imarixu :10: menuda joya navideña :D https://twitch.tv/imarixu';

    const parsed = parseIrcLine(raw);

    expect(parsed).not.toBeNull();
    expect(parsed?.displayName).toBe('TurronFan');
    expect(parsed?.color).toBe('#1E90FF');
    expect(parsed?.message).toBe('10: menuda joya navideña :D https://twitch.tv/imarixu');
  });

  it('limpia el envoltorio CTCP ACTION (/me) en mensajes de chat', () => {
    const raw =
      '@color=#DAA520;display-name=Copito :copito!copito@copito.tmi.twitch.tv PRIVMSG #imarixu :\u0001ACTION 8 temazo\u0001';

    const parsed = parseIrcLine(raw);
    expect(parsed?.message).toBe('8 temazo');
  });

  it('devuelve null para líneas no-PRIVMSG (PING, NOTICE, JOIN, ROOMSTATE, vacías)', () => {
    expect(parseIrcLine('PING :tmi.twitch.tv')).toBeNull();
    expect(parseIrcLine(':tmi.twitch.tv NOTICE * :Login authentication failed')).toBeNull();
    expect(
      parseIrcLine(':justinfan12345!justinfan12345@justinfan12345.tmi.twitch.tv JOIN #imarixu'),
    ).toBeNull();
    expect(
      parseIrcLine('@emote-only=0;followers-only=-1 :tmi.twitch.tv ROOMSTATE #imarixu'),
    ).toBeNull();
    expect(parseIrcLine('')).toBeNull();
    expect(parseIrcLine('   ')).toBeNull();
  });
});

describe('extractNumericVote — modo rating-1-10', () => {
  it('acepta enteros del 1 al 10 con espacios, prefijos y exclamaciones', () => {
    expect(extractNumericVote('1', 'rating-1-10')).toBe(1);
    expect(extractNumericVote('5', 'rating-1-10')).toBe(5);
    expect(extractNumericVote(' 10 ', 'rating-1-10')).toBe(10);
    expect(extractNumericVote('8!', 'rating-1-10')).toBe(8);
    expect(extractNumericVote('9!!!', 'rating-1-10')).toBe(9);
    expect(extractNumericVote('!voto 7', 'rating-1-10')).toBe(7);
    expect(extractNumericVote('voto: 6', 'rating-1-10')).toBe(6);
    expect(extractNumericVote('#4', 'rating-1-10')).toBe(4);
    expect(extractNumericVote('10/10', 'rating-1-10')).toBe(10);
  });

  it('acepta decimales con punto y coma entre 1 y 10', () => {
    expect(extractNumericVote('8.5', 'rating-1-10')).toBe(8.5);
    expect(extractNumericVote('8,5', 'rating-1-10')).toBe(8.5);
    expect(extractNumericVote('9.25!', 'rating-1-10')).toBe(9.25);
    expect(extractNumericVote('1.0', 'rating-1-10')).toBe(1);
    expect(extractNumericVote('10.0', 'rating-1-10')).toBe(10);
  });

  it('acepta mensajes que empiezan por un número claro seguido de comentario corto', () => {
    expect(extractNumericVote('10 temazo', 'rating-1-10')).toBe(10);
    expect(extractNumericVote('9 me encanta!!', 'rating-1-10')).toBe(9);
    expect(extractNumericVote('8,5 muy navideña', 'rating-1-10')).toBe(8.5);
    expect(extractNumericVote('7, no está mal', 'rating-1-10')).toBe(7);
  });

  it('rechaza números fuera de rango, negativos, texto sin número o cadenas ambiguas', () => {
    expect(extractNumericVote('0', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('0.9', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('10.5', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('11', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('100', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('2026', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('-5', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('!voto -8', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('hola chat feliz navidad', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('10x', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('1.2.3', 'rating-1-10')).toBeNull();
    expect(extractNumericVote('   ', 'rating-1-10')).toBeNull();
    expect(
      extractNumericVote(
        '8 esta canción me recuerda muchísimo a cuando era pequeño y poníamos el árbol en casa de mis abuelos',
        'rating-1-10',
      ),
    ).toBeNull();
  });
});

describe('extractNumericVote — modo duel-1-2', () => {
  it('acepta 1 y 2 en formatos habituales de chat', () => {
    expect(extractNumericVote('1', 'duel-1-2')).toBe(1);
    expect(extractNumericVote('2', 'duel-1-2')).toBe(2);
    expect(extractNumericVote(' 1 ', 'duel-1-2')).toBe(1);
    expect(extractNumericVote('!1', 'duel-1-2')).toBe(1);
    expect(extractNumericVote('#2', 'duel-1-2')).toBe(2);
    expect(extractNumericVote('voto 2', 'duel-1-2')).toBe(2);
    expect(extractNumericVote('!voto 1', 'duel-1-2')).toBe(1);
    expect(extractNumericVote('1!', 'duel-1-2')).toBe(1);
    expect(extractNumericVote('2 sin duda', 'duel-1-2')).toBe(2);
  });

  it('rechaza cualquier número distinto de 1 o 2, decimales y texto inválido', () => {
    expect(extractNumericVote('0', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('3', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('10', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('12', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('1.5', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('2,0', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('-1', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('1/2', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('1abc', 'duel-1-2')).toBeNull();
    expect(extractNumericVote('gana la primera', 'duel-1-2')).toBeNull();
  });
});

describe('TwitchIrcClient', () => {
  const originalWebSocket = globalThis.WebSocket;

  afterEach(() => {
    globalThis.WebSocket = originalWebSocket;
    vi.useRealTimers();
  });

  it('envía handshake anónimo justinfan, JOIN #imarixu, responde PING/PONG y emite mensajes', () => {
    const sent: string[] = [];
    let instance: MockWebSocket | null = null;

    class MockWebSocket {
      public static readonly CONNECTING = 0;
      public static readonly OPEN = 1;
      public static readonly CLOSING = 2;
      public static readonly CLOSED = 3;

      public readyState = MockWebSocket.CONNECTING;
      public onopen: (() => void) | null = null;
      public onmessage: ((ev: MessageEvent) => void) | null = null;
      public onerror: (() => void) | null = null;
      public onclose: (() => void) | null = null;

      constructor(public url: string) {
        instance = this;
      }

      send(data: string) {
        sent.push(data);
      }

      close() {
        this.readyState = MockWebSocket.CLOSED;
        this.onclose?.();
      }
    }

    globalThis.WebSocket = MockWebSocket as unknown as typeof WebSocket;

    const statuses: string[] = [];
    const messages: string[] = [];

    const client = new TwitchIrcClient({
      channel: 'imarixu',
      onStatusChange: (s) => statuses.push(s),
      onMessage: (m) => messages.push(`${m.displayName}:${m.message}`),
    });

    client.connect();
    expect(statuses).toEqual(['connecting']);
    expect(instance).not.toBeNull();

    // Simular apertura de socket
    instance!.readyState = MockWebSocket.OPEN;
    instance!.onopen?.();

    expect(statuses).toEqual(['connecting', 'connected']);
    expect(sent[0]).toBe('CAP REQ :twitch.tv/tags');
    expect(sent[1]).toBe('PASS SCHMOOPIIE');
    expect(sent[2]).toMatch(/^NICK justinfan\d{5}$/);
    expect(sent[3]).toBe('JOIN #imarixu');

    // Simular PING de Twitch
    instance!.onmessage?.({ data: 'PING :tmi.twitch.tv\r\n' } as MessageEvent);
    expect(sent[4]).toBe('PONG :tmi.twitch.tv');

    // Simular mensaje PRIVMSG
    instance!.onmessage?.({
      data: '@color=#F5C451;display-name=ArixuFan :arixufan!arixufan@arixufan.tmi.twitch.tv PRIVMSG #imarixu :9\r\n',
    } as MessageEvent);
    expect(messages).toEqual(['ArixuFan:9']);

    // Desconexión manual no reconecta
    client.disconnect();
    expect(statuses[statuses.length - 1]).toBe('disconnected');
  });
});
