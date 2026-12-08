import { memo, useEffect, useMemo, useState } from 'react';
import type { FormEvent, MouseEvent } from 'react';
import { Check, Edit3, Link2, ListPlus, RotateCcw, Save, Upload, X } from 'lucide-react';
import type { DiscordSongImportEntry, Song } from '../types/tournament';

export interface SongEditorModalProps {
  isOpen: boolean;
  songs: Song[];
  initialSongId?: string | null;
  onClose: () => void;
  onSaveSong: (songId: string, updates: Partial<Song>) => void;
  onResetSongs: () => void;
  onImportDiscordSongs?: (entries: DiscordSongImportEntry[]) => number;
}

type EditorMode = 'edit' | 'import';

interface SongFormDraft {
  title: string;
  discordAuthor: string;
  sunoUrl: string;
  year: string;
  genre: string;
  vibe: string;
  clue: string;
  funFact: string;
}

function normalizeDiscordHandle(raw: string): string {
  const cleaned = raw.trim().replace(/\s*·\s*SUNO\s*AI$/i, '').trim();
  if (!cleaned) return '@ComunidadDiscord';
  return cleaned.startsWith('@') ? cleaned : `@${cleaned}`;
}

function createDraftFromSong(song: Song): SongFormDraft {
  const resolvedAuthor = song.discordAuthor?.trim()
    ? song.discordAuthor
    : normalizeDiscordHandle(song.artist);
  return {
    title: song.title,
    discordAuthor: resolvedAuthor,
    sunoUrl: song.sunoUrl ?? '',
    year: String(song.year),
    genre: song.genre,
    vibe: song.vibe,
    clue: song.clue,
    funFact: song.funFact,
  };
}

function parseDiscordImportLines(rawText: string): DiscordSongImportEntry[] {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 16)
    .map((line) => {
      const parts = line.split('|').map((part) => part.trim());
      const [rawTitle = '', rawAuthor = '', rawGenre = '', rawSunoUrl = '', rawClue = ''] = parts;
      const entry: DiscordSongImportEntry = {
        title: rawTitle,
        discordAuthor: normalizeDiscordHandle(rawAuthor),
      };
      if (rawGenre) entry.genre = rawGenre;
      if (rawSunoUrl) entry.sunoUrl = rawSunoUrl;
      if (rawClue) entry.clue = rawClue;
      return entry;
    })
    .filter((entry) => entry.title.length > 0);
}

const DISCORD_IMPORT_PLACEHOLDER = [
  'Villancico del Server en Nochebuena | @NieveSynth | Synth-Pop Navideño | https://suno.com/song/ejemplo-1 | Pista misteriosa sobre el canal de voz...',
  'Polvorón Synthwave | @PolvoronDJ | Synthwave Retro | https://suno.com/song/ejemplo-2 | Dulce navideño a ritmo de neón ochentero',
  'Turrón Metal Sinfónico | @MazapanMetal | Metal Sinfónico | | Doble bombo contra el dulce más duro de la bandeja',
].join('\n');

