import {
  memo,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { FileText, Pause, Play, RotateCcw, ZoomIn } from 'lucide-react';
import { formatAudioTime, playSfx, useAudioState, useTrackDuration } from '../services/audioEngine';
import { calculateFinalScore } from '../services/scoring';
import type { GalaSong, OrnamentKind, SongAccent } from '../types/gala';

export interface SongCardProps {
  song: GalaSong;
  onAdvanceReveal: (songId: string) => void;
  onRevertReveal: (songId: string) => void;
  onTogglePaseDeOro: (songId: string) => void;
  canGrantPaseDeOro?: boolean;
  onOpenLyrics: (song: GalaSong) => void;
  onOpenCover: (song: GalaSong) => void;
  onOpenAriModal: (song: GalaSong) => void;
  onStartTwitchVote: (song: GalaSong) => void;
  isTwitchVotingLive?: boolean;
}

type SparkStyle = CSSProperties & {
  '--sx': string;
  '--sy': string;
  '--sr': string;
  '--sc': string;
};

interface RevealSpark {
  id: number;
  glyph: string;
  style: SparkStyle;
}

const REVEAL_SPARKS: readonly RevealSpark[] = [
  { id: 0, glyph: '✦', style: { '--sx': '-118px', '--sy': '-88px', '--sr': '-28deg', '--sc': '#f4d58d' } },
  { id: 1, glyph: '★', style: { '--sx': '116px', '--sy': '-92px', '--sr': '34deg', '--sc': '#fffdf8' } },
  { id: 2, glyph: '✦', style: { '--sx': '-128px', '--sy': '18px', '--sr': '-46deg', '--sc': '#ff6b86' } },
  { id: 3, glyph: '★', style: { '--sx': '126px', '--sy': '14px', '--sr': '42deg', '--sc': '#f4d58d' } },
  { id: 4, glyph: '✦', style: { '--sx': '-86px', '--sy': '104px', '--sr': '-32deg', '--sc': '#5fe2ab' } },
  { id: 5, glyph: '★', style: { '--sx': '92px', '--sy': '100px', '--sr': '36deg', '--sc': '#ff6b86' } },
  { id: 6, glyph: '•', style: { '--sx': '0px', '--sy': '-118px', '--sr': '0deg', '--sc': '#fffdf8' } },
  { id: 7, glyph: '✦', style: { '--sx': '-54px', '--sy': '-110px', '--sr': '-20deg', '--sc': '#5fe2ab' } },
  { id: 8, glyph: '✦', style: { '--sx': '56px', '--sy': '-108px', '--sr': '22deg', '--sc': '#f4d58d' } },
  { id: 9, glyph: '•', style: { '--sx': '8px', '--sy': '114px', '--sr': '18deg', '--sc': '#fffdf8' } },
  { id: 10, glyph: '★', style: { '--sx': '-102px', '--sy': '-36px', '--sr': '-18deg', '--sc': '#fffdf8' } },
  { id: 11, glyph: '✦', style: { '--sx': '104px', '--sy': '-38px', '--sr': '26deg', '--sc': '#5fe2ab' } },
];

const UNWRAP_DURATION_MS = 1850;

function getOrnamentGlyph(ornament: OrnamentKind): string {
  switch (ornament) {
    case 'star':
      return '★';
    case 'bauble':
      return '🎄';
    case 'snowflake':
      return '❄';
    case 'bell':
      return '🔔';
    case 'wreath':
      return '✨';
    case 'gift':
      return '🎁';
  }
}

type BowTone = 'gold' | 'silver' | 'crimson' | 'rosegold';

interface BowPalette {
  stops: readonly [string, string, string, string];
  tailStroke: string;
  loopStroke: string;
  innerShadow: string;
  knotStroke: string;
  dotFill: string;
}

const BOW_PALETTES: Record<BowTone, BowPalette> = {
  gold: {
    stops: ['#fff7df', '#f4d58d', '#d9a94e', '#a87624'],
    tailStroke: 'rgba(255, 248, 224, 0.55)',
    loopStroke: 'rgba(255, 250, 232, 0.72)',
    innerShadow: 'rgba(122, 22, 42, 0.32)',
    knotStroke: '#fff9e6',
    dotFill: '#fffdf6',
  },
  silver: {
    stops: ['#ffffff', '#e4eef8', '#b4c8dc', '#778fa8'],
    tailStroke: 'rgba(244, 250, 255, 0.65)',
    loopStroke: 'rgba(250, 253, 255, 0.82)',
    innerShadow: 'rgba(22, 44, 76, 0.34)',
    knotStroke: '#f4faff',
    dotFill: '#ffffff',
  },
  crimson: {
    stops: ['#ffd7e0', '#f45876', '#be1f3d', '#750e23'],
    tailStroke: 'rgba(255, 226, 234, 0.58)',
    loopStroke: 'rgba(255, 232, 238, 0.74)',
    innerShadow: 'rgba(64, 5, 18, 0.42)',
    knotStroke: '#ffe6ec',
    dotFill: '#fff5f7',
  },
  rosegold: {
    stops: ['#fff1ec', '#f6c2b8', '#d78f85', '#9c5651'],
    tailStroke: 'rgba(255, 238, 232, 0.6)',
    loopStroke: 'rgba(255, 242, 236, 0.78)',
    innerShadow: 'rgba(88, 24, 34, 0.36)',
    knotStroke: '#fff2ee',
    dotFill: '#fffaf8',
  },
};

const ACCENT_BOW_TONE: Record<SongAccent, BowTone> = {
  gold: 'crimson',
  crimson: 'gold',
  emerald: 'gold',
  sapphire: 'silver',
  amethyst: 'gold',
  teal: 'gold',
  copper: 'gold',
  frost: 'crimson',
  magenta: 'silver',
  cobalt: 'crimson',
  indigo: 'gold',
  rose: 'silver',
  plum: 'rosegold',
  coral: 'gold',
  mint: 'crimson',
  bronze: 'gold',
};

function FestiveBowSvg({ gradientId, accent }: { gradientId: string; accent: SongAccent }) {
  const palette = BOW_PALETTES[ACCENT_BOW_TONE[accent] ?? 'gold'];
  return (
    <svg viewBox="0 0 120 72" width="112" height="68" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.stops[0]} />
          <stop offset="42%" stopColor={palette.stops[1]} />
          <stop offset="82%" stopColor={palette.stops[2]} />
          <stop offset="100%" stopColor={palette.stops[3]} />
        </linearGradient>
      </defs>
      <path
        d="M54 39 L34 66 L44 61 L50 69 L60 44 Z"
        fill={`url(#${gradientId})`}
        stroke={palette.tailStroke}
        strokeWidth="1.1"
      />
      <path
        d="M66 39 L86 66 L76 61 L70 69 L60 44 Z"
        fill={`url(#${gradientId})`}
        stroke={palette.tailStroke}
        strokeWidth="1.1"
      />
      <path
        d="M56 34 C44 10, 14 10, 12 29 C10 46, 38 47, 55 37 Z"
        fill={`url(#${gradientId})`}
        stroke={palette.loopStroke}
        strokeWidth="1.4"
      />
      <path
        d="M52 33 C42 21, 24 21, 23 30 C22 38, 39 39, 51 35 Z"
        fill={palette.innerShadow}
      />
      <path
        d="M64 34 C76 10, 106 10, 108 29 C110 46, 82 47, 65 37 Z"
        fill={`url(#${gradientId})`}
        stroke={palette.loopStroke}
        strokeWidth="1.4"
      />
      <path
        d="M68 33 C78 21, 96 21, 97 30 C98 38, 81 39, 69 35 Z"
        fill={palette.innerShadow}
      />
      <rect
        x="51"
        y="26"
        width="18"
        height="18"
        rx="6"
        fill={`url(#${gradientId})`}
        stroke={palette.knotStroke}
        strokeWidth="1.4"
      />
      <circle cx="60" cy="35" r="3" fill={palette.dotFill} opacity="0.88" />
    </svg>
  );
}

