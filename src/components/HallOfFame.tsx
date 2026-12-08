import { memo, type MouseEvent } from 'react';
import { Pause, Play, Trophy } from 'lucide-react';
import { formatAudioTime, useAudioState } from '../services/audioEngine';
import type { PodiumEntry } from '../types/gala';

export interface HallOfFameProps {
  entries: PodiumEntry[];
  source: 'tournament' | 'live-ranking' | 'hall-of-fame';
}

const RANK_META: Record<
  1 | 2 | 3,
  {
    modifier: 'gold' | 'silver' | 'bronze';
    crownSrc: string;
    rankLabel: string;
  }
> = {
  1: {
    modifier: 'gold',
    crownSrc: './assets/emotes/crown-gold.svg',
    rankLabel: '1º Puesto · Oro',
  },
  2: {
    modifier: 'silver',
    crownSrc: './assets/emotes/crown-silver.svg',
    rankLabel: '2º Puesto · Plata',
  },
  3: {
    modifier: 'bronze',
    crownSrc: './assets/emotes/crown-bronze.svg',
    rankLabel: '3º Puesto · Bronce',
  },
};

export const HallOfFame = memo(function HallOfFame({ entries, source }: HallOfFameProps) {
  const audio = useAudioState();

  const eyebrow =
    source === 'tournament'
      ? 'Podio Oficial de la Gala · Salón de la Fama'
      : source === 'live-ranking'
        ? 'Top 3 Provisional en Directo · Salón de la Fama'
        : 'Salón de la Fama · Podio Navideño';

  const subtitle =
    source === 'tournament'
      ? 'Los tres grandes temazos coronados en el Árbol de los Campeones de Operación Temazo: Edición Navidad.'
      : source === 'live-ranking'
        ? 'Podio provisional según el Voto del Trineo de Ari (60%) y la Campanada del Chat (40%).'
        : 'Escucha el podio destacado (1º Oro, 2º Plata, 3º Bronce) mientras comenzamos a abrir los Regalos de Adviento.';

  const handleTrackSeek = (
    event: MouseEvent<HTMLDivElement>,
    trackId: string,
    src: string,
    songIndex: number,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    if (audio.activeTrackId !== trackId) {
      audio.playTrack(trackId, src, songIndex);
    }
    audio.seek(ratio);
  };

  return (
    <section className="gala-section" aria-labelledby="hall-of-fame-heading">
      <div className="hall-of-fame illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <Trophy size={14} aria-hidden="true" />
            <span>{eyebrow}</span>
          </span>
          <h2 id="hall-of-fame-heading" className="section-heading__title">
            Árbol de los Campeones
          </h2>
          <p className="section-heading__subtitle">{subtitle}</p>
        </div>

        <div className="podium-grid">
          {entries.map((entry, idx) => {
            const meta = RANK_META[entry.rank];
            const trackId = `podium-${entry.rank}-${entry.songId}`;
            const isCurrent = audio.activeTrackId === trackId;
            const isPlaying = isCurrent && audio.isPlaying;
            const pct =
              isCurrent && audio.duration > 0
                ? Math.min(100, (audio.currentTime / audio.duration) * 100)
                : 0;
            const songIndex = Math.max(
              0,
              (Number(entry.songId.replace(/\D/g, '')) || idx + 1) - 1,
            );

            return (
              <article
                key={`${entry.rank}-${entry.songId}`}
                className={`podium-card podium-card--${meta.modifier}`}
              >
                <div className="podium-card__crown" aria-hidden="true">
                  <img
                    src={meta.crownSrc}
                    alt=""
                    width={entry.rank === 1 ? 34 : 26}
                    height={entry.rank === 1 ? 34 : 26}
                  />
                </div>

                <span className="podium-card__rank">{meta.rankLabel}</span>

                <img
                  className="podium-card__cover"
                  src={entry.caratula}
                  alt={`Carátula de ${entry.titulo}`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = './assets/imagen/cover-default.svg';
                  }}
                />

                <h3 className="podium-card__title">{entry.titulo}</h3>
                <p className="podium-card__author">{entry.autor}</p>

                <span className="podium-card__score">
                  <span>{entry.badge}</span>
                  {entry.notaFinal !== null && (
                    <>
                      <span>·</span>
                      <span>{entry.notaFinal.toFixed(2)}</span>
                    </>
                  )}
                </span>

                <div className="mini-player" role="group" aria-label={`Reproductor de ${entry.titulo}`}>
                  <button
                    type="button"
                    className="mini-player__btn"
                    onClick={() => audio.toggleTrack(trackId, entry.audio, songIndex)}
                    aria-label={isPlaying ? `Pausar ${entry.titulo}` : `Reproducir ${entry.titulo}`}
                  >
                    {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                  </button>

                  <div
                    className="mini-player__track"
                    role="slider"
                    tabIndex={0}
                    aria-label={`Progreso de ${entry.titulo}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(pct)}
                    onClick={(e) => handleTrackSeek(e, trackId, entry.audio, songIndex)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') audio.seek(Math.min(1, pct / 100 + 0.1));
                      if (e.key === 'ArrowLeft') audio.seek(Math.max(0, pct / 100 - 0.1));
                    }}
                  >
                    <div className="mini-player__fill" style={{ width: `${pct.toFixed(1)}%` }} />
                  </div>

                  <span className="mini-player__time">
                    {isCurrent ? formatAudioTime(audio.currentTime) : '0:00'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
});
