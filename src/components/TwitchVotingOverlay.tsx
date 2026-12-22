import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Plug,
  PlugZap,
  RotateCcw,
  Sparkles,
  Star,
  Tv,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { UseTwitchVotingReturn } from '../hooks/useTwitchVoting';

export interface TwitchVotingOverlayProps {
  voting: UseTwitchVotingReturn;
}

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatScore(value: number | null): string {
  if (value === null) return '—';
  return Number.isInteger(value) ? `${value}.00` : value.toFixed(2);
}

function formatVoteBadge(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(2)).toString();
}

function getConnectionLabel(status: UseTwitchVotingReturn['connectionStatus']): string {
  switch (status) {
    case 'connected':
      return 'Conectado';
    case 'connecting':
      return 'Conectando…';
    case 'error':
      return 'Error de conexión';
    default:
      return 'Desconectado';
  }
}

/**
 * Overlay modal de votación en directo conectado al chat de Twitch (`#imarixu`).
 * Muestra el anillo navideño de 30s, la media/duelo en vivo, el último votante destacado,
 * el feed de votos en directo y controles de simulador local.
 */
export function TwitchVotingOverlay({ voting }: TwitchVotingOverlayProps) {
  const [channelInput, setChannelInput] = useState(voting.channel);

  useEffect(() => {
    setChannelInput(voting.channel);
  }, [voting.channel]);

  useEffect(() => {
    if (!voting.isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        voting.closeOverlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [voting]);

  if (!voting.isOpen || !voting.activeSession) {
    return null;
  }

  const { activeSession, summary, lastVoter, recentMessages } = voting;
  const isDuel = activeSession.mode === 'duel-1-2';
  const isUrgent = voting.isTimerRunning && voting.secondsLeft <= 5 && voting.secondsLeft > 0;
  const isConnected = voting.connectionStatus === 'connected';
  const isConnecting = voting.connectionStatus === 'connecting';

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, voting.progress)));
  const ringStrokeColor = isUrgent ? '#E63946' : '#F5DB96';

  const statusPillText = voting.isVotingOpen
    ? 'VOTACIÓN ABIERTA'
    : voting.hasApplied
      ? 'TIEMPO FINALIZADO · APLICADO'
      : 'TIEMPO FINALIZADO';

  const handleChannelSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isConnected || isConnecting) {
      voting.disconnect();
    } else {
      voting.connect(channelInput);
    }
  };

  return (
    <div
      className="twitch-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="twitch-voting-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          voting.closeOverlay();
        }
      }}
    >
      <div className="twitch-overlay__card illuminated-box">
        {/* Cabecera: canción/duelo + estado de conexión #imarixu */}
        <header className="twitch-overlay__header">
          <div className="twitch-overlay__heading">
            <span className="twitch-overlay__eyebrow">
              <Tv size={14} aria-hidden="true" />
              {isDuel
                ? 'Campanada del Chat · Duelo 1 vs 2'
                : 'Campanada del Chat · Lluvia de Estrellas (40%)'}
            </span>
            <h2 id="twitch-voting-title" className="twitch-overlay__title">
              {activeSession.title}
            </h2>
            {activeSession.subtitle && (
              <p className="twitch-overlay__subtitle">{activeSession.subtitle}</p>
            )}
          </div>

          <div className="twitch-overlay__connection">
            <form className="twitch-overlay__channel-form" onSubmit={handleChannelSubmit}>
              <span
                className={`twitch-status-dot twitch-status-dot--${voting.connectionStatus}`}
                aria-hidden="true"
              />
              <label className="twitch-overlay__channel-label" aria-label="Canal de Twitch">
                <span>#</span>
                <input
                  type="text"
                  value={channelInput}
                  onChange={(e) => setChannelInput(e.target.value)}
                  disabled={isConnected || isConnecting}
                  placeholder="imarixu"
                  aria-label="Canal de Twitch"
                />
              </label>

              <button
                type="submit"
                className={`btn ${isConnected || isConnecting ? 'btn--glass' : 'btn--twitch'}`}
              >
                {isConnected || isConnecting ? (
                  <>
                    <Plug size={15} aria-hidden="true" />
                    Desconectar
                  </>
                ) : (
                  <>
                    <PlugZap size={15} aria-hidden="true" />
                    Conectar
                  </>
                )}
              </button>
            </form>

            <span className={`twitch-status-text twitch-status-text--${voting.connectionStatus}`}>
              {getConnectionLabel(voting.connectionStatus)} · #{voting.channel}
            </span>

            <button
              type="button"
              className="btn btn--glass twitch-overlay__close"
              onClick={voting.closeOverlay}
              aria-label="Cerrar ventana de votación"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {voting.connectionError && (
          <div className="twitch-overlay__error" role="alert">
            {voting.connectionError}
          </div>
        )}

        {/* Bloque central: Anillo navideño 30s + Estadísticas en vivo */}
        <div className="twitch-overlay__body">
          <section
            className={`twitch-countdown ${isUrgent ? 'twitch-countdown--urgent' : ''} ${
              voting.isVotingOpen ? 'twitch-countdown--open' : 'twitch-countdown--closed'
            }`}
            aria-label="Cuenta atrás de votación"
          >
            <div className="twitch-ring">
              <svg
                className="twitch-ring__svg"
                viewBox="0 0 124 124"
                width="136"
                height="136"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="twitch-ring-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF5D6" />
                    <stop offset="50%" stopColor="#F5DB96" />
                    <stop offset="100%" stopColor="#D99B38" />
                  </linearGradient>
                  <linearGradient id="twitch-ring-crimson" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FF758F" />
                    <stop offset="100%" stopColor="#C42843" />
                  </linearGradient>
                </defs>
                <circle
                  className="twitch-ring__track"
                  cx="62"
                  cy="62"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="8"
                />
                <circle
                  className="twitch-ring__progress"
                  cx="62"
                  cy="62"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={isUrgent ? 'url(#twitch-ring-crimson)' : 'url(#twitch-ring-gold)'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    transform: 'rotate(-90deg)',
                    transformOrigin: '62px 62px',
                    transition: 'stroke-dashoffset 110ms linear',
                    filter: `drop-shadow(0 0 6px ${ringStrokeColor})`,
                  }}
                />
              </svg>

              <div className="twitch-ring__center">
                <span className="twitch-ring__seconds">{voting.secondsLeft}s</span>
                <span className="twitch-ring__caption">de {voting.totalSeconds}s</span>
              </div>
            </div>

            <div className="twitch-countdown__meta">
              <span
                className={`twitch-status-pill ${
                  voting.isVotingOpen ? 'twitch-status-pill--open' : 'twitch-status-pill--closed'
                }`}
              >
                {voting.hasApplied && <CheckCircle2 size={14} aria-hidden="true" />}
                {statusPillText}
              </span>

              <p className="twitch-countdown__hint">
                {isDuel
                  ? `Escribe 1 (${activeSession.songATitle ?? 'Canción 1'}) o 2 (${activeSession.songBTitle ?? 'Canción 2'}) en #${voting.channel}`
                  : `Escribe tu nota del 0 al 10 en #${voting.channel} (acepta decimales: 8,5 · 9.25)`}
              </p>
            </div>
          </section>

          {/* Fila de estadísticas: Media / Duelo + Total votantes únicos */}
          <section className="twitch-stats-row" aria-label="Resumen de votos en directo">
            {isDuel ? (
              <>
                <div className="twitch-stat-card twitch-stat-card--duel-a">
                  <span className="twitch-stat-card__label">
                    Opción 1 · {activeSession.songATitle ?? 'Canción A'}
                  </span>
                  <strong className="twitch-stat-card__value">{summary.percent1.toFixed(1)}%</strong>
                  <span className="twitch-stat-card__sub">{summary.votesFor1} votos</span>
                </div>

                <div className="twitch-stat-card twitch-stat-card--duel-b">
                  <span className="twitch-stat-card__label">
                    Opción 2 · {activeSession.songBTitle ?? 'Canción B'}
                  </span>
                  <strong className="twitch-stat-card__value">{summary.percent2.toFixed(1)}%</strong>
                  <span className="twitch-stat-card__sub">{summary.votesFor2} votos</span>
                </div>

                <div className="twitch-stat-card">
                  <span className="twitch-stat-card__label">
                    <Users size={14} aria-hidden="true" /> Votantes únicos
                  </span>
                  <strong className="twitch-stat-card__value">{summary.totalVotes}</strong>
                  <span className="twitch-stat-card__sub">1 voto por usuario</span>
                </div>
              </>
            ) : (
              <>
                <div className="twitch-stat-card twitch-stat-card--primary">
                  <span className="twitch-stat-card__label">
                    <Star size={14} aria-hidden="true" /> Media en directo (0–10)
                  </span>
                  <strong className="twitch-stat-card__value">
                    {formatScore(summary.average)}
                    <small> / 10</small>
                  </strong>
                  <span className="twitch-stat-card__sub">Pondera 40% de la nota final</span>
                </div>

                <div className="twitch-stat-card">
                  <span className="twitch-stat-card__label">
                    <Users size={14} aria-hidden="true" /> Votantes únicos
                  </span>
                  <strong className="twitch-stat-card__value">{summary.totalVotes}</strong>
                  <span className="twitch-stat-card__sub">
                    Máx. 1 voto por usuario
                  </span>
                </div>
              </>
            )}
          </section>

          {/* Caja destacada: Último votante destacado */}
          <section className="twitch-last-voter" aria-label="Último votante destacado">
            <div className="twitch-last-voter__label">
              <Sparkles size={15} aria-hidden="true" />
              <span>Último votante destacado</span>
            </div>

            {lastVoter && lastVoter.parsedValue !== null ? (
              <div className="twitch-last-voter__content">
                <div className="twitch-last-voter__identity">
                  <span
                    className="twitch-last-voter__accent"
                    style={{ backgroundColor: lastVoter.color }}
                    aria-hidden="true"
                  />
                  <strong
                    className="twitch-last-voter__name"
                    style={{ color: lastVoter.color }}
                  >
                    {lastVoter.displayName}
                  </strong>
                  <span className="twitch-last-voter__msg">“{lastVoter.message}”</span>
                </div>
                <span className="twitch-last-voter__badge">
                  {isDuel
                    ? `Opción ${lastVoter.parsedValue}`
                    : `${formatVoteBadge(lastVoter.parsedValue)} ★`}
                </span>
              </div>
            ) : (
              <p className="twitch-last-voter__empty">
                Esperando el primer voto en #{voting.channel}… ¡o prueba el simulador abajo!
              </p>
            )}
          </section>

          {/* Feed de votos en directo */}
          <section className="twitch-live-feed" aria-label="Feed de votos en directo">
            <div className="twitch-live-feed__head">
              <span>Chat en directo ({recentMessages.length})</span>
              <span className="twitch-live-feed__hint">Máx. 30 mensajes recientes</span>
            </div>

            {recentMessages.length === 0 ? (
              <div className="twitch-live-feed__empty">
                Aún no han entrado mensajes en esta ronda.
              </div>
            ) : (
              <ul className="twitch-live-feed__list">
                {recentMessages.map((msg) => (
                  <li
                    key={msg.id}
                    className={`twitch-live-feed__item ${
                      msg.parsedValue !== null ? 'twitch-live-feed__item--valid' : ''
                    } ${msg.isDuplicateVote ? 'twitch-live-feed__item--duplicate' : ''}`}
                  >
                    <div className="twitch-live-feed__text">
                      <strong
                        className="twitch-live-feed__user"
                        style={{ color: msg.color }}
                      >
                        {msg.displayName}
                      </strong>
                      {msg.isSimulated && <span className="twitch-live-feed__sim">SIM</span>}
                      <span className="twitch-live-feed__message">{msg.message}</span>
                    </div>
                    {msg.parsedValue !== null && (
                      <span className="twitch-live-feed__vote">
                        {formatVoteBadge(msg.parsedValue)}
                      </span>
                    )}
                    {msg.isDuplicateVote && (
                      <span
                        className="twitch-live-feed__duplicate"
                        title="Solo se permite 1 voto por usuario en cada canción"
                      >
                        Ya votó
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Pie: Simulador local + Reiniciar 30s + Cerrar y aplicar nota */}
        <footer className="twitch-overlay__footer">
          <div className="twitch-overlay__sim-actions">
            <button
              type="button"
              className="btn btn--glass"
              onClick={() => voting.simulateSingleVote()}
            >
              <Star size={15} aria-hidden="true" />
              Simular 1 voto
            </button>
            <button
              type="button"
              className="btn btn--glass"
              onClick={() => voting.simulateWave(12)}
              disabled={voting.isSimulatingWave}
            >
              <Zap size={15} aria-hidden="true" />
              {voting.isSimulatingWave ? 'Simulando…' : 'Simular oleada'}
            </button>
          </div>

          <div className="twitch-overlay__round-actions">
            <button
              type="button"
              className="btn btn--crimson"
              onClick={() => voting.restartRound(30)}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reiniciar 30s
            </button>
            <button
              type="button"
              className="btn btn--gold"
              onClick={voting.applyAndClose}
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              {voting.hasApplied ? 'Cerrar' : 'Cerrar y aplicar nota'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
