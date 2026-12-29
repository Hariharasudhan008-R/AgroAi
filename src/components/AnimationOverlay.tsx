import { useEffect, useMemo, useState } from 'react';
import { ANIMATIONS, useAppAnimation } from '../lib/animationContext';

const SPEED_MULT = {
  calm: 1.45,
  normal: 1,
  fast: 0.62,
} as const;

const INTENSITY_OPACITY = {
  subtle: 0.34,
  medium: 0.56,
  vivid: 0.82,
} as const;

const INTENSITY_COUNT = {
  subtle: 8,
  medium: 12,
  vivid: 18,
} as const;

export function AnimationOverlay() {
  const { animation, speed, intensity } = useAppAnimation();
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const meta = useMemo(
    () => (animation === 'none' ? null : ANIMATIONS.find((a) => a.id === animation) ?? null),
    [animation],
  );

  const particles = useMemo(() => {
    const count = INTENSITY_COUNT[intensity];
    return Array.from({ length: count }, (_, i) => {
      const seed = (i * 37 + 13) % 100;
      const left = ((i * 61 + 7) % 96) + 2;
      const top = ((i * 29 + 11) % 90) + 4;
      const delay = -((i * 1.37) % 10);
      const durBase = 5 + ((i * 17) % 7);
      const scale = 0.72 + ((seed % 65) / 100);
      return { i, left, top, delay, durBase, scale };
    });
  }, [intensity]);

  if (!meta || hidden) return null;

  const mult = SPEED_MULT[speed];
  const baseOpacity = INTENSITY_OPACITY[intensity];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
      style={{ opacity: baseOpacity }}
      aria-hidden="true"
    >
      {meta.mode === 'beam' && (
        <div
          className="fx-beam-layer absolute inset-0"
          style={{
            background: `linear-gradient(125deg, transparent 15%, ${meta.color}44 38%, ${meta.accent}33 56%, transparent 78%)`,
            animationDuration: `${11 * mult}s`,
          }}
        />
      )}

      {meta.mode === 'ring' &&
        [0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="fx-ring-layer absolute left-1/2 top-1/2 rounded-full border-2"
            style={{
              width: `${28 + idx * 18}vmax`,
              height: `${28 + idx * 18}vmax`,
              borderColor: idx % 2 === 0 ? `${meta.color}66` : `${meta.accent}55`,
              boxShadow: `0 0 36px ${meta.color}33, inset 0 0 28px ${meta.accent}22`,
              animationDuration: `${(10 + idx * 4) * mult}s`,
              animationDirection: idx % 2 === 0 ? 'normal' : 'reverse',
            }}
          />
        ))}

      {meta.mode === 'rain' &&
        particles.map((p) => (
          <span
            key={p.i}
            className="fx-rain-drop absolute block rounded-full"
            style={{
              left: `${p.left}%`,
              top: '-10%',
              width: '2px',
              height: `${18 + (p.i % 4) * 9}px`,
              background: `linear-gradient(180deg, transparent, ${p.i % 2 === 0 ? meta.color : meta.accent})`,
              animationDuration: `${(1.1 + (p.i % 5) * 0.25) * mult}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

      {meta.mode === 'slash' &&
        particles.slice(0, 10).map((p) => (
          <span
            key={p.i}
            className="fx-slash-line absolute block rounded-full"
            style={{
              left: `${p.left - 15}%`,
              top: `${p.top}%`,
              width: `${90 + (p.i % 4) * 40}px`,
              height: '2.5px',
              background: `linear-gradient(90deg, transparent, ${p.i % 2 === 0 ? meta.color : meta.accent}, transparent)`,
              boxShadow: `0 0 12px ${meta.color}88`,
              animationDuration: `${(2.8 + (p.i % 4) * 0.7) * mult}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

      {meta.mode === 'ripple' &&
        particles.slice(0, 6).map((p) => (
          <span
            key={p.i}
            className="fx-ripple-circle absolute block rounded-full border-2"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: '72px',
              height: '72px',
              borderColor: p.i % 2 === 0 ? meta.color : meta.accent,
              animationDuration: `${(4.2 + (p.i % 3) * 1.1) * mult}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

      {meta.mode === 'bubble' &&
        particles.map((p) => (
          <span
            key={p.i}
            className="fx-rise-item absolute block rounded-full border"
            style={{
              left: `${p.left}%`,
              bottom: '-8%',
              width: `${14 * p.scale + 8}px`,
              height: `${14 * p.scale + 8}px`,
              borderColor: meta.color,
              background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), ${meta.color}22 65%, ${meta.accent}33)`,
              animationDuration: `${p.durBase * 1.1 * mult}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

      {(meta.mode === 'fall' ||
        meta.mode === 'rise' ||
        meta.mode === 'drift' ||
        meta.mode === 'sparkle' ||
        meta.mode === 'sway') &&
        particles.map((p) => {
          const animClass =
            meta.mode === 'fall'
              ? 'fx-fall-item'
              : meta.mode === 'rise'
                ? 'fx-rise-item'
                : meta.mode === 'drift'
                  ? 'fx-drift-item'
                  : meta.mode === 'sparkle'
                    ? 'fx-sparkle-item'
                    : 'fx-sway-item';
          const isEmojiOrGlyph = meta.symbol.length > 0;
          return (
            <span
              key={p.i}
              className={`${animClass} absolute select-none leading-none`}
              style={{
                left: `${p.left}%`,
                top: meta.mode === 'fall' ? '-8%' : meta.mode === 'rise' ? undefined : `${p.top}%`,
                bottom: meta.mode === 'rise' ? '-8%' : meta.mode === 'sway' ? '0%' : undefined,
                fontSize: `${Math.round(16 * p.scale + 8)}px`,
                color: p.i % 2 === 0 ? meta.color : meta.accent,
                textShadow: `0 0 12px ${meta.color}88`,
                animationDuration: `${p.durBase * mult}s`,
                animationDelay: `${p.delay}s`,
              }}
            >
              {isEmojiOrGlyph ? meta.symbol : '●'}
            </span>
          );
        })}
    </div>
  );
}
