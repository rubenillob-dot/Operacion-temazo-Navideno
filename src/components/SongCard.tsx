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
import { FileText, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { formatAudioTime, playSfx, useAudioState } from '../services/audioEngine';
import { calculateFinalScore } from '../services/scoring';
import type { GalaSong, OrnamentKind } from '../types/gala';

export interface SongCardProps {
  song: GalaSong;
  onAdvanceReveal: (songId: string) => void;
  onRevertReveal: (songId: string) => void;
  onTogglePaseDeOro: (songId: string) => void;
  onOpenLyrics: (song: GalaSong) => void;
  onOpenAriModal: (song: GalaSong) => void;
  onStartTwitchVote: (song: GalaSong) => void;
  isTwitchVotingLive?: boolean;
}

interface RevealBurstState {
  key: number;
  isGrandReveal: boolean;
}

type SparkStyle = CSSProperties & {
  '--sx': string;
  '--sy': string;
  '--sr': string;
  '--sc': string;
};

interface RevealSparkParticle {
  id: number;
  glyph: '✦' | '★' | '•';
  style: SparkStyle;
}

const REVEAL_BURST_MS = 780;

const REVEAL_SPARKS: readonly RevealSparkParticle[] = [
  { id: 0, glyph: '✦', style: { '--sx': '0px', '--sy': '-98px', '--sr': '42deg', '--sc': '#f4d58d' } },
  { id: 1, glyph: '★', style: { '--sx': '64px', '--sy': '-78px', '--sr': '118deg', '--sc': '#fffdf8' } },
  { id: 2, glyph: '•', style: { '--sx': '106px', '--sy': '-28px', '--sr': '65deg', '--sc': '#ff6b86' } },
  { id: 3, glyph: '✦', style: { '--sx': '96px', '--sy': '42px', '--sr': '-92deg', '--sc': '#5fe2ab' } },
  { id: 4, glyph: '★', style: { '--sx': '48px', '--sy': '88px', '--sr': '145deg', '--sc': '#f4d58d' } },
  { id: 5, glyph: '•', style: { '--sx': '-18px', '--sy': '96px', '--sr': '-54deg', '--sc': '#fffdf8' } },
  { id: 6, glyph: '✦', style: { '--sx': '-78px', '--sy': '64px', '--sr': '-128deg', '--sc': '#ff6b86' } },
  { id: 7, glyph: '★', style: { '--sx': '-108px', '--sy': '8px', '--sr': '86deg', '--sc': '#5fe2ab' } },
  { id: 8, glyph: '•', style: { '--sx': '-86px', '--sy': '-56px', '--sr': '-74deg', '--sc': '#f4d58d' } },
  { id: 9, glyph: '✦', style: { '--sx': '-42px', '--sy': '-92px', '--sr': '132deg', '--sc': '#fffdf8' } },
] as const;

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

function GiftRibbonBow({ uid }: { uid: string }) {
  const ribbonGradId = `${uid}-bow-ribbon`;
  const highlightGradId = `${uid}-bow-highlight`;

  return (
    <div className="song-card__gift-bow" aria-hidden="true">
      <svg
        viewBox="0 0 120 68"
        width="120"
        height="68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <defs>
          <linearGradient id={ribbonGradId} x1="12" y1="6" x2="108" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff4d2" />
            <stop offset="35%" stopColor="#f4d58d" />
            <stop offset="72%" stopColor="#d9a94e" />
            <stop offset="100%" stopColor="#b8324c" />
          </linearGradient>
          <linearGradient id={highlightGradId} x1="60" y1="10" x2="60" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#f4d58d" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#d92d4b" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Twin flowing ribbon tails */}
        <path
          d="M54 34 C44 44, 34 54, 24 63 L35 59 L40 65 C46 54, 52 45, 58 37 Z"
          fill={`url(#${ribbonGradId})`}
          opacity="0.92"
        />
        <path
          d="M66 34 C76 44, 86 54, 96 63 L85 59 L80 65 C74 54, 68 45, 62 37 Z"
          fill={`url(#${ribbonGradId})`}
          opacity="0.92"
        />

        {/* Left satin bow loop */}
        <path
          d="M57 30 C44 10, 14 7, 13 24 C12 39, 38 41, 56 34 Z"
          fill={`url(#${ribbonGradId})`}
          stroke="rgba(255, 250, 236, 0.55)"
          strokeWidth="1.2"
        />
        <path
          d="M51 30 C41 19, 23 18, 22 25 C22 32, 38 33, 51 31 Z"
          fill="rgba(122, 18, 38, 0.34)"
        />

        {/* Right satin bow loop */}
        <path
          d="M63 30 C76 10, 106 7, 107 24 C108 39, 82 41, 64 34 Z"
          fill={`url(#${ribbonGradId})`}
          stroke="rgba(255, 250, 236, 0.55)"
          strokeWidth="1.2"
        />
        <path
          d="M69 30 C79 19, 97 18, 98 25 C98 32, 82 33, 69 31 Z"
          fill="rgba(122, 18, 38, 0.34)"
        />

        {/* Sculpted central satin knot */}
        <rect
          x="51"
          y="22"
          width="18"
          height="18"
          rx="6"
          fill={`url(#${highlightGradId})`}
          stroke="rgba(255, 252, 242, 0.72)"
          strokeWidth="1.3"
        />
      </svg>
    </div>
  );
}

export const SongCard = memo(function SongCard({
  song,
  onAdvanceReveal,
  onRevertReveal,
  onTogglePaseDeOro,
  onOpenLyrics,
  onOpenAriModal,
  onStartTwitchVote,
  isTwitchVotingLive = false,
}: SongCardProps) {
  const audio = useAudioState();
  const uid = useId();
  const [revealBurst, setRevealBurst] = useState<RevealBurstState | null>(null);
  const prevStageRef = useRef(song.revealStage);
  const burstCounterRef = useRef(0);

  useEffect(() => {
    const prev = prevStageRef.current;
    prevStageRef.current = song.revealStage;

    if (song.revealStage > prev) {
      burstCounterRef.current += 1;
      setRevealBurst({
        key: burstCounterRef.current,
        isGrandReveal: song.revealStage === 3,
      });
      const timerId = window.setTimeout(() => {
        setRevealBurst(null);
      }, REVEAL_BURST_MS);
      return () => window.clearTimeout(timerId);
    }

    if (song.revealStage < prev) {
      setRevealBurst(null);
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
  const isInteractiveReveal = song.revealStage < 3;
  const showGiftLid = song.revealStage < 3 || Boolean(revealBurst?.isGrandReveal);
  const showGiftRibbons = song.revealStage <= 1;
  const finalScore = calculateFinalScore(song.notaAri, song.notaChat);
  const songIndex = Math.max(0, song.numero - 1);

  const handleCardClick = () => {
    if (!isInteractiveReveal) return;
    playSfx('reveal');
    onAdvanceReveal(song.id);
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isInteractiveReveal || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      playSfx('reveal');
      onAdvanceReveal(song.id);
    }
  };

  const handleStepBack = (event: MouseEvent<HTMLButtonElement>) => {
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
    `song-card--stage-${song.revealStage}`,
    song.paseDeOro ? 'song-card--golden-pass' : '',
    revealBurst ? 'song-card--just-opened' : '',
    revealBurst?.isGrandReveal ? 'song-card--grand-reveal' : '',
    isPlaying ? 'song-card--playing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      role={isInteractiveReveal ? 'button' : undefined}
      tabIndex={isInteractiveReveal ? 0 : undefined}
      aria-label={
        song.revealStage === 0
          ? `Regalo navideño ${slotTag} cerrado. Haz clic para desatar el lazo y revelar la pista.`
          : song.revealStage === 1
            ? `Regalo ${slotTag}, lazo suelto y pista revelada. Haz clic para abrir la tapa y ver autor de Discord y carátula.`
            : song.revealStage === 2
              ? `Regalo ${slotTag}, tapa abierta, propuesta de ${song.autor}. Haz clic para sacar el temazo completo.`
              : `Canción ${slotTag}: ${song.titulo} por ${song.autor}.`
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
    >
      {/* Textura de papel de regalo metálico (se atenúa progresivamente al abrir) */}
      <span className="song-card__wrap-pattern" aria-hidden="true" />

      {/* Tapa de la caja de regalo y resplandor interior cálido (siempre no interactivo) */}
      {showGiftLid && (
        <div className="song-card__gift-lid" aria-hidden="true">
          <span className="song-card__gift-glow" />
        </div>
      )}

      {/* Lazo y cintas de regalo navideño: cerrados en etapa 0 y soltándose en etapa 1 */}
      {showGiftRibbons && (
        <>
          <span className="song-card__ribbon-h" aria-hidden="true" />
          <span className="song-card__ribbon-v" aria-hidden="true" />
          <GiftRibbonBow uid={uid} />
        </>
      )}

      {/* Destello y chispas efímeras 60 FPS al avanzar de etapa (desmontado a los 780ms) */}
      {revealBurst && (
        <div key={revealBurst.key} className="song-card__reveal-fx" aria-hidden="true">
          <span className="song-card__reveal-flash" />
          {REVEAL_SPARKS.map((spark) => (
            <span
              key={spark.id}
              className="song-card__reveal-spark"
              style={spark.style}
            >
              {spark.glyph}
            </span>
          ))}
        </div>
      )}

      {/* Barra superior: número de casilla, 3 estrellas de progreso y retroceder paso */}
      <div className="song-card__top-bar">
        <span className="song-card__slot-badge">
          <span aria-hidden="true">{getOrnamentGlyph(song.ornament)}</span>
          <span>{slotTag}</span>
          {song.paseDeOro && <span title="Pase de Oro activo">★ ORO</span>}
        </span>

        <div className="song-card__top-controls">
          <div
            className="song-card__progress-dots"
            aria-label={`Revelación paso ${song.revealStage} de 3`}
          >
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`song-card__progress-dot ${
                  song.revealStage >= step ? 'song-card__progress-dot--done' : ''
                }`}
                aria-hidden="true"
              >
                ★
              </span>
            ))}
          </div>

          {song.revealStage > 0 && (
            <button
              type="button"
              className="song-card__step-back"
              onClick={handleStepBack}
              title="Retroceder un paso"
              aria-label={`Retroceder un paso en la casilla ${slotTag}`}
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* STAGE 0: Regalo de Adviento cerrado con etiqueta colgante */}
      {song.revealStage === 0 && (
        <div className="song-card__gift">
          <div className="song-card__seal" aria-hidden="true">
            {String(song.numero).padStart(2, '0')}
          </div>
          <div className="song-card__gift-tag">
            <span className="song-card__gift-tag-eyelet" aria-hidden="true" />
            <span className="song-card__gift-label">
              <span aria-hidden="true">{getOrnamentGlyph(song.ornament)}</span>{' '}
              Regalo Navideño {slotTag}
            </span>
            <span className="song-card__gift-hint">
              Clic para desatar el lazo · Paso 1/3
            </span>
          </div>
        </div>
      )}

      {/* STAGE 1: Lazo suelto y tapa entreabierta con pista misteriosa */}
      {song.revealStage === 1 && (
        <div className="song-card__clue-wrap">
          <span className="song-card__tag">
            <Sparkles size={12} aria-hidden="true" />
            <span>Lazo suelto · Pista navideña</span>
          </span>
          <span className="song-card__genre">{song.estiloNavideno}</span>
          <p className="song-card__clue">“{song.pista}”</p>
          <span className="btn btn--glass btn--sm song-card__reveal-cta">
            Clic para abrir la tapa · Paso 2/3
          </span>
        </div>
      )}

      {/* STAGE 2: Tapa abierta revelando autor de Discord y carátula */}
      {song.revealStage === 2 && (
        <div className="song-card__preview">
          <span className="song-card__tag">
            <Sparkles size={12} aria-hidden="true" />
            <span>Tapa abierta · Propuesta de Discord</span>
          </span>
          <div className="song-card__cover-wrap">
            <img
              className="song-card__cover"
              src={song.caratula}
              alt={`Carátula misteriosa de ${song.autor}`}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = './assets/imagen/cover-default.svg';
              }}
            />
          </div>
          <span className="song-card__author">{song.autor}</span>
          <span className="song-card__genre">{song.genero}</span>
          <span className="btn btn--gold btn--sm song-card__reveal-cta">
            Clic para sacar el temazo · Paso 3/3
          </span>
        </div>
      )}

      {/* STAGE 3: Canción completa revelada con entrada escalonada */}
      {song.revealStage === 3 && (
        <>
          <div className="song-card__header">
            <div className="song-card__cover-wrap song-card__reveal-cover">
              <img
                className="song-card__cover"
                src={song.caratula}
                alt={`Carátula de ${song.titulo}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = './assets/imagen/cover-default.svg';
                }}
              />
            </div>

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
              onClick={(e) => {
                e.stopPropagation();
                playSfx('golden-pass');
                onTogglePaseDeOro(song.id);
              }}
              aria-pressed={song.paseDeOro}
              title={
                song.paseDeOro
                  ? 'Quitar Pase de Oro'
                  : 'Activar Pase de Oro (clasificación directa al Top 8)'
              }
              aria-label={
                song.paseDeOro
                  ? `Quitar Pase de Oro a ${song.titulo}`
                  : `Activar Pase de Oro para ${song.titulo}`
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
              {isCurrentTrack
                ? `${formatAudioTime(audio.currentTime)} / ${formatAudioTime(audio.duration)}`
                : '0:00 / 0:18'}
            </span>
          </div>

          {/* Controles: Letra | Botón ARI (60%) | Botón TWITCH (40%) */}
          <div className="song-card__actions song-card__reveal-actions">
            <button
              type="button"
              className="song-card__btn-lyrics"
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
              onClick={(e) => {
                e.stopPropagation();
                onOpenAriModal(song);
              }}
            >
              <img src="./assets/emotes/ari-emote.svg" alt="" width={20} height={20} />
              <span>Ari</span>
            </button>

            <button
              type="button"
              className="song-card__btn-twitch"
              onClick={(e) => {
                e.stopPropagation();
                onStartTwitchVote(song);
              }}
            >
              <img src="./assets/emotes/twitch-emote.svg" alt="" width={20} height={20} />
              <span>{isTwitchVotingLive ? 'En vivo' : 'Twitch'}</span>
            </button>
          </div>

          {/* Badges de nota Ari (60%), Twitch (40%) y Final */}
          <div
            className="score-badges song-card__reveal-scores"
            aria-label={`Puntuaciones de ${song.titulo}`}
          >
            <div className="score-badge score-badge--ari">
              <span className="score-badge__label">Ari 60%</span>
              <span className="score-badge__value">
                {song.notaAri !== null ? song.notaAri.toFixed(1) : '—'}
              </span>
            </div>

            <div className="score-badge score-badge--twitch">
              <span className="score-badge__label">
                Chat 40%{song.votosChat > 0 ? ` (${song.votosChat})` : ''}
              </span>
              <span className="score-badge__value">
                {song.notaChat !== null ? song.notaChat.toFixed(2) : '—'}
              </span>
            </div>

            <div className="score-badge score-badge--final">
              <span className="score-badge__label">Final</span>
              <span className="score-badge__value">
                {finalScore !== null ? finalScore.toFixed(2) : '—'}
              </span>
            </div>
          </div>
        </>
      )}
    </article>
  );
});
