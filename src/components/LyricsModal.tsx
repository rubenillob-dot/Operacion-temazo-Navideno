import { memo, useEffect, useState } from 'react';
import { Eye, EyeOff, FileText, X } from 'lucide-react';
import type { GalaSong } from '../types/gala';

export interface LyricsModalProps {
  song: GalaSong | null;
  onClose: () => void;
}

export const LyricsModal = memo(function LyricsModal({ song, onClose }: LyricsModalProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  // Siempre empieza oculta para evitar spoilers al abrir una canción nueva
  useEffect(() => {
    setIsRevealed(false);
  }, [song?.id]);

  useEffect(() => {
    if (!song) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, song]);

  if (!song) return null;

  return (
    <div
      className="gala-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lyrics-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gala-modal__dialog lyrics-modal__dialog illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="gala-modal__header">
          <div>
            <h3 id="lyrics-modal-title" className="gala-modal__title">
              <FileText
                size={18}
                style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px' }}
                aria-hidden="true"
              />
              {song.titulo}
            </h3>
            <p className="gala-modal__subtitle">
              {song.autor} · {song.genero}
            </p>
          </div>

          <button
            type="button"
            className="gala-modal__close"
            onClick={onClose}
            aria-label="Cerrar letra"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div
          className={`lyrics-spoiler-curtain ${
            isRevealed ? 'lyrics-spoiler-curtain--revealed' : ''
          }`}
        >
          <div className="lyrics-spoiler-curtain__overlay">
            <EyeOff size={28} className="text-gold" aria-hidden="true" />
            <p className="gala-modal__subtitle" style={{ maxWidth: '40ch' }}>
              Letra oculta para evitar spoilers en directo. Pulsa el botón cuando quieras mostrarla
              en pantalla.
            </p>
            <button
              type="button"
              className="btn btn--emerald"
              onClick={() => setIsRevealed(true)}
            >
              <Eye size={16} aria-hidden="true" />
              <span>Mostrar letra</span>
            </button>
          </div>

          <div className="lyrics-content" aria-hidden={!isRevealed}>
            {song.letra}
          </div>
        </div>

        <div className="gala-modal__footer">
          <button
            type="button"
            className="btn btn--glass"
            onClick={() => setIsRevealed((prev) => !prev)}
          >
            {isRevealed ? (
              <>
                <EyeOff size={15} aria-hidden="true" />
                <span>Ocultar letra (anti-spoiler)</span>
              </>
            ) : (
              <>
                <Eye size={15} aria-hidden="true" />
                <span>Mostrar letra</span>
              </>
            )}
          </button>

          <button type="button" className="btn btn--gold" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
});
