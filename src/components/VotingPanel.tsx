import { memo, useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Trash2,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { useTwitchVoting } from '../hooks/useTwitchVoting';
import { useChatStarsCount } from '../services/chatStarsStore';
import type { VoteTarget, VotingSummary } from '../types/twitch';

export interface VotingPanelProps {
  isOpen: boolean;
  onClose: () => void;
  voting: ReturnType<typeof useTwitchVoting>;
  activeDuelLabel?: string | null;
  activeSongALabel?: string | null;
  activeSongBLabel?: string | null;
  activeTargetSongLabel?: string | null;
  onApplyToActiveDuel?: (
    target: 'songA' | 'songB' | 'duel-1-2',
    summary: VotingSummary,
  ) => void;
  onApplyToSong?: (songId: string, summary: VotingSummary) => void;
}

const RATING_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatTimer(seconds: number): string {
  return String(Math.max(0, Math.ceil(seconds))).padStart(2, '0');
}

function getStatusLabel(status: ReturnType<typeof useTwitchVoting>['connectionStatus'], channel: string): string {
  switch (status) {
    case 'connected':
      return `Conectado a #${channel}`;
    case 'connecting':
      return `Conectando a #${channel}...`;
    case 'error':
      return 'Error de conexión';
    default:
      return 'Desconectado';
  }
}

/**
 * Panel deslizable de estudio navideño para gestionar la conexión real con Twitch IRC (`#imarixu`),
 * el temporizador festivo de 30 segundos, el cálculo en directo del 40% del chat y el simulador local.
 */
export const VotingPanel = memo(function VotingPanel({
  isOpen,
  onClose,
  voting,
  activeDuelLabel,
  activeSongALabel,
  activeSongBLabel,
  activeTargetSongLabel,
  onApplyToActiveDuel,
  onApplyToSong,
}: VotingPanelProps) {
  const [channelInput, setChannelInput] = useState<string>(voting.channel);
  const [justApplied, setJustApplied] = useState<boolean>(false);
  const activeStarsCount = useChatStarsCount();

  useEffect(() => {
    setChannelInput(voting.channel);
  }, [voting.channel]);

  useEffect(() => {
    if (!isOpen) return;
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

  useEffect(() => {
    if (!justApplied) return;
    const timer = setTimeout(() => setJustApplied(false), 2200);
    return () => clearTimeout(timer);
  }, [justApplied]);

  if (!isOpen) {
    return null;
  }

  const {
    channel,
    connectionStatus,
    connectionError,
    connect,
    disconnect,
    isVotingOpen,
    voteMode,
    setVoteMode,
    voteTarget,
    setVoteTarget,
    voteSongId,
    voteContextLabel,
    uniquePerUser,
    toggleUniquePerUser,
    alwaysSpawnStars,
    toggleAlwaysSpawnStars,
    countdown,
    recentMessages,
    votingSummary,
    isSimulatingWave,
    startVotingRound,
    stopVotingRound,
    resetVotingRound,
    simulateVote,
    simulateChatWave,
    clearStars,
  } = voting;

  const isUrgent = countdown.isRunning && countdown.secondsLeft <= 5 && countdown.secondsLeft > 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - countdown.progress);
  const isConnectedOrConnecting =
    connectionStatus === 'connected' || connectionStatus === 'connecting';

  const isSongTarget = voteTarget === 'song' && Boolean(voteSongId) && Boolean(onApplyToSong);
  const canApply =
    votingSummary.totalVotes > 0 &&
    (isSongTarget || (Boolean(onApplyToActiveDuel) && voteTarget !== 'free' && voteTarget !== 'song'));

  const handleChannelSubmit = (event: FormEvent) => {
    event.preventDefault();
    connect(channelInput);
  };

  const handlePrimaryVoteAction = () => {
    if (isVotingOpen) {
      stopVotingRound();
      return;
    }

    const derivedLabel =
      voteTarget === 'songA' && activeSongALabel
        ? `Votando Canción 1: ${activeSongALabel}`
        : voteTarget === 'songB' && activeSongBLabel
          ? `Votando Canción 2: ${activeSongBLabel}`
          : voteTarget === 'duel-1-2' && activeDuelLabel
            ? `Duelo 1 vs 2: ${activeDuelLabel}`
            : voteContextLabel;

    startVotingRound({
      mode: voteMode,
      target: voteTarget,
      targetSongId: voteTarget === 'song' ? voteSongId : null,
      label: derivedLabel,
      duration: 30,
    });
  };

  const handleApply = () => {
    if (votingSummary.totalVotes === 0) {
      return;
    }
    if (voteTarget === 'song' && voteSongId && onApplyToSong) {
      onApplyToSong(voteSongId, votingSummary);
      setJustApplied(true);
      return;
    }
    if (
      onApplyToActiveDuel &&
      (voteTarget === 'songA' || voteTarget === 'songB' || voteTarget === 'duel-1-2')
    ) {
      onApplyToActiveDuel(voteTarget, votingSummary);
      setJustApplied(true);
    }
  };

  const maxBucketCount = Math.max(
    1,
    ...RATING_VALUES.map((n) => votingSummary.distribution[n] ?? 0),
  );

  const targetOptions: { id: VoteTarget; label: string; sub?: string | null }[] = [
    ...(voteSongId
      ? [{ id: 'song' as const, label: 'Canción elegida', sub: activeTargetSongLabel || voteContextLabel }]
      : []),
    { id: 'songA', label: 'Canción 1', sub: activeSongALabel },
    { id: 'songB', label: 'Canción 2', sub: activeSongBLabel },
    { id: 'duel-1-2', label: 'Duelo 1 vs 2', sub: activeDuelLabel },
    { id: 'free', label: 'Libre', sub: 'Ambiente' },
  ];

  return (
    <div className="voting-panel-backdrop" onClick={onClose}>
      <aside
        className="voting-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Estudio de votación de Twitch"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del panel */}
        <header className="vp-header">
          <div className="vp-header-title-group">
            <span className="vp-eyebrow">
              <Radio size={13} />
              Twitch Live Studio · 40% Chat
            </span>
            <h2 className="vp-title">Votación Navideña</h2>
            {(voteTarget === 'song' ? voteContextLabel : activeDuelLabel || voteContextLabel) && (
              <p className="vp-subtitle">
                {voteTarget === 'song' ? voteContextLabel : activeDuelLabel || voteContextLabel}
              </p>
            )}
          </div>
          <button
            type="button"
            className="vp-icon-btn"
            data-testid="voting-panel-close"
            onClick={onClose}
            aria-label="Cerrar panel de votación"
          >
            <X size={18} />
          </button>
        </header>

        <div className="vp-scroll-body">
          {/* 1. Conexión Twitch IRC */}
          <section className="vp-card vp-connection-card">
            <div className="vp-section-head">
              <span className="vp-section-label">Conexión Twitch IRC</span>
              <span className={`vp-status-pill vp-status-${connectionStatus}`}>
                <span className="vp-status-dot" />
                {getStatusLabel(connectionStatus, channel)}
              </span>
            </div>

            <form className="vp-channel-form" onSubmit={handleChannelSubmit}>
              <label className="vp-channel-input-wrap" aria-label="Canal de Twitch">
                <span className="vp-channel-hash">#</span>
                <input
                  type="text"
                  className="vp-channel-input"
                  value={channelInput}
                  onChange={(e) => setChannelInput(e.target.value)}
                  placeholder="imarixu"
                  spellCheck={false}
                  autoComplete="off"
                />
              </label>

              {isConnectedOrConnecting ? (
                <button
                  type="button"
                  className="vp-btn vp-btn-outline-danger"
                  onClick={disconnect}
                >
                  <WifiOff size={15} />
                  Desconectar
                </button>
              ) : (
                <button type="submit" className="vp-btn vp-btn-gold">
                  <Wifi size={15} />
                  Conectar
                </button>
              )}
            </form>

            {connectionError && <p className="vp-error-note">{connectionError}</p>}
          </section>

          {/* 2. Temporizador navideño de 30 segundos y controles principales */}
          <section className={`vp-card vp-timer-card ${isUrgent ? 'is-urgent' : ''}`}>
            <div className="vp-timer-layout">
              {/* Adorno de bola navideña circular con anillo SVG */}
              <div className="vp-ornament-clock" aria-live="polite">
                <div className="vp-ornament-cap" aria-hidden="true">
                  <span className="vp-ornament-loop" />
                  <span className="vp-ornament-collar" />
                </div>

                <div className="vp-ring-container">
                  <svg className="vp-ring-svg" viewBox="0 0 132 132">
                    <defs>
                      <linearGradient id="vp-gold-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF3C4" />
                        <stop offset="50%" stopColor="#F5C451" />
                        <stop offset="100%" stopColor="#D97706" />
                      </linearGradient>
                      <linearGradient id="vp-urgent-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FCA5A5" />
                        <stop offset="55%" stopColor="#E63946" />
                        <stop offset="100%" stopColor="#F5C451" />
                      </linearGradient>
                    </defs>
                    <circle
                      className="vp-ring-track"
                      cx="66"
                      cy="66"
                      r={RING_RADIUS}
                      fill="none"
                      strokeWidth="7"
                    />
                    <circle
                      className="vp-ring-progress"
                      cx="66"
                      cy="66"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={isUrgent ? 'url(#vp-urgent-ring)' : 'url(#vp-gold-ring)'}
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>

                  <div className="vp-ring-center">
                    <span className="vp-timer-digits" data-testid="voting-timer-value">
                      {formatTimer(countdown.secondsLeft)}
                    </span>
                    <span className="vp-timer-state">
                      {isVotingOpen
                        ? countdown.isRunning
                          ? 'VOTANDO'
                          : 'EN PAUSA'
                        : countdown.isFinished
                          ? '¡TIEMPO!'
                          : '30 SEG'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Botones de ronda */}
              <div className="vp-timer-controls">
                <button
                  type="button"
                  className={`vp-btn vp-btn-primary-vote ${isVotingOpen ? 'is-active' : ''}`}
                  onClick={handlePrimaryVoteAction}
                >
                  {isVotingOpen ? (
                    <>
                      <Square size={15} />
                      Finalizar Votación
                    </>
                  ) : (
                    <>
                      <Play size={15} />
                      Iniciar Votación (30s)
                    </>
                  )}
                </button>

                <div className="vp-timer-subactions">
                  <button
                    type="button"
                    className="vp-btn vp-btn-subtle"
                    onClick={countdown.isRunning ? countdown.pause : countdown.resume}
                    disabled={!isVotingOpen && countdown.secondsLeft === countdown.totalSeconds}
                  >
                    {countdown.isRunning ? <Pause size={14} /> : <Play size={14} />}
                    {countdown.isRunning ? 'Pausar' : 'Reanudar'}
                  </button>

                  <button
                    type="button"
                    className="vp-btn vp-btn-subtle"
                    onClick={resetVotingRound}
                    title="Reiniciar contador y limpiar votos"
                  >
                    <RotateCcw size={14} />
                    Reiniciar
                  </button>

                  <button
                    type="button"
                    className={`vp-btn vp-btn-icon-only ${countdown.soundEnabled ? 'is-on' : ''}`}
                    onClick={countdown.toggleSound}
                    aria-label={
                      countdown.soundEnabled
                        ? 'Silenciar campanillas del temporizador'
                        : 'Activar campanillas del temporizador'
                    }
                    title={countdown.soundEnabled ? 'Sonido navideño activo' : 'Sonido silenciado'}
                  >
                    {countdown.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </button>
                </div>

                {/* Preferencias rápidas */}
                <div className="vp-toggles-row">
                  <button
                    type="button"
                    className={`vp-chip-toggle ${uniquePerUser ? 'is-active' : ''}`}
                    onClick={toggleUniquePerUser}
                    title="Si está activo, cada espectador actualiza su último voto"
                  >
                    <Users size={12} />1 voto/user
                  </button>
                  <button
                    type="button"
                    className={`vp-chip-toggle ${alwaysSpawnStars ? 'is-active' : ''}`}
                    onClick={toggleAlwaysSpawnStars}
                    title="Muestra estrellas incluso cuando el temporizador de 30s está cerrado"
                  >
                    <Star size={12} />
                    Estrellas siempre
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Modo de votación y destino en el duelo */}
          <section className="vp-card">
            <div className="vp-section-head">
              <span className="vp-section-label">Modo y Destino</span>
              <span className="vp-mini-hint">
                {voteMode === 'rating-1-10' ? 'Chat escribe 1–10' : 'Chat escribe 1 ó 2'}
              </span>
            </div>

            <div className="vp-segmented" role="tablist" aria-label="Modo de votación del chat">
              <button
                type="button"
                role="tab"
                aria-selected={voteMode === 'rating-1-10'}
                className={`vp-segment-btn ${voteMode === 'rating-1-10' ? 'is-active' : ''}`}
                onClick={() => setVoteMode('rating-1-10')}
              >
                Notas 1–10
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={voteMode === 'duel-1-2'}
                className={`vp-segment-btn ${voteMode === 'duel-1-2' ? 'is-active' : ''}`}
                onClick={() => setVoteMode('duel-1-2')}
              >
                Duelo 1 vs 2
              </button>
            </div>

            <div className="vp-target-grid">
              {targetOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`vp-target-btn ${voteTarget === opt.id ? 'is-active' : ''}`}
                  onClick={() => setVoteTarget(opt.id)}
                  title={opt.sub ?? opt.label}
                >
                  <span className="vp-target-title">{opt.label}</span>
                  {opt.sub && <span className="vp-target-sub">{opt.sub}</span>}
                </button>
              ))}
            </div>
          </section>

          {/* 4. Resumen en directo de votos del chat */}
          <section className="vp-card vp-summary-card">
            <div className="vp-section-head">
              <span className="vp-section-label">Resultado del Chat (40%)</span>
              <span className="vp-vote-count-badge">
                {votingSummary.totalVotes} {votingSummary.totalVotes === 1 ? 'voto' : 'votos'}
              </span>
            </div>

            {voteMode === 'rating-1-10' ? (
              <>
                <div className="vp-avg-display">
                  <div>
                    <span className="vp-avg-label">Media actual</span>
                    <div className="vp-avg-number">
                      {votingSummary.average !== null ? votingSummary.average.toFixed(2) : '—'}
                      <span className="vp-avg-denom"> / 10</span>
                    </div>
                  </div>
                  <div className="vp-weight-pill">
                    40% gala:{' '}
                    <strong>
                      {votingSummary.average !== null
                        ? `${((votingSummary.average / 10) * 40).toFixed(1)} pts`
                        : '0.0 pts'}
                    </strong>
                  </div>
                </div>

                {/* Mini histograma 1..10 */}
                <div className="vp-histogram" aria-label="Distribución de votos del 1 al 10">
                  {RATING_VALUES.map((num) => {
                    const count = votingSummary.distribution[num] ?? 0;
                    const heightPct = count > 0 ? Math.max(12, Math.round((count / maxBucketCount) * 100)) : 4;
                    return (
                      <div key={num} className="vp-hist-col" title={`Nota ${num}: ${count} votos`}>
                        <span className="vp-hist-count">{count > 0 ? count : ''}</span>
                        <div className="vp-hist-bar-track">
                          <div
                            className={`vp-hist-bar-fill ${count > 0 ? 'has-votes' : ''}`}
                            style={{ transform: `scaleY(${(heightPct / 100).toFixed(3)})` }}
                          />
                        </div>
                        <span className="vp-hist-label">{num}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="vp-duel-summary">
                <div className="vp-duel-row">
                  <div className="vp-duel-side">
                    <span className="vp-duel-tag vp-tag-a">1</span>
                    <span className="vp-duel-name">{activeSongALabel || 'Canción 1'}</span>
                    <strong className="vp-duel-pct">{votingSummary.percent1.toFixed(1)}%</strong>
                    <span className="vp-duel-votes">({votingSummary.votesFor1})</span>
                  </div>
                  <div className="vp-duel-side vp-duel-side-right">
                    <span className="vp-duel-votes">({votingSummary.votesFor2})</span>
                    <strong className="vp-duel-pct">{votingSummary.percent2.toFixed(1)}%</strong>
                    <span className="vp-duel-name">{activeSongBLabel || 'Canción 2'}</span>
                    <span className="vp-duel-tag vp-tag-b">2</span>
                  </div>
                </div>

                <div className="vp-duel-bar" aria-label="Porcentaje duelo 1 contra 2">
                  <div
                    className="vp-duel-bar-a"
                    style={{
                      width:
                        votingSummary.totalVotes > 0 ? `${votingSummary.percent1}%` : '50%',
                    }}
                  />
                  <div
                    className="vp-duel-bar-b"
                    style={{
                      width:
                        votingSummary.totalVotes > 0 ? `${votingSummary.percent2}%` : '50%',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Botón para aplicar el 40% al duelo activo o a la canción seleccionada */}
            {(onApplyToActiveDuel || onApplyToSong) && (
              <div className="vp-apply-wrap">
                <button
                  type="button"
                  className={`vp-btn vp-btn-apply ${justApplied ? 'is-applied' : ''}`}
                  onClick={handleApply}
                  disabled={!canApply}
                >
                  {justApplied ? (
                    <>
                      <CheckCircle2 size={16} />
                      {isSongTarget
                        ? '¡40% aplicado a la canción!'
                        : '¡40% aplicado al duelo activo!'}
                    </>
                  ) : (
                    <>
                      <Trophy size={16} />
                      {isSongTarget
                        ? `Aplicar este 40% a ${activeTargetSongLabel || 'la canción'}`
                        : 'Aplicar este 40% al Duelo Activo'}
                    </>
                  )}
                </button>
                {voteTarget === 'free' && (
                  <p className="vp-apply-hint">
                    Elige Canción 1, Canción 2 o Duelo 1 vs 2 arriba para asignarlo al combate.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 5. Zona de Pruebas / Simulador de Chat Local */}
          <section className="vp-card vp-simulator-card">
            <div className="vp-section-head">
              <span className="vp-section-label">
                <Sparkles size={13} />
                Simulador de Chat (Pruebas Locales)
              </span>
              {activeStarsCount > 0 && (
                <button
                  type="button"
                  className="vp-link-btn"
                  onClick={clearStars}
                  title="Limpiar estrellas activas en pantalla"
                >
                  <Trash2 size={12} />
                  Limpiar estrellas ({activeStarsCount})
                </button>
              )}
            </div>

            <p className="vp-sim-note">
              Prueba la lluvia de estrellas y el cálculo del 40% aunque el directo esté offline.
            </p>

            {voteMode === 'rating-1-10' ? (
              <div className="vp-quick-grid-10">
                {RATING_VALUES.map((num) => (
                  <button
                    key={num}
                    type="button"
                    className="vp-quick-num-btn"
                    onClick={() => simulateVote(num)}
                    title={`Simular voto ${num}`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            ) : (
              <div className="vp-quick-grid-2">
                <button
                  type="button"
                  className="vp-quick-duel-btn vp-quick-duel-1"
                  onClick={() => simulateVote(1)}
                >
                  Votar 1 {activeSongALabel ? `· ${activeSongALabel}` : '(Canción A)'}
                </button>
                <button
                  type="button"
                  className="vp-quick-duel-btn vp-quick-duel-2"
                  onClick={() => simulateVote(2)}
                >
                  Votar 2 {activeSongBLabel ? `· ${activeSongBLabel}` : '(Canción B)'}
                </button>
              </div>
            )}

            <button
              type="button"
              className="vp-btn vp-btn-wave"
              onClick={() => simulateChatWave(18)}
              disabled={isSimulatingWave}
            >
              <Sparkles size={15} />
              {isSimulatingWave
                ? 'Lanzando oleada festiva...'
                : 'Simular oleada del chat (18 votos + estrellas)'}
            </button>
          </section>

          {/* 6. Mini Feed de Chat en Vivo */}
          <section className="vp-card vp-feed-card">
            <div className="vp-section-head">
              <span className="vp-section-label">Chat en Vivo · #{channel}</span>
              <span className="vp-mini-hint">{recentMessages.length} recientes</span>
            </div>

            {recentMessages.length === 0 ? (
              <div className="vp-feed-empty">
                Conecta con <strong>#{channel}</strong> o pulsa el simulador para ver los votos y
                estrellas en tiempo real.
              </div>
            ) : (
              <ul className="vp-feed-list">
                {recentMessages.map((msg) => (
                  <li
                    key={msg.id}
                    className={`vp-feed-item ${msg.parsedNumber !== null ? 'has-vote' : ''}`}
                  >
                    <div className="vp-feed-line">
                      <span
                        className="vp-feed-user"
                        style={{ color: msg.color || '#F5C451' }}
                      >
                        {msg.displayName}
                      </span>
                      {msg.isSimulated && <span className="vp-sim-badge">SIM</span>}
                      <span className="vp-feed-text">{msg.message}</span>
                    </div>
                    {msg.parsedNumber !== null && (
                      <span className="vp-feed-vote-pill">★ {msg.parsedNumber}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
});
