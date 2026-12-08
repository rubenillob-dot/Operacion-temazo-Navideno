import type { TwitchConnectionStatus, VotingMode } from '../types/gala';

/** Mensaje PRIVMSG estructurado y parseado desde Twitch IRCv3. */
export interface ParsedIrcPrivmsg {
  username: string;
  displayName: string;
  color?: string;
  channel: string;
  message: string;
  tags: Record<string, string>;
}

/** Opciones de configuración para el cliente anónimo de Twitch IRC. */
export interface TwitchIrcClientOptions {
  channel?: string;
  url?: string;
  maxReconnectAttempts?: number;
  baseReconnectDelayMs?: number;
  maxReconnectDelayMs?: number;
  onStatusChange?: (status: TwitchConnectionStatus, errorMessage?: string) => void;
  onMessage?: (msg: ParsedIrcPrivmsg) => void;
}

export const DEFAULT_TWITCH_CHANNEL = 'imarixu';
export const TWITCH_IRC_WS_URL = 'wss://irc-ws.chat.twitch.tv:443';

/**
 * Normaliza un nombre de canal de Twitch eliminando `#`, espacios y caracteres inválidos.
 * Si queda vacío, usa el canal por defecto (`imarixu`).
 */
export function normalizeTwitchChannel(channel: string): string {
  const cleaned = channel
    .trim()
    .replace(/^#+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .toLowerCase();
  return cleaned || DEFAULT_TWITCH_CHANNEL;
}

/** Desescapa valores de tags según la especificación IRCv3. */
function unescapeIrcTagValue(value: string): string {
  return value.replace(/\\([:\\srn])/g, (_match, char: string) => {
    switch (char) {
      case ':':
        return ';';
      case 's':
        return ' ';
      case 'r':
        return '\r';
      case 'n':
        return '\n';
      case '\\':
        return '\\';
      default:
        return char;
    }
  });
}

/** Parsea el bloque inicial de tags IRCv3 (`@k1=v1;k2=v2`). */
function parseIrcTags(rawTagBlock: string): Record<string, string> {
  const tags: Record<string, string> = {};
  const entries = rawTagBlock.split(';');

  for (const entry of entries) {
    if (!entry) continue;
    const eqIndex = entry.indexOf('=');
    if (eqIndex === -1) {
      tags[entry] = '';
    } else {
      const key = entry.slice(0, eqIndex);
      const val = entry.slice(eqIndex + 1);
      tags[key] = unescapeIrcTagValue(val);
    }
  }

  return tags;
}

/**
 * Parsea una línea cruda de Twitch IRCv3 y extrae un `PRIVMSG` estructurado
 * con `display-name`, `color`, `username`, `channel` y `message`.
 * Devuelve `null` para líneas no-PRIVMSG (`PING`, `NOTICE`, `JOIN`, `ROOMSTATE`, etc.)
 * o líneas malformadas.
 */
export function parseIrcPrivmsg(rawLine: string): ParsedIrcPrivmsg | null {
  if (!rawLine) return null;

  const line = rawLine.replace(/\r?\n$/, '').replace(/\r$/, '');
  if (!line) return null;

  let cursor = 0;
  let tags: Record<string, string> = {};

  // 1. Bloque opcional de tags IRCv3 (@key=value;...)
  if (line.startsWith('@')) {
    const spaceIdx = line.indexOf(' ');
    if (spaceIdx === -1) return null;
    tags = parseIrcTags(line.slice(1, spaceIdx));
    cursor = spaceIdx + 1;
  }

  while (cursor < line.length && line[cursor] === ' ') {
    cursor += 1;
  }

  // 2. Prefijo del emisor (:user!user@user.tmi.twitch.tv)
  if (line[cursor] !== ':') return null;
  const prefixEnd = line.indexOf(' ', cursor);
  if (prefixEnd === -1) return null;

  const prefix = line.slice(cursor + 1, prefixEnd);
  cursor = prefixEnd + 1;

  while (cursor < line.length && line[cursor] === ' ') {
    cursor += 1;
  }

  // 3. Comando IRC (solo procesamos PRIVMSG)
  const commandEnd = line.indexOf(' ', cursor);
  if (commandEnd === -1) return null;

  const command = line.slice(cursor, commandEnd).toUpperCase();
  if (command !== 'PRIVMSG') return null;

  cursor = commandEnd + 1;
  while (cursor < line.length && line[cursor] === ' ') {
    cursor += 1;
  }

  // 4. Canal (#imarixu)
  const channelEnd = line.indexOf(' ', cursor);
  if (channelEnd === -1) return null;

  const rawChannel = line.slice(cursor, channelEnd);
  if (!rawChannel.startsWith('#')) return null;
  const channel = rawChannel.slice(1).toLowerCase();

  cursor = channelEnd + 1;
  while (cursor < line.length && line[cursor] === ' ') {
    cursor += 1;
  }

  // 5. Mensaje (comienza por `:` y puede contener `:` en su interior)
  if (line[cursor] !== ':') return null;
  let message = line.slice(cursor + 1);

  // Limpiar formato CTCP ACTION (`/me ...`)
  if (message.startsWith('\u0001ACTION ') && message.endsWith('\u0001')) {
    message = message.slice(8, -1);
  }

  const bangIdx = prefix.indexOf('!');
  const username = (bangIdx !== -1 ? prefix.slice(0, bangIdx) : prefix).toLowerCase();
  if (!username) return null;

  const rawDisplayName = tags['display-name']?.trim();
  const displayName = rawDisplayName || username;
  const rawColor = tags['color']?.trim();
  const color = rawColor || undefined;

  return {
    username,
    displayName,
    color,
    channel,
    message,
    tags,
  };
}

/** Caracteres invisibles que inyectan extensiones de Twitch (7TV/Chatterino) contra spam. */
const INVISIBLE_CHAT_CHARS = /[\u200B-\u200D\uFEFF\u034F\u{E0000}-\u{E007F}]/gu;

/** Detecta URLs o dominios para evitar falsos positivos con números en enlaces. */
const URL_PATTERN = /(?:https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|tv|net|org|gg|es|io)\b)/i;

