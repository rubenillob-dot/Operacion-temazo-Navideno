/** Estado de la conexión WebSocket IRC con el chat de Twitch. */
export type TwitchConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

/**
 * Destino actual de escucha de votos del chat:
 * - 'songA': el chat puntúa 1..10 para la canción A
 * - 'songB': el chat puntúa 1..10 para la canción B
 * - 'duel-1-2': el chat vota 1 (A) o 2 (B) en duelo directo
 * - 'song': el chat puntúa 1..10 una canción individual del tablero
 * - 'free': escucha libre de números en pantalla (modo revelación / ambiente)
 */
export type VoteTarget = 'songA' | 'songB' | 'duel-1-2' | 'song' | 'free';

/** Evento normalizado de un mensaje recibido desde el chat de Twitch o simulado. */
export interface ChatMessageEvent {
  id: string;
  username: string;
  displayName: string;
  message: string;
  timestamp: number;
  color?: string;
  parsedNumber: number | null;
  isSimulated?: boolean;
}

/** Estrella flotante animada que aparece en pantalla cuando alguien vota un número en el chat. */
export interface ChatStar {
  id: string;
  value: number;
  username: string;
  /** Posición horizontal en porcentaje (6..94). */
  x: number;
  /** Posición vertical en porcentaje (10..86). */
  y: number;
  /** Tamaño visual en píxeles (48..76). */
  size: number;
  /** Rotación en grados (-25..25). */
  rotation: number;
  color: string;
  glowColor: string;
  paletteIndex: number;
  createdAt: number;
  durationMs: number;
}

/** Resumen agregado de una ventana de votación del chat de Twitch. */
export interface VotingSummary {
  totalVotes: number;
  average: number | null;
  votesFor1: number;
  votesFor2: number;
  percent1: number;
  percent2: number;
  distribution: Record<number, number>;
}
