import { memo } from 'react';
import { ExternalLink, Radio, Sparkles } from 'lucide-react';
import type { TwitchConnectionStatus } from '../types/gala';

export interface HeaderProps {
  channel: string;
  twitchStatus: TwitchConnectionStatus;
}

const STATUS_TEXT: Record<TwitchConnectionStatus, string> = {
  connected: 'Conectado en directo',
  connecting: 'Conectando al chat...',
  disconnected: 'Canal oficial de la gala',
  error: 'Reintentando conexión',
};

export const Header = memo(function Header({ channel, twitchStatus }: HeaderProps) {
  const cleanChannel = channel.replace(/^#/, '') || 'imarixu';

  return (
    <header className="gala-header">
      <div className="gala-badge">
        <Sparkles size={14} aria-hidden="true" />
        <span>OPERACIÓN TEMAZO - EDICIÓN NAVIDAD</span>
        <Sparkles size={14} aria-hidden="true" />
      </div>

      <h1 className="gala-title">Operación Temazo</h1>

      <p className="gala-subtitle">
        Gala navideña en directo con las 16 propuestas de la comunidad en Discord creadas con{' '}
        <strong className="text-gold">SUNO AI</strong>, votación ponderada{' '}
        <strong className="text-gold">60% Ari / 40% Chat</strong>, Fase Final 1vs1 y{' '}
        <strong className="text-emerald">Copa Villancico</strong>.
      </p>

      <a
        href="https://www.twitch.tv/imarixu"
        target="_blank"
        rel="noopener noreferrer"
        className="gala-header__twitch-pill"
        aria-label="Abrir el canal de Twitch de ImArixu en una nueva pestaña"
      >
        <Radio size={15} className="text-twitch" aria-hidden="true" />
        <span>twitch.tv/{cleanChannel}</span>
        <span className="text-gold">·</span>
        <span>{STATUS_TEXT[twitchStatus]}</span>
        <ExternalLink size={13} aria-hidden="true" />
      </a>
    </header>
  );
});
