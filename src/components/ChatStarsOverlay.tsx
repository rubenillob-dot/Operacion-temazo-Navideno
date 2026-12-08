import { memo, type CSSProperties } from 'react';
import { FESTIVE_STAR_PALETTE, useChatStars } from '../services/chatStarsStore';
import type { ChatStar } from '../types/twitch';

export interface ChatStarsOverlayProps {
  stars?: ChatStar[];
}

function formatStarNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, '');
}

const ChatStarItem = memo(function ChatStarItem({ star }: { star: ChatStar }) {
  const label = formatStarNumber(star.value);
  const fontSize =
    label.length >= 3 ? Math.round(star.size * 0.27) : Math.round(star.size * 0.34);

  const style = {
    left: `${star.x}%`,
    top: `${star.y}%`,
    '--star-duration': `${star.durationMs}ms`,
    '--star-rot': `${star.rotation}deg`,
    '--star-glow': star.glowColor,
    '--star-color': star.color,
  } as CSSProperties;

  return (
    <div
      className="chat-star chat-star-item"
      data-testid="chat-star"
      data-star-value={label}
      data-star-color={star.color}
      style={style}
    >
      <div
        className="chat-star-svg-wrap"
        style={{ width: `${star.size}px`, height: `${star.size}px` }}
      >
        <svg
          className="chat-star-svg"
          viewBox="0 0 100 100"
          width={star.size}
          height={star.size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Halo radial precomputado sin filter: drop-shadow (acelerado en GPU) */}
          <circle cx="50" cy="50" r="46" fill={`url(#ot-star-halo-${star.paletteIndex})`} />

          {/* Rayos navideños secundarios (estrella de 8 puntas sutil detrás) */}
          <path
            d="M50 4 L55.5 38.5 L88 22 L62.5 47.5 L96 50 L62.5 52.5 L88 78 L55.5 61.5 L50 96 L44.5 61.5 L12 78 L37.5 52.5 L4 50 L37.5 47.5 L12 22 L44.5 38.5 Z"
            fill={star.color}
            fillOpacity="0.3"
          />

          {/* Estrella principal navideña de 5 puntas usando gradiente compartido */}
          <path
            d="M50 7 L62.2 33.4 L91.2 37.1 L69.8 57.1 L75.4 85.9 L50 71.8 L24.6 85.9 L30.2 57.1 L8.8 37.1 L37.8 33.4 Z"
            fill={`url(#ot-star-grad-${star.paletteIndex})`}
            stroke="rgba(255, 250, 232, 0.9)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Faceta interior luminosa */}
          <path
            d="M50 18 L58 36.2 L77.6 38.8 L63.2 52.2 L67 71.8 L50 62.2 L33 71.8 L36.8 52.2 L22.4 38.8 L42 36.2 Z"
            fill="rgba(255, 255, 255, 0.22)"
          />

          {/* Destellos navideños estáticos ligeros */}
          <circle cx="16" cy="18" r="2.2" fill="#FFF8DC" fillOpacity="0.88" />
          <circle cx="86" cy="19" r="1.9" fill="#FFF8DC" fillOpacity="0.85" />
          <circle cx="84" cy="84" r="2" fill="#FFF8DC" fillOpacity="0.85" />
        </svg>

        <span className="chat-star-value" style={{ fontSize: `${fontSize}px` }}>
          {label}
        </span>
      </div>

      <span className="chat-star-user">{star.username}</span>
    </div>
  );
});

/**
 * Capa fija a pantalla completa que renderiza estrellas navideñas SVG de colores variados
 * en posiciones aleatorias cada vez que el chat de Twitch envía un voto numérico.
 * Suscrita directamente a `chatStarsStore` para no re-renderizar `App`.
 */
export const ChatStarsOverlay = memo(function ChatStarsOverlay({
  stars: starsProp,
}: ChatStarsOverlayProps) {
  const storeStars = useChatStars();
  const stars = starsProp ?? storeStars;

  if (stars.length === 0) {
    return null;
  }

  return (
    <div className="chat-stars-overlay" aria-hidden="true">
      {/* Un único bloque SVG de definiciones compartidas para los 8 colores festivos */}
      <svg width="0" height="0" className="chat-stars-defs" aria-hidden="true">
        <defs>
          {FESTIVE_STAR_PALETTE.map((swatch, idx) => (
            <linearGradient
              key={`grad-${idx}`}
              id={`ot-star-grad-${idx}`}
              x1="15%"
              y1="10%"
              x2="88%"
              y2="92%"
            >
              <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.96" />
              <stop offset="34%" stopColor={swatch.color} stopOpacity="1" />
              <stop offset="100%" stopColor={swatch.color} stopOpacity="0.86" />
            </linearGradient>
          ))}
          {FESTIVE_STAR_PALETTE.map((swatch, idx) => (
            <radialGradient key={`halo-${idx}`} id={`ot-star-halo-${idx}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={swatch.color} stopOpacity="0.46" />
              <stop offset="58%" stopColor={swatch.color} stopOpacity="0.16" />
              <stop offset="100%" stopColor={swatch.color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
      </svg>

      {stars.map((star) => (
        <ChatStarItem key={star.id} star={star} />
      ))}
    </div>
  );
});
