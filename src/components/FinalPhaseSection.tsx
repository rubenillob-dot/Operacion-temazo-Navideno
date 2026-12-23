import { memo } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Shuffle,
  Sparkles,
  Star,
  Swords,
  XCircle,
} from 'lucide-react';
import { calculateFinalScore } from '../services/scoring';
import type { DuelMatch, GalaSong } from '../types/gala';

export interface FinalPhaseSectionProps {
  finalPhaseStarted: boolean;
  mainMatches: DuelMatch[];
  qualifiedSongs: GalaSong[];
  songsById: Record<string, GalaSong>;
  mainChampion: GalaSong | null;
  onStartFinalPhase: () => void;
  onHideFinalPhase: () => void;
  onReshuffleFinalPhase: () => void;
  onToggleMatchReveal: (matchId: string) => void;
  onRevealAllMatches: () => void;
  onHideAllMatches: () => void;
  onOpenBattle: (match: DuelMatch) => void;
}

interface TreeMatchMeta {
  shortTitle: string;
  climbsTo: string;
  originA: string;
  originB: string;
  isFinal: boolean;
  isCompact: boolean;
}

function getTreeMatchMeta(match: DuelMatch): TreeMatchMeta {
  switch (match.round) {
    case 'cuartos': {
      const semiNum = match.matchNumber <= 2 ? 1 : 2;
      return {
        shortTitle: `Cuartos #${match.matchNumber}`,
        climbsTo: `Semi #${semiNum}`,
        originA: 'Clasificado por nota',
        originB: 'Clasificado por nota',
        isFinal: false,
        isCompact: true,
      };
    }
    case 'semis': {
      const qA = match.matchNumber === 1 ? 1 : 3;
      const qB = match.matchNumber === 1 ? 2 : 4;
      return {
        shortTitle: `Semifinal #${match.matchNumber}`,
        climbsTo: 'La Copa',
        originA: `Ganador Cuartos #${qA}`,
        originB: `Ganador Cuartos #${qB}`,
        isFinal: false,
        isCompact: false,
      };
    }
    case 'final':
      return {
        shortTitle: 'La Copa · Gran Final 1vs1',
        climbsTo: 'Estrella',
        originA: 'Ganador Semifinal #1',
        originB: 'Ganador Semifinal #2',
        isFinal: true,
        isCompact: false,
      };
  }
}

function SummitStarSvg() {
  return (
    <svg
      className="tree-star-summit__svg"
      viewBox="0 0 120 120"
      width="84"
      height="84"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="summit-star-gold" x1="15%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="#fffdf4" />
          <stop offset="42%" stopColor="#f8de93" />
          <stop offset="78%" stopColor="#d9a43d" />
          <stop offset="100%" stopColor="#a76e1d" />
        </linearGradient>
      </defs>
      {/* Rayos secundarios */}
      <path
        d="M60 4 L67 45 L106 24 L75 53 L116 60 L75 67 L106 96 L67 75 L60 116 L53 75 L14 96 L45 67 L4 60 L45 53 L14 24 L53 45 Z"
        fill="url(#summit-star-gold)"
        opacity="0.32"
      />
      {/* Estrella principal de 5 puntas */}
      <path
        d="M60 10 L74.2 42.2 L109 46.2 L82.8 69.6 L90.2 104 L60 86.6 L29.8 104 L37.2 69.6 L11 46.2 L45.8 42.2 Z"
        fill="url(#summit-star-gold)"
        stroke="#fffaf0"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Brillo central */}
      <circle cx="60" cy="60" r="9" fill="#fffdf6" opacity="0.72" />
    </svg>
  );
}

