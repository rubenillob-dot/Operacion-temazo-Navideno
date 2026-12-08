import React, { memo } from 'react';
import {
  ArrowLeft,
  Check,
  Gift,
  Sparkles,
  Star,
  Trees,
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

export interface ConsolationBracketProps {
  matches: DuelMatch[];
  songsById: Record<string, Song>;
  activeMatch: DuelMatch | null;
  eliminatedSongs: Song[];
  octavosCompletedCount?: number;
  champion: Song | null;
  onSelectMatch: (matchId: string | null) => void;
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
  onGoToMainBracket?: () => void;
}

const CONSOLATION_ROUNDS: Array<{ id: RoundId; title: string; shortPrefix: string }> = [
  { id: 'copa-cuartos', title: 'Cuartos Copa Villancico (8 → 4)', shortPrefix: 'Copa Cua.' },
  { id: 'copa-semis', title: 'Semifinales Copa Villancico (4 → 2)', shortPrefix: 'Copa Semi' },
  { id: 'copa-final', title: 'Final Copa Villancico', shortPrefix: 'Copa Final' },
];

const STATUS_LABELS: Record<DuelMatch['status'], string> = {
  pending: 'Esperando',
  ready: 'Listo',
  active: 'En duelo',
  completed: 'Cerrado',
};

export const ConsolationBracket: React.FC<ConsolationBracketProps> = memo(({
  matches,
  songsById,
  activeMatch,
  eliminatedSongs,
  octavosCompletedCount,
  champion,
  onSelectMatch,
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
  onGoToMainBracket,
}) => {
  const copaCuartos = matches.filter((m) => m.round === 'copa-cuartos');
  const filledCount = octavosCompletedCount ?? eliminatedSongs.length;
  const showConsolationDuelPanel =
    activeMatch !== null && activeMatch.bracket === 'consolation';

  // Mapeo explícito de los 8 huecos de los perdedores de Octavos #1..#8
  const consolationSlots = Array.from({ length: 8 }, (_, idx) => {
    const octNumber = idx + 1;
    const matchIdx = Math.floor(idx / 2);
    const slotKey: 'A' | 'B' = idx % 2 === 0 ? 'A' : 'B';
    const copaMatch = copaCuartos[matchIdx];
    const songId = copaMatch
      ? slotKey === 'A'
        ? copaMatch.songAId
        : copaMatch.songBId
      : null;
    const song = songId ? songsById[songId] ?? null : null;
    return {
      octNumber,
      copaMatchId: copaMatch?.id ?? `copa-cua-${matchIdx + 1}`,
      copaMatchNumber: matchIdx + 1,
      song,
    };
  });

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

      const pendingLabel =
        match.round === 'copa-cuartos'
          ? `Perdedor Octavo #${(match.matchNumber - 1) * 2 + (slot === 'A' ? 1 : 2)}`
          : `Por definir (${slot === 'A' ? '1' : '2'})`;

      return (
        <div className={rowClasses}>
          <div className="bracket-slot-main">
            <span className="bracket-slot-title">
              {song ? song.title : pendingLabel}
            </span>
            {song && <span className="bracket-slot-artist">{song.artist}</span>}
          </div>
          <div className="bracket-slot-score">
            {isWinner && <Check size={14} />}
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
    <div className="consolation-section">
      {/* Cabecera festiva Copa Villancico */}
      <section className="consolation-hero">
        <div className="consolation-hero-top">
          <div className="tournament-title-block">
            <span className="consolation-kicker">
              <Trees size={16} /> Bracket Paralelo de Consolación · 8 → 4 → 2 → Estrella
            </span>
            <h2 className="tournament-heading">
              Copa Villancico · Torneo de los Olvidados Navideños
            </h2>
            <p className="tournament-subtitle">
              Ningún temazo navideño se queda fuera de la fiesta. Las 8 canciones que no
              superan la primera ronda reciben automáticamente una segunda oportunidad
              bajo las mismas reglas de 60% Ari y 40% Chat.
            </p>
          </div>

          {onGoToMainBracket && (
            <div className="tournament-actions">
              <button
                type="button"
                className="t-btn"
                onClick={onGoToMainBracket}
              >
                <ArrowLeft size={15} /> Volver al Cuadro Principal
              </button>
            </div>
          )}
        </div>

        <div className="consolation-note-banner">
          <Gift size={22} style={{ flexShrink: 0, marginTop: 2, color: '#f3d598' }} />
          <div>
            <strong>Segunda vida en la gala:</strong> Cada vez que cierras un duelo de
            Octavos (16 → 8), la canción eliminada aterriza aquí automáticamente para
            disputar el codiciado <strong>Premio Estrella de los Olvidados</strong>.
          </div>
        </div>
      </section>

      {/* Vitrina de los 8 Huecos de Canciones Eliminadas en Octavos */}
      <section
        className="consolation-showcase-card"
        aria-label="Canciones clasificadas a la Copa Villancico"
      >
        <div className="consolation-showcase-header">
          <h3 className="consolation-showcase-title">
            Los 8 Temazos de la Copa Villancico ({filledCount} / 8 completados)
          </h3>
          <span className="duel-weight-pill">
            <Sparkles size={13} /> Rellenado automático desde Octavos 1vs1
          </span>
        </div>

        <div className="consolation-slots-grid">
          {consolationSlots.map((slot) => (
            <div
              key={slot.octNumber}
              className={`consolation-slot-card ${slot.song ? '' : 'is-pending'}`}
            >
              <div className="consolation-slot-top">
                <span className="consolation-origin-tag">
                  Desde Octavo #{slot.octNumber}
                </span>
                <span className="consolation-slot-badge">
                  {slot.song ? `Cruce #${slot.copaMatchNumber}` : 'Pendiente'}
                </span>
              </div>

              {slot.song ? (
                <>
                  <p className="consolation-slot-title">{slot.song.title}</p>
                  <p className="consolation-slot-artist">
                    {slot.song.artist} · {slot.song.year}
                  </p>
                </>
              ) : (
                <p className="consolation-slot-pending-text">
                  Esperando al no clasificado del Octavo #{slot.octNumber}...
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Podio especial del Campeón Villancico */}
      {champion && (
        <section
          className="champion-banner is-consolation"
          aria-label="Campeón de la Copa Villancico"
        >
          <div className="champion-banner-main">
            <div className="champion-trophy-badge" aria-hidden="true">
              <Star size={34} />
            </div>
            <div>
              <div className="champion-label">
                ★ Premio Estrella de los Olvidados · Campeón Copa Villancico ★
              </div>
              <h2 className="champion-song-title">{champion.title}</h2>
              <p className="champion-song-artist">
                {champion.artist} · {champion.year} · ¡Rescatado por la magia navideña!
              </p>
            </div>
          </div>
          <Sparkles size={42} color="#a9f3db" aria-hidden="true" />
        </section>
      )}

      {/* Arena de duelo activo para cruces de Copa Villancico */}
      {showConsolationDuelPanel && activeMatch && (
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

      {/* Bracket completo 8 → 4 → 2 → Campeón Villancico */}
      <section aria-label="Cuadro de la Copa Villancico">
        <div className="bracket-scroll-container">
          <div className="bracket-columns is-three-rounds">
            {CONSOLATION_ROUNDS.map((round) => {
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
