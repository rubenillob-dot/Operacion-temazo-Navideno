import { memo } from 'react';
import { Eye, EyeOff, Gift } from 'lucide-react';
import type { GalaSong } from '../types/gala';
import { SongCard } from './SongCard';

export interface SongsGridProps {
  songs: GalaSong[];
  paseDeOroCount: number;
  scoredSongsCount: number;
  activeTwitchSongId: string | null;
  isTwitchVotingOpen: boolean;
  onAdvanceReveal: (songId: string) => void;
  onRevertReveal: (songId: string) => void;
  onRevealAll: () => void;
  onHideAll: () => void;
  onTogglePaseDeOro: (songId: string) => void;
  onOpenLyrics: (song: GalaSong) => void;
  onOpenAriModal: (song: GalaSong) => void;
  onStartTwitchVote: (song: GalaSong) => void;
}

export const SongsGrid = memo(function SongsGrid({
  songs,
  paseDeOroCount,
  scoredSongsCount,
  activeTwitchSongId,
  isTwitchVotingOpen,
  onAdvanceReveal,
  onRevertReveal,
  onRevealAll,
  onHideAll,
  onTogglePaseDeOro,
  onOpenLyrics,
  onOpenAriModal,
  onStartTwitchVote,
}: SongsGridProps) {
  const revealedCount = songs.filter((s) => s.revealStage >= 3).length;
  const allRevealed = revealedCount === songs.length && songs.length > 0;
  const allHidden = songs.every((s) => s.revealStage === 0);

  return (
    <section className="gala-section songs-section" id="canciones" aria-labelledby="songs-heading">
      <div className="section-heading">
        <span className="section-heading__eyebrow">
          <Gift size={14} aria-hidden="true" />
          <span>16 Paquetes Sorpresa · Propuestas de Discord</span>
        </span>
        <h2 id="songs-heading" className="section-heading__title">
          Los 16 Regalos de Adviento
        </h2>
        <p className="section-heading__subtitle">
          Pulsa sobre cualquier Regalo de Adviento para desenvolver el temazo completo de una sola
          vez. Puntúalo con el Voto del Trineo de Ari (60%) y la Campanada del Chat (40%).
        </p>
      </div>

      <div className="songs-toolbar">
        <div className="songs-toolbar__stats">
          <span className="songs-toolbar__stat-pill">
            Regalos abiertos: {revealedCount}/{songs.length}
          </span>
          <span className="songs-toolbar__stat-pill">
            Puntuados: {scoredSongsCount}/{songs.length}
          </span>
          <span
            className="songs-toolbar__stat-pill"
            title="Estrellas Mágicas activas (pase directo al Top 8)"
          >
            Estrellas Mágicas: {paseDeOroCount}
          </span>
        </div>

        <div className="songs-toolbar__actions">
          <button
            type="button"
            className="btn btn--emerald btn--sm"
            onClick={onRevealAll}
            disabled={allRevealed}
            title="Desenvolver los 16 Regalos de Adviento a la vez"
          >
            <Eye size={15} aria-hidden="true" />
            <span>Abrir todos los regalos</span>
          </button>

          <button
            type="button"
            className="btn btn--glass btn--sm"
            onClick={onHideAll}
            disabled={allHidden}
            title="Volver a envolver los 16 Regalos de Adviento"
          >
            <EyeOff size={15} aria-hidden="true" />
            <span>Envolver todos</span>
          </button>
        </div>
      </div>

      <div className="songs-grid">
        {songs.map((song) => (
          <SongCard
            key={song.id}
            song={song}
            onAdvanceReveal={onAdvanceReveal}
            onRevertReveal={onRevertReveal}
            onTogglePaseDeOro={onTogglePaseDeOro}
            onOpenLyrics={onOpenLyrics}
            onOpenAriModal={onOpenAriModal}
            onStartTwitchVote={onStartTwitchVote}
            isTwitchVotingLive={Boolean(isTwitchVotingOpen && activeTwitchSongId === song.id)}
          />
        ))}
      </div>
    </section>
  );
});
