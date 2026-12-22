export type RevealStage = 0 | 1 | 2 | 3;

export type SongAccent =
  | 'gold'
  | 'crimson'
  | 'emerald'
  | 'sapphire'
  | 'amethyst'
  | 'teal'
  | 'copper'
  | 'frost'
  | 'magenta'
  | 'cobalt'
  | 'indigo'
  | 'rose'
  | 'plum'
  | 'coral'
  | 'mint'
  | 'bronze';

export type OrnamentKind = 'star' | 'bauble' | 'snowflake' | 'bell' | 'wreath' | 'gift';

export interface GalaSong {
  id: string;
  numero: number;
  titulo: string;
  /** Usuario de la comunidad en Discord que envió la propuesta */
  autor: string;
  /** Ruta relativa a la carátula (ej. ./assets/imagen/cover-01.svg) */
  caratula: string;
  /** Ruta relativa al audio MP3/WAV (ej. ./assets/musica/cancion-01.mp3) */
  audio: string;
  /** Letra completa de la canción navideña (ocultable contra spoilers) */
  letra: string;
  /** Pista misteriosa para el paso 1 de la revelación clic a clic */
  pista: string;
  /** Género o estilo musical creado en SUNO AI */
  genero: string;
  /** Ambiente navideño corto */
  estiloNavideno: string;
  /** Enlace opcional a SUNO AI */
  sunoUrl?: string;
  /** Acento navideño de la tarjeta */
  accent: SongAccent;
  /** Adorno navideño de la tarjeta */
  ornament: OrnamentKind;
  /** Estado de revelación progresiva clic a clic: 0 oculta -> 1 pista -> 2 autor/carátula -> 3 completa */
  revealStage: RevealStage;
  /** Nota de Ari (0 a 10, paso 0.1) — vale el 60% */
  notaAri: number | null;
  /** Media del chat de Twitch (0 a 10) — vale el 40% */
  notaChat: number | null;
  /** Número de votos únicos contabilizados en Twitch */
  votosChat: number;
  /** Estrella Mágica opcional (máx. 2 · pase directo a Semifinales sin necesidad de nota) */
  paseDeOro: boolean;
}

export type BracketType = 'main' | 'consolation';

export type RoundId =
  | 'cuartos'
  | 'semis'
  | 'final'
  | 'copa-cuartos'
  | 'copa-semis'
  | 'copa-final';

export type MatchStatus = 'pending' | 'ready' | 'completed';

export interface DuelMatch {
  id: string;
  bracket: BracketType;
  round: RoundId;
  roundLabel: string;
  matchNumber: number;
  songAId: string | null;
  songBId: string | null;
  winnerId: string | null;
  loserId: string | null;
  status: MatchStatus;
  /** True cuando el cruce de Cuartos se salta automáticamente por Estrella Mágica (pase directo a Semis) */
  isBye?: boolean;
  /** True cuando el duelo concreto está revelado en el árbol (false = escondido sin spoilers) */
  revealed?: boolean;
  /** Votos en vivo de batalla 1vs1 (opcional) */
  battleVotesA: number;
  battleVotesB: number;
}

export interface PodiumEntry {
  rank: 1 | 2 | 3;
  songId: string;
  titulo: string;
  autor: string;
  caratula: string;
  audio: string;
  notaFinal: number | null;
  badge: string;
}

export type TwitchConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type VotingMode = 'rating-0-10' | 'duel-1-2';

export interface ChatVoteMessage {
  id: string;
  username: string;
  displayName: string;
  message: string;
  timestamp: number;
  color: string;
  parsedValue: number | null;
  isDuplicateVote?: boolean;
  isSimulated?: boolean;
}

export interface VotingSummary {
  totalVotes: number;
  average: number | null;
  votesFor1: number;
  votesFor2: number;
  percent1: number;
  percent2: number;
}

export interface ChatStar {
  id: string;
  value: number;
  username: string;
  x: number;
  y: number;
  color: string;
  glowColor: string;
  size: number;
  rotation: number;
  durationMs: number;
  paletteIndex: number;
}

export interface ActiveVotingSession {
  mode: VotingMode;
  songId?: string;
  matchId?: string;
  title: string;
  subtitle?: string;
  songATitle?: string;
  songBTitle?: string;
}
