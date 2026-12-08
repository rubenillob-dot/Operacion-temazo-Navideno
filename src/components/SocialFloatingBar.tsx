import { memo } from 'react';

interface SocialItem {
  id: 'twitch' | 'instagram' | 'tiktok' | 'youtube';
  label: string;
  href: string;
}

const SOCIAL_LINKS: readonly SocialItem[] = [
  {
    id: 'twitch',
    label: 'Twitch · ImArixu',
    href: 'https://www.twitch.tv/imarixu',
  },
  {
    id: 'instagram',
    label: 'Instagram · @imarixu',
    href: 'https://www.instagram.com/imarixu/',
  },
  {
    id: 'tiktok',
    label: 'TikTok · @imarixu',
    href: 'https://www.tiktok.com/@imarixu',
  },
  {
    id: 'youtube',
    label: 'YouTube · ImArixu',
    href: 'https://www.youtube.com/@imarixu',
  },
];

function SocialIcon({ id }: { id: SocialItem['id'] }) {
  switch (id) {
    case 'twitch':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.2 2L2.5 6.4V20h5v2.5h2.9l2.5-2.5h3.8l4.8-4.8V2H4.2zm15.3 12.2l-2.8 2.8h-4.5l-2.5 2.5V17H5.5V4h14v10.2zM15.8 7.5h-1.9v5.2h1.9V7.5zm-5.1 0H8.8v5.2h1.9V7.5z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16.6 3c.5 2.2 2 3.8 4.2 4.2v2.9c-1.6 0-3-.5-4.2-1.4v6.2c0 3.4-2.7 6.1-6.1 6.1S4.4 18.3 4.4 14.9s2.7-6.1 6.1-6.1c.4 0 .8 0 1.1.1v3.1c-.3-.1-.7-.2-1.1-.2-1.7 0-3.1 1.4-3.1 3.1S8.8 18 10.5 18s3.1-1.4 3.1-3.1V3h3z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 00-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 00-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 001.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 001.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8L15.4 12 10 15.2z" />
        </svg>
      );
  }
}

export const SocialFloatingBar = memo(function SocialFloatingBar() {
  return (
    <aside className="social-floating-bar" aria-label="Redes sociales de ImArixu">
      {SOCIAL_LINKS.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`social-link social-link--${item.id}`}
          data-tooltip={item.label}
          aria-label={item.label}
        >
          <SocialIcon id={item.id} />
        </a>
      ))}
    </aside>
  );
});
