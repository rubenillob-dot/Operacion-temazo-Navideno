import React, { memo } from 'react';
import {
  CheckCircle2,
  Crown,
  Eye,
  MessageSquare,
  RotateCcw,
  Scale,
  Sparkles,
  Star,
  Swords,
  X,
} from 'lucide-react';
import {
  calculateMatchBreakdown,
  formatPercent,
  formatRating10,
} from '../services/scoring';
import type {
  DuelMatch,
  ScoringMode,
  Song,
  SongScoreBreakdown,
} from '../types/tournament';
import type { VoteTarget } from '../types/twitch';

export interface ActiveDuelPanelProps {
  match: DuelMatch;
  songA: Song | null;
  songB: Song | null;
  onSetScoringMode: (matchId: string, mode: ScoringMode) => void;
  onSetAriScore: (matchId: string, slot: 'A' | 'B', score: number) => void;
  onSetAriDuelPick: (matchId: string, pick: 'A' | 'B' | 'split', splitA?: number) => void;
  onSetTieBreaker: (matchId: string, slot: 'A' | 'B') => void;
  onConfirmWinner: (matchId: string) => void;
  onReopenMatch: (matchId: string) => void;
  onRevealSong?: (songId: string) => void;
  onClose?: () => void;
  onRequestChatVote?: (target: 'songA' | 'songB' | 'duel-1-2', label: string) => void;
  isChatVotingOpen?: boolean;
  activeVoteTarget?: VoteTarget | null;
}

const ARI_QUICK_RATINGS = [5, 6, 7, 8, 9, 10] as const;

