/**
 * Fase de revelación progresiva de una casilla navideña en la gala:
 * - 0: Oculta (casilla navideña cerrada / regalo sellado)
 * - 1: Pista inicial (número de gala, pista misteriosa y categoría/vibe)
 * - 2: Identidad parcial (artista, año, estilo musical y dato navideño)
 * - 3: Revelación completa (título del temazo, duración/etiqueta destacada y lista para competir)
 */
export type RevealStage = 0 | 1 | 2 | 3;

/** Iconografía decorativa asignada a cada casilla/temazo. */
export type OrnamentType = 'star' | 'bauble' | 'snowflake' | 'bell' | 'wreath' | 'gift';

/** Acento cromático editorial navideño para tarjetas y adornos. */
export type AccentColor = 'gold' | 'crimson' | 'emerald' | 'champagne';

/** Modelo principal de una canción participante en Operación Temazo: Edición Navidad. */
export interface Song {
  id: string;
  /** Posición de salida en el tablero de 16 casillas (1..16). */
  slotNumber: number;
  title: string;
  artist: string;
  /** Usuario o creador que envió la propuesta desde Discord (ej. '@NieveSynth'). */
  discordAuthor: string;
  year: number;
  genre: string;
  /** Pista misteriosa mostrada en la fase de revelación 1 (clic 1). */
  clue: string;
  /** Categoría o atmósfera del temazo (ej: "Pop Navideño", "Rock Festivo", "Chill Invernal"). */
  vibe: string;
  /** Nota o historia enviada por Discord sobre cómo se creó en SUNO AI (clic 2). */
  funFact: string;
  ornamentType: OrnamentType;
  accentColor: AccentColor;
  revealStage: RevealStage;
  /** Enlace opcional a SUNO AI o audio compartido por Discord. */
  sunoUrl?: string;
  /** Nota individual de Ari (0..10 → 60%) registrada en el tablero o sincronizada con duelos. */
  ariScore?: number | null;
  /** Media individual del chat de Twitch (1..10 → 40%) para esta canción. */
  chatAvg?: number | null;
  /** Total de votos individuales del chat registrados para esta canción. */
  chatVotes?: number;
  /** Consulta sugerida para reproducir o buscar el tema en YouTube durante la gala. */
  youtubeQuery?: string;
}

/** Entrada simplificada para importar propuestas navideñas en bloque desde Discord. */
export interface DiscordSongImportEntry {
  title: string;
  discordAuthor: string;
  genre?: string;
  vibe?: string;
  clue?: string;
  funFact?: string;
  sunoUrl?: string;
}

/**
 * Modo de puntuación para un duelo:
 * - 'rating-1-10': Ari y el chat puntúan cada canción del 1 al 10.
 * - 'duel-1-2': Duelo directo donde el chat vota 1 (A) o 2 (B) y Ari reparte su 60%.
 */
export type ScoringMode = 'rating-1-10' | 'duel-1-2';

/** Desglose numérico individual de una canción dentro de un duelo ponderado 60/40. */
export interface SongScoreBreakdown {
  ariRaw: number;
  ariPercent: number;
  chatRaw: number;
  chatPercent: number;
  chatVoteCount: number;
  finalScore: number;
}

/** Resultado completo del cálculo ponderado (60% Ari / 40% Chat) de un enfrentamiento. */
export interface MatchScoreBreakdown {
  mode: ScoringMode;
  ariWeight: 60;
  chatWeight: 40;
  songA: SongScoreBreakdown;
  songB: SongScoreBreakdown;
  winnerSlot: 'A' | 'B' | 'tie' | null;
}

/** Rama del torneo: cuadro principal o copa de consolación navideña. */
export type BracketType = 'main' | 'consolation';

/** Identificadores de rondas del cuadro principal y de la copa de consolación. */
export type RoundId =
  | 'octavos'
  | 'cuartos'
  | 'semis'
  | 'final'
  | 'copa-cuartos'
  | 'copa-semis'
  | 'copa-final';

/** Estado operativo de un enfrentamiento en el cuadro. */
export type DuelMatchStatus = 'pending' | 'ready' | 'active' | 'completed';

/** Elección de Ari en modo 'duel-1-2' (todo a A, todo a B, reparto personalizado o sin definir). */
export type AriDuelPick = 'A' | 'B' | 'split' | null;

/** Representación completa de un duelo del torneo (cuadro principal o consolación). */
export interface DuelMatch {
  id: string;
  bracket: BracketType;
  round: RoundId;
  roundLabel: string;
  matchNumber: number;
  songAId: string | null;
  songBId: string | null;
  scoringMode: ScoringMode;
  /** Puntuación de Ari para A (0..10 en rating-1-10, o 0..60 / 0..100 en duel-1-2). */
  ariScoreA: number | null;
  /** Puntuación de Ari para B (0..10 en rating-1-10, o 0..60 / 0..100 en duel-1-2). */
  ariScoreB: number | null;
  /** En modo duel-1-2: Ari puede elegir A=60/0, B=0/60 o split personalizado. */
  ariPickDuel: AriDuelPick;
  /** Puntos de Ari asignados a A en modo duel-1-2 (default 30 en split, o 60/0 según pick, rango 0..60). */
  ariSplitA: number;
  /** Promedio 1..10 del chat para A en modo rating-1-10. */
  chatAvgA: number | null;
  /** Cantidad de votos de chat registrados para A. */
  chatVotesA: number;
  /** Promedio 1..10 del chat para B en modo rating-1-10. */
  chatAvgB: number | null;
  /** Cantidad de votos de chat registrados para B. */
  chatVotesB: number;
  winnerId: string | null;
  loserId: string | null;
  status: DuelMatchStatus;
  /** Desempate manual decidido en directo por Ari cuando el resultado es 'tie'. */
  tieBreakerWinner?: 'A' | 'B' | null;
}

/** Pestaña activa principal de la aplicación. */
export type ActiveTab = 'revelacion' | 'torneo' | 'consolacion' | 'instrucciones';