export const SongCard = memo(function SongCard({
  song,
  onAdvanceReveal,
  onRevertReveal,
  onTogglePaseDeOro,
  canGrantPaseDeOro = true,
  onOpenLyrics,
  onOpenCover,
  onOpenAriModal,
  onStartTwitchVote,
  isTwitchVotingLive = false,
}: SongCardProps) {
  const audio = useAudioState();
  const bowGradId = useId();
  const [unwrapBurst, setUnwrapBurst] = useState<{ key: number } | null>(null);
  const prevStageRef = useRef(song.revealStage);

  const isRevealed = song.revealStage >= 3;
  const knownDuration = useTrackDuration(song.audio, isRevealed);

  useEffect(() => {
    const prev = prevStageRef.current;
    prevStageRef.current = song.revealStage;

    if (prev === 0 && song.revealStage >= 3) {
      setUnwrapBurst({ key: Date.now() });
      const timer = window.setTimeout(() => {
        setUnwrapBurst(null);
      }, UNWRAP_DURATION_MS);
      return () => window.clearTimeout(timer);
    }

    if (song.revealStage === 0) {
      setUnwrapBurst(null);
    }

    return undefined;
  }, [song.revealStage]);

  const trackId = `card-${song.id}`;
  const isCurrentTrack = audio.activeTrackId === trackId;
  const isPlaying = isCurrentTrack && audio.isPlaying;
  const progressPct =
    isCurrentTrack && audio.duration > 0
      ? Math.min(100, (audio.currentTime / audio.duration) * 100)
      : 0;

  const slotTag = `#${String(song.numero).padStart(2, '0')}`;
  const finalScore = calculateFinalScore(song.notaAri, song.notaChat);
  const songIndex = Math.max(0, song.numero - 1);

  const handleCardClick = () => {
    if (isRevealed) return;
    playSfx('reveal');
    onAdvanceReveal(song.id);
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isRevealed || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      playSfx('reveal');
      onAdvanceReveal(song.id);
    }
  };

  const handleRewrap = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onRevertReveal(song.id);
  };

  const handleSeek = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    if (!isCurrentTrack) {
      audio.playTrack(trackId, song.audio, songIndex);
    }
    audio.seek(ratio);
  };

  const cardClasses = [
    'song-card',
    `song-card--${song.accent}`,
    isRevealed ? 'song-card--stage-3' : 'song-card--stage-0',
    song.paseDeOro ? 'song-card--golden-pass' : '',
    unwrapBurst ? 'song-card--just-opened song-card--grand-reveal' : '',
    isPlaying ? 'song-card--playing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      role={!isRevealed ? 'button' : undefined}
      tabIndex={!isRevealed ? 0 : undefined}
      aria-label={
        !isRevealed
          ? `Regalo de Adviento ${slotTag} cerrado. Haz clic para abrir el regalo y desenvolver el temazo.`
          : `Temazo desenvuelto ${slotTag}: ${song.titulo} por ${song.autor}.`
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
    >
      {/* Textura navideña de papel de regalo */}
      <span className="song-card__wrap-pattern" aria-hidden="true" />

      {/* Envoltorio cerrado (Estado 0: Regalo de Adviento) */}
      {!isRevealed && (
        <>
          <div className="song-card__gift-lid" aria-hidden="true">
            <span className="song-card__gift-glow" />
          </div>
          <span className="song-card__ribbon-h" aria-hidden="true" />
          <span className="song-card__ribbon-v" aria-hidden="true" />
          <div className="song-card__gift-bow" aria-hidden="true">
            <FestiveBowSvg gradientId={bowGradId} accent={song.accent} />
          </div>
        </>
      )}

      {/* Transición lenta de apertura al 1.er clic (GPU-only, pointer-events: none, se desmonta sola) */}
      {unwrapBurst && (
        <>
          <div key={`unwrap-${unwrapBurst.key}`} className="song-card__unwrap-stage" aria-hidden="true">
            <span className="song-card__unwrap-door song-card__unwrap-door--left" />
            <span className="song-card__unwrap-door song-card__unwrap-door--right" />
            <div className="song-card__unwrap-lid" />
            <div className="song-card__unwrap-bow">
              <FestiveBowSvg gradientId={`${bowGradId}-unwrap`} accent={song.accent} />
            </div>
          </div>

          <div key={`fx-${unwrapBurst.key}`} className="song-card__reveal-fx" aria-hidden="true">
            <span className="song-card__reveal-flash" />
            {REVEAL_SPARKS.map((spark) => (
              <span key={spark.id} className="song-card__reveal-spark" style={spark.style}>
                {spark.glyph}
              </span>
            ))}
          </div>
        </>
      )}

      {/* Barra superior: número de regalo, insignia Estrella Mágica y botón volver a envolver */}
      <div className="song-card__top-bar">
        <span className="song-card__slot-badge">
          <span aria-hidden="true">{getOrnamentGlyph(song.ornament)}</span>
          <span>{slotTag}</span>
          {song.paseDeOro && (
            <span title="Estrella Mágica activa (pase directo a Semifinales sin necesidad de nota)">
              ★ SEMIS DIRECTAS
            </span>
          )}
        </span>

        <div className="song-card__top-controls">
          {isRevealed && (
            <button
              type="button"
              className="song-card__step-back"
              onClick={handleRewrap}
              title="Volver a envolver este Regalo de Adviento"
              aria-label={`Volver a envolver el Regalo de Adviento ${slotTag}`}
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* ESTADO CERRADO: Paquete Sorpresa / Regalo de Adviento */}
      {!isRevealed && (
        <div className="song-card__gift">
          <div className="song-card__gift-tag">
            <span className="song-card__gift-tag-ornament" aria-hidden="true">
              {getOrnamentGlyph(song.ornament)}
            </span>
            <span className="song-card__gift-tag-number">{slotTag}</span>
          </div>
          <span className="song-card__gift-label">Regalo de Adviento {slotTag}</span>
          <span className="song-card__gift-hint">Clic para abrir regalo · Desenvolver temazo</span>
        </div>
      )}

      {/* ESTADO ABIERTO: Temazo completo desenvuelto */}
      {isRevealed && (
        <>
          <div className="song-card__header">
            <button
              type="button"
              className="song-card__cover-wrap cover-zoom-btn song-card__reveal-cover"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCover(song);
              }}
              title="Ver imagen en grande"
              aria-label={`Ver carátula de ${song.titulo} en grande`}
            >
              <img
                className="song-card__cover"
                src={song.caratula}
                alt={`Carátula de ${song.titulo}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = './assets/imagen/cover-default.svg';
                }}
              />
              <span className="cover-zoom-overlay" aria-hidden="true">
                <span className="cover-zoom-overlay__badge">
                  <ZoomIn size={18} strokeWidth={2.2} />
                </span>
              </span>
            </button>

            <div className="song-card__meta song-card__reveal-meta">
              <h3 className="song-card__title" title={song.titulo}>
                {song.titulo}
              </h3>
              <span className="song-card__author">{song.autor}</span>
              <span className="song-card__genre">{song.genero}</span>
            </div>

            <button
              type="button"
              className={`golden-pass-btn ${song.paseDeOro ? 'golden-pass-btn--active' : ''}`}
              disabled={!song.paseDeOro && !canGrantPaseDeOro}
              onClick={(e) => {
                e.stopPropagation();
                if (!song.paseDeOro && !canGrantPaseDeOro) return;
                if (!song.paseDeOro) {
                  playSfx('golden-pass');
                }
                onTogglePaseDeOro(song.id);
              }}
              aria-pressed={song.paseDeOro}
              title={
                song.paseDeOro
                  ? 'Quitar Estrella Mágica (pase directo a Semifinales)'
                  : canGrantPaseDeOro
                    ? 'Conceder Estrella Mágica (pase directo a Semifinales sin necesidad de nota)'
                    : 'Límite alcanzado: solo hay 2 Estrellas Mágicas en todo el concurso (quita una para reasignarla)'
              }
              aria-label={
                song.paseDeOro
                  ? `Quitar Estrella Mágica a ${song.titulo}`
                  : canGrantPaseDeOro
                    ? `Conceder Estrella Mágica a ${song.titulo}`
                    : `Estrellas Mágicas agotadas (2/2) para ${song.titulo}`
              }
            >
              <img src="./assets/emotes/golden-pass.svg" alt="" width={20} height={20} />
            </button>
          </div>

          {/* Reproductor de audio integrado */}
          <div
            className="audio-player song-card__reveal-player"
            role="group"
            aria-label={`Reproductor de ${song.titulo}`}
          >
            <button
              type="button"
              className="audio-player__play"
              onClick={(e) => {
                e.stopPropagation();
                audio.toggleTrack(trackId, song.audio, songIndex);
              }}
              aria-label={isPlaying ? `Pausar ${song.titulo}` : `Reproducir ${song.titulo}`}
            >
              {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            </button>

            <div
              className="audio-player__bar"
              role="slider"
              tabIndex={0}
              aria-label={`Barra de progreso de ${song.titulo}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progressPct)}
              onClick={handleSeek}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') audio.seek(Math.min(1, progressPct / 100 + 0.1));
                if (e.key === 'ArrowLeft') audio.seek(Math.max(0, progressPct / 100 - 0.1));
              }}
            >
              <div className="audio-player__fill" style={{ width: `${progressPct.toFixed(1)}%` }} />
            </div>

            <span className="audio-player__time">
              {isCurrentTrack ? formatAudioTime(audio.currentTime) : '0:00'} /{' '}
              {isCurrentTrack && audio.duration > 0
                ? formatAudioTime(audio.duration)
                : knownDuration !== null
                  ? formatAudioTime(knownDuration)
                  : '--:--'}
            </span>
          </div>

          {/* Controles: Letra | Voto del Trineo de Ari (60%) | Campanada del Chat (40%) */}
          <div className="song-card__actions song-card__reveal-actions">
            <button
              type="button"
              className="song-card__btn-lyrics"
              title="Ver letra (con cortina anti-spoilers)"
              onClick={(e) => {
                e.stopPropagation();
                onOpenLyrics(song);
              }}
            >
              <FileText size={15} aria-hidden="true" />
              <span>Letra</span>
            </button>

            <button
              type="button"
              className="song-card__btn-ari"
              title="Voto del Trineo de Ari (60%)"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAriModal(song);
              }}
            >
              <img src="./assets/emotes/ari-emote.svg" alt="" width={20} height={20} />
              <span>Trineo Ari</span>
            </button>

            <button
              type="button"
              className="song-card__btn-twitch"
              title="Campanada del Chat · Lluvia de Estrellas (40%)"
              onClick={(e) => {
                e.stopPropagation();
                onStartTwitchVote(song);
              }}
            >
              <img src="./assets/emotes/twitch-emote.svg" alt="" width={20} height={20} />
              <span>{isTwitchVotingLive ? 'En vivo' : 'Campanada'}</span>
            </button>
          </div>

          {/* Badges de puntuación 60/40 */}
          <div
            className="score-badges song-card__reveal-scores"
            aria-label={`Puntuaciones de ${song.titulo}`}
          >
            <div className="score-badge score-badge--ari" title="Voto del Trineo de Ari (60%)">
              <span className="score-badge__label">Trineo 60%</span>
              <span className="score-badge__value">
                {song.notaAri !== null ? song.notaAri.toFixed(1) : '—'}
              </span>
            </div>

            <div className="score-badge score-badge--twitch" title="Campanada del Chat (40%)">
              <span className="score-badge__label">
                Chat 40%{song.votosChat > 0 ? ` (${song.votosChat})` : ''}
              </span>
              <span className="score-badge__value">
                {song.notaChat !== null ? song.notaChat.toFixed(2) : '—'}
              </span>
            </div>

            <div
              className="score-badge score-badge--final"
              title={
                song.paseDeOro && finalScore === null
                  ? 'Estrella Mágica activa: pase directo a Semifinales sin necesidad de nota'
                  : 'Nota final ponderada 60/40'
              }
            >
              <span className="score-badge__label">{song.paseDeOro && finalScore === null ? 'Estrella' : 'Final'}</span>
              <span className="score-badge__value">
                {finalScore !== null ? finalScore.toFixed(2) : song.paseDeOro ? '★ SEMIS' : '—'}
              </span>
            </div>
          </div>
        </>
      )}
    </article>
  );
});
