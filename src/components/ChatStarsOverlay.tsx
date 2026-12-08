import { memo, type CSSProperties } from 'react';
import type { ChatStar } from '../types/gala';
import { FESTIVE_STAR_PALETTE, useChatStars } from '../services/chatStarsStore';

export interface ChatStarsOverlayProps {
  stars?: ChatStar[];
}

function formatStarNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(2)).toString();
}

const ChatStarNode = memo(function ChatStarNode({ star }: { star: ChatStar }) {
  const label = formatStarNumber(star.value);
  const svgFontSize = label.length >= 4 ? 22 : label.length === 3 ? 26 : 31;

  const style = {
    left: `${star.x}%`,
    top: `${star.y}%`,
    '--star-duration': `${star.durationMs}ms`,
    '--star-rot': `${star.rotation}deg`,
    '--star-color': star.color,
    '--star-glow': star.glowColor,
  } as CSSProperties;

  return (
    <div
      className="chat-star-node"
      data-testid="chat-star"
      data-star-value={label}
      data-star-color={star.color}
      style={style}
    >
      <div
        className="chat-star-node__star"
        style={{ width: `${star.size}px`, height: `${star.size}px` }}
      >
        <svg
          className="chat-star-node__svg"
          viewBox="0 0 100 100"
          width={star.size}
          height={star.size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Halo radial precomputado para evitar filter: drop-shadow y garantizar 60 FPS */}
          <circle cx="50" cy="50" r="47" fill={`url(#ot-star-halo-${star.paletteIndex})`} />

          {/* Destello navideño secundario de 8 puntas */}
          <path
            d="M50 4 L55 39 L87 22 L62 47 L96 50 L62 53 L87 78 L55 61 L50 96 L45 61 L13 78 L38 53 L4 50 L38 47 L13 22 L45 39 Z"
            fill={star.color}
            fillOpacity="0.28"
          />

          {/* Estrella navideña principal de 5 puntas con gradiente compartido */}
          <path
            d="M50 7 L62.4 33.4 L91.5 37.2 L70 57.2 L75.6 86 L50 71.9 L24.4 86 L30 57.2 L8.5 37.2 L37.6 33.4 Z"
            fill={`url(#ot-star-grad-${star.paletteIndex})`}
            stroke="rgba(255, 251, 235, 0.92)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Faceta luminosa interior */}
          <path
            d="M50 18 L58 36.2 L77.6 38.8 L63.2 52.2 L67 71.8 L50 62.2 L33 71.8 L36.8 52.2 L22.4 38.8 L42 36.2 Z"
            fill="rgba(255, 255, 255, 0.2)"
          />

          {/* Número del voto centrado dentro de la estrella */}
          <text
            x="50"
            y="53"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#12101A"
            stroke="rgba(255, 253, 245, 0.85)"
            strokeWidth="3.2"
            paintOrder="stroke"
            fontFamily="var(--font-mono, ui-monospace, monospace)"
            fontWeight="800"
            fontSize={svgFontSize}
          >
            {label}
          </text>
        </svg>
      </div>

      <span className="chat-star-node__user">{star.username}</span>
    </div>
  );
});

/**
 * Capa fija a pantalla completa que renderiza estrellas navideñas de colores variados
 * con la puntuación centrada en su interior y el nombre del votante debajo.
 * Suscrita directamente a `chatStarsStore` para nunca re-renderizar el resto de la app.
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
    <div className="chat-stars-layer" aria-hidden="true">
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
              <stop offset="35%" stopColor={swatch.color} stopOpacity="1" />
              <stop offset="100%" stopColor={swatch.color} stopOpacity="0.88" />
            </linearGradient>
          ))}
          {FESTIVE_STAR_PALETTE.map((swatch, idx) => (
            <radialGradient key={`halo-${idx}`} id={`ot-star-halo-${idx}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={swatch.color} stopOpacity="0.48" />
              <stop offset="56%" stopColor={swatch.color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={swatch.color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
      </svg>

      {stars.map((star) => (
        <ChatStarNode key={star.id} star={star} />
      ))}
    </div>
  );
});
