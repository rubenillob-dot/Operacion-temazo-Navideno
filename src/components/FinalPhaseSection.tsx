import { memo } from 'react';
import {
  ArrowUp,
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

interface TreeMatchMeta {
  shortTitle: string;
  climbsTo: string;
  originA: string;
  originB: string;
  isFinal: boolean;
  isCompact: boolean;
}

function getTreeMatchMeta(match: DuelMatch): TreeMatchMeta {
  const isMain = match.bracket === 'main';
  const finalShort = isMain ? 'La Copa' : 'Final Duendes';

  switch (match.round) {
    case 'cuartos':
    case 'copa-cuartos': {
      const semiNum = match.matchNumber <= 2 ? 1 : 2;
      return {
        shortTitle: `Cuartos #${match.matchNumber}`,
        climbsTo: `Semi #${semiNum}`,
        originA: isMain ? 'Top 8' : 'Duendes',
        originB: isMain ? 'Top 8' : 'Duendes',
        isFinal: false,
        isCompact: true,
      };
    }
    case 'semis':
    case 'copa-semis': {
      const qA = match.matchNumber === 1 ? 1 : 3;
      const qB = match.matchNumber === 1 ? 2 : 4;
      return {
        shortTitle: `Semifinal #${match.matchNumber}`,
        climbsTo: finalShort,
        originA: `Ganador Cuartos #${qA}`,
        originB: `Ganador Cuartos #${qB}`,
        isFinal: false,
        isCompact: false,
      };
    }
    case 'final':
    case 'copa-final':
      return {
        shortTitle: isMain ? 'La Copa · Gran Final 1vs1' : 'La Copa · Final Villancico',
        climbsTo: 'Estrella',
        originA: 'Ganador Semifinal #1',
        originB: 'Ganador Semifinal #2',
        isFinal: true,
        isCompact: false,
      };
  }
}

function SummitStarSvg({ variant }: { variant: 'muerdago' | 'duendes' }) {
  const gradId = variant === 'muerdago' ? 'summit-star-gold' : 'summit-star-elf';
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
        {variant === 'muerdago' ? (
          <linearGradient id={gradId} x1="15%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#fffdf4" />
            <stop offset="42%" stopColor="#f8de93" />
            <stop offset="78%" stopColor="#d9a43d" />
            <stop offset="100%" stopColor="#a76e1d" />
          </linearGradient>
        ) : (
          <linearGradient id={gradId} x1="15%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="38%" stopColor="#8bf0c3" />
            <stop offset="74%" stopColor="#f4d58d" />
            <stop offset="100%" stopColor="#e03a58" />
          </linearGradient>
        )}
      </defs>
      {/* Rayos secundarios */}
      <path
        d="M60 4 L67 45 L106 24 L75 53 L116 60 L75 67 L106 96 L67 75 L60 116 L53 75 L14 96 L45 67 L4 60 L45 53 L14 24 L53 45 Z"
        fill={`url(#${gradId})`}
        opacity="0.32"
      />
      {/* Estrella principal de 5 puntas */}
      <path
        d="M60 10 L74.2 42.2 L109 46.2 L82.8 69.6 L90.2 104 L60 86.6 L29.8 104 L37.2 69.6 L11 46.2 L45.8 42.2 Z"
        fill={`url(#${gradId})`}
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
}: {
  match: DuelMatch;
  songsById: Record<string, GalaSong>;
  onOpenBattle: (match: DuelMatch) => void;
}) {
  const meta = getTreeMatchMeta(match);
  const songA = match.songAId ? songsById[match.songAId] ?? null : null;
  const songB = match.songBId ? songsById[match.songBId] ?? null : null;
  const canBattle = Boolean(songA && songB);
  const hasBattleVotes = match.battleVotesA + match.battleVotesB > 0;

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
                  {finalScore !== null && (
                    <span className="tree-contender__score">{finalScore.toFixed(2)}</span>
                  )}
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

        {(isWinner || isEliminated || (hasBattleVotes && song)) && (
          <div className="tree-contender__badges">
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
        <span className="tree-duel__dest" title={`El ganador sube hacia ${meta.climbsTo}`}>
          <ArrowUp size={11} aria-hidden="true" />
          <span>{meta.climbsTo}</span>
        </span>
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
  variant,
  treeTitle,
  treeSubtitle,
  quarters,
  semis,
  finalMatch,
  songsById,
  champion,
  championBadge,
  onOpenBattle,
  onReshuffle,
}: {
  variant: 'muerdago' | 'duendes';
  treeTitle: string;
  treeSubtitle: string;
  quarters: DuelMatch[];
  semis: DuelMatch[];
  finalMatch: DuelMatch | null;
  songsById: Record<string, GalaSong>;
  champion: GalaSong | null;
  championBadge: string;
  onOpenBattle: (match: DuelMatch) => void;
  onReshuffle: () => void;
}) {
  const isMuerdago = variant === 'muerdago';
  const bgSrc = isMuerdago
    ? './assets/imagen/arbol-muerdago.svg'
    : './assets/imagen/arbol-duendes.svg';

  const quartersDone = quarters.filter((m) => m.status === 'completed').length;
  const semisDone = semis.filter((m) => m.status === 'completed').length;
  const finalDone = finalMatch?.status === 'completed' ? 1 : 0;

  return (
    <div className={`christmas-tree christmas-tree--${variant}`}>
      {/* Imagen decorativa de fondo del árbol + capa de contraste */}
      <img
        className="christmas-tree__bg"
        src={bgSrc}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="christmas-tree__scrim" aria-hidden="true" />

      <div className="christmas-tree__content">
        {/* Indicador compacto de avance ascendente */}
        <ol className="tree-stepper" aria-label={`Progreso de ${treeTitle}`}>
          <li
            className={`tree-stepper__item ${
              quartersDone === 4 ? 'tree-stepper__item--done' : 'tree-stepper__item--current'
            }`}
          >
            <span>Base · Cuartos</span>
            <strong>{quartersDone}/4</strong>
          </li>
          <li className="tree-stepper__arrow" aria-hidden="true">
            ↑
          </li>
          <li
            className={`tree-stepper__item ${
              semisDone === 2
                ? 'tree-stepper__item--done'
                : quartersDone > 0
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

        {/* 1. CIMA — ESTRELLA DEL ÁRBOL (CAMPEÓN) */}
        <div className="tree-star-summit">
          <div className="tree-star-summit__star-wrap">
            <SummitStarSvg variant={variant} />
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
            <span className="tree-tier__label">
              {isMuerdago ? 'La Copa · Gran Final 1vs1' : 'La Copa · Final Villancico 1vs1'}
            </span>
            <div className="tree-tier__grid tree-tier__grid--final">
              <TreeDuelCard
                match={finalMatch}
                songsById={songsById}
                onOpenBattle={onOpenBattle}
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
          <span className="tree-tier__label">
            {isMuerdago ? 'Ramas Medias · Semifinales (2 cruces)' : 'Ramas Medias · Semifinales Duendes (2 cruces)'}
          </span>
          <div className="tree-tier__grid tree-tier__grid--semis">
            {semis.map((match) => (
              <TreeDuelCard
                key={match.id}
                match={match}
                songsById={songsById}
                onOpenBattle={onOpenBattle}
              />
            ))}
          </div>
        </div>

        {/* Conector ascendente: Base Cuartos ↑ Semifinales */}
        <div
          className={`tree-up-connector tree-up-connector--semis ${
            quartersDone > 0 ? 'tree-up-connector--active' : ''
          }`}
          aria-hidden="true"
        >
          <div className="tree-up-connector__pair-branches">
            <div className="tree-up-connector__branch">
              <span className="tree-up-connector__stem" />
              <span className="tree-up-connector__pill">▲ #1 y #2 → Semi #1</span>
              <span className="tree-up-connector__bar" />
              <div className="tree-up-connector__legs">
                <span className="tree-up-connector__leg" />
                <span className="tree-up-connector__leg" />
              </div>
            </div>

            <div className="tree-up-connector__branch">
              <span className="tree-up-connector__stem" />
              <span className="tree-up-connector__pill">▲ #3 y #4 → Semi #2</span>
              <span className="tree-up-connector__bar" />
              <div className="tree-up-connector__legs">
                <span className="tree-up-connector__leg" />
                <span className="tree-up-connector__leg" />
              </div>
            </div>
          </div>
        </div>

        {/* 4. BASE — CUARTOS DE FINAL (4 ENFRENTAMIENTOS) */}
        <div className="tree-tier tree-tier--quarters">
          <span className="tree-tier__label">
            {isMuerdago ? 'Base del Árbol · Cuartos de Final (4 cruces)' : 'Base del Árbol · Cuartos de los Duendes (4 cruces)'}
          </span>
          <div className="tree-tier__grid tree-tier__grid--quarters">
            {quarters.map((match) => (
              <TreeDuelCard
                key={match.id}
                match={match}
                songsById={songsById}
                onOpenBattle={onOpenBattle}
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
            <button
              type="button"
              className="btn btn--glass btn--sm tree-trunk__btn"
              onClick={onReshuffle}
              title="Recalcular clasificados según las notas actuales y sortear nuevos cruces"
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Sortear / Recalcular cruces</span>
            </button>
          </div>
        </div>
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
            <span>Fase Final · Árboles de Navidad 1 vs 1</span>
          </span>
          <h2 id="fase-final-heading" className="section-heading__title">
            Duelos bajo el Muérdago
          </h2>
          <p className="section-heading__subtitle">
            Las 8 canciones clasificadas (respetando las Estrellas Mágicas) escalan de abajo hacia
            arriba por el Árbol del Muérdago hasta la Estrella Dorada, mientras las 8 eliminadas
            disputan el Árbol de los Duendes.
          </p>
        </div>

        {!finalPhaseStarted ? (
          <div className="fase-final-cta">
            <Sparkles size={30} className="text-gold" aria-hidden="true" />
            <p className="section-heading__subtitle">
              Cuando termines de puntuar los 16 Regalos de Adviento (o cuando quieras generar los
              cruces), pulsa el botón para encender ambos árboles navideños.
            </p>
            <button
              type="button"
              className="btn-start-final"
              onClick={onStartFinalPhase}
              title="Inicia el Árbol del Muérdago (Top 8) y el Árbol de los Duendes (8 eliminados)"
            >
              <Swords size={20} aria-hidden="true" />
              <span>ENCENDER EL ÁRBOL FINAL</span>
            </button>
          </div>
        ) : (
          <>
            {/* ÁRBOL 1: ÁRBOL DEL MUÉRDAGO (TOP 8 PRINCIPAL) */}
            <ChristmasTreeBracket
              variant="muerdago"
              treeTitle="Árbol del Muérdago · Top 8"
              treeSubtitle={`${qualifiedSongs.length} clasificados · Verde abeto, dorado y rubí`}
              quarters={mainQuarters}
              semis={mainSemis}
              finalMatch={mainFinal}
              songsById={songsById}
              champion={mainChampion}
              championBadge="Estrella del Árbol · Campeón Muérdago"
              onOpenBattle={onOpenBattle}
              onReshuffle={onReshuffleFinalPhase}
            />

            {/* ÁRBOL 2: COPA VILLANCICO / ÁRBOL DE LOS DUENDES (8 ELIMINADOS) */}
            <div className="consolation-section" aria-labelledby="copa-villancico-heading">
              <div className="section-heading">
                <span className="section-heading__eyebrow">
                  <Trophy size={14} aria-hidden="true" />
                  <span>Los 8 Eliminados · Segunda Oportunidad Navideña</span>
                </span>
                <h3 id="copa-villancico-heading" className="section-heading__title">
                  Copa Villancico · Árbol de los Duendes
                </h3>
                <p className="section-heading__subtitle">
                  Los 8 temazos eliminados en la primera fase escalan su propio Árbol de los Duendes
                  hasta coronar al campeón de la Copa Villancico.
                </p>
              </div>

              <div
                className="consolation-eliminated-list"
                aria-label="Las 8 canciones del Árbol de los Duendes"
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

              <ChristmasTreeBracket
                variant="duendes"
                treeTitle="Árbol de los Duendes · Copa Villancico"
                treeSubtitle={`${eliminatedSongs.length} temazos · Esmeralda, caramelo y cascabeles`}
                quarters={copaQuarters}
                semis={copaSemis}
                finalMatch={copaFinal}
                songsById={songsById}
                champion={consolationChampion}
                championBadge="Estrella de los Duendes · Copa Villancico"
                onOpenBattle={onOpenBattle}
                onReshuffle={onReshuffleFinalPhase}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
});