function TreeDuelCard({
  match,
  songsById,
  onOpenBattle,
  onToggleReveal,
}: {
  match: DuelMatch;
  songsById: Record<string, GalaSong>;
  onOpenBattle: (match: DuelMatch) => void;
  onToggleReveal: (matchId: string) => void;
}) {
  const meta = getTreeMatchMeta(match);
  const songA = match.songAId ? songsById[match.songAId] ?? null : null;
  const songB = match.songBId ? songsById[match.songBId] ?? null : null;
  const canBattle = Boolean(!match.isBye && songA && songB);
  const hasBattleVotes = match.battleVotesA + match.battleVotesB > 0;
  const isRevealed = Boolean(match.revealed);

  if (!isRevealed) {
    return (
      <article
        className={`tree-duel tree-duel--hidden ${
          meta.isFinal ? 'tree-duel--final' : ''
        } ${meta.isCompact ? 'tree-duel--compact' : ''}`}
      >
        <header className="tree-duel__head">
          <span className="tree-duel__title">{meta.shortTitle}</span>
          <span className="tree-duel__dest" title={`El ganador sube hacia ${meta.climbsTo}`}>
            <ArrowUp size={11} aria-hidden="true" />
            <span>{meta.climbsTo}</span>
          </span>
        </header>

        <div className="tree-duel__hidden-body">
          <span className="tree-duel__hidden-icon" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <span className="tree-duel__hidden-title">Duelo escondido</span>
          <span className="tree-duel__hidden-hint">
            {match.status === 'completed' && !match.isBye
              ? 'Resultado listo · Pulsa para revelar'
              : 'Sin spoilers · Pulsa para destapar'}
          </span>
        </div>

        <footer className="tree-duel__foot">
          <button
            type="button"
            className="btn btn--gold btn--sm tree-duel__btn"
            onClick={() => onToggleReveal(match.id)}
            title={`Revelar ${meta.shortTitle}`}
          >
            <Eye size={14} aria-hidden="true" />
            <span>Revelar duelo</span>
          </button>
        </footer>
      </article>
    );
  }

  if (match.isBye && songA) {
    return (
      <article className="tree-duel tree-duel--bye tree-duel--compact">
        <header className="tree-duel__head">
          <span className="tree-duel__title tree-duel__title--star">
            <Star size={12} aria-hidden="true" />
            <span>Estrella Mágica</span>
          </span>
          <div className="tree-duel__head-right">
            <span className="tree-duel__dest" title={`Pase directo hacia ${meta.climbsTo}`}>
              <ArrowUp size={11} aria-hidden="true" />
              <span>Directa a {meta.climbsTo}</span>
            </span>
            <button
              type="button"
              className="tree-duel__hide-btn"
              onClick={() => onToggleReveal(match.id)}
              title={`Esconder ${meta.shortTitle}`}
              aria-label={`Esconder ${meta.shortTitle}`}
            >
              <EyeOff size={12} aria-hidden="true" />
              <span>Esconder</span>
            </button>
          </div>
        </header>

        <div className="tree-duel__pair">
          <div className="tree-contender tree-contender--winner tree-contender--star-bye">
            <div className="tree-contender__row">
              <img
                className="tree-contender__cover"
                src={songA.caratula}
                alt={`Carátula de ${songA.titulo}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = './assets/imagen/cover-default.svg';
                }}
              />
              <div className="tree-contender__info">
                <span className="tree-contender__title">{songA.titulo}</span>
                <span className="tree-contender__meta">
                  <span>{songA.autor}</span>
                  <span className="tree-contender__star-pill">★ Sin nota</span>
                </span>
              </div>
            </div>

            <div className="tree-contender__badges">
              <span className="tree-badge tree-badge--magic-star">
                <Sparkles size={11} aria-hidden="true" />
                <span>SALTA CUARTOS · EN {meta.climbsTo.toUpperCase()}</span>
              </span>
            </div>
          </div>
        </div>

        <footer className="tree-duel__foot">
          <span className="tree-duel__bye-note">
            Pase directo por Estrella Mágica · Sin duelo de Cuartos
          </span>
        </footer>
      </article>
    );
  }

  const renderContender = (
    song: GalaSong | null,
    optionLabel: '1' | '2',
    originText: string,
    battleVotes: number,
  ) => {
    const isWinner = Boolean(song && match.winnerId === song.id);
    const isEliminated = Boolean(song && match.winnerId && match.winnerId !== song.id);
    const finalScore = song ? calculateFinalScore(song.notaAri, song.notaChat) : null;
    const isMagicStar = Boolean(song?.paseDeOro);

    const stateClass = isWinner
      ? 'tree-contender--winner'
      : isEliminated
        ? 'tree-contender--eliminated'
        : !song
          ? 'tree-contender--pending'
          : '';

    return (
      <div className={`tree-contender ${stateClass}`}>
        <div className="tree-contender__row">
          {song ? (
            <>
              <img
                className="tree-contender__cover"
                src={song.caratula}
                alt={`Carátula de ${song.titulo}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = './assets/imagen/cover-default.svg';
                }}
              />
              <div className="tree-contender__info">
                <span className="tree-contender__title">{song.titulo}</span>
                <span className="tree-contender__meta">
                  <span>{song.autor}</span>
                  {finalScore !== null ? (
                    <span className="tree-contender__score">{finalScore.toFixed(2)}</span>
                  ) : isMagicStar ? (
                    <span className="tree-contender__star-pill">★ Estrella</span>
                  ) : null}
                </span>
              </div>
            </>
          ) : (
            <div className="tree-contender__info">
              <span className="tree-contender__pending-title">Por definir</span>
              <span className="tree-contender__origin">▲ {originText}</span>
            </div>
          )}
        </div>

        {(isWinner || isEliminated || isMagicStar || (hasBattleVotes && song)) && (
          <div className="tree-contender__badges">
            {isMagicStar && (
              <span
                className="tree-badge tree-badge--magic-star"
                title="Clasificada directa a Semifinales por Estrella Mágica"
              >
                <Star size={11} aria-hidden="true" />
                <span>ESTRELLA MÁGICA</span>
              </span>
            )}
            {isWinner && (
              <span className="tree-badge tree-badge--winner">
                <CheckCircle2 size={12} aria-hidden="true" />
                <span>{meta.isFinal ? 'CAMPEÓN' : 'PASA · GANADOR'}</span>
              </span>
            )}
            {isEliminated && (
              <span className="tree-badge tree-badge--eliminated">
                <XCircle size={12} aria-hidden="true" />
                <span>ELIMINADO</span>
              </span>
            )}
            {hasBattleVotes && song && (
              <span
                className="tree-badge tree-badge--votes"
                title={`Votos de la Campanada del Chat para la opción ${optionLabel}`}
              >
                {battleVotes} chat
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <article
      className={`tree-duel tree-duel--${match.status} ${
        meta.isFinal ? 'tree-duel--final' : ''
      } ${meta.isCompact ? 'tree-duel--compact' : ''}`}
    >
      <header className="tree-duel__head">
        <span className="tree-duel__title">{meta.shortTitle}</span>
        <div className="tree-duel__head-right">
          <span className="tree-duel__dest" title={`El ganador sube hacia ${meta.climbsTo}`}>
            <ArrowUp size={11} aria-hidden="true" />
            <span>{meta.climbsTo}</span>
          </span>
          <button
            type="button"
            className="tree-duel__hide-btn"
            onClick={() => onToggleReveal(match.id)}
            title={`Esconder ${meta.shortTitle}`}
            aria-label={`Esconder ${meta.shortTitle}`}
          >
            <EyeOff size={12} aria-hidden="true" />
            <span>Esconder</span>
          </button>
        </div>
      </header>

      <div className="tree-duel__pair">
        {renderContender(songA, '1', meta.originA, match.battleVotesA)}

        <div className="tree-duel__vs" aria-hidden="true">
          <span className="tree-duel__vs-line" />
          <span className="tree-duel__vs-pill">VS</span>
          <span className="tree-duel__vs-line" />
        </div>

        {renderContender(songB, '2', meta.originB, match.battleVotesB)}
      </div>

      <footer className="tree-duel__foot">
        {canBattle ? (
          <button
            type="button"
            className={`btn btn--sm tree-duel__btn ${
              match.status === 'completed' ? 'btn--glass' : 'btn--gold'
            }`}
            onClick={() => onOpenBattle(match)}
          >
            <Swords size={14} aria-hidden="true" />
            <span>{match.status === 'completed' ? 'Ver / Cambiar duelo' : 'Ver / Decidir duelo'}</span>
          </button>
        ) : (
          <span className="tree-duel__waiting">Esperando ganadores de abajo</span>
        )}
      </footer>
    </article>
  );
}

function ChristmasTreeBracket({
  treeTitle,
  treeSubtitle,
  quarters,
  semis,
  finalMatch,
  songsById,
  champion,
  championBadge,
  onOpenBattle,
  onToggleMatchReveal,
  onRevealAllMatches,
  onHideAllMatches,
  onReshuffle,
  onHide,
}: {
  treeTitle: string;
  treeSubtitle: string;
  quarters: DuelMatch[];
  semis: DuelMatch[];
  finalMatch: DuelMatch | null;
  songsById: Record<string, GalaSong>;
  champion: GalaSong | null;
  championBadge: string;
  onOpenBattle: (match: DuelMatch) => void;
  onToggleMatchReveal: (matchId: string) => void;
  onRevealAllMatches: () => void;
  onHideAllMatches: () => void;
  onReshuffle: () => void;
  onHide: () => void;
}) {
  const playableQuarters = quarters.filter((m) => !m.isBye);
  const byeQuartersCount = quarters.length - playableQuarters.length;
  const playableQuartersDone = playableQuarters.filter((m) => m.status === 'completed').length;
  const anyQuarterCompleted = quarters.some((m) => m.status === 'completed');
  const semisDone = semis.filter((m) => m.status === 'completed').length;
  const finalDone = finalMatch?.status === 'completed' ? 1 : 0;

  const allTreeMatches = [...quarters, ...semis, ...(finalMatch ? [finalMatch] : [])];
  const revealedMatchesCount = allTreeMatches.filter((m) => m.revealed).length;
  const allMatchesRevealed =
    allTreeMatches.length > 0 && revealedMatchesCount === allTreeMatches.length;
  const allMatchesHidden = revealedMatchesCount === 0;

  const leftBranchLabel = quarters[0]?.isBye ? '★ Estrella + #2 → Semi #1' : '▲ #1 y #2 → Semi #1';
  const rightBranchLabel = quarters[2]?.isBye ? '★ Estrella + #4 → Semi #2' : '▲ #3 y #4 → Semi #2';
  const quartersTierLabel =
    byeQuartersCount > 0
      ? `Base del Árbol · Cuartos (${playableQuarters.length} cruces + ${byeQuartersCount} Estrella${byeQuartersCount === 1 ? '' : 's'} directa${byeQuartersCount === 1 ? '' : 's'} a Semis)`
      : 'Base del Árbol · Cuartos de Final (4 cruces)';

  return (
    <div className="christmas-tree christmas-tree--muerdago">
      {/* Imagen decorativa de fondo del árbol + capa de contraste */}
      <img
        className="christmas-tree__bg"
        src="./assets/imagen/arbol-muerdago.svg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="christmas-tree__scrim" aria-hidden="true" />

      <div className="christmas-tree__content">
        {/* Indicador compacto de avance ascendente + botón rápido ocultar */}
        <div className="tree-top-bar">
          <ol className="tree-stepper" aria-label={`Progreso de ${treeTitle}`}>
            <li
              className={`tree-stepper__item ${
                playableQuartersDone === playableQuarters.length
                  ? 'tree-stepper__item--done'
                  : 'tree-stepper__item--current'
              }`}
            >
              <span>Base · Cuartos</span>
              <strong>
                {playableQuartersDone}/{playableQuarters.length}
              </strong>
            </li>
            <li className="tree-stepper__arrow" aria-hidden="true">
              ↑
            </li>
            <li
              className={`tree-stepper__item ${
                semisDone === 2
                  ? 'tree-stepper__item--done'
                  : anyQuarterCompleted
                    ? 'tree-stepper__item--current'
                    : ''
              }`}
            >
              <span>Semis</span>
              <strong>{semisDone}/2</strong>
            </li>
            <li className="tree-stepper__arrow" aria-hidden="true">
              ↑
            </li>
            <li
              className={`tree-stepper__item ${
                finalDone === 1
                  ? 'tree-stepper__item--done'
                  : semisDone > 0
                    ? 'tree-stepper__item--current'
                    : ''
              }`}
            >
              <span>La Copa</span>
              <strong>{finalDone}/1</strong>
            </li>
            <li className="tree-stepper__arrow" aria-hidden="true">
              ↑
            </li>
            <li className={`tree-stepper__item ${champion ? 'tree-stepper__item--done' : ''}`}>
              <span>★ Estrella</span>
            </li>
          </ol>

          <div className="tree-top-bar__actions">
            <button
              type="button"
              className="btn btn--emerald btn--sm"
              onClick={onRevealAllMatches}
              disabled={allMatchesRevealed}
              title={`Revelar todos los duelos de ${treeTitle}`}
            >
              <Eye size={14} aria-hidden="true" />
              <span>Revelar duelos</span>
            </button>
            <button
              type="button"
              className="btn btn--glass btn--sm"
              onClick={onHideAllMatches}
              disabled={allMatchesHidden}
              title={`Esconder todos los duelos de ${treeTitle}`}
            >
              <EyeOff size={14} aria-hidden="true" />
              <span>Esconder duelos</span>
            </button>
            <button
              type="button"
              className="btn btn--glass btn--sm tree-hide-btn"
              onClick={onHide}
              title={`Volver a ocultar ${treeTitle} detrás de su botón de revelación`}
            >
              <EyeOff size={14} aria-hidden="true" />
              <span>Ocultar árbol</span>
            </button>
          </div>
        </div>

        {/* 1. CIMA — ESTRELLA DEL ÁRBOL (CAMPEÓN) */}
        <div className="tree-star-summit">
          <div className="tree-star-summit__star-wrap">
            <SummitStarSvg />
          </div>

          <div
            className={`tree-star-summit__card ${
              champion ? 'tree-star-summit__card--crowned' : ''
            }`}
          >
            <span className="tree-star-summit__badge">{championBadge}</span>
            {champion ? (
              <div className="tree-star-summit__winner">
                <img
                  className="tree-star-summit__cover"
                  src={champion.caratula}
                  alt={`Carátula de ${champion.titulo}`}
                  onError={(e) => {
                    e.currentTarget.src = './assets/imagen/cover-default.svg';
                  }}
                />
                <div className="tree-star-summit__info">
                  <h4 className="tree-star-summit__title">{champion.titulo}</h4>
                  <p className="tree-star-summit__author">
                    {champion.autor} · {champion.genero}
                  </p>
                </div>
              </div>
            ) : (
              <p className="tree-star-summit__empty">
                La estrella coronará aquí al ganador de La Copa
              </p>
            )}
          </div>
        </div>

        {/* Conector ascendente: La Copa ↑ Estrella */}
        <div
          className={`tree-up-connector tree-up-connector--star ${
            champion ? 'tree-up-connector--active' : ''
          }`}
          aria-hidden="true"
        >
          <span className="tree-up-connector__stem" />
          <span className="tree-up-connector__pill">▲ Sube a la Estrella</span>
          <span className="tree-up-connector__stem" />
        </div>

        {/* 2. NIVEL SUPERIOR — LA COPA (FINAL 1vs1) */}
        {finalMatch && (
          <div className="tree-tier tree-tier--final">
            <span className="tree-tier__label">La Copa · Gran Final 1vs1</span>
            <div className="tree-tier__grid tree-tier__grid--final">
              <TreeDuelCard
                match={finalMatch}
                songsById={songsById}
                onOpenBattle={onOpenBattle}
                onToggleReveal={onToggleMatchReveal}
              />
            </div>
          </div>
        )}

        {/* Conector ascendente: Semifinales ↑ La Copa */}
        <div
          className={`tree-up-connector tree-up-connector--final ${
            semisDone > 0 ? 'tree-up-connector--active' : ''
          }`}
          aria-hidden="true"
        >
          <span className="tree-up-connector__stem" />
          <span className="tree-up-connector__pill">▲ Semifinales suben a La Copa</span>
          <span className="tree-up-connector__bar" />
          <div className="tree-up-connector__legs">
            <span className="tree-up-connector__leg" />
            <span className="tree-up-connector__leg" />
          </div>
        </div>

        {/* 3. NIVEL INTERMEDIO — SEMIFINALES (2 ENFRENTAMIENTOS) */}
        <div className="tree-tier tree-tier--semis">
          <span className="tree-tier__label">Ramas Medias · Semifinales (2 cruces)</span>
          <div className="tree-tier__grid tree-tier__grid--semis">
            {semis.map((match) => (
              <TreeDuelCard
                key={match.id}
                match={match}
                songsById={songsById}
                onOpenBattle={onOpenBattle}
                onToggleReveal={onToggleMatchReveal}
              />
            ))}
          </div>
        </div>

        {/* Conector ascendente y Base Cuartos */}
        <div
          className={`tree-up-connector tree-up-connector--semis ${
            anyQuarterCompleted ? 'tree-up-connector--active' : ''
          }`}
          aria-hidden="true"
        >
          <div className="tree-up-connector__pair-branches">
            <div className="tree-up-connector__branch">
              <span className="tree-up-connector__stem" />
              <span className="tree-up-connector__pill">{leftBranchLabel}</span>
              <span className="tree-up-connector__bar" />
              <div className="tree-up-connector__legs">
                <span className="tree-up-connector__leg" />
                <span className="tree-up-connector__leg" />
              </div>
            </div>

            <div className="tree-up-connector__branch">
              <span className="tree-up-connector__stem" />
              <span className="tree-up-connector__pill">{rightBranchLabel}</span>
              <span className="tree-up-connector__bar" />
              <div className="tree-up-connector__legs">
                <span className="tree-up-connector__leg" />
                <span className="tree-up-connector__leg" />
              </div>
            </div>
          </div>
        </div>

        {/* 4. BASE — CUARTOS DE FINAL (CRUCES + PASES DIRECTOS POR ESTRELLA MÁGICA) */}
        <div className="tree-tier tree-tier--quarters">
          <span className="tree-tier__label">{quartersTierLabel}</span>
          <div className="tree-tier__grid tree-tier__grid--quarters">
            {quarters.map((match) => (
              <TreeDuelCard
                key={match.id}
                match={match}
                songsById={songsById}
                onOpenBattle={onOpenBattle}
                onToggleReveal={onToggleMatchReveal}
              />
            ))}
          </div>
        </div>

        {/* 5. TRONCO INFERIOR — BASE DEL ÁRBOL CON TÍTULO Y BOTÓN SORTEAR */}
        <div className="tree-trunk">
          <div className="tree-trunk__plaque">
            <div className="tree-trunk__info">
              <span className="tree-trunk__title">{treeTitle}</span>
              <span className="tree-trunk__subtitle">{treeSubtitle}</span>
            </div>
            <div className="tree-trunk__actions">
              <button
                type="button"
                className="btn btn--glass btn--sm tree-trunk__btn"
                onClick={onReshuffle}
                title="Recalcular clasificados según las notas actuales y sortear nuevos cruces"
              >
                <Shuffle size={14} aria-hidden="true" />
                <span>Sortear / Recalcular cruces</span>
              </button>
              <button
                type="button"
                className="btn btn--glass btn--sm"
                onClick={onHide}
                title={`Ocultar ${treeTitle} para volver a revelarlo después`}
              >
                <EyeOff size={14} aria-hidden="true" />
                <span>Ocultar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const FinalPhaseSection = memo(function FinalPhaseSection({
  finalPhaseStarted,
  mainMatches,
  qualifiedSongs,
  songsById,
  mainChampion,
  onStartFinalPhase,
  onHideFinalPhase,
  onReshuffleFinalPhase,
  onToggleMatchReveal,
  onRevealAllMatches,
  onHideAllMatches,
  onOpenBattle,
}: FinalPhaseSectionProps) {
  const mainQuarters = mainMatches.filter((m) => m.round === 'cuartos');
  const mainSemis = mainMatches.filter((m) => m.round === 'semis');
  const mainFinal = mainMatches.find((m) => m.round === 'final') ?? null;
  const magicStarCount = qualifiedSongs.filter((s) => s.paseDeOro).length;
  const regularQualifiedCount = qualifiedSongs.length - magicStarCount;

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
            <span>Fase Final · Árbol del Muérdago 1 vs 1</span>
          </span>
          <h2 id="fase-final-heading" className="section-heading__title">
            Duelos bajo el Muérdago
          </h2>
          <p className="section-heading__subtitle">
            Las 2 Estrellas Mágicas de Ari pasan directas a Semifinales y las 4 mejores canciones
            por nota disputan Cuartos hasta coronar al gran campeón en la Estrella Dorada.
          </p>
        </div>

        {!finalPhaseStarted ? (
          <div className="fase-final-cta">
            <Sparkles size={30} className="text-gold" aria-hidden="true" />
            <p className="section-heading__subtitle">
              Cuando termines de puntuar los Regalos de Adviento y asignar las 2 Estrellas Mágicas,
              pulsa el botón para revelar los Duelos bajo el Muérdago.
            </p>
            <button
              type="button"
              className="btn-start-final"
              onClick={onStartFinalPhase}
              title="Revela e inicia los Duelos bajo el Muérdago (Árbol del Muérdago)"
            >
              <Swords size={20} aria-hidden="true" />
              <span>REVELAR DUELOS BAJO EL MUÉRDAGO</span>
            </button>
          </div>
        ) : (
          <ChristmasTreeBracket
            treeTitle="Árbol del Muérdago · Fase Final"
            treeSubtitle={
              magicStarCount > 0
                ? `${qualifiedSongs.length} clasificados (${magicStarCount} Estrella${magicStarCount === 1 ? '' : 's'} directa${magicStarCount === 1 ? '' : 's'} a Semis + ${regularQualifiedCount} por nota en Cuartos)`
                : `${qualifiedSongs.length} clasificados por nota · Verde abeto, dorado y rubí`
            }
            quarters={mainQuarters}
            semis={mainSemis}
            finalMatch={mainFinal}
            songsById={songsById}
            champion={mainChampion}
            championBadge="Estrella del Árbol · Campeón Muérdago"
            onOpenBattle={onOpenBattle}
            onToggleMatchReveal={onToggleMatchReveal}
            onRevealAllMatches={onRevealAllMatches}
            onHideAllMatches={onHideAllMatches}
            onReshuffle={onReshuffleFinalPhase}
            onHide={onHideFinalPhase}
          />
        )}
      </div>
    </section>
  );
});
