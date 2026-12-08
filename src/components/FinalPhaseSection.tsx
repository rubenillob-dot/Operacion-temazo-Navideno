import { memo } from 'react';
import { Crown, Shuffle, Sparkles, Swords, Trophy } from 'lucide-react';
import { calculateFinalScore } from '../services/scoring';
import type { DuelMatch, GalaSong } from '../types/gala';

export interface FinalPhaseSectionProps {
  finalPhaseStarted: boolean;
  mainMatches: DuelMatch[];
  consolationMatches: DuelMatch[];
  qualifiedSongs: GalaSong[];
  eliminatedSongs: GalaSong[];
  songsById: Record<string, GalaSong>;
  mainChampion: GalaSong | null;
  consolationChampion: GalaSong | null;
  onStartFinalPhase: () => void;
  onReshuffleFinalPhase: () => void;
  onOpenBattle: (match: DuelMatch) => void;
}

interface BracketColumnSpec {
  title: string;
  matches: DuelMatch[];
}

function BracketMatchCard({
  match,
  songsById,
  onOpenBattle,
}: {
  match: DuelMatch;
  songsById: Record<string, GalaSong>;
  onOpenBattle: (match: DuelMatch) => void;
}) {
  const songA = match.songAId ? songsById[match.songAId] ?? null : null;
  const songB = match.songBId ? songsById[match.songBId] ?? null : null;
  const canBattle = Boolean(songA && songB);

  const renderSlot = (song: GalaSong | null, label: string) => {
    const isWinner = Boolean(song && match.winnerId === song.id);
    const isEliminated = Boolean(song && match.winnerId && match.winnerId !== song.id);
    const finalScore = song ? calculateFinalScore(song.notaAri, song.notaChat) : null;

    return (
      <div
        className={`bracket-slot ${isWinner ? 'bracket-slot--winner' : ''} ${
          isEliminated ? 'bracket-slot--eliminated' : ''
        }`}
      >
        <span className="bracket-slot__seed">{label}</span>
        {song ? (
          <>
            <img
              className="bracket-slot__cover"
              src={song.caratula}
              alt=""
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = './assets/imagen/cover-default.svg';
              }}
            />
            <div className="bracket-slot__info">
              <span className="bracket-slot__title">{song.titulo}</span>
              <span className="bracket-slot__author">{song.autor}</span>
            </div>
            <span className="bracket-slot__score">
              {finalScore !== null ? finalScore.toFixed(2) : `#${song.numero}`}
            </span>
          </>
        ) : (
          <div className="bracket-slot__info">
            <span className="bracket-slot__author">Esperando clasificado...</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`bracket-match bracket-match--${match.status}`}
      role={canBattle ? 'button' : undefined}
      tabIndex={canBattle ? 0 : undefined}
      onClick={() => {
        if (canBattle) onOpenBattle(match);
      }}
      onKeyDown={(e) => {
        if (canBattle && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpenBattle(match);
        }
      }}
    >
      <div className="bracket-match__header">
        <span>
          {match.roundLabel} · #{match.matchNumber}
        </span>
        <span>
          {match.status === 'completed'
            ? 'Resuelto'
            : match.status === 'ready'
              ? 'Listo 1vs1'
              : 'Pendiente'}
        </span>
      </div>

      {renderSlot(songA, '1')}
      {renderSlot(songB, '2')}

      {canBattle && (
        <button
          type="button"
          className={`btn btn--sm bracket-match__cta ${
            match.status === 'completed' ? 'btn--glass' : 'btn--gold'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onOpenBattle(match);
          }}
        >
          <Swords size={14} aria-hidden="true" />
          <span>{match.status === 'completed' ? 'Ver / Cambiar duelo' : 'Abrir Duelo 1vs1'}</span>
        </button>
      )}
    </div>
  );
}

function BracketTree({
  columns,
  songsById,
  champion,
  championBadge,
  onOpenBattle,
}: {
  columns: BracketColumnSpec[];
  songsById: Record<string, GalaSong>;
  champion: GalaSong | null;
  championBadge: string;
  onOpenBattle: (match: DuelMatch) => void;
}) {
  return (
    <div className="bracket-wrapper">
      <div className="bracket-columns">
        {columns.map((col, idx) => (
          <div key={col.title} className="bracket-round">
            <h4 className="bracket-round__title">{col.title}</h4>
            <div className="bracket-round__matches">
              {col.matches.map((match) => (
                <BracketMatchCard
                  key={match.id}
                  match={match}
                  songsById={songsById}
                  onOpenBattle={onOpenBattle}
                />
              ))}

              {idx === columns.length - 1 && (
                <div className="bracket-champion-card">
                  <span className="bracket-champion-card__crown" aria-hidden="true">
                    {champion ? '👑' : '🎄'}
                  </span>
                  <span className="bracket-champion-card__badge">{championBadge}</span>
                  {champion ? (
                    <>
                      <img
                        className="bracket-champion-card__cover"
                        src={champion.caratula}
                        alt={`Carátula de ${champion.titulo}`}
                        onError={(e) => {
                          e.currentTarget.src = './assets/imagen/cover-default.svg';
                        }}
                      />
                      <span className="bracket-champion-card__title">{champion.titulo}</span>
                      <span className="bracket-champion-card__author">{champion.autor}</span>
                    </>
                  ) : (
                    <span className="bracket-champion-card__author">
                      Se coronará al terminar la final
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const FinalPhaseSection = memo(function FinalPhaseSection({
  finalPhaseStarted,
  mainMatches,
  consolationMatches,
  qualifiedSongs,
  eliminatedSongs,
  songsById,
  mainChampion,
  consolationChampion,
  onStartFinalPhase,
  onReshuffleFinalPhase,
  onOpenBattle,
}: FinalPhaseSectionProps) {
  const mainColumns: BracketColumnSpec[] = [
    {
      title: 'Cuartos bajo el Muérdago (8 → 4)',
      matches: mainMatches.filter((m) => m.round === 'cuartos'),
    },
    {
      title: 'Semis bajo el Muérdago (4 → 2)',
      matches: mainMatches.filter((m) => m.round === 'semis'),
    },
    {
      title: 'Gran Final bajo el Muérdago',
      matches: mainMatches.filter((m) => m.round === 'final'),
    },
  ];

  const consolationColumns: BracketColumnSpec[] = [
    {
      title: 'Cuartos de los Duendes (8 → 4)',
      matches: consolationMatches.filter((m) => m.round === 'copa-cuartos'),
    },
    {
      title: 'Semis de los Duendes (4 → 2)',
      matches: consolationMatches.filter((m) => m.round === 'copa-semis'),
    },
    {
      title: 'Final Copa Villancico',
      matches: consolationMatches.filter((m) => m.round === 'copa-final'),
    },
  ];

  return (
    <section className="gala-section" id="fase-final" aria-labelledby="fase-final-heading">
      <div className="fase-final-section illuminated-box">
        <span className="corner-glow corner-glow--tl" aria-hidden="true" />
        <span className="corner-glow corner-glow--tr" aria-hidden="true" />
        <span className="corner-glow corner-glow--bl" aria-hidden="true" />
        <span className="corner-glow corner-glow--br" aria-hidden="true" />

        <div className="section-heading">
          <span className="section-heading__eyebrow">
            <Crown size={14} aria-hidden="true" />
            <span>Fase Final · Bracket 1 vs 1 (Top 8)</span>
          </span>
          <h2 id="fase-final-heading" className="section-heading__title">
            Duelos bajo el Muérdago
          </h2>
          <p className="section-heading__subtitle">
            Clasifica automáticamente al Top 8 (respetando las Estrellas Mágicas) para los Duelos
            bajo el Muérdago, y envía a las 8 canciones eliminadas a la Copa Villancico · Torneo de
            los Duendes.
          </p>
        </div>

        {!finalPhaseStarted ? (
          <div className="fase-final-cta">
            <Sparkles size={30} className="text-gold" aria-hidden="true" />
            <p className="section-heading__subtitle">
              Cuando termines de valorar los 16 Regalos de Adviento (o cuando quieras generar los
              emparejamientos), pulsa el botón para iniciar la Fase Final 1vs1 y la Copa Villancico.
            </p>
            <button
              type="button"
              className="btn-start-final"
              onClick={onStartFinalPhase}
              title="Inicia la Fase Final 1vs1 con el Top 8 y la Copa Villancico con los 8 eliminados"
            >
              <Swords size={20} aria-hidden="true" />
              <span>ENCENDER EL ÁRBOL FINAL</span>
            </button>
          </div>
        ) : (
          <>
            <div className="songs-toolbar" style={{ marginBottom: '1.5rem' }}>
              <div className="songs-toolbar__stats">
                <span className="songs-toolbar__stat-pill">
                  Top 8 · Muérdago: {qualifiedSongs.length}
                </span>
                <span className="songs-toolbar__stat-pill">
                  Torneo de los Duendes: {eliminatedSongs.length}
                </span>
              </div>

              <div className="songs-toolbar__actions">
                <button
                  type="button"
                  className="btn btn--glass btn--sm"
                  onClick={onReshuffleFinalPhase}
                  title="Recalcular clasificados según las notas actuales y sortear nuevos cruces"
                >
                  <Shuffle size={15} aria-hidden="true" />
                  <span>Recalcular y sortear cruces</span>
                </button>
              </div>
            </div>

            <BracketTree
              columns={mainColumns}
              songsById={songsById}
              champion={mainChampion}
              championBadge="Campeón · Árbol de los Campeones"
              onOpenBattle={onOpenBattle}
            />

            {/* Sección especial para los 8 eliminados: Copa Villancico · Torneo de los Duendes */}
            <div className="consolation-section" aria-labelledby="copa-villancico-heading">
              <div className="section-heading">
                <span className="section-heading__eyebrow">
                  <Trophy size={14} aria-hidden="true" />
                  <span>Los 8 Eliminados · Segunda Oportunidad Navideña</span>
                </span>
                <h3 id="copa-villancico-heading" className="section-heading__title">
                  Copa Villancico · Torneo de los Duendes
                </h3>
                <p className="section-heading__subtitle">
                  Ningún temazo se queda fuera de la fiesta: las 8 canciones eliminadas en la primera
                  fase compiten aquí en su propio cuadro 1vs1 para alzar la Copa Villancico.
                </p>
              </div>

              <div
                className="consolation-eliminated-list"
                aria-label="Las 8 canciones del Torneo de los Duendes"
              >
                {eliminatedSongs.map((song, idx) => {
                  const score = calculateFinalScore(song.notaAri, song.notaChat);
                  return (
                    <div key={song.id} className="consolation-eliminated-item">
                      <span className="consolation-eliminated-item__rank">#{idx + 9}</span>
                      <div className="consolation-eliminated-item__info">
                        <div className="consolation-eliminated-item__title">{song.titulo}</div>
                        <div className="consolation-eliminated-item__author">{song.autor}</div>
                      </div>
                      <span className="consolation-eliminated-item__score">
                        {score !== null ? score.toFixed(2) : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <BracketTree
                columns={consolationColumns}
                songsById={songsById}
                champion={consolationChampion}
                championBadge="Campeón · Copa Villancico (Duendes)"
                onOpenBattle={onOpenBattle}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
});
