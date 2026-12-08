import React, { memo, useState } from 'react';
import {
  Check,
  Crown,
  RotateCcw,
  Shuffle,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { calculateMatchBreakdown, formatPercent } from '../services/scoring';
import type {
  DuelMatch,
  RoundId,
  ScoringMode,
  Song,
} from '../types/tournament';
import type { VoteTarget } from '../types/twitch';
import { ActiveDuelPanel } from './ActiveDuelPanel';

export interface BracketMainProps {
  matches: DuelMatch[];
  songsById: Record<string, Song>;
  activeMatch: DuelMatch | null;
  qualifiedSongs: Song[];
  eliminatedSongs: Song[];
  champion: Song | null;
  onSelectMatch: (matchId: string | null) => void;
  onShuffleOctavos: () => void;
  onResetBrackets: () => void;
  onSetScoringMode: (matchId: string, mode: ScoringMode) => void;
  onSetAriScore: (matchId: string, slot: 'A' | 'B', score: number) => void;
  onSetAriDuelPick: (matchId: string, pick: 'A' | 'B' | 'split', splitA?: number) => void;
  onSetTieBreaker: (matchId: string, slot: 'A' | 'B') => void;
  onConfirmWinner: (matchId: string) => void;
  onReopenMatch: (matchId: string) => void;
  onRevealSong?: (songId: string) => void;
  onRequestChatVote?: (target: 'songA' | 'songB' | 'duel-1-2', label: string) => void;
  isChatVotingOpen?: boolean;
  activeVoteTarget?: VoteTarget | null;
  onGoToConsolation?: () => void;
}

const MAIN_ROUNDS: Array<{ id: RoundId; title: string; shortPrefix: string }> = [
  { id: 'octavos', title: 'Octavos 1vs1 (16 → 8)', shortPrefix: 'Octavo' },
  { id: 'cuartos', title: 'Cuartos de Final (8 → 4)', shortPrefix: 'Cuarto' },
  { id: 'semis', title: 'Semifinales (4 → 2)', shortPrefix: 'Semi' },
  { id: 'final', title: 'Gran Final Navideña', shortPrefix: 'Final' },
];

const STATUS_LABELS: Record<DuelMatch['status'], string> = {
  pending: 'Pendiente',
  ready: 'Listo',
  active: 'En duelo',
  completed: 'Cerrado',
};

export const BracketMain: React.FC<BracketMainProps> = memo(({
  matches,
  songsById,
  activeMatch,
  qualifiedSongs,
  eliminatedSongs,
  champion,
  onSelectMatch,
  onShuffleOctavos,
  onResetBrackets,
  onSetScoringMode,
  onSetAriScore,
  onSetAriDuelPick,
  onSetTieBreaker,
  onConfirmWinner,
  onReopenMatch,
  onRevealSong,
  onRequestChatVote,
  isChatVotingOpen = false,
  activeVoteTarget = null,
  onGoToConsolation,
}) => {
  const [confirmAction, setConfirmAction] = useState<'shuffle' | 'reset' | null>(null);

  const octavosMatches = matches.filter((m) => m.round === 'octavos');
  const octavosCompleted = octavosMatches.filter((m) => m.status === 'completed').length;
  const octavosPercent = Math.round((octavosCompleted / 8) * 100);
  const hasAnyCompleted = matches.some((m) => m.status === 'completed');

  const showMainDuelPanel = activeMatch !== null && activeMatch.bracket === 'main';

  const handleShuffleClick = () => {
    if (hasAnyCompleted && confirmAction !== 'shuffle') {
      setConfirmAction('shuffle');
      return;
    }
    setConfirmAction(null);
    onShuffleOctavos();
  };

  const handleResetClick = () => {
    if (confirmAction !== 'reset') {
      setConfirmAction('reset');
      return;
    }
    setConfirmAction(null);
    onResetBrackets();
  };

  const renderMatchCard = (match: DuelMatch, shortPrefix: string) => {
    const songA = match.songAId ? songsById[match.songAId] ?? null : null;
    const songB = match.songBId ? songsById[match.songBId] ?? null : null;
    const breakdown = calculateMatchBreakdown(match);
    const isSelected = activeMatch?.id === match.id;
    const isCompleted = match.status === 'completed';
    const hasScores =
      breakdown.songA.finalScore > 0 || breakdown.songB.finalScore > 0;

    const renderSlot = (slot: 'A' | 'B', song: Song | null, finalScore: number) => {
      const isWinner = isCompleted && song !== null && match.winnerId === song.id;
      const isLoser = isCompleted && song !== null && match.loserId === song.id;
      const rowClasses = [
        'bracket-slot-row',
        !song ? 'is-empty' : '',
        isWinner ? 'is-winner' : '',
        isLoser ? 'is-loser' : '',
      ]
        .filter(Boolean)
        .join(' ');

      return (
        <div className={rowClasses}>
          <div className="bracket-slot-main">
            <span className="bracket-slot-title">
              {song ? song.title : `Por definir (${slot === 'A' ? '1' : '2'})`}
            </span>
            {song && <span className="bracket-slot-artist">{song.artist}</span>}
          </div>
          <div className="bracket-slot-score">
            {isWinner && <Check size={14} />}
            {isLoser && match.round === 'octavos' && (
              <span className="bracket-copa-tag">→ Copa</span>
            )}
            {song && hasScores && <span>{formatPercent(finalScore)}</span>}
          </div>
        </div>
      );
    };

    return (
      <button
        key={match.id}
        type="button"
        className={`bracket-match-card ${isSelected ? 'is-selected' : ''} ${isCompleted ? 'is-completed' : ''}`}
        onClick={() => onSelectMatch(match.id)}
      >
        <div className="bracket-match-top">
          <span className="bracket-match-id">
            {shortPrefix} #{match.matchNumber}
          </span>
          <span className={`match-status-pill status-${match.status}`}>
            {STATUS_LABELS[match.status]}
          </span>
        </div>

        {renderSlot('A', songA, breakdown.songA.finalScore)}
        {renderSlot('B', songB, breakdown.songB.finalScore)}
      </button>
    );
  };

  return (
    <div className="tournament-section">
      {/* Cabecera de progreso y controles */}
      <section className="tournament-header-card">
        <div className="tournament-header-top">
          <div className="tournament-title-block">
            <span className="tournament-kicker">
              <Swords size={15} /> Cuadro Principal · 60% Ari / 40% Chat de Twitch
            </span>
            <h2 className="tournament-heading">
              Torneo Navideño 1vs1 (16 → 8 → Gran Final)
            </h2>
            <p className="tournament-subtitle">
              Selecciona cualquier cruce para abrir la arena de puntuación 60/40. Los 8
              vencedores de Octavos luchan por la corona y los 8 eliminados pasan
              automáticamente a la <strong>Copa Villancico</strong>.
            </p>
          </div>

          <div className="tournament-actions">
            {onGoToConsolation && (
              <button
                type="button"
                className="t-btn t-btn-pine"
                onClick={onGoToConsolation}
              >
                <Sparkles size={15} /> Copa Villancico ({eliminatedSongs.length}/8)
              </button>
            )}

            <button
              type="button"
              className={`t-btn ${confirmAction === 'shuffle' ? 't-btn-gold' : ''}`}
              onClick={handleShuffleClick}
              onBlur={() => {
                if (confirmAction === 'shuffle') setConfirmAction(null);
              }}
            >
              <Shuffle size={15} />
              {confirmAction === 'shuffle'
                ? 'Confirmar mezcla (reinicia resultados)'
                : 'Mezclar cruces de Octavos'}
            </button>

            <button
              type="button"
              className="t-btn t-btn-danger"
              onClick={handleResetClick}
              onBlur={() => {
                if (confirmAction === 'reset') setConfirmAction(null);
              }}
            >
              <RotateCcw size={15} />
              {confirmAction === 'reset'
                ? '¿Seguro? Clic para reiniciar'
                : 'Reiniciar torneo'}
            </button>
          </div>
        </div>

        {/* Progreso de Primera Ronda 16→8 y Clasificados Top 8 */}
        <div className="octavos-progress-wrap">
          <div className="octavos-progress-meta">
            <span>
              Progreso de Primera Ronda (Octavos 16 → 8):{' '}
              <strong>{octavosCompleted} / 8 duelos decididos</strong>
            </span>
            <span>
              Top 8 clasificados: <strong>{qualifiedSongs.length}/8</strong> · En Copa
              Villancico: <strong>{eliminatedSongs.length}/8</strong>
            </span>
          </div>

          <div
            className="octavos-progress-track"
            role="progressbar"
            aria-valuenow={octavosCompleted}
            aria-valuemin={0}
            aria-valuemax={8}
          >
            <div
              className="octavos-progress-fill"
              style={{ transform: `scaleX(${(octavosPercent / 100).toFixed(3)})` }}
            />
          </div>

          <div className="qualified-pills-grid">
            {octavosMatches.map((octMatch, idx) => {
              const winnerSong =
                octMatch.status === 'completed' && octMatch.winnerId
                  ? songsById[octMatch.winnerId] ?? null
                  : null;
              return (
                <div
                  key={octMatch.id}
                  className={`qualified-pill ${winnerSong ? '' : 'is-pending'}`}
                >
                  <span className="qualified-pill-index">{idx + 1}</span>
                  <span className="qualified-pill-title">
                    {winnerSong
                      ? winnerSong.title
                      : `Ganador Octavo #${octMatch.matchNumber}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Banner de Campeón Navideño */}
      {champion && (
        <section className="champion-banner" aria-label="Campeón del torneo">
          <div className="champion-banner-main">
            <div className="champion-trophy-badge" aria-hidden="true">
              <Trophy size={34} />
            </div>
            <div>
              <div className="champion-label">
                ★ Gran Campeón de Operación Temazo: Edición Navidad ★
              </div>
              <h2 className="champion-song-title">{champion.title}</h2>
              <p className="champion-song-artist">
                {champion.artist} · {champion.year} · {champion.genre}
              </p>
            </div>
          </div>
          <Crown size={44} color="#f3d598" aria-hidden="true" />
        </section>
      )}

      {/* Arena de Duelo Activo */}
      {showMainDuelPanel && activeMatch && (
        <ActiveDuelPanel
          match={activeMatch}
          songA={activeMatch.songAId ? songsById[activeMatch.songAId] ?? null : null}
          songB={activeMatch.songBId ? songsById[activeMatch.songBId] ?? null : null}
          onSetScoringMode={onSetScoringMode}
          onSetAriScore={onSetAriScore}
          onSetAriDuelPick={onSetAriDuelPick}
          onSetTieBreaker={onSetTieBreaker}
          onConfirmWinner={onConfirmWinner}
          onReopenMatch={onReopenMatch}
          onRevealSong={onRevealSong}
          onClose={() => onSelectMatch(null)}
          onRequestChatVote={onRequestChatVote}
          isChatVotingOpen={isChatVotingOpen}
          activeVoteTarget={activeVoteTarget}
        />
      )}

      {/* Árbol visual completo por rondas */}
      <section aria-label="Cuadro principal del torneo">
        <div className="bracket-scroll-container">
          <div className="bracket-columns">
            {MAIN_ROUNDS.map((round) => {
              const roundMatches = matches.filter((m) => m.round === round.id);
              const doneCount = roundMatches.filter(
                (m) => m.status === 'completed',
              ).length;

              return (
                <div key={round.id} className="bracket-column">
                  <div className="bracket-column-header">
                    <h3 className="bracket-column-title">{round.title}</h3>
                    <span className="bracket-column-count">
                      {doneCount}/{roundMatches.length}
                    </span>
                  </div>
                  <div className="bracket-column-matches">
                    {roundMatches.map((m) => renderMatchCard(m, round.shortPrefix))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
});
