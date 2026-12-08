import { memo, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react';
import {
  CheckCircle2,
  Crown,
  ExternalLink,
  Music2,
  Pencil,
  Radio,
  RotateCcw,
  Sparkles,
  Youtube,
} from 'lucide-react';
import type { OrnamentType, Song } from '../types/tournament';

export interface ChristmasSongCardProps {
  song: Song;
  onAdvanceReveal: (songId: string) => void;
  onRevertReveal: (songId: string) => void;
  onEditSong?: (song: Song) => void;
  onSetAriScore?: (songId: string, score: number) => void;
  onRequestTwitchVote?: (song: Song) => void;
  isTwitchVotingLive?: boolean;
}

const ARI_QUICK_SCORES = [5, 6, 7, 8, 9, 10] as const;

function getSafeExternalUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return null;
  }

  const candidate = /^(www\.)?suno\.(com|ai)\b/i.test(trimmed) ? `https://${trimmed}` : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

type BurstStyle = CSSProperties & {
  '--burst-x'?: string;
  '--burst-y'?: string;
};

const BURST_VECTORS: Array<{ x: number; y: number; size: number }> = [
  { x: -64, y: -52, size: 12 },
  { x: 66, y: -48, size: 11 },
  { x: -72, y: 42, size: 10 },
  { x: 70, y: 46, size: 12 },
  { x: 0, y: -70, size: 14 },
  { x: 6, y: 68, size: 11 },
];