export const SongEditorModal = memo(function SongEditorModal({
  isOpen,
  songs,
  initialSongId,
  onClose,
  onSaveSong,
  onResetSongs,
  onImportDiscordSongs,
}: SongEditorModalProps) {
  const sortedSongs = useMemo(
    () => [...songs].sort((a, b) => a.slotNumber - b.slotNumber),
    [songs],
  );
  const defaultSongId = sortedSongs[0]?.id ?? '';

  const [mode, setMode] = useState<EditorMode>('edit');
  const [selectedSongId, setSelectedSongId] = useState<string>(initialSongId || defaultSongId);
  const [draft, setDraft] = useState<SongFormDraft>(() => {
    const initialSong =
      sortedSongs.find((song) => song.id === (initialSongId || defaultSongId)) ?? sortedSongs[0];
    return initialSong
      ? createDraftFromSong(initialSong)
      : {
          title: '',
          discordAuthor: '@ComunidadDiscord',
          sunoUrl: '',
          year: '2026',
          genre: '',
          vibe: '',
          clue: '',
          funFact: '',
        };
  });
  const [importText, setImportText] = useState('');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const activeSong = sortedSongs.find((song) => song.id === selectedSongId) ?? sortedSongs[0];
  const parsedImportEntries = useMemo(() => parseDiscordImportLines(importText), [importText]);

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
    setMode('edit');
    setSavedFeedback(null);
    setConfirmingReset(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialSongId]);

  // Carga el borrador al cambiar de casilla o tras restaurar/importar el cartel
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
    setMode('edit');
    setSavedFeedback(null);
    setConfirmingReset(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedYear = Number.parseInt(draft.year, 10);
    const cleanTitle = draft.title.trim() || activeSong.title;
    const cleanDiscordAuthor = normalizeDiscordHandle(
      draft.discordAuthor.trim() || activeSong.discordAuthor || activeSong.artist,
    );
    const syncedArtist = `${cleanDiscordAuthor} · SUNO AI`;
    const cleanSunoUrl = draft.sunoUrl.trim();

    onSaveSong(activeSong.id, {
      title: cleanTitle,
      discordAuthor: cleanDiscordAuthor,
      artist: syncedArtist,
      sunoUrl: cleanSunoUrl,
      year:
        Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
          ? parsedYear
          : activeSong.year,
      genre: draft.genre.trim() || activeSong.genre,
      vibe: draft.vibe.trim() || activeSong.vibe,
      clue: draft.clue.trim() || activeSong.clue,
      funFact: draft.funFact.trim() || activeSong.funFact,
      youtubeQuery: `${cleanDiscordAuthor} ${cleanTitle} SUNO AI`,
    });

    const slotLabel = `#${String(activeSong.slotNumber).padStart(2, '0')}`;
    setSavedFeedback(`Guardado en casilla ${slotLabel}`);
  };

  const handleImportSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (parsedImportEntries.length === 0) {
      return;
    }

    let importedCount = 0;
    if (onImportDiscordSongs) {
      importedCount = onImportDiscordSongs(parsedImportEntries);
    } else {
      parsedImportEntries.forEach((entry, index) => {
        const targetSong = sortedSongs[index];
        if (!targetSong) return;

        const cleanAuthor = normalizeDiscordHandle(entry.discordAuthor);
        const nextGenre = entry.genre
          ? /suno\s*ai/i.test(entry.genre)
            ? entry.genre
            : `${entry.genre} · SUNO AI`
          : targetSong.genre;

        onSaveSong(targetSong.id, {
          title: entry.title,
          discordAuthor: cleanAuthor,
          artist: `${cleanAuthor} · SUNO AI`,
          genre: nextGenre,
          vibe: entry.vibe || targetSong.vibe,
          clue:
            entry.clue ||
            `Propuesta navideña enviada desde Discord y creada en SUNO AI (${nextGenre}).`,
          funFact:
            entry.funFact ||
            `Enviada por ${cleanAuthor} en Discord y creada con SUNO AI para Operación Temazo: Edición Navidad.`,
          sunoUrl: entry.sunoUrl ?? '',
          youtubeQuery: `${cleanAuthor} ${entry.title} SUNO AI`,
          revealStage: 0,
          ariScore: null,
          chatAvg: null,
          chatVotes: 0,
        });
        importedCount += 1;
      });
    }

    setSavedFeedback(
      `Importadas ${importedCount} ${importedCount === 1 ? 'propuesta' : 'propuestas'} de Discord (casillas ocultas)`,
    );
    setImportText('');
    setConfirmingReset(false);
  };

  const handleResetClick = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    onResetSongs();
    setConfirmingReset(false);
    setSavedFeedback('Cartel Discord · SUNO AI restaurado por defecto');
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
            <span className="text-kicker">Propuestas de Discord · SUNO AI (16 Casillas)</span>
            <h2 id="song-editor-title" className="editor-modal__title">
              Gestionar Propuestas Navideñas de la Comunidad
            </h2>
            <p className="editor-modal__subtitle">
              Edita cada propuesta de Discord con su enlace de SUNO AI o importa hasta 16 temas de golpe manteniendo las casillas ocultas.
            </p>
          </div>

          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Cerrar editor de propuestas"
            title="Cerrar (Esc)"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="editor-modal__body">
          <aside className="editor-sidebar" aria-label="Selector de casillas 1 a 16">
            <span className="editor-sidebar__label">Casillas 01 — 16</span>
            {sortedSongs.map((song) => {
              const isSelected = mode === 'edit' && song.id === activeSong.id;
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
                    <span className="editor-slot-btn__artist">
                      {song.discordAuthor || song.artist}
                    </span>
                  </span>
                </button>
              );
            })}
          </aside>

          <div className="editor-form-wrap">
            <div
              className="editor-form__slot-banner"
              style={{ marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}
            >
              <div
                role="tablist"
                aria-label="Modo de edición del cartel"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'edit'}
                  className={`btn btn-sm ${mode === 'edit' ? 'btn-gold' : 'btn-ghost'}`}
                  onClick={() => {
                    setMode('edit');
                    setSavedFeedback(null);
                  }}
                >
                  <Edit3 size={14} aria-hidden="true" />
                  <span>Editar casilla</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'import'}
                  className={`btn btn-sm ${mode === 'import' ? 'btn-gold' : 'btn-ghost'}`}
                  onClick={() => {
                    setMode('import');
                    setSavedFeedback(null);
                  }}
                >
                  <ListPlus size={14} aria-hidden="true" />
                  <span>Importar lista desde Discord</span>
                </button>
              </div>

              {savedFeedback ? (
                <span className="editor-saved-pill" role="status" aria-live="polite">
                  <Check size={13} aria-hidden="true" />
                  <span>{savedFeedback}</span>
                </span>
              ) : (
                <span className="text-kicker">
                  {mode === 'edit'
                    ? `Casilla ${activeSlotLabel}`
                    : `${parsedImportEntries.length}/16 líneas válidas`}
                </span>
              )}
            </div>

            {mode === 'edit' ? (
              <form id="song-editor-form" className="editor-form" onSubmit={handleSubmit}>
                <div className="editor-form__grid-2">
                  <label className="editor-field">
                    <span className="editor-field__label">
                      <span>Título de la propuesta navideña</span>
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
                      placeholder="Ej. Villancico del Server en Nochebuena"
                    />
                  </label>

                  <label className="editor-field">
                    <span className="editor-field__label">
                      <span>Creador / Usuario de Discord</span>
                      <span className="editor-field__hint">Clic 2</span>
                    </span>
                    <input
                      className="editor-input"
                      type="text"
                      required
                      value={draft.discordAuthor}
                      onChange={(event) => {
                        setSavedFeedback(null);
                        setDraft((prev) => ({ ...prev, discordAuthor: event.target.value }));
                      }}
                      placeholder="Ej. @NieveSynth"
                    />
                  </label>
                </div>

                <label className="editor-field">
                  <span className="editor-field__label">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Link2 size={14} aria-hidden="true" />
                      <span>Enlace SUNO AI / Audio de Discord</span>
                    </span>
                    <span className="editor-field__hint">Opcional</span>
                  </span>
                  <input
                    className="editor-input"
                    type="text"
                    inputMode="url"
                    value={draft.sunoUrl}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setDraft((prev) => ({ ...prev, sunoUrl: event.target.value }));
                    }}
                    placeholder="https://suno.com/song/... o enlace de audio enviado por Discord"
                  />
                </label>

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
                    <span className="editor-field__label">Estilo musical SUNO AI</span>
                    <input
                      className="editor-input"
                      type="text"
                      required
                      value={draft.genre}
                      onChange={(event) => {
                        setSavedFeedback(null);
                        setDraft((prev) => ({ ...prev, genre: event.target.value }));
                      }}
                      placeholder="Ej. Synth-Pop Navideño · SUNO AI"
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
                      placeholder="Ej. Pop Navideño"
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
                    placeholder="Escribe una pista divertida para que el chat adivine antes de desvelar..."
                  />
                </label>

                <label className="editor-field">
                  <span className="editor-field__label">
                    <span>Nota de Discord / Prompt SUNO AI</span>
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
                    placeholder="Historia o prompt de SUNO AI compartido por el creador en Discord..."
                  />
                </label>
              </form>
            ) : (
              <form id="discord-import-form" className="editor-form" onSubmit={handleImportSubmit}>
                <label className="editor-field">
                  <span className="editor-field__label">
                    <span>Pega hasta 16 líneas desde Discord (una propuesta por línea)</span>
                    <span className="editor-field__hint">Casillas #01 → #16 ocultas</span>
                  </span>
                  <span
                    className="editor-modal__subtitle"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}
                  >
                    Formato: Título | @AutorDiscord | Estilo | Enlace SUNO (opcional) | Pista (opcional)
                  </span>
                  <textarea
                    className="editor-textarea"
                    rows={10}
                    value={importText}
                    onChange={(event) => {
                      setSavedFeedback(null);
                      setImportText(event.target.value);
                    }}
                    placeholder={DISCORD_IMPORT_PLACEHOLDER}
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                  />
                </label>

                <div className="editor-form__slot-banner" style={{ flexWrap: 'wrap' }}>
                  <span className="editor-modal__subtitle">
                    {parsedImportEntries.length > 0
                      ? `Se cargarán ${parsedImportEntries.length} ${parsedImportEntries.length === 1 ? 'casilla' : 'casillas'} empezando por #01 con revealStage en 0 (ocultas).`
                      : 'Separa los campos con "|" (solo el título y el usuario de Discord son obligatorios).'}
                  </span>
                </div>
              </form>
            )}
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
                ? 'Confirmar: restaurar las 16 propuestas'
                : 'Restaurar propuestas Discord por defecto'}
            </span>
          </button>

          <div className="editor-modal__footer-right">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cerrar
            </button>
            {mode === 'edit' ? (
              <button type="submit" form="song-editor-form" className="btn btn-gold">
                <Save size={16} aria-hidden="true" />
                <span>Guardar casilla {activeSlotLabel}</span>
              </button>
            ) : (
              <button
                type="submit"
                form="discord-import-form"
                className="btn btn-gold"
                disabled={parsedImportEntries.length === 0}
              >
                <Upload size={16} aria-hidden="true" />
                <span>
                  Importar {parsedImportEntries.length > 0 ? `${parsedImportEntries.length} ` : ''}
                  desde Discord
                </span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
});
