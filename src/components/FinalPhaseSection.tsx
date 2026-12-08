import { memo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Shuffle,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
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

interface MatchMeta {
  shortTitle: string;
  advancesTo: string;
  originA: string;
  originB: string;
  isFinal: boolean;
}

function getMatchMeta(match: DuelMatch): MatchMeta {
  const isMain = match.bracket === 'main';
  const finalName = isMain ? 'Gran Final' : 'Final Villancico';
  const champName = isMain ? 'Campeón Gala' : 'Campeón Duendes';

  switch (match.round) {
    case 'cuartos':
    case 'copa-cuartos': {
      const semiNum = match.matchNumber <= 2 ? 1 : 2;
      return {
        shortTitle: `Cuartos · Duelo #${match.matchNumber}`,
        advancesTo: `Semifinal #${semiNum}`,
        originA: isMain ? 'Clasificado Top 8' : 'Participante Duendes',
        originB: isMain ? 'Clasificado Top 8' : 'Participante Duendes',
        isFinal: false,
      };
    }
    case 'semis':
    case 'copa-semis': {
      const qA = match.matchNumber === 1 ? 1 : 3;
      const qB = match.matchNumber === 1 ? 2 : 4;
      return {
        shortTitle: `Semifinal #${match.matchNumber}`,
        advancesTo: finalName,
        originA: `Ganador Cuartos #${qA}`,
        originB: `Ganador Cuartos #${qB}`,
        isFinal: false,
      };
    }
    case 'final':
    case 'copa-final':
      return {
        shortTitle: isMain ? 'Gran Final bajo el Muérdago' : 'Final Copa Villancico',
        advancesTo: champName,
        originA: 'Ganador Semifinal #1',
        originB: 'Ganador Semifinal #2',
        isFinal: true,
      };
  }
}

function BracketDuelCard({
  match,
  songsById,
  onOpenBattle,
}: {
  match: DuelMatch;
  songsById: Record<string, GalaSong>;
  onOpenBattle: (match: DuelMatch) => void;
}) {
  const meta = getMatchMeta(match);
  const songA = match.songAId ? songsById[match.songAId] ?? null : null;
  const songB = match.songBId ? songsById[match.songBId] ?? null : null;
  const canBattle = Boolean(songA && songB);
  const hasBattleVotes = match.battleVotesA + match.battleVotesB > 0;
  const winnerSong = match.winnerId ? songsById[match.winnerId] ?? null : null;

  const renderContender = (
    song: GalaSong | null,
    optionLabel: '1' | '2',
    originText: string,
    battleVotes: number,
  ) => {
    const isWinner = Boolean(song && match.winnerId === song.id);
    const isEliminated = Boolean(song && match.winnerId && match.winnerId !== song.id);
    const finalScore = song ? calculateFinalScore(song.notaAri, song.notaChat) : null;

    const stateClass = isWinner
      ? 'bracket-contender--winner'
      : isEliminated
        ? 'bracket-contender--eliminated'
        : !song
          ? 'bracket-contender--pending'
          : '';

    return (
      <div className={`bracket-contender ${stateClass}`}>
        <div className="bracket-contender__main">
          <span className="bracket-contender__seed" aria-hidden="true">
            {isWinner ? '★' : optionLabel}
          </span>

          {song ? (
            <>
              <img
                className="bracket-contender__cover"
                src={song.caratula}
                alt={`Carátula de ${song.titulo}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = './assets/imagen/cover-default.svg';
                }}
              />
              <div className="bracket-contender__info">
                <span className="bracket-contender__title">{song.titulo}</span>
                <span className="bracket-contender__author">
                  {song.autor}
                  {finalScore !== null ? ` · Nota ${finalScore.toFixed(2)}` : ''}
                </span>
              </div>
            </>
          ) : (
            <div className="bracket-contender__info">
              <span className="bracket-contender__placeholder">Pendiente de cruce anterior</span>
              <span className="bracket-contender__origin">Viene de: {originText}</span>
            </div>
          )}
        </div>

        <div className="bracket-contender__aside">
          {hasBattleVotes && song && (
            <span
              className="bracket-contender__votes"
              title={`Votos de la Campanada del Chat para la opción ${optionLabel}`}
            >
              {battleVotes} votos
            </span>
          )}

          {isWinner && (
            <span className="bracket-result-badge bracket-result-badge--winner">
              <CheckCircle2 size={13} aria-hidden="true" />
              <span>{meta.isFinal ? 'CAMPEÓN' : 'GANADOR · PASA'}</span>
            </span>
          )}

          {isEliminated && (
            <span className="bracket-result-badge bracket-result-badge--eliminated">
              <XCircle size={13} aria-hidden="true" />
              <span>ELIMINADO</span>
            </span>
          )}

          {!isWinner && !isEliminated && song && (
            <span className="bracket-result-badge bracket-result-badge--waiting">
              #{String(song.numero).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <article
      className={`bracket-duel bracket-duel--${match.status} ${
        meta.isFinal ? 'bracket-duel--final' : ''
      }`}
    >
      <header className="bracket-duel__header">
        <div className="bracket-duel__title-group">
          <span className="bracket-duel__title">{meta.shortTitle}</span>
          <span className="bracket-duel__route" title={`El ganador avanza a ${meta.advancesTo}`}>
            <ArrowRight size={12} aria-hidden="true" />
            <span>{meta.advancesTo}</span>
          </span>
        </div>

        <span className={`bracket-duel__status bracket-duel__status--${match.status}`}>
          {match.status === 'completed'
            ? 'Resuelto'
            : match.status === 'ready'
              ? 'Listo 1vs1'
              : 'Esperando'}
        </span>
      </header>

      <div className="bracket-duel__contenders">
        {renderContender(songA, '1', meta.originA, match.battleVotesA)}

        <div className="bracket-duel__vs-divider" aria-hidden="true">
          <span className="bracket-duel__vs-line" />
          <span className="bracket-duel__vs-pill">VS</span>
          <span className="bracket-duel__vs-line" />
        </div>

        {renderContender(songB, '2', meta.originB, match.battleVotesB)}
      </div>

      <footer className="bracket-duel__footer">
        <div className="bracket-duel__summary">
          {winnerSong ? (
            <span>
              <strong className="text-gold">
                {meta.isFinal ? 'Campeón:' : 'Pasa a ' + meta.advancesTo + ':'}
              </strong>{' '}
              {winnerSong.titulo}
              {hasBattleVotes ? ` (${match.battleVotesA} – ${match.battleVotesB} chat)` : ''}
            </span>
          ) : canBattle ? (
            <span>
              {hasBattleVotes
                ? `Marcador chat: ${match.battleVotesA} – ${match.battleVotesB} · Falta confirmar ganador`
                : 'Ambos contendientes listos para disputar el duelo'}
            </span>
          ) : (
            <span>Se desbloqueará al resolverse la ronda anterior</span>
          )}
        </div>

        {canBattle && (
          <button
            type="button"
            className={`btn btn--sm bracket-duel__cta ${
              match.status === 'completed' ? 'btn--glass' : 'btn--gold'
            }`}
            onClick={() => onOpenBattle(match)}
          >
            <Swords size={14} aria-hidden="true" />
            <span>{match.status === 'completed' ? 'Ver / Cambiar duelo' : 'Abrir Duelo 1vs1'}</span>
          </button>
        )}
      </footer>
    </article>
  );
}

function RoundStageConnector({
  variant,
  label,
  isActive,
}: {
  variant: 'quarters-to-semis' | 'semis-to-final' | 'final-to-champion';
  label: string;
  isActive: boolean;
}) {
  return (
    <div
      className={`bracket-connector bracket-connector--${variant} ${
        isActive ? 'bracket-connector--active' : ''
      }`}
      aria-hidden="true"
    >
      {variant === 'quarters-to-semis' && (
        <div className="bracket-connector__pair-grid">
          <div className="bracket-connector__merge">
            <span className="bracket-connector__stem-top" />
            <span className="bracket-connector__bar" />
            <span className="bracket-connector__stem-bottom" />
            <span className="bracket-connector__pill">Cuartos #1 y #2 → Semifinal #1</span>
          </div>
          <div className="bracket-connector__merge">
            <span className="bracket-connector__stem-top" />
            <span className="bracket-connector__bar" />
            <span className="bracket-connector__stem-bottom" />
            <span className="bracket-connector__pill">Cuartos #3 y #4 → Semifinal #2</span>
          </div>
        </div>
      )}

      {variant === 'semis-to-final' && (
        <div className="bracket-connector__merge bracket-connector__merge--wide">
          <span className="bracket-connector__stem-top" />
          <span className="bracket-connector__bar" />
          <span className="bracket-connector__stem-bottom" />
          <span className="bracket-connector__pill">{label}</span>
        </div>
      )}

      {variant === 'final-to-champion' && (
        <div className="bracket-connector__single">
          <span className="bracket-connector__stem-bottom" />
          <span className="bracket-connector__pill">{label}</span>
        </div>
      )}
    </div>
  );
}

function StagedBracketBoard({
  variant,
  quarters,
  semis,
  finalMatch,
  songsById,
  champion,
  championBadge,
  onOpenBattle,
}: {
  variant: 'main' | 'consolation';
  quarters: DuelMatch[];
  semis: DuelMatch[];
  finalMatch: DuelMatch | null;
  songsById: Record<string, GalaSong>;
  champion: GalaSong | null;
  championBadge: string;
  onOpenBattle: (match: DuelMatch) => void;
}) {
  const isMain = variant === 'main';
  const quartersDone = quarters.filter((m) => m.status === 'completed').length;
  const semisDone = semis.filter((m) => m.status === 'completed').length;
  const finalDone = finalMatch?.status === 'completed' ? 1 : 0;

  return (
    <div className={`bracket-board bracket-board--${variant}`}>
      {/* Barra de progreso de fases */}
      <ol className="bracket-stepper" aria-label="Progreso de rondas del cuadro">
        <li
          className={`bracket-stepper__item ${
            quartersDone === 4 ? 'bracket-stepper__item--done' : 'bracket-stepper__item--current'
          }`}
        >
          <span className="bracket-stepper__num">1</span>
          <span>Cuartos</span>
          <span className="bracket-stepper__count">{quartersDone}/4</span>
        </li>
        <li className="bracket-stepper__arrow" aria-hidden="true">
          →
        </li>
        <li
          className={`bracket-stepper__item ${
            semisDone === 2
              ? 'bracket-stepper__item--done'
              : quartersDone > 0
                ? 'bracket-stepper__item--current'
                : ''
          }`}
        >
          <span className="bracket-stepper__num">2</span>
          <span>Semifinales</span>
          <span className="bracket-stepper__count">{semisDone}/2</span>
        </li>
        <li className="bracket-stepper__arrow" aria-hidden="true">
          →
        </li>
        <li
          className={`bracket-stepper__item ${
            finalDone === 1
              ? 'bracket-stepper__item--done'
              : semisDone > 0
                ? 'bracket-stepper__item--current'
                : ''
          }`}
        >
          <span className="bracket-stepper__num">3</span>
          <span>{isMain ? 'Gran Final' : 'Final Villancico'}</span>
          <span className="bracket-stepper__count">{finalDone}/1</span>
        </li>
        <li className="bracket-stepper__arrow" aria-hidden="true">
          →
        </li>
        <li
          className={`bracket-stepper__item ${champion ? 'bracket-stepper__item--done' : ''}`}
        >
          <span className="bracket-stepper__num">★</span>
          <span>Campeón</span>
        </li>
      </ol>

      {/* RONDA 1: CUARTOS (agrupados por rama A -> Semi 1 y rama B -> Semi 2) */}
      <div className="bracket-stage">
        <div className="bracket-stage__head">
          <h4 className="bracket-stage__title">
            {isMain ? 'Ronda 1 · Cuartos bajo el Muérdago (8 → 4)' : 'Ronda 1 · Cuartos de los Duendes (8 → 4)'}
          </h4>
          <span className="bracket-stage__hint">
            Los ganadores de #1 y #2 se cruzan en Semifinal #1 · Los de #3 y #4 en Semifinal #2
          </span>
        </div>

        <div className="bracket-branches-grid">
          <div className="bracket-branch-group">
            <span className="bracket-branch-group__label">Rama A · Hacia Semifinal #1</span>
            <div className="bracket-branch-group__cards">
              {quarters.slice(0, 2).map((match) => (
                <BracketDuelCard
                  key={match.id}
                  match={match}
                  songsById={songsById}
                  onOpenBattle={onOpenBattle}
                />
              ))}
            </div>
          </div>

          <div className="bracket-branch-group">
            <span className="bracket-branch-group__label">Rama B · Hacia Semifinal #2</span>
            <div className="bracket-branch-group__cards">
              {quarters.slice(2, 4).map((match) => (
                <BracketDuelCard
                  key={match.id}
                  match={match}
                  songsById={songsById}
                  onOpenBattle={onOpenBattle}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <RoundStageConnector
        variant="quarters-to-semis"
        label="Cuartos → Semifinales"
        isActive={quartersDone > 0}
      />

      {/* RONDA 2: SEMIFINALES */}
      <div className="bracket-stage">
        <div className="bracket-stage__head">
          <h4 className="bracket-stage__title">
            {isMain ? 'Ronda 2 · Semifinales bajo el Muérdago (4 → 2)' : 'Ronda 2 · Semifinales de los Duendes (4 → 2)'}
          </h4>
          <span className="bracket-stage__hint">
            Los 2 ganadores avanzan a la {isMain ? 'Gran Final' : 'Final de la Copa Villancico'}
          </span>
        </div>

        <div className="bracket-semis-grid">
          {semis.map((match) => (
            <BracketDuelCard
              key={match.id}
              match={match}
              songsById={songsById}
              onOpenBattle={onOpenBattle}
            />
          ))}
        </div>
      </div>

      <RoundStageConnector
        variant="semis-to-final"
        label={
          isMain
            ? 'Semifinal #1 y #2 → Gran Final bajo el Muérdago'
            : 'Semifinal #1 y #2 → Final Copa Villancico'
        }
        isActive={semisDone > 0}
      />

      {/* RONDA 3: FINAL */}
      {finalMatch && (
        <div className="bracket-stage">
          <div className="bracket-stage__head">
            <h4 className="bracket-stage__title">
              {isMain ? 'Ronda 3 · Gran Final bajo el Muérdago (2 → 1)' : 'Ronda 3 · Final Copa Villancico (2 → 1)'}
            </h4>
          </div>

          <div className="bracket-final-wrap">
            <BracketDuelCard
              match={finalMatch}
              songsById={songsById}
              onOpenBattle={onOpenBattle}
            />
          </div>
        </div>
      )}

      <RoundStageConnector
        variant="final-to-champion"
        label={isMain ? 'Coronación · Árbol de los Campeones' : 'Coronación · Copa Villancico'}
        isActive={Boolean(champion)}
      />

      {/* CAMPEÓN */}
      <div className={`bracket-champion-banner ${champion ? 'bracket-champion-banner--crowned' : ''}`}>
        <div className="bracket-champion-banner__crest" aria-hidden="true">
          {champion ? '👑' : isMain ? '🌟' : '🎄'}
        </div>

        {champion ? (
          <>
            <img
              className="bracket-champion-banner__cover"
              src={champion.caratula}
              alt={`Carátula de ${champion.titulo}`}
              onError={(e) => {
                e.currentTarget.src = './assets/imagen/cover-default.svg';
              }}
            />
            <div className="bracket-champion-banner__info">
              <span className="bracket-champion-banner__badge">{championBadge}</span>
              <h4 className="bracket-champion-banner__title">{champion.titulo}</h4>
              <p className="bracket-champion-banner__author">
                {champion.autor} · {champion.genero}
              </p>
            </div>
          </>
        ) : (
          <div className="bracket-champion-banner__info">
            <span className="bracket-champion-banner__badge">{championBadge}</span>
            <p className="bracket-champion-banner__author">
              El campeón aparecerá coronado aquí al completarse la final.
            </p>
          </div>
        )}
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
  const mainQuarters = mainMatches.filter((m) => m.round === 'cuartos');
  const mainSemis = mainMatches.filter((m) => m.round === 'semis');
  const mainFinal = mainMatches.find((m) => m.round === 'final') ?? null;

  const copaQuarters = consolationMatches.filter((m) => m.round === 'copa-cuartos');
  const copaSemis = consolationMatches.filter((m) => m.round === 'copa-semis');
  const copaFinal = consolationMatches.find((m) => m.round === 'copa-final') ?? null;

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
            <div className="songs-toolbar" style={{ marginBottom: '1.75rem' }}>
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

            <StagedBracketBoard
              variant="main"
              quarters={mainQuarters}
              semis={mainSemis}
              finalMatch={mainFinal}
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
                  Ningún temazo se queda fuera de la fiesta: las 8 canciones eliminadas en la
                  primera fase disputan aquí su propio cuadro 1vs1 con la misma claridad ronda a
                  ronda.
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

              <StagedBracketBoard
                variant="consolation"
                quarters={copaQuarters}
                semis={copaSemis}
                finalMatch={copaFinal}
                songsById={songsById}
                champion={consolationChampion}
                championBadge="Campeón · Copa Villancico (Torneo de los Duendes)"
                onOpenBattle={onOpenBattle}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
});
