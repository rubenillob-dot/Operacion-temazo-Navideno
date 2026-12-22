import { memo, useEffect } from 'react';
import { Pause, Play, X, ZoomIn } from 'lucide-react';
import { useAudioState } from '../services/audioEngine';
import type { BracketType, GalaSong, PodiumEntry } from '../types/gala';

export interface WinnerModalProps {
  bracket: BracketType | null;
  champion: GalaSong | null;
  podiumEntries: PodiumEntry[];
  onClose: () => void;
  onOpenCover?: (song: GalaSong) => void;
}

const SPARKLE_POSITIONS = [
  { top: '10%', left: '12%', delay: '0s' },
  { top: '16%', right: '14%', delay: '0.6s' },
  { top: '48%', left: '7%', delay: '1.1s' },
  { top: '52%', right: '8%', delay: '0.3s' },
  { top: '78%', left: '18%', delay: '0.9s' },
  { top: '80%', right: '16%', delay: '1.4s' },
] as const;

export const WinnerModal = memo(function WinnerModal({
  bracket,
  champion,
  podiumEntries,
  onClose,
  onOpenCover,
}: WinnerModalProps) {
  const audio = useAudioState();

  useEffect(() => {
    if (!champion) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [champion, onClose]);

  if (!champion || !bracket) return null;

  const isMain = bracket === 'main';
  const trackId = `winner-${bracket}-${champion.id}`;
  const isPlaying = audio.activeTrackId === trackId && audio.isPlaying;
  const songIndex = Math.max(0, champion.numero - 1);

  return (
    <div
      className="gala-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gala-modal__dialog winner-modal__dialog illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="winner-modal__sparkles" aria-hidden="true">
          {SPARKLE_POSITIONS.map((pos, idx) => (
            <span
              key={idx}
              className="winner-modal__sparkle"
              style={{
                top: pos.top,
                left: 'left' in pos ? pos.left : undefined,
                right: 'right' in pos ? pos.right : undefined,
                animationDelay: pos.delay,
              }}
            >
              ✦
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="gala-modal__close"
            onClick={onClose}
            aria-label="Cerrar modal de campeón"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="winner-modal__trophy" aria-hidden="true">
          {isMain ? '🏆' : '🎄'}
        </div>

        <span className="section-heading__eyebrow" style={{ marginInline: 'auto' }}>
          {isMain
            ? 'Gran Campeón · Árbol de los Campeones'
            : 'Campeón · Copa Villancico (Torneo de los Duendes)'}
        </span>

        <button
          type="button"
          className="winner-modal__cover cover-zoom-btn"
          onClick={() => onOpenCover?.(champion)}
          title="Ver imagen en grande"
          aria-label={`Ver carátula de ${champion.titulo} en grande`}
        >
          <img
            src={champion.caratula}
            alt={`Carátula de ${champion.titulo}`}
            onError={(e) => {
              e.currentTarget.src = './assets/imagen/cover-default.svg';
            }}
          />
          <span className="cover-zoom-overlay" aria-hidden="true">
            <span className="cover-zoom-overlay__badge cover-zoom-overlay__badge--lg">
              <ZoomIn size={24} strokeWidth={2.2} />
            </span>
          </span>
        </button>

        <h3 id="winner-modal-title" className="winner-modal__title">
          {champion.titulo}
        </h3>
        <p className="winner-modal__author">
          Propuesta de <strong>{champion.autor}</strong> · {champion.genero}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => audio.toggleTrack(trackId, champion.audio, songIndex)}
          >
            {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            <span>{isPlaying ? 'Pausar temazo ganador' : 'Reproducir temazo ganador'}</span>
          </button>

          <button type="button" className="btn btn--glass" onClick={onClose}>
            Continuar gala
          </button>
        </div>

        {isMain && podiumEntries.length > 0 && (
          <div className="winner-modal__podium-summary">
            {podiumEntries.map((entry) => (
              <div key={entry.rank} className="winner-modal__podium-item">
                <div className="score-badge__label">{entry.rank}º Puesto</div>
                <div style={{ fontWeight: 700, fontSize: '0.86rem', marginTop: '0.25rem' }}>
                  {entry.titulo}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{entry.autor}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
