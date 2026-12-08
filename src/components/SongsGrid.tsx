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
  const revealedCount = songs.filter((s) => s.revealStage === 3).length;
  const allRevealed = revealedCount === songs.length && songs.length > 0;
  const allHidden = songs.every((s) => s.revealStage === 0);

  return (
    <section className="gala-section songs-section" id="canciones" aria-labelledby="songs-heading">
      <div className="section-heading">
        <span className="section-heading__eyebrow">
          <Gift size={14} aria-hidden="true" />
          <span>Calendario de Adviento · 16 Propuestas de Discord</span>
        </span>
        <h2 id="songs-heading" className="section-heading__title">
          Las 16 Canciones Navideñas
        </h2>
        <p className="section-heading__subtitle">
          Haz clic sobre cada regalo para descubrir pista, autor de Discord con carátula y canción
          completa. Puntúa con Ari (60%) y Twitch (40%) para clasificar al Top 8.
        </p>
      </div>

      <div className="songs-toolbar">
        <div className="songs-toolbar__stats">
          <span className="songs-toolbar__stat-pill">
            Reveladas: {revealedCount}/{songs.length}
          </span>
          <span className="songs-toolbar__stat-pill">
            Puntuadas: {scoredSongsCount}/{songs.length}
          </span>
          <span className="songs-toolbar__stat-pill">Pases de Oro: {paseDeOroCount}</span>
        </div>

        <div className="songs-toolbar__actions">
          <button
            type="button"
            className="btn btn--emerald btn--sm"
            onClick={onRevealAll}
            disabled={allRevealed}
          >
            <Eye size={15} aria-hidden="true" />
            <span>Revelar todas</span>
          </button>

          <button
            type="button"
            className="btn btn--glass btn--sm"
            onClick={onHideAll}
            disabled={allHidden}
          >
            <EyeOff size={15} aria-hidden="true" />
            <span>Ocultar todas</span>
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
