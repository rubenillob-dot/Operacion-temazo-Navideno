import { memo } from 'react';
import { BookOpen, ExternalLink, Gift, Radio, Snowflake, Swords, Trophy } from 'lucide-react';
import type { ActiveTab } from '../types/tournament';
import type { TwitchConnectionStatus } from '../types/twitch';

export interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  twitchStatus: TwitchConnectionStatus;
  channelName: string;
  isVotingOpen: boolean;
  votingSecondsLeft: number;
  onToggleVotingPanel: () => void;
  revealedCount: number;
  totalSongs: number;
  eliminatedCount: number;
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

const TWITCH_STATUS_LABELS: Record<TwitchConnectionStatus, string> = {
  connected: 'Chat en vivo',
  connecting: 'Conectando...',
  disconnected: 'Chat sin conectar',
  error: 'Error de chat',
};

function formatCountdown(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const Header = memo(function Header({
  activeTab,
  onTabChange,
  twitchStatus,
  channelName,
  isVotingOpen,
  votingSecondsLeft,
  onToggleVotingPanel,
  revealedCount,
  totalSongs,
  eliminatedCount,
  snowEnabled,
  onToggleSnow,
}: HeaderProps) {
  const normalizedChannel = channelName.replace(/^#/, '') || 'imarixu';

  return (
    <header className="gala-header">
      <div className="gala-container gala-header__inner">
        <div className="gala-header__top">
          <div className="gala-brand">
            <div className="gala-brand__emblem" aria-hidden="true">
              <svg
                className="gala-brand__star"
                viewBox="0 0 36 36"
                width="30"
                height="30"
                fill="none"
              >
                <path
                  d="M18 2.5L21.2 13.4L32.5 18L21.2 22.6L18 33.5L14.8 22.6L3.5 18L14.8 13.4L18 2.5Z"
                  fill="currentColor"
                />
                <path
                  d="M18 7.8L20.1 14.9L27.2 18L20.1 21.1L18 28.2L15.9 21.1L8.8 18L15.9 14.9L18 7.8Z"
                  fill="#0a171c"
                  fillOpacity="0.28"
                />
                <circle cx="18" cy="18" r="2.4" fill="#fff7dd" />
              </svg>
            </div>

            <div className="gala-brand__text">
              <h1 className="gala-brand__title">Operación Temazo</h1>
              <div className="gala-brand__subtitle">
                <span className="gala-brand__edition">Edición Navidad</span>
                <span className="gala-brand__dot" aria-hidden="true">
                  ·
                </span>
                <a
                  className="gala-brand__twitch-link"
                  href="https://www.twitch.tv/imarixu"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Abrir canal de Twitch de ImArixu en una nueva pestaña"
                >
                  <span>ImArixu</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="gala-header__actions">
            <div
              className={`twitch-pill twitch-pill--${twitchStatus}`}
              role="status"
              aria-live="polite"
              title={`Estado de conexión con #${normalizedChannel}`}
            >
              <span className="twitch-pill__dot" aria-hidden="true" />
              <span className="twitch-pill__label">{TWITCH_STATUS_LABELS[twitchStatus]}</span>
              <span className="twitch-pill__channel">#{normalizedChannel}</span>
            </div>

            <button
              type="button"
              className={`snow-toggle-btn ${snowEnabled ? 'snow-toggle-btn--active' : ''}`}
              onClick={onToggleSnow}
              aria-pressed={snowEnabled}
              title={snowEnabled ? 'Pausar efecto de nieve' : 'Activar efecto de nieve'}
            >
              <Snowflake size={16} aria-hidden="true" />
              <span className="snow-toggle-btn__label">{snowEnabled ? 'Nieve' : 'Sin nieve'}</span>
            </button>

            <button
              type="button"
              className={`btn voting-cta ${isVotingOpen ? 'voting-cta--live' : 'btn-crimson'}`}
              onClick={onToggleVotingPanel}
            >
              <Radio size={16} aria-hidden="true" />
              <span>{isVotingOpen ? 'Votación abierta' : 'Votación Chat (30s)'}</span>
              {isVotingOpen && (
                <span className="voting-cta__timer tabular-nums">
                  {formatCountdown(votingSecondsLeft)}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav className="gala-nav" aria-label="Secciones de la gala">
          <button
            type="button"
            className={`gala-nav__tab ${activeTab === 'revelacion' ? 'gala-nav__tab--active' : ''}`}
            onClick={() => onTabChange('revelacion')}
            aria-current={activeTab === 'revelacion' ? 'page' : undefined}
          >
            <Gift size={16} aria-hidden="true" />
            <span>Tablero 16 Canciones</span>
            <span className="gala-nav__badge">
              {revealedCount}/{totalSongs}
            </span>
          </button>

          <button
            type="button"
            className={`gala-nav__tab ${activeTab === 'torneo' ? 'gala-nav__tab--active' : ''}`}
            onClick={() => onTabChange('torneo')}
            aria-current={activeTab === 'torneo' ? 'page' : undefined}
          >
            <Swords size={16} aria-hidden="true" />
            <span>Torneo 1vs1 · 16→8</span>
            <span className="gala-nav__badge">60/40</span>
          </button>

          <button
            type="button"
            className={`gala-nav__tab ${activeTab === 'consolacion' ? 'gala-nav__tab--active' : ''}`}
            onClick={() => onTabChange('consolacion')}
            aria-current={activeTab === 'consolacion' ? 'page' : undefined}
          >
            <Trophy size={16} aria-hidden="true" />
            <span>Copa Villancico · 8 Eliminados</span>
            <span className="gala-nav__badge">{eliminatedCount}/8</span>
          </button>

          <button
            type="button"
            className={`gala-nav__tab ${activeTab === 'instrucciones' ? 'gala-nav__tab--active' : ''}`}
            onClick={() => onTabChange('instrucciones')}
            aria-current={activeTab === 'instrucciones' ? 'page' : undefined}
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>Instrucciones · SUNO AI</span>
            <span className="gala-nav__badge">Discord</span>
          </button>
        </nav>
      </div>
    </header>
  );
});
