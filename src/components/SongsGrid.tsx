import { memo } from 'react';
import { Eye, EyeOff, Gift, Info } from 'lucide-react';
import { MAX_PASE_DE_ORO } from '../hooks/useGalaState';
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
  onOpenCover: (song: GalaSong) => void;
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
  onOpenCover,
  onOpenAriModal,
  onStartTwitchVote,
}: SongsGridProps) {
  const revealedCount = songs.filter((s) => s.revealStage >= 3).length;
  const allRevealed = revealedCount === songs.length && songs.length > 0;
  const allHidden = songs.every((s) => s.revealStage === 0);
  const canGrantPaseDeOro = paseDeOroCount < MAX_PASE_DE_ORO;

  return (
    <section className="gala-section songs-section" id="canciones" aria-labelledby="songs-heading">
      <div className="section-heading">
        <span className="section-heading__eyebrow">
          <Gift size={14} aria-hidden="true" />
          <span>13 Paquetes Sorpresa · Propuestas de Discord</span>
        </span>
        <h2 id="songs-heading" className="section-heading__title">
          Los 13 Regalos de Adviento
        </h2>
        <p className="section-heading__subtitle">
          Pulsa sobre cualquier paquete sorpresa para desenvolver el temazo, escucharlo y puntuarlo
          en directo.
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
            title={`Estrellas Mágicas activas (máximo ${MAX_PASE_DE_ORO} en todo el concurso · pase directo a Semifinales sin nota)`}
          >
            Estrellas Mágicas: {paseDeOroCount}/{MAX_PASE_DE_ORO}
          </span>
          <a
            href="#estrella-magica-info"
            className="songs-toolbar__stat-pill songs-toolbar__info-link"
            title="Ver información completa sobre qué es la Estrella Mágica y qué hace"
          >
            <Info size={13} aria-hidden="true" />
            <span>¿Qué es la Estrella Mágica?</span>
          </a>
        </div>

        <div className="songs-toolbar__actions">
          <button
            type="button"
            className="btn btn--emerald btn--sm"
            onClick={onRevealAll}
            disabled={allRevealed}
            title="Desenvolver los 13 Regalos de Adviento a la vez"
          >
            <Eye size={15} aria-hidden="true" />
            <span>Abrir todos los regalos</span>
          </button>

          <button
            type="button"
            className="btn btn--glass btn--sm"
            onClick={onHideAll}
            disabled={allHidden}
            title="Volver a envolver los 13 Regalos de Adviento"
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
            canGrantPaseDeOro={canGrantPaseDeOro}
            onOpenLyrics={onOpenLyrics}
            onOpenCover={onOpenCover}
            onOpenAriModal={onOpenAriModal}
            onStartTwitchVote={onStartTwitchVote}
            isTwitchVotingLive={Boolean(isTwitchVotingOpen && activeTwitchSongId === song.id)}
          />
        ))}
      </div>
    </section>
  );
});
