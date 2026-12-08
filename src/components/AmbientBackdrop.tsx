import { memo, type CSSProperties } from 'react';

export interface AmbientBackdropProps {
  floatersEnabled?: boolean;
}

type FloaterStyle = CSSProperties & {
  '--floater-size'?: string;
  '--floater-duration'?: string;
  '--floater-delay'?: string;
};

interface FloaterParticle {
  id: number;
  glyph: string;
  variant: 'snow' | 'note' | 'star';
  style: FloaterStyle;
}

const FLOATERS: readonly FloaterParticle[] = Array.from({ length: 20 }, (_, idx) => {
  const glyphs = ['❄', '♪', '✦', '❄', '♫', '❄', '✧'] as const;
  const glyph = glyphs[idx % glyphs.length];
  const variant: FloaterParticle['variant'] =
    glyph === '❄' ? 'snow' : glyph === '♪' || glyph === '♫' ? 'note' : 'star';
  const left = ((idx * 5.1 + ((idx * 17) % 7) * 0.4) % 96) + 2;
  const size = variant === 'snow' ? 0.85 + (idx % 4) * 0.22 : 0.9 + (idx % 3) * 0.25;
  const duration = 15 + (idx % 7) * 2.4;
  const delay = -((idx * 2.3) % 19);

  return {
    id: idx,
    glyph,
    variant,
    style: {
      left: `${left.toFixed(1)}%`,
      '--floater-size': `${size.toFixed(2)}rem`,
      '--floater-duration': `${duration.toFixed(1)}s`,
      '--floater-delay': `${delay.toFixed(1)}s`,
    },
  };
});

export const AmbientBackdrop = memo(function AmbientBackdrop({
  floatersEnabled = true,
}: AmbientBackdropProps) {
  return (
    <>
      <div className="ambient-backdrop" aria-hidden="true">
        <img
          className="ambient-bg-photo"
          src="./assets/imagen/navidad-bg.jpg"
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
        />
        <div className="ambient-bg-vignette" aria-hidden="true" />
        <span className="ambient-orb ambient-orb--gold" />
        <span className="ambient-orb ambient-orb--crimson" />
        <span className="ambient-orb ambient-orb--emerald" />
      </div>

      {floatersEnabled && (
        <div className="ambient-floaters" aria-hidden="true">
          {FLOATERS.map((item) => (
            <span
              key={item.id}
              className={`ambient-floater ambient-floater--${item.variant}`}
              style={item.style}
            >
              {item.glyph}
            </span>
          ))}
        </div>
      )}
    </>
  );
});
