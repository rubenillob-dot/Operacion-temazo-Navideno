import { memo, useEffect, useState } from 'react';
import { Check, X, ZoomIn } from 'lucide-react';
import { calculateFinalScore } from '../services/scoring';
import type { GalaSong } from '../types/gala';

export interface AriScoreModalProps {
  song: GalaSong | null;
  onClose: () => void;
  onSave: (songId: string, score: number) => void;
  onOpenCover?: (song: GalaSong) => void;
}

const QUICK_MARKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export const AriScoreModal = memo(function AriScoreModal({
  song,
  onClose,
  onSave,
  onOpenCover,
}: AriScoreModalProps) {
  const [score, setScore] = useState<number>(song?.notaAri ?? 7.5);

  useEffect(() => {
    if (song) {
      setScore(song.notaAri ?? 7.5);
    }
  }, [song]);

  useEffect(() => {
    if (!song) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, song]);

  if (!song) return null;

  const projectedFinal = calculateFinalScore(score, song.notaChat);

  const handleSave = () => {
    onSave(song.id, score);
    onClose();
  };

  return (
    <div
      className="gala-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ari-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gala-modal__dialog ari-modal__dialog illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="ari-modal__header">
          <div className="ari-modal__song-meta">
            <button
              type="button"
              className="ari-modal__cover cover-zoom-btn"
              onClick={() => onOpenCover?.(song)}
              title="Ver imagen en grande"
              aria-label={`Ver carátula de ${song.titulo} en grande`}
            >
              <img
                src={song.caratula}
                alt={`Carátula de ${song.titulo}`}
                onError={(e) => {
                  e.currentTarget.src = './assets/imagen/cover-default.svg';
                }}
              />
              <span className="cover-zoom-overlay" aria-hidden="true">
                <span className="cover-zoom-overlay__badge">
                  <ZoomIn size={16} strokeWidth={2.2} />
                </span>
              </span>
            </button>
            <div>
              <h3 id="ari-modal-title" className="gala-modal__title">
                Voto del Trineo de Ari (60%)
              </h3>
              <p className="gala-modal__subtitle">
                Regalo #{String(song.numero).padStart(2, '0')} · {song.titulo} — {song.autor}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="gala-modal__close"
            onClick={onClose}
            aria-label="Cerrar modal del Voto del Trineo de Ari"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="ari-modal__slider-wrap">
          <div className="ari-modal__value" aria-live="polite">
            <span>{score.toFixed(1)}</span>
            <span className="ari-modal__value-label">Sobre 10</span>
          </div>

          <div className="ari-modal__track-col">
            <input
              type="range"
              className="ari-modal__range"
              min={0}
              max={10}
              step={0.1}
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              aria-label={`Voto del Trineo de Ari para ${song.titulo} de 0 a 10`}
            />

            <div className="ari-modal__quick-marks" role="group" aria-label="Atajos de nota">
              {QUICK_MARKS.map((mark) => (
                <button
                  key={mark}
                  type="button"
                  className={`ari-modal__quick-mark ${
                    Math.abs(score - mark) < 0.05 ? 'ari-modal__quick-mark--active' : ''
                  }`}
                  onClick={() => setScore(mark)}
                >
                  {mark}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ari-modal__actions">
          <span className="gala-modal__subtitle">
            Campanada del Chat (40%):{' '}
            <strong className="text-twitch">
              {song.notaChat !== null ? song.notaChat.toFixed(2) : 'Pendiente'}
            </strong>{' '}
            · Nota final proyectada:{' '}
            <strong className="text-gold">
              {projectedFinal !== null ? projectedFinal.toFixed(2) : '—'}
            </strong>
          </span>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--glass" onClick={onClose}>
              Cancelar
            </button>
            <button type="button" className="btn btn--gold" onClick={handleSave}>
              <Check size={16} aria-hidden="true" />
              <span>Guardar Voto del Trineo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