function CornerFlourish({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg
      className={`song-card__corner song-card__corner--${position}`}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 18V6C2 3.79086 3.79086 2 6 2H18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6.5 11.5V7.5C6.5 6.94772 6.94772 6.5 7.5 6.5H11.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="4.5" cy="4.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

function ChristmasOrnamentSvg({ type, size = 34 }: { type: OrnamentType; size?: number }) {
  switch (type) {
    case 'star':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M18 3L21.3 13.6L32 18L21.3 22.4L18 33L14.7 22.4L4 18L14.7 13.6L18 3Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'bauble':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path d="M18 3.5V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <rect
            x="14"
            y="7.5"
            width="8"
            height="3.8"
            rx="1.2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle
            cx="18"
            cy="21"
            r="10.2"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M9 19.5C12.2 21.8 15 21.8 18 19.5C21 17.2 23.8 17.2 27 19.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="18" cy="24.8" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'snowflake':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M18 4V32M4 18H32M8.1 8.1L27.9 27.9M27.9 8.1L8.1 27.9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M15 7L18 10L21 7M15 29L18 26L21 29M7 15L10 18L7 21M29 15L26 18L29 21"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="3" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M18 6C12.8 6 10 10 10 15.2V20.5L7.5 24.5H28.5L26 20.5V15.2C26 10 23.2 6 18 6Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M18 3.5V6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M14.8 26.8C15.4 28.4 16.6 29.5 18 29.5C19.4 29.5 20.6 28.4 21.2 26.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'wreath':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <circle
            cx="18"
            cy="18.5"
            r="10.2"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeDasharray="4 2.6"
          />
          <circle cx="18" cy="18.5" r="6.4" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
          <path
            d="M18 8.5L14.5 5.5L13.5 9.2L18 10.6L22.5 9.2L21.5 5.5L18 8.5Z"
            fill="currentColor"
          />
          <circle cx="18" cy="28.7" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'gift':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <rect
            x="6.5"
            y="14"
            width="23"
            height="16"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x="5"
            y="10.5"
            width="26"
            height="4.6"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M18 10.5V30" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M18 10.5C16.2 7.2 12.2 6.5 11.4 8.5C10.8 9.9 13.5 10.5 18 10.5ZM18 10.5C19.8 7.2 23.8 6.5 24.6 8.5C25.2 9.9 22.5 10.5 18 10.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export const ChristmasSongCard = memo(function ChristmasSongCard({
  song,
  onAdvanceReveal,
  onRevertReveal,
  onEditSong,
  onSetAriScore,
  onRequestTwitchVote,
  isTwitchVotingLive = false,
}: ChristmasSongCardProps) {
  const [justRevealed, setJustRevealed] = useState(false);
  const [isAriPickerOpen, setIsAriPickerOpen] = useState(false);
  const previousStageRef = useRef(song.revealStage);

  useEffect(() => {
    const prevStage = previousStageRef.current;
    previousStageRef.current = song.revealStage;

    if (song.revealStage > prevStage) {
      setJustRevealed(true);
      const timer = window.setTimeout(() => {
        setJustRevealed(false);
      }, 780);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [song.revealStage]);

  const slotLabel = `#${String(song.slotNumber).padStart(2, '0')}`;
  const isInteractive = song.revealStage < 3;
  const discordAuthor = song.discordAuthor?.trim() || song.artist;
  const accessibleSubject = song.revealStage === 3 ? song.title : `Casilla ${slotLabel}`;

  const ariScore =
    typeof song.ariScore === 'number' && Number.isFinite(song.ariScore) ? song.ariScore : null;
  const chatAvg =
    typeof song.chatAvg === 'number' && Number.isFinite(song.chatAvg) ? song.chatAvg : null;
  const hasAnyScore = ariScore !== null || chatAvg !== null;

  const ariWeighted = ariScore !== null ? (ariScore / 10) * 60 : 0;
  const chatWeighted = chatAvg !== null ? (chatAvg / 10) * 40 : 0;
  const totalWeighted = ariWeighted + chatWeighted;

  const ariButtonLabel = ariScore !== null ? `ARI · ${ariScore.toFixed(1)}` : 'ARI 60%';
  const twitchButtonLabel = isTwitchVotingLive
    ? 'EN VIVO 30s'
    : chatAvg !== null
      ? `TWITCH · ${chatAvg.toFixed(1)}`
      : 'TWITCH 40%';

  const ariButtonAriaLabel =
    ariScore !== null
      ? `Nota de Ari para ${accessibleSubject}: ${ariScore.toFixed(1)} sobre 10. Pulsar para ajustar`
      : `Votar nota de Ari (60%) para ${accessibleSubject}`;

  const twitchButtonAriaLabel = isTwitchVotingLive
    ? `Votación de Twitch en vivo (30 segundos) para ${accessibleSubject}`
    : chatAvg !== null
      ? `Votación de Twitch (40%) para ${accessibleSubject}: media ${chatAvg.toFixed(1)}. Pulsar para votar de nuevo`
      : `Abrir votación de Twitch 40% (30 segundos) para ${accessibleSubject}`;

  const safeSunoHref = getSafeExternalUrl(song.sunoUrl);
  const youtubeHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    song.youtubeQuery?.trim() || `${discordAuthor} ${song.title}`,
  )}`;

  const handleCardClick = () => {
    if (isInteractive) {
      onAdvanceReveal(song.id);
    }
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isInteractive || event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onAdvanceReveal(song.id);
    }
  };

  const handleRevertClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onRevertReveal(song.id);
  };

  const handleEditClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onEditSong?.(song);
  };

  const handleExternalLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
  };

  const handleVotingContainerClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  const handleVotingContainerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  const handleToggleAriPicker = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setIsAriPickerOpen((prev) => !prev);
  };

  const handleTwitchVoteClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onRequestTwitchVote?.(song);
  };

  const ariaLabel =
    song.revealStage === 0
      ? `Casilla ${slotLabel}, oculta. Pulsa para abrir la pista, paso 1 de 3.`
      : song.revealStage === 1
        ? `Casilla ${slotLabel}, pista revelada. Pulsa para descubrir el creador de Discord y la nota SUNO AI, paso 2 de 3.`
        : song.revealStage === 2
          ? `Casilla ${slotLabel}, propuesta de Discord de ${discordAuthor}. Pulsa para revelar el temazo, paso 3 de 3.`
          : `Casilla ${slotLabel}, temazo revelado: ${song.title}, propuesta de ${discordAuthor}.`;

  return (
    <article
      className={`song-card song-card--stage-${song.revealStage} ${
        isInteractive ? 'song-card--interactive' : ''
      }`}
      data-accent={song.accentColor}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
    >
      {/* Lazos de regalo en Estado 0 */}
      {song.revealStage === 0 && (
        <>
          <span className="song-card__ribbon-v" aria-hidden="true" />
          <span className="song-card__ribbon-h" aria-hidden="true" />
        </>
      )}

      {/* Esquinas doradas ornamentales */}
      <CornerFlourish position="tl" />
      <CornerFlourish position="tr" />
      <CornerFlourish position="bl" />
      <CornerFlourish position="br" />

      {/* Animación navideña al avanzar de paso */}
      {justRevealed && (
        <>
          <div className="song-card__sheen" aria-hidden="true" />
          <div className="song-card__sparkles" aria-hidden="true">
            {BURST_VECTORS.map((vector, index) => {
              const burstStyle: BurstStyle = {
                '--burst-x': `${vector.x}px`,
                '--burst-y': `${vector.y}px`,
              };
              return (
                <span key={index} className="song-card__spark" style={burstStyle}>
                  <svg viewBox="0 0 24 24" width={vector.size} height={vector.size} fill="currentColor">
                    <path d="M12 1.5l2.2 7.3 7.3 2.2-7.3 2.2-2.2 7.3-2.2-7.3-7.3-2.2 7.3-2.2L12 1.5z" />
                  </svg>
                </span>
              );
            })}
          </div>
        </>
      )}

      {/* Cabecera: Número + 3 estrellas de progreso + controles sutiles */}
      <header className="song-card__header">
        <div className="song-card__slot-group">
          <span className="song-card__slot">{slotLabel}</span>
          <div
            className="song-card__stars"
            aria-label={`Progreso de revelación: ${song.revealStage} de 3 pasos`}
          >
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`song-card__star-pip ${
                  song.revealStage >= step ? 'song-card__star-pip--filled' : ''
                }`}
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor">
                  <path d="M8 1.2l1.85 4.4 4.75.42-3.6 3.12 1.08 4.66L8 11.35 3.92 13.8 5 9.14 1.4 6.02l4.75-.42L8 1.2z" />
                </svg>
              </span>
            ))}
          </div>
        </div>

        <div className="song-card__actions">
          {song.revealStage > 0 && (
            <button
              type="button"
              className="song-card__mini-btn"
              onClick={handleRevertClick}
              title="Retroceder un paso"
              aria-label={`Retroceder un paso en la casilla ${slotLabel}`}
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          )}
          {onEditSong && (
            <button
              type="button"
              className="song-card__mini-btn"
              onClick={handleEditClick}
              title="Editar canción"
              aria-label={`Editar canción de la casilla ${slotLabel}`}
            >
              <Pencil size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Contenido dinámico según fase de revelación */}
      <div
        key={`${song.id}-stage-${song.revealStage}`}
        className={`song-card__body ${justRevealed ? 'song-card__body--animated' : ''}`}
      >
        {song.revealStage === 0 && (
          <div className="song-card__sealed">
            <div className="song-card__seal">
              <ChristmasOrnamentSvg type={song.ornamentType} size={38} />
            </div>
            <h3 className="song-card__sealed-title">Regalo {slotLabel}</h3>
            <span className="song-card__sealed-sub">Casilla de Adviento · Oculta</span>
          </div>
        )}

        {song.revealStage === 1 && (
          <div className="song-card__stage-1">
            <div className="song-card__vibe-row">
              <span className="song-card__vibe-pill">
                <Sparkles size={12} aria-hidden="true" />
                <span>{song.vibe}</span>
              </span>
              <span className="song-card__ornament-mini">
                <ChristmasOrnamentSvg type={song.ornamentType} size={22} />
              </span>
            </div>

            <div className="song-card__clue-box">
              <span className="song-card__clue-mark" aria-hidden="true">
                “
              </span>
              <p className="song-card__clue-text">{song.clue}</p>
            </div>
          </div>
        )}

        {song.revealStage === 2 && (
          <div className="song-card__stage-2">
            <div>
              <span className="song-card__artist-label">Propuesta de Discord · SUNO AI</span>
              <h3 className="song-card__artist-name">{discordAuthor}</h3>
            </div>

            <div className="song-card__meta-chips">
              <span className="song-card__meta-chip song-card__meta-chip--year">{song.year}</span>
              <span className="song-card__meta-chip">{song.genre}</span>
            </div>

            <div className="song-card__fact-box">
              <span className="song-card__fact-label">Nota de Discord</span>
              <p className="song-card__fact-text">{song.funFact}</p>
            </div>
          </div>
        )}

        {song.revealStage === 3 && (
          <div className="song-card__stage-3">
            <div className="song-card__revealed-top">
              <span className="song-card__ready-badge">
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>Lista para el 1vs1</span>
              </span>
              <span className="song-card__ornament-crest">
                <ChristmasOrnamentSvg type={song.ornamentType} size={20} />
              </span>
            </div>

            <h3 className="song-card__title">{song.title}</h3>
            <div className="song-card__revealed-author">
              <span className="song-card__artist-label">Propuesta de Discord · SUNO AI</span>
              <p className="song-card__revealed-artist">{discordAuthor}</p>
            </div>

            <div className="song-card__meta-chips">
              <span className="song-card__meta-chip song-card__meta-chip--year">{song.year}</span>
              <span className="song-card__meta-chip">{song.genre}</span>
            </div>
          </div>
        )}
      </div>

      {/* Botones de votación independientes (ARI 60% / TWITCH 40%) */}
      <div
        className="song-card__voting"
        onClick={handleVotingContainerClick}
        onKeyDown={handleVotingContainerKeyDown}
      >
        <div className="song-card__vote-row">
          <button
            type="button"
            data-testid="card-vote-ari"
            className={`song-card__vote-btn song-card__vote-btn--ari${
              isAriPickerOpen ? ' is-open' : ''
            }${ariScore !== null ? ' has-score' : ''}`}
            onClick={handleToggleAriPicker}
            aria-expanded={isAriPickerOpen}
            aria-label={ariButtonAriaLabel}
          >
            <Crown size={13} aria-hidden="true" />
            <span>{ariButtonLabel}</span>
          </button>

          <button
            type="button"
            data-testid="card-vote-twitch"
            className={`song-card__vote-btn song-card__vote-btn--twitch${
              isTwitchVotingLive ? ' is-live' : ''
            }${chatAvg !== null ? ' has-score' : ''}`}
            onClick={handleTwitchVoteClick}
            aria-label={twitchButtonAriaLabel}
          >
            <Radio size={13} aria-hidden="true" />
            <span>{twitchButtonLabel}</span>
          </button>
        </div>

        {isAriPickerOpen && (
          <div
            className="song-card__ari-picker"
            role="group"
            aria-label={`Selector de nota de Ari para ${accessibleSubject}`}
          >
            <div className="song-card__ari-picker-head">
              <span className="song-card__ari-picker-title">Nota de Ari (60%)</span>
              <span className="song-card__ari-picker-value tabular-nums">
                {ariScore !== null ? `${ariScore.toFixed(1)} / 10` : 'Sin nota'}
              </span>
            </div>

            <div className="song-card__ari-quick-row">
              {ARI_QUICK_SCORES.map((val) => {
                const isSelected = ariScore !== null && Math.abs(ariScore - val) < 0.01;
                return (
                  <button
                    key={val}
                    type="button"
                    className={`song-card__ari-quick-btn${isSelected ? ' is-active' : ''}`}
                    onClick={() => onSetAriScore?.(song.id, val)}
                    aria-pressed={isSelected}
                    aria-label={`Asignar nota ${val} de Ari a ${accessibleSubject}`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>

            <div className="song-card__ari-slider-row">
              <input
                type="range"
                className="song-card__ari-slider"
                min={0}
                max={10}
                step={0.5}
                value={ariScore ?? 0}
                onChange={(event) => onSetAriScore?.(song.id, Number(event.target.value))}
                aria-label={`Deslizador nota de Ari del 0 al 10 para ${accessibleSubject}`}
              />
              <button
                type="button"
                className="song-card__ari-done-btn"
                onClick={() => setIsAriPickerOpen(false)}
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {hasAnyScore && (
          <div className="song-card__score-strip" aria-live="polite">
            <span className="song-card__score-total tabular-nums">
              Total 60/40: {totalWeighted.toFixed(1)}%
            </span>
            <span className="song-card__score-detail tabular-nums">
              Ari {ariWeighted.toFixed(1)}% · Chat {chatWeighted.toFixed(1)}%
              {typeof song.chatVotes === 'number' && song.chatVotes > 0
                ? ` (${song.chatVotes})`
                : ''}
            </span>
          </div>
        )}
      </div>

      {/* Pie interactivo / enlace SUNO AI o YouTube */}
      <footer className="song-card__footer">
        {song.revealStage === 0 && (
          <div className="song-card__prompt">
            <span>Clic para abrir pista</span>
            <span className="song-card__stage-tag">Paso 1/3</span>
          </div>
        )}

        {song.revealStage === 1 && (
          <div className="song-card__prompt">
            <span>Clic para descubrir creador</span>
            <span className="song-card__stage-tag">Paso 2/3</span>
          </div>
        )}

        {song.revealStage === 2 && (
          <div className="song-card__prompt song-card__prompt--final">
            <span>Clic para revelar el temazo</span>
            <span className="song-card__stage-tag">Paso 3/3</span>
          </div>
        )}

        {song.revealStage === 3 && (
          <>
            <span className="song-card__vibe-foot">{song.vibe}</span>
            {safeSunoHref ? (
              <a
                className="song-card__yt-btn song-card__suno-btn"
                href={safeSunoHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleExternalLinkClick}
                aria-label={`Escuchar ${song.title} de ${discordAuthor} en SUNO AI`}
              >
                <Music2 size={14} aria-hidden="true" />
                <span>Escuchar en SUNO AI</span>
                <ExternalLink size={11} aria-hidden="true" />
              </a>
            ) : (
              <a
                className="song-card__yt-btn"
                href={youtubeHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleExternalLinkClick}
                aria-label={`Buscar ${song.title} de ${discordAuthor} en YouTube`}
              >
                <Youtube size={14} aria-hidden="true" />
                <span>YouTube</span>
              </a>
            )}
          </>
        )}
      </footer>
    </article>
  );
});