export const ActiveDuelPanel: React.FC<ActiveDuelPanelProps> = memo(({
  match,
  songA,
  songB,
  onSetScoringMode,
  onSetAriScore,
  onSetAriDuelPick,
  onSetTieBreaker,
  onConfirmWinner,
  onReopenMatch,
  onRevealSong,
  onClose,
  onRequestChatVote,
  isChatVotingOpen = false,
  activeVoteTarget = null,
}) => {
  const breakdown = calculateMatchBreakdown(match);
  const isCompleted = match.status === 'completed';
  const isConsolation = match.bracket === 'consolation';
  const bothSongsReady = Boolean(songA && songB);

  const isNumericTie =
    bothSongsReady &&
    breakdown.winnerSlot !== null &&
    breakdown.songA.finalScore === breakdown.songB.finalScore;

  const showTieBreakerBox =
    !isCompleted &&
    bothSongsReady &&
    (breakdown.winnerSlot === 'tie' || (isNumericTie && match.tieBreakerWinner !== null));

  const projectedWinnerSong =
    breakdown.winnerSlot === 'A'
      ? songA
      : breakdown.winnerSlot === 'B'
        ? songB
        : null;

  const projectedLoserSong =
    breakdown.winnerSlot === 'A'
      ? songB
      : breakdown.winnerSlot === 'B'
        ? songA
        : null;

  const canConfirm =
    !isCompleted &&
    bothSongsReady &&
    (breakdown.winnerSlot === 'A' || breakdown.winnerSlot === 'B');

  const renderContenderCard = (
    slot: 'A' | 'B',
    song: Song | null,
    songBreakdown: SongScoreBreakdown,
  ) => {
    const slotIndexLabel = slot === 'A' ? 'Canción 1' : 'Canción 2';
    const ariScore = slot === 'A' ? match.ariScoreA : match.ariScoreB;
    const chatAvg = slot === 'A' ? match.chatAvgA : match.chatAvgB;
    const chatVotes = slot === 'A' ? match.chatVotesA : match.chatVotesB;
    const voteTarget: 'songA' | 'songB' = slot === 'A' ? 'songA' : 'songB';
    const isTargetLive = isChatVotingOpen && activeVoteTarget === voteTarget;

    const isWinner =
      isCompleted && song !== null && match.winnerId === song.id;
    const isLeading =
      !isCompleted && breakdown.winnerSlot === slot && song !== null;

    const cardClasses = [
      'duel-contender-card',
      isLeading ? 'is-leading' : '',
      isWinner ? 'is-winner' : '',
    ]
      .filter(Boolean)
      .join(' ');

    if (!song) {
      return (
        <div className={cardClasses}>
          <div className="contender-header">
            <span className="contender-slot-tag">{slotIndexLabel}</span>
          </div>
          <div className="contender-empty-state">
            <Sparkles size={26} />
            <strong>Plaza pendiente</strong>
            <span>
              Se completará automáticamente al cerrarse el cruce de la ronda anterior.
            </span>
          </div>
        </div>
      );
    }

    const ariBarWidth = Math.min(60, Math.max(0, songBreakdown.ariPercent));
    const chatBarWidth = Math.min(40, Math.max(0, songBreakdown.chatPercent));

    return (
      <div className={cardClasses}>
        <div className="contender-header">
          <span className="contender-slot-tag">
            {slotIndexLabel} · Casilla #{String(song.slotNumber).padStart(2, '0')}
          </span>
          {isWinner && (
            <span className="contender-lead-badge">
              <Crown size={14} /> Ganador confirmado
            </span>
          )}
          {!isWinner && isLeading && (
            <span className="contender-lead-badge">
              <Star size={14} /> En cabeza
            </span>
          )}
        </div>

        <div className="contender-song-info">
          <h4 className="contender-song-title">{song.title}</h4>
          <p className="contender-song-artist">
            {song.discordAuthor ? `Discord: ${song.discordAuthor} · SUNO AI` : song.artist}
          </p>
          <div className="contender-song-meta">
            <span className="contender-meta-chip">{song.year}</span>
            <span className="contender-meta-chip">{song.genre}</span>
            <span className="contender-meta-chip">{song.vibe}</span>
          </div>
        </div>

        {song.revealStage < 3 && (
          <div className="contender-unrevealed-bar">
            <span>
              En el tablero de revelación está en fase {song.revealStage}/3.
            </span>
            {onRevealSong && (
              <button
                type="button"
                className="t-btn t-btn-sm"
                onClick={() => onRevealSong(song.id)}
              >
                <Eye size={14} /> Revelar ficha
              </button>
            )}
          </div>
        )}

        {/* Controles por canción en modo Puntuación 1-10 */}
        {match.scoringMode === 'rating-1-10' && (
          <>
            <div className="score-control-block is-ari">
              <div className="score-block-top">
                <span className="score-block-label">
                  <Crown size={15} /> Voto de ARI (60%)
                </span>
                <span className="score-block-value">
                  {formatRating10(ariScore)} / 10
                </span>
              </div>

              <input
                type="range"
                className="ari-slider"
                min={0}
                max={10}
                step={0.5}
                value={ariScore ?? 0}
                disabled={isCompleted || !bothSongsReady}
                aria-label={`Nota de Ari para ${song.title}`}
                onChange={(e) =>
                  onSetAriScore(match.id, slot, Number(e.target.value))
                }
              />

              <div className="ari-quick-picks">
                {ARI_QUICK_RATINGS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    disabled={isCompleted || !bothSongsReady}
                    className={`ari-quick-btn ${ariScore === val ? 'is-selected' : ''}`}
                    onClick={() => onSetAriScore(match.id, slot, val)}
                  >
                    {val}
                  </button>
                ))}
              </div>

              <div className="score-block-sub">
                <span>Contribución de Ari al total</span>
                <strong>{formatPercent(songBreakdown.ariPercent)} / 60.0%</strong>
              </div>
            </div>

            <div className="score-control-block is-chat">
              <div className="score-block-top">
                <span className="score-block-label">
                  <MessageSquare size={15} /> Voto de TWITCH (40%)
                </span>
                <span className="score-block-value">
                  {formatRating10(chatAvg)} / 10
                </span>
              </div>

              <div className="score-block-sub">
                <span>
                  {chatVotes > 0
                    ? `${chatVotes} ${chatVotes === 1 ? 'voto registrado' : 'votos registrados'}`
                    : 'Sin votos del chat aún'}
                </span>
                <strong>{formatPercent(songBreakdown.chatPercent)} / 40.0%</strong>
              </div>

              {onRequestChatVote && (
                <button
                  type="button"
                  disabled={isCompleted || !bothSongsReady}
                  className={`t-btn t-btn-twitch ${isTargetLive ? 'is-live' : ''}`}
                  onClick={() => onRequestChatVote(voteTarget, song.title)}
                >
                  <MessageSquare size={15} />
                  {isTargetLive
                    ? `Votación TWITCH en vivo (${slotIndexLabel})...`
                    : `Votar TWITCH (40% · 30s) — ${slotIndexLabel}`}
                </button>
              )}
            </div>
          </>
        )}

        {/* Desglose visual apilado 60% Ari + 40% Chat = Total Ponderado */}
        <div className="weighted-breakdown-box" data-testid={`weighted-breakdown-${slot}`}>
          <div className="weighted-total-row">
            <span className="weighted-total-label">Total Ponderado (60% / 40%)</span>
            <span className="weighted-total-number">
              {formatPercent(songBreakdown.finalScore)}
            </span>
          </div>

          <div
            className="stacked-score-bar"
            role="img"
            aria-label={`60% Ari ${formatPercent(songBreakdown.ariPercent)} más 40% Chat ${formatPercent(songBreakdown.chatPercent)} igual a ${formatPercent(songBreakdown.finalScore)}`}
          >
            <div
              className="stacked-bar-ari"
              style={{ width: `${ariBarWidth}%` }}
            />
            <div
              className="stacked-bar-chat"
              style={{ width: `${chatBarWidth}%` }}
            />
          </div>

          <div className="weighted-legend-row">
            <span className="legend-item">
              <span className="legend-dot is-ari" />
              60% Ari: {formatPercent(songBreakdown.ariPercent)}
            </span>
            <span className="legend-item">
              <span className="legend-dot is-chat" />
              40% Chat: {formatPercent(songBreakdown.chatPercent)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const totalDuelChatVotes =
    Math.max(0, match.chatVotesA) + Math.max(0, match.chatVotesB);
  const isDuelChatLive = isChatVotingOpen && activeVoteTarget === 'duel-1-2';

  return (
    <section
      className={`active-duel-panel ${isConsolation ? 'is-consolation' : ''}`}
      data-testid="active-duel-panel"
      aria-label={`Arena de duelo ${match.roundLabel} #${match.matchNumber}`}
    >
      {/* Cabecera */}
      <header className="duel-panel-header">
        <div className="duel-panel-meta">
          <div className="duel-panel-badges">
            <span className="duel-round-pill">
              <Swords size={13} />
              {match.roundLabel}
            </span>
            <span className="duel-weight-pill">
              Ponderación oficial: 60% Ari · 40% Chat
            </span>
          </div>
          <h3 className="duel-panel-title">
            Duelo #{match.matchNumber}
            {isConsolation ? ' — Copa Villancico' : ' — Cuadro Principal'}
          </h3>
        </div>

        <div className="duel-header-controls">
          <div
            className="scoring-mode-switch"
            role="group"
            aria-label="Modo de puntuación del duelo"
          >
            <button
              type="button"
              disabled={isCompleted}
              className={`scoring-mode-btn ${match.scoringMode === 'rating-1-10' ? 'is-active' : ''}`}
              onClick={() => onSetScoringMode(match.id, 'rating-1-10')}
            >
              Puntuación 1–10
            </button>
            <button
              type="button"
              disabled={isCompleted}
              className={`scoring-mode-btn ${match.scoringMode === 'duel-1-2' ? 'is-active' : ''}`}
              onClick={() => onSetScoringMode(match.id, 'duel-1-2')}
            >
              Voto Directo 1 vs 2
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              className="t-btn t-btn-sm"
              onClick={onClose}
              aria-label="Cerrar panel de duelo"
            >
              <X size={15} /> Ocultar
            </button>
          )}
        </div>
      </header>

      {/* Tarjetas enfrentadas A vs B */}
      <div className="duel-arena-grid">
        {renderContenderCard('A', songA, breakdown.songA)}

        <div className="duel-vs-divider" aria-hidden="true">
          <span className="duel-vs-line" />
          <span className="duel-vs-emblem">VS</span>
          <span className="duel-vs-line" />
        </div>

        {renderContenderCard('B', songB, breakdown.songB)}
      </div>

      {/* Controles dedicados cuando el modo es Voto Directo 1 vs 2 */}
      {match.scoringMode === 'duel-1-2' && bothSongsReady && (
        <div className="duel-direct-controls">
          <div className="score-control-block is-ari">
            <div className="score-block-top">
              <span className="score-block-label">
                <Crown size={15} /> Decisión de Ari (60% del duelo)
              </span>
              <span className="score-block-value">
                {formatPercent(breakdown.songA.ariPercent)} /{' '}
                {formatPercent(breakdown.songB.ariPercent)}
              </span>
            </div>

            <div className="duel-pick-buttons">
              <button
                type="button"
                disabled={isCompleted}
                className={`duel-pick-btn ${match.ariPickDuel === 'A' ? 'is-selected' : ''}`}
                onClick={() => onSetAriDuelPick(match.id, 'A')}
              >
                Ari elige Canción 1<br />
                <strong>(60% / 0%)</strong>
              </button>
              <button
                type="button"
                disabled={isCompleted}
                className={`duel-pick-btn ${match.ariPickDuel === 'split' ? 'is-selected' : ''}`}
                onClick={() => onSetAriDuelPick(match.id, 'split', match.ariSplitA)}
              >
                Reparto personalizado<br />
                <strong>(0–60%)</strong>
              </button>
              <button
                type="button"
                disabled={isCompleted}
                className={`duel-pick-btn ${match.ariPickDuel === 'B' ? 'is-selected' : ''}`}
                onClick={() => onSetAriDuelPick(match.id, 'B')}
              >
                Ari elige Canción 2<br />
                <strong>(0% / 60%)</strong>
              </button>
            </div>

            {match.ariPickDuel === 'split' && (
              <div className="duel-split-box">
                <div className="duel-split-readout">
                  <span>Canción 1: {formatPercent(breakdown.songA.ariPercent)}</span>
                  <span>Canción 2: {formatPercent(breakdown.songB.ariPercent)}</span>
                </div>
                <input
                  type="range"
                  className="ari-slider"
                  min={0}
                  max={60}
                  step={1}
                  disabled={isCompleted}
                  value={match.ariSplitA}
                  aria-label="Reparto personalizado de Ari para Canción 1 (0 a 60%)"
                  onChange={(e) =>
                    onSetAriDuelPick(match.id, 'split', Number(e.target.value))
                  }
                />
                <div className="ari-quick-picks">
                  {[
                    { label: '45 / 15', val: 45 },
                    { label: '35 / 25', val: 35 },
                    { label: '30 / 30', val: 30 },
                    { label: '25 / 35', val: 25 },
                    { label: '15 / 45', val: 15 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      disabled={isCompleted}
                      className={`ari-quick-btn ${match.ariSplitA === preset.val ? 'is-selected' : ''}`}
                      onClick={() => onSetAriDuelPick(match.id, 'split', preset.val)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="score-control-block is-chat">
            <div className="score-block-top">
              <span className="score-block-label">
                <MessageSquare size={15} /> Voto del Chat 1 vs 2 (40%)
              </span>
              <span className="score-block-value">
                {totalDuelChatVotes} votos
              </span>
            </div>

            <div className="chat-duel-bar-track" aria-hidden="true">
              <div
                className="chat-duel-bar-a"
                style={{
                  width: `${totalDuelChatVotes > 0 ? breakdown.songA.chatRaw : 50}%`,
                }}
              />
              <div
                className="chat-duel-bar-b"
                style={{
                  width: `${totalDuelChatVotes > 0 ? breakdown.songB.chatRaw : 50}%`,
                }}
              />
            </div>

            <div className="score-block-sub">
              <span>
                Voto 1: <strong>{breakdown.songA.chatVoteCount}</strong> (
                {formatPercent(breakdown.songA.chatRaw)} chat →{' '}
                {formatPercent(breakdown.songA.chatPercent)})
              </span>
              <span>
                Voto 2: <strong>{breakdown.songB.chatVoteCount}</strong> (
                {formatPercent(breakdown.songB.chatRaw)} chat →{' '}
                {formatPercent(breakdown.songB.chatPercent)})
              </span>
            </div>

            {onRequestChatVote && songA && songB && (
              <button
                type="button"
                disabled={isCompleted}
                className={`t-btn t-btn-twitch ${isDuelChatLive ? 'is-live' : ''}`}
                onClick={() =>
                  onRequestChatVote('duel-1-2', `${songA.title} vs ${songB.title}`)
                }
              >
                <MessageSquare size={15} />
                {isDuelChatLive
                  ? 'Duelo 1 vs 2 en vivo en el chat...'
                  : 'Abrir Duelo 1 vs 2 en Chat (30s)'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Desempate manual cuando hay igualdad exacta */}
      {showTieBreakerBox && songA && songB && (
        <div className="tiebreaker-alert" role="alert">
          <div className="tiebreaker-text">
            <Scale size={20} />
            <span>
              <strong>¡Empate exacto ({formatPercent(breakdown.songA.finalScore)})!</strong>{' '}
              Usa el voto de calidad de Ari para desempatar este duelo:
            </span>
          </div>
          <div className="tiebreaker-buttons">
            <button
              type="button"
              className={`t-btn t-btn-sm ${match.tieBreakerWinner === 'A' ? 't-btn-gold' : ''}`}
              onClick={() => onSetTieBreaker(match.id, 'A')}
            >
              Desempatar: {songA.title}
            </button>
            <button
              type="button"
              className={`t-btn t-btn-sm ${match.tieBreakerWinner === 'B' ? 't-btn-gold' : ''}`}
              onClick={() => onSetTieBreaker(match.id, 'B')}
            >
              Desempatar: {songB.title}
            </button>
          </div>
        </div>
      )}

      {/* Pie con confirmación o reapertura */}
      <footer className="duel-panel-footer">
        {isCompleted ? (
          <>
            <div className="duel-consequence-note">
              <CheckCircle2 size={18} />
              <span>
                Duelo cerrado. Ganador:{' '}
                <strong>
                  {match.winnerId === songA?.id ? songA?.title : songB?.title}
                </strong>
                {match.round === 'octavos' && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="duel-consequence-copa">
                      {match.loserId === songA?.id ? songA?.title : songB?.title} pasó a
                      la Copa Villancico
                    </span>
                  </>
                )}
              </span>
            </div>

            <button
              type="button"
              className="t-btn"
              onClick={() => onReopenMatch(match.id)}
            >
              <RotateCcw size={15} /> Reabrir duelo para editar
            </button>
          </>
        ) : (
          <>
            <div className="duel-consequence-note">
              {!bothSongsReady ? (
                <span>Esperando a que se definan ambos participantes de este cruce.</span>
              ) : projectedWinnerSong && projectedLoserSong ? (
                match.round === 'octavos' ? (
                  <span>
                    ✓ <strong>{projectedWinnerSong.title}</strong> pasa al Top 8 ·{' '}
                    <span className="duel-consequence-copa">
                      ★ {projectedLoserSong.title} pasa a la Copa Villancico
                    </span>
                  </span>
                ) : match.round === 'final' ? (
                  <span>
                    👑 <strong>{projectedWinnerSong.title}</strong> se coronará Campeón
                    de Operación Temazo Navidad
                  </span>
                ) : match.round === 'copa-final' ? (
                  <span>
                    ⭐ <strong>{projectedWinnerSong.title}</strong> ganará el Premio
                    Estrella de los Olvidados
                  </span>
                ) : (
                  <span>
                    ✓ <strong>{projectedWinnerSong.title}</strong> avanzará a la
                    siguiente ronda
                  </span>
                )
              ) : (
                <span>
                  Puntúa con Ari (60%) y/o abre votación del Chat (40%) para decidir al
                  ganador.
                </span>
              )}
            </div>

            <button
              type="button"
              className="t-btn t-btn-gold"
              disabled={!canConfirm}
              onClick={() => onConfirmWinner(match.id)}
            >
              <CheckCircle2 size={17} /> Confirmar Ganador
            </button>
          </>
        )}
      </footer>
    </section>
  );
});
