import { memo, useEffect, useState, type CSSProperties } from 'react';

export interface SnowOverlayProps {
  enabled?: boolean;
}

type SnowStyle = CSSProperties & {
  '--flake-opacity'?: number;
  '--flake-drift'?: string;
};

interface SnowParticle {
  id: number;
  kind: 'crystal' | 'dot' | 'gold-star';
  size: number;
  style: SnowStyle;
}

interface AmbientSparkle {
  id: number;
  size: number;
  style: CSSProperties;
}

/** 22 copos y destellos dorados deterministas con estilos precomputados (ligero para GPU). */
const SNOW_PARTICLES: SnowParticle[] = Array.from({ length: 22 }, (_, index) => {
  const seed = (index * 37 + 13) % 100;
  const kind: SnowParticle['kind'] =
    index % 6 === 0 ? 'gold-star' : index % 3 === 0 ? 'crystal' : 'dot';
  const left = Number(((index * 4.5 + (seed % 7) * 0.45) % 98 + 1).toFixed(2));
  const size =
    kind === 'crystal'
      ? 10 + (index % 4) * 3
      : kind === 'gold-star'
        ? 8 + (index % 3) * 3
        : 4 + (index % 4) * 2;
  const duration = 14 + (index % 8) * 2.2;
  const delay = -((index * 2.4) % 18);
  const opacity = kind === 'gold-star' ? 0.5 : Number((0.24 + (index % 5) * 0.09).toFixed(2));
  const drift = (index % 2 === 0 ? 1 : -1) * (14 + (index % 5) * 8);

  return {
    id: index,
    kind,
    size,
    style: {
      left: `${left}%`,
      width: `${size}px`,
      height: `${size}px`,
      animationDuration: `${duration}s`,
      animationDelay: `${delay}s`,
      '--flake-opacity': opacity,
      '--flake-drift': `${drift}px`,
    },
  };
});

const AMBIENT_SPARKLES: AmbientSparkle[] = [
  { id: 1, size: 12, style: { top: '14%', left: '8%', animationDuration: '5.2s', animationDelay: '0.4s' } },
  { id: 2, size: 10, style: { top: '26%', left: '91%', animationDuration: '4.8s', animationDelay: '1.8s' } },
  { id: 3, size: 11, style: { top: '62%', left: '95%', animationDuration: '5.4s', animationDelay: '0.9s' } },
  { id: 4, size: 13, style: { top: '86%', left: '84%', animationDuration: '5.8s', animationDelay: '1.2s' } },
];

export const SnowOverlay = memo(function SnowOverlay({ enabled = true }: SnowOverlayProps) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!enabled || reducedMotion) {
    return null;
  }

  return (
    <div className="snow-overlay" aria-hidden="true">
      {SNOW_PARTICLES.map((particle) => {
        if (particle.kind === 'dot') {
          return (
            <span
              key={particle.id}
              className="snow-flake snow-flake--soft"
              style={particle.style}
            />
          );
        }

        if (particle.kind === 'gold-star') {
          return (
            <span key={particle.id} className="snow-flake snow-flake--gold" style={particle.style}>
              <svg viewBox="0 0 24 24" width={particle.size} height={particle.size} fill="currentColor">
                <path d="M12 1.5l2.1 7.4 7.4 2.1-7.4 2.1-2.1 7.4-2.1-7.4-7.4-2.1 7.4-2.1L12 1.5z" />
              </svg>
            </span>
          );
        }

        return (
          <span key={particle.id} className="snow-flake" style={particle.style}>
            <svg
              viewBox="0 0 24 24"
              width={particle.size}
              height={particle.size}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </span>
        );
      })}

      {AMBIENT_SPARKLES.map((sparkle) => (
        <span key={`sparkle-${sparkle.id}`} className="snow-sparkle" style={sparkle.style}>
          <svg viewBox="0 0 24 24" width={sparkle.size} height={sparkle.size} fill="currentColor">
            <path d="M12 1l2 8 8 2-8 2-2 8-2-8-8-2 8-2 2-8z" />
          </svg>
        </span>
      ))}
    </div>
  );
});