/**
 * Extrae un voto numérico válido desde un mensaje de chat según el modo activo:
 * - `'rating-0-10'`: números entre `0` y `10` inclusive, aceptando separador decimal `.` o `,`
 *   (ej. `"8"`, `"8.5"`, `"8,5"`, `"0"`, `"10"`, `"9,25 temazo!"`, `"!voto 7,5"`, `"8/10"`).
 *   Redondea limpiamente a 2 decimales y rechaza negativos, > 10, URLs, timestamps (`1:30`)
 *   y palabras pegadas a dígitos (`song2`, `8k`, `100%`).
 * - `'duel-1-2'`: acepta exclusivamente los enteros `1` o `2` (ej. `"1"`, `"2!"`, `"1 sin duda"`, `"!voto 2"`).
 */
export function extractChatVote(message: string, mode: VotingMode): number | null {
  if (!message) return null;

  const normalized = message.replace(INVISIBLE_CHAT_CHARS, ' ').trim();
  if (!normalized) return null;

  // Rechazar URLs
  if (URL_PATTERN.test(normalized)) {
    return null;
  }

  // Rechazar negativos explícitos (-1, -0.5, - 5)
  if (/^-\s*\d/.test(normalized)) {
    return null;
  }

  // Eliminar prefijos habituales (!voto, voto, nota, score, #, !, +, ¡, ¿, (, [)
  const withoutPrefix = normalized
    .replace(
      /^(?:!?(?:voto|vote|nota|score|punto|puntos|puntuacion|puntuación)\s*[:=]?\s*)/i,
      '',
    )
    .replace(/^[!#+¿¡(\[]+\s*/, '')
    .trim();

  if (!withoutPrefix) return null;

  // Volver a rechazar negativos tras quitar prefijo (ej. "!voto -1")
  if (/^-\s*\d/.test(withoutPrefix)) {
    return null;
  }

  // Capturar número inicial (entero o decimal con punto o coma)
  const match = withoutPrefix.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  if (!match) return null;

  const numToken = match[1];
  const trailing = match[2] ?? '';

  if (trailing.length > 0) {
    // Rechazar letras, dígitos, guiones bajos o porcentaje pegados al número (ej. "2pac", "8k", "10x", "100%")
    if (/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ%_]/.test(trailing)) {
      return null;
    }

    // Rechazar múltiples separadores decimales (ej. "1.2.3", "8,5,1")
    if (/^[.,]\d/.test(trailing)) {
      return null;
    }

    // Rechazar timestamps tipo "1:30", "02:45", "10:00"
    if (/^:\d/.test(trailing)) {
      return null;
    }

    // Permitir "/10" solo en modo 'rating-0-10', rechazando fracciones como "1/2" o "8/100"
    if (trailing.startsWith('/')) {
      if (mode !== 'rating-0-10' || !/^\/10(?:\s|$|[!?.⭐🌟✨🎄❤️🔥])/.test(trailing)) {
        return null;
      }
    }

    // Evitar falsos positivos en párrafos largos
    const cleanTrailingText = trailing
      .replace(/^\/10\b/, '')
      .replace(/^[\s!?,.:;)\]\-–—]+/, '')
      .trim();

    if (cleanTrailingText.length > 48) {
      return null;
    }

    const words = cleanTrailingText ? cleanTrailingText.split(/\s+/) : [];
    if (words.length > 5) {
      return null;
    }
  }

  if (mode === 'duel-1-2') {
    // En duelo 1 vs 2 solo se admiten enteros exactos 1 o 2
    if (/[.,]/.test(numToken)) return null;
    const intValue = Number.parseInt(numToken, 10);
    if (intValue !== 1 && intValue !== 2) {
      return null;
    }
    return intValue;
  }

  // Modo rating-0-10: rango inclusivo [0, 10]
  const numericValue = Number.parseFloat(numToken.replace(',', '.'));
  if (!Number.isFinite(numericValue) || numericValue < 0 || numericValue > 10) {
    return null;
  }

  const rounded = Math.round(numericValue * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

/**
 * Cliente WebSocket ligero, anónimo y de solo lectura hacia Twitch IRC (`wss://irc-ws.chat.twitch.tv:443`).
 * Autentica con `PASS SCHMOOPIIE` + `NICK justinfan<random>`, solicita `CAP REQ :twitch.tv/tags`,
 * responde automáticamente a `PING` con `PONG` y reconecta con backoff exponencial.
 */
export class TwitchIrcClient {
  private socket: WebSocket | null = null;
  private channel: string;
  private readonly url: string;
  private readonly maxReconnectAttempts: number;
  private readonly baseReconnectDelayMs: number;
  private readonly maxReconnectDelayMs: number;
  private readonly onStatusChange?: (status: TwitchConnectionStatus, errorMessage?: string) => void;
  private readonly onMessage?: (msg: ParsedIrcPrivmsg) => void;

  private status: TwitchConnectionStatus = 'disconnected';
  private manualClose = false;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(options: TwitchIrcClientOptions = {}) {
    this.channel = normalizeTwitchChannel(options.channel ?? DEFAULT_TWITCH_CHANNEL);
    this.url = options.url ?? TWITCH_IRC_WS_URL;
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 6;
    this.baseReconnectDelayMs = options.baseReconnectDelayMs ?? 1200;
    this.maxReconnectDelayMs = options.maxReconnectDelayMs ?? 20000;
    this.onStatusChange = options.onStatusChange;
    this.onMessage = options.onMessage;
  }

  public getChannel(): string {
    return this.channel;
  }

  public getStatus(): TwitchConnectionStatus {
    return this.status;
  }

  private setStatus(status: TwitchConnectionStatus, errorMessage?: string): void {
    this.status = status;
    this.onStatusChange?.(status, errorMessage);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private cleanupSocket(): void {
    if (!this.socket) return;
    const sock = this.socket;
    this.socket = null;
    sock.onopen = null;
    sock.onmessage = null;
    sock.onerror = null;
    sock.onclose = null;
    try {
      if (sock.readyState === WebSocket.OPEN || sock.readyState === WebSocket.CONNECTING) {
        sock.close(1000, 'Client disconnect');
      }
    } catch {
      // Ignorar errores al cerrar un socket ya cerrado
    }
  }

  public connect(channelOverride?: string): void {
    if (channelOverride !== undefined) {
      this.channel = normalizeTwitchChannel(channelOverride);
    }

    this.manualClose = false;
    this.clearReconnectTimer();
    this.cleanupSocket();
    this.reconnectAttempts = 0;

    this.openSocket();
  }

  public disconnect(): void {
    this.manualClose = true;
    this.clearReconnectTimer();
    this.cleanupSocket();
    this.reconnectAttempts = 0;
    this.setStatus('disconnected');
  }

  private openSocket(): void {
    if (typeof WebSocket === 'undefined') {
      this.setStatus('error', 'WebSocket no está disponible en este entorno.');
      return;
    }

    this.setStatus('connecting');

    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo abrir la conexión WebSocket.';
      this.setStatus('error', msg);
      return;
    }

    this.socket = ws;

    ws.onopen = () => {
      if (this.socket !== ws || this.manualClose) return;

      this.reconnectAttempts = 0;
      const randomDigits = Math.floor(10000 + Math.random() * 90000);

      try {
        ws.send('CAP REQ :twitch.tv/tags');
        ws.send('PASS SCHMOOPIIE');
        ws.send(`NICK justinfan${randomDigits}`);
        ws.send(`JOIN #${this.channel}`);
        this.setStatus('connected');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error al autenticarse en Twitch IRC.';
        this.setStatus('error', msg);
      }
    };

    ws.onmessage = (event: MessageEvent) => {
      if (this.socket !== ws || this.manualClose) return;
      if (typeof event.data !== 'string') return;

      const lines = event.data.split('\r\n');
      for (const rawLine of lines) {
        if (!rawLine) continue;

        // Responder automáticamente al keep-alive PING :tmi.twitch.tv -> PONG :tmi.twitch.tv
        if (rawLine.startsWith('PING')) {
          const pongLine = rawLine.replace(/^PING/, 'PONG');
          try {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(pongLine);
            }
          } catch {
            // Si falla el envío, onclose gestionará la reconexión
          }
          continue;
        }

        // Twitch solicita reconexión ordenada por mantenimiento
        if (rawLine.includes(' RECONNECT')) {
          try {
            ws.close(4000, 'Twitch requested reconnect');
          } catch {
            // Ignorar
          }
          continue;
        }

        const parsed = parseIrcPrivmsg(rawLine);
        if (parsed) {
          this.onMessage?.(parsed);
        }
      }
    };

    ws.onerror = () => {
      if (this.socket !== ws || this.manualClose) return;
      this.setStatus('error', 'Error de conexión con el chat de Twitch IRC.');
    };

    ws.onclose = () => {
      if (this.socket === ws) {
        this.socket = null;
      }

      if (this.manualClose) {
        this.setStatus('disconnected');
        return;
      }

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.setStatus(
          'error',
          `Se agotaron los ${this.maxReconnectAttempts} intentos de reconexión con #${this.channel}.`,
        );
        return;
      }

      this.reconnectAttempts += 1;
      const delayMs = Math.min(
        this.baseReconnectDelayMs * 2 ** (this.reconnectAttempts - 1),
        this.maxReconnectDelayMs,
      );
      this.setStatus(
        'connecting',
        `Reconectando con #${this.channel} (intento ${this.reconnectAttempts}/${this.maxReconnectAttempts})...`,
      );

      this.clearReconnectTimer();
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        if (!this.manualClose) {
          this.openSocket();
        }
      }, delayMs);
    };
  }
}
