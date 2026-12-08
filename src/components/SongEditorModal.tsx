import { memo, useEffect, useMemo, useState } from 'react';
import type { FormEvent, MouseEvent } from 'react';
import { Check, RotateCcw, Save, X } from 'lucide-react';
import type { Song } from '../types/tournament';

export interface SongEditorModalProps {
  isOpen: boolean;
  songs: Song[];
  initialSongId?: string | null;
  onClose: () => void;
  onSaveSong: (songId: string, updates: Partial<Song>) => void;
  onResetSongs: () => void;
}

interface SongFormDraft {
  title: string;
  artist: string;
  year: string;
  genre: string;
  vibe: string;
  clue: string;
  funFact: string;
}

function createDraftFromSong(song: Song): SongFormDraft {
  return {
    title: song.title,
    artist: song.artist,
    year: String(song.year),
    genre: song.genre,
    vibe: song.vibe,
    clue: song.clue,
    funFact: song.funFact,
  };
}

export const SongEditorModal = memo(function SongEditorModal({
  isOpen,
  songs,
  initialSongId,
  onClose,
  onSaveSong,
  onResetSongs,
}: SongEditorModalProps) {
  const sortedSongs = useMemo(
    () => [...songs].sort((a, b) => a.slotNumber - b.slotNumber),
    [songs],
  );
  const defaultSongId = sortedSongs[0]?.id ?? '';

  const [selectedSongId, setSelectedSongId] = useState<string>(initialSongId || defaultSongId);
  const [draft, setDraft] = useState<SongFormDraft>(() => {
    const initialSong =
      sortedSongs.find((song) => song.id === (initialSongId || defaultSongId)) ?? sortedSongs[0];
    return initialSong
      ? createDraftFromSong(initialSong)
      : { title: '', artist: '', year: '2024', genre: '', vibe: '', clue: '', funFact: '' };
  });
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const activeSong = sortedSongs.find((song) => song.id === selectedSongId) ?? sortedSongs[0];

  // Sincroniza selección al abrir el modal o cambiar la canción inicial solicitada
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const targetId =
      initialSongId && sortedSongs.some((song) => song.id === initialSongId)
        ? initialSongId
        : sortedSongs[0]?.id ?? '';

    setSelectedSongId(targetId);
    setSavedFeedback(null);
    setConfirmingReset(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialSongId]);

  // Carga el borrador al cambiar de casilla o tras restaurar el cartel
  useEffect(() => {
    if (!isOpen || !activeSong) {
      return;
    }
    setDraft(createDraftFromSong(activeSong));
  }, [isOpen, activeSong]);

  // Cierre con Escape y bloqueo de scroll del body mientras el modal está abierto
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !activeSong) {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleSelectSlot = (song: Song) => {
    setSelectedSongId(song.id);
    setDraft(createDraftFromSong(song));
    setSavedFeedback(null);
    setConfirmingReset(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedYear = Number.parseInt(draft.year, 10);
    const cleanTitle = draft.title.trim() || activeSong.title;
    const cleanArtist = draft.artist.trim() || activeSong.artist;

    onSaveSong(activeSong.id, {
      title: cleanTitle,
      artist: cleanArtist,
      year: Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100 ? parsedYear : activeSong.year,
      genre: draft.genre.trim() || activeSong.genre,
      vibe: draft.vibe.trim() || activeSong.vibe,
      clue: draft.clue.trim() || activeSong.clue,
      funFact: draft.funFact.trim() || activeSong.funFact,
      youtubeQuery: `${cleanArtist} ${cleanTitle}`,
    });

    const slotLabel = `#${String(activeSong.slotNumber).padStart(2, '0')}`;
    setSavedFeedback(`Guardado en casilla ${slotLabel}`);
  };

  const handleResetClick = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    onResetSongs();
    setConfirmingReset(false);
    setSavedFeedback('Cartel navideño restaurado por defecto');
  };

  const activeSlotLabel = `#${String(activeSong.slotNumber).padStart(2, '0')}`;

  return (
    <div
      className="editor-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="song-editor-title"
      onClick={handleBackdropClick}
    >
      <div className="editor-modal">
        <header className="editor-modal__header">
          <div className="editor-modal__title-wrap">
            <span className="text-kicker">Edición del Cartel · 16 Temazos</span>
            <h2 id="song-editor-title" className="editor-modal__title">
              Personalizar Canciones de la Gala
            </h2>
            <p className="editor-modal__subtitle">
              Edita pistas, datos curiosos, artistas o títulos en cualquier momento sin perder el torneo.
            </p>
          </div>

          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Cerrar editor de canciones"
            title="Cerrar (Esc)"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="editor-modal__body">
          <aside className="editor-sidebar" aria-label="Selector de casillas 1 a 16">
            <span className="editor-sidebar__label">Casillas 01 — 16</span>
            {sortedSongs.map((song) => {
              const isSelected = song.id === activeSong.id;
              return (
                <button
                  key={song.id}
                  type="button"
                  className={`editor-slot-btn ${isSelected ? 'editor-slot-btn--active' : ''}`}
                  onClick={() => handleSelectSlot(song)}
                  aria-current={isSelected ? 'true' : undefined}
                >
                  <span className="editor-slot-btn__num">
                    #{String(song.slotNumber).padStart(2, '0')}
                  </span>
                  <span className="editor-slot-btn__meta">
                    <span className="editor-slot-btn__title">{song.title}</span>
                    <span className="editor-slot-btn__artist">{song.artist}</span>
                  </span>
                </button>
              );
            })}
          </aside>

          <div className="editor-form-wrap">
            <form id="song-editor-form" className="editor-form" onSubmit={handleSubmit}>
              <div className="editor-form__slot-banner">
                <div>
                  <span className="text-kicker">Editando casilla {activeSlotLabel}</span>
                </div>
                {savedFeedback && (
                  <span className="editor-saved-pill" role="status" aria-live="polite">
                    <Check size={13} aria-hidden="true" />
                    <span>{savedFeedback}</span>
                  </span>
                )}
              </div>

              <div className="editor-form__grid-2">
                <label className="editor-field">
                  <span className="editor-field__label">
                    <span>Título del temazo</span>
                    <span className="editor-field__hint">Clic 3</span>
                  </span>
                  <input
                    className="editor-input"
                    type="text"
                    required
                    value={draft.title}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setDraft((prev) => ({ ...prev, title: event.target.value }));
                    }}
                    placeholder="Ej. All I Want for Christmas Is You"
                  />
                </label>

                <label className="editor-field">
                  <span className="editor-field__label">
                    <span>Artista</span>
                    <span className="editor-field__hint">Clic 2</span>
                  </span>
                  <input
                    className="editor-input"
                    type="text"
                    required
                    value={draft.artist}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setDraft((prev) => ({ ...prev, artist: event.target.value }));
                    }}
                    placeholder="Ej. Mariah Carey"
                  />
                </label>
              </div>

              <div className="editor-form__grid-3">
                <label className="editor-field">
                  <span className="editor-field__label">Año</span>
                  <input
                    className="editor-input font-mono"
                    type="number"
                    min={1900}
                    max={2100}
                    required
                    value={draft.year}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setDraft((prev) => ({ ...prev, year: event.target.value }));
                    }}
                  />
                </label>

                <label className="editor-field">
                  <span className="editor-field__label">Género musical</span>
                  <input
                    className="editor-input"
                    type="text"
                    required
                    value={draft.genre}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setDraft((prev) => ({ ...prev, genre: event.target.value }));
                    }}
                    placeholder="Ej. Pop Navideño / Soul"
                  />
                </label>

                <label className="editor-field">
                  <span className="editor-field__label">Categoría / Vibe</span>
                  <input
                    className="editor-input"
                    type="text"
                    required
                    value={draft.vibe}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setDraft((prev) => ({ ...prev, vibe: event.target.value }));
                    }}
                    placeholder="Ej. Clásico de Oro"
                  />
                </label>
              </div>

              <label className="editor-field">
                <span className="editor-field__label">
                  <span>Pista misteriosa</span>
                  <span className="editor-field__hint">Se muestra en Clic 1</span>
                </span>
                <textarea
                  className="editor-textarea"
                  rows={3}
                  required
                  value={draft.clue}
                  onChange={(event) => {
                    setSavedFeedback(null);
                    setDraft((prev) => ({ ...prev, clue: event.target.value }));
                  }}
                  placeholder="Escribe una pista divertida para que el chat adivine..."
                />
              </label>

              <label className="editor-field">
                <span className="editor-field__label">
                  <span>Dato curioso navideño</span>
                  <span className="editor-field__hint">Se muestra en Clic 2</span>
                </span>
                <textarea
                  className="editor-textarea"
                  rows={3}
                  required
                  value={draft.funFact}
                  onChange={(event) => {
                    setSavedFeedback(null);
                    setDraft((prev) => ({ ...prev, funFact: event.target.value }));
                  }}
                  placeholder="Añade una curiosidad sobre la canción o su grabación..."
                />
              </label>
            </form>
          </div>
        </div>

        <footer className="editor-modal__footer">
          <button
            type="button"
            className={`btn btn-sm ${confirmingReset ? 'btn-crimson' : 'btn-ghost'}`}
            onClick={handleResetClick}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>
              {confirmingReset
                ? 'Confirmar: restaurar las 16 canciones'
                : 'Restaurar cartel navideño por defecto'}
            </span>
          </button>

          <div className="editor-modal__footer-right">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cerrar
            </button>
            <button type="submit" form="song-editor-form" className="btn btn-gold">
              <Save size={16} aria-hidden="true" />
              <span>Guardar casilla {activeSlotLabel}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
});
