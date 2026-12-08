import { memo, useMemo } from 'react';
import { BookOpen, Eye, EyeOff, PencilLine, Sparkles, Swords } from 'lucide-react';
import type { Song } from '../types/tournament';
import { ChristmasSongCard } from './ChristmasSongCard';

export interface RevealBoardProps {
  songs: Song[];
  onAdvanceReveal: (songId: string) => void;
  onRevertReveal: (songId: string) => void;
  onRevealAll: () => void;
  onHideAll: () => void;
  onOpenEditor: (song?: Song) => void;
  onGoToTournament: () => void;
  onSetSongAriScore?: (songId: string, score: number) => void;
  onRequestSongTwitchVote?: (song: Song) => void;
  onGoToInstructions?: () => void;
  isChatVotingOpen?: boolean;
  activeVoteSongId?: string | null;
}

export const RevealBoard = memo(function RevealBoard({
  songs,
  onAdvanceReveal,
  onRevertReveal,
  onRevealAll,
  onHideAll,
  onOpenEditor,
  onGoToTournament,
  onSetSongAriScore,
  onRequestSongTwitchVote,
  onGoToInstructions,
  isChatVotingOpen = false,
  activeVoteSongId = null,
}: RevealBoardProps) {
  const sortedSongs = useMemo(
    () => [...songs].sort((a, b) => a.slotNumber - b.slotNumber),
    [songs],
  );
  const totalSongs = sortedSongs.length;
  const fullyRevealedCount = sortedSongs.filter((song) => song.revealStage === 3).length;
  const openedSteps = sortedSongs.reduce((sum, song) => sum + song.revealStage, 0);
  const totalSteps = totalSongs * 3;
  const progressPercent = totalSteps > 0 ? Math.round((openedSteps / totalSteps) * 100) : 0;

  const allRevealed = totalSongs > 0 && fullyRevealedCount === totalSongs;
  const allHidden = openedSteps === 0;

  return (
    <section className="reveal-board" aria-labelledby="reveal-board-heading">
      <div className="reveal-hero">
        <div className="reveal-hero__grid">
          <div className="reveal-hero__copy">
            <div className="reveal-hero__kicker text-kicker">
              <Sparkles size={14} aria-hidden="true" />
              <span>Gala de Revelación · 16 Propuestas Discord · SUNO AI</span>
            </div>

            <h2 id="reveal-board-heading" className="reveal-hero__title">
              Tablero de Adviento <span className="text-gold-gradient">SUNO AI</span>
            </h2>

            <p className="reveal-hero__desc">
              Cada casilla guarda oculta una de las 16 propuestas navideñas de la comunidad
              enviadas por Discord y creadas con SUNO AI. Haz clic sobre cada regalo para
              descubrirlo paso a paso y puntúalo con los botones independientes de Ari (60%) y
              Twitch (40%).
            </p>

            <div className="reveal-steps-legend" aria-label="Pasos de revelación por casilla">
              <span className="reveal-step-chip">
                <span className="reveal-step-chip__num">1</span>
                <span>Pista misteriosa</span>
              </span>
              <span className="reveal-step-chip">
                <span className="reveal-step-chip__num">2</span>
                <span>Creador de Discord y nota SUNO AI</span>
              </span>
              <span className="reveal-step-chip">
                <span className="reveal-step-chip__num">3</span>
                <span>Temazo revelado</span>
              </span>
            </div>
          </div>

          <div className="reveal-progress-card">
            <div className="reveal-progress-card__metrics">
              <div className="reveal-metric">
                <span className="reveal-metric__label">Temazos revelados</span>
                <span className="reveal-metric__value tabular-nums">
                  {fullyRevealedCount}/{totalSongs}
                </span>
                <span className="reveal-metric__sub">Listos para octavos</span>
              </div>

              <div className="reveal-metric">
                <span className="reveal-metric__label">Pasos abiertos</span>
                <span className="reveal-metric__value tabular-nums">
                  {openedSteps}/{totalSteps}
                </span>
                <span className="reveal-metric__sub">{progressPercent}% del tablero</span>
              </div>
            </div>

            <div
              className="reveal-progress-bar"
              role="progressbar"
              aria-label="Progreso de revelación del tablero navideño"
              aria-valuemin={0}
              aria-valuemax={totalSteps}
              aria-valuenow={openedSteps}
            >
              <div
                className="reveal-progress-bar__fill"
                style={{ transform: `scaleX(${(progressPercent / 100).toFixed(3)})` }}
              />
            </div>

            <div className="reveal-progress-card__footer">
              <span>
                {allRevealed
                  ? '¡Cartel completo revelado! Todo listo para el 1vs1.'
                  : 'Puedes retroceder un paso en cada casilla si haces clic por error.'}
              </span>
              <span className="font-mono">{progressPercent}%</span>
            </div>
          </div>
        </div>

        <div className="reveal-hero__controls">
          <div className="reveal-hero__control-group">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onOpenEditor()}
            >
              <PencilLine size={16} aria-hidden="true" />
              <span>Gestionar propuestas Discord</span>
            </button>

            {onGoToInstructions && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onGoToInstructions}
              >
                <BookOpen size={16} aria-hidden="true" />
                <span>Instrucciones · SUNO AI</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-emerald"
              onClick={onRevealAll}
              disabled={allRevealed}
            >
              <Eye size={16} aria-hidden="true" />
              <span>Revelar todo</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={onHideAll}
              disabled={allHidden}
            >
              <EyeOff size={16} aria-hidden="true" />
              <span>Reiniciar ocultación</span>
            </button>
          </div>

          <button type="button" className="btn btn-gold" onClick={onGoToTournament}>
            <Swords size={16} aria-hidden="true" />
            <span>Ir al Torneo 1vs1</span>
          </button>
        </div>
      </div>

      <div className="reveal-grid">
        {sortedSongs.map((song) => (
          <ChristmasSongCard
            key={song.id}
            song={song}
            onAdvanceReveal={onAdvanceReveal}
            onRevertReveal={onRevertReveal}
            onEditSong={onOpenEditor}
            onSetAriScore={onSetSongAriScore}
            onRequestTwitchVote={onRequestSongTwitchVote}
            isTwitchVotingLive={Boolean(isChatVotingOpen && activeVoteSongId === song.id)}
          />
        ))}
      </div>
    </section>
  );
});
