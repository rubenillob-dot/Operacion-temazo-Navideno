import { memo, useEffect } from 'react';
import { X } from 'lucide-react';
import type { GalaSong } from '../types/gala';

export interface CoverLightboxModalProps {
  song: GalaSong | null;
  onClose: () => void;
}

export const CoverLightboxModal = memo(function CoverLightboxModal({
  song,
  onClose,
}: CoverLightboxModalProps) {
  useEffect(() => {
    if (!song) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, song]);

  if (!song) return null;

  const slotTag = `#${String(song.numero).padStart(2, '0')}`;

  return (
    <div
      className="gala-modal cover-lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cover-lightbox-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="gala-modal__dialog cover-lightbox__dialog illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="gala-modal__header cover-lightbox__header">
          <div>
            <h3 id="cover-lightbox-title" className="gala-modal__title">
              {song.titulo}
            </h3>
            <p className="gala-modal__subtitle">
              Regalo {slotTag} · {song.autor} · {song.genero}
            </p>
          </div>

          <button
            type="button"
            className="gala-modal__close"
            onClick={onClose}
            aria-label="Cerrar imagen ampliada"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="cover-lightbox__stage">
          <img
            className="cover-lightbox__image"
            src={song.caratula}
            alt={`Carátula ampliada de ${song.titulo} por ${song.autor}`}
            onError={(event) => {
              event.currentTarget.src = './assets/imagen/cover-default.svg';
            }}
          />
        </div>
      </div>
    </div>
  );
});
