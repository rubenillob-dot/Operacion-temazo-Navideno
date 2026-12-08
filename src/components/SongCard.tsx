import { memo, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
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
  const [revealing, setRevealing] = useState(false);
  const prevStageRef = useRef(song.revealStage);

  useEffect(() => {
    const prev = prevStageRef.current;
    prevStageRef.current = song.revealStage;
    if (song.revealStage > prev) {
      setRevealing(true);
      const t = window.setTimeout(() => setRevealing(false), 440);
      return () => window.clearTimeout(t);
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
    revealing ? 'song-card--revealing' : '',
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
          ? `Casilla navideña ${slotTag} oculta. Haz clic para revelar la pista.`
          : song.revealStage === 1
            ? `Casilla ${slotTag}, pista revelada. Haz clic para ver autor de Discord y carátula.`
            : song.revealStage === 2
              ? `Casilla ${slotTag}, propuesta de ${song.autor}. Haz clic para revelar la canción completa.`
              : `Canción ${slotTag}: ${song.titulo} por ${song.autor}.`
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
    >
      {/* Lazos de regalo navideño en estado oculto */}
      {song.revealStage === 0 && (
        <>
          <span className="song-card__ribbon-h" aria-hidden="true" />
          <span className="song-card__ribbon-v" aria-hidden="true" />
        </>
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

      {/* STAGE 0: Regalo de Adviento oculto */}
      {song.revealStage === 0 && (
        <div className="song-card__gift">
          <div className="song-card__seal" aria-hidden="true">
            {String(song.numero).padStart(2, '0')}
          </div>
          <span className="song-card__gift-label">Regalo Navideño {slotTag}</span>
          <span className="song-card__gift-hint">Clic para abrir pista · Paso 1/3</span>
        </div>
      )}

      {/* STAGE 1: Pista misteriosa */}
      {song.revealStage === 1 && (
        <div className="song-card__clue-wrap">
          <span className="song-card__tag">
            <Sparkles size={12} aria-hidden="true" />
            <span>{song.estiloNavideno}</span>
          </span>
          <p className="song-card__clue">“{song.pista}”</p>
          <span className="btn btn--glass btn--sm song-card__reveal-cta">
            Clic para revelar autor y carátula · Paso 2/3
          </span>
        </div>
      )}

      {/* STAGE 2: Autor de Discord y carátula */}
      {song.revealStage === 2 && (
        <div className="song-card__preview">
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
            Clic para revelar temazo completo · Paso 3/3
          </span>
        </div>
      )}

      {/* STAGE 3: Canción completa revelada */}
      {song.revealStage === 3 && (
        <>
          <div className="song-card__header">
            <div className="song-card__cover-wrap">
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

            <div className="song-card__meta">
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
          <div className="audio-player" role="group" aria-label={`Reproductor de ${song.titulo}`}>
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
          <div className="song-card__actions">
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
          <div className="score-badges" aria-label={`Puntuaciones de ${song.titulo}`}>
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
