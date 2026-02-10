
import { useEffect } from 'react';

// Fallback confetti implementation (no external dependency).
// The previous implementation used `canvas-confetti`, but if the dependency
// isn't available in the runtime (common in some sandboxes), Vite will fail to load.
const burst = (opts: {
  particleCount?: number;
  angle?: number;
  spread?: number;
  origin?: { x?: number; y?: number };
  colors?: string[];
}) => {
  const particleCount = opts.particleCount ?? 18;
  const colors = opts.colors ?? ['#C94D5F', '#FFD1DC', '#FFE5E5'];

  const root = document.createElement('div');
  root.setAttribute('aria-hidden', 'true');
  root.style.position = 'fixed';
  root.style.left = '0';
  root.style.top = '0';
  root.style.width = '100%';
  root.style.height = '100%';
  root.style.pointerEvents = 'none';
  root.style.overflow = 'hidden';
  root.style.zIndex = '9999';

  const originX = Math.round(((opts.origin?.x ?? 0.5) * window.innerWidth) | 0);
  const originY = Math.round(((opts.origin?.y ?? 0.45) * window.innerHeight) | 0);

  const baseAngle = (opts.angle ?? 90) * (Math.PI / 180);
  const spread = ((opts.spread ?? 60) * Math.PI) / 180;

  for (let i = 0; i < particleCount; i += 1) {
    const el = document.createElement('div');
    const size = 6 + Math.random() * 6;
    el.style.position = 'absolute';
    el.style.left = `${originX}px`;
    el.style.top = `${originY}px`;
    el.style.width = `${size}px`;
    el.style.height = `${Math.max(3, size * 0.45)}px`;
    el.style.borderRadius = '999px';
    el.style.background = colors[i % colors.length];
    el.style.opacity = '0.95';
    el.style.transform = `translate(-50%, -50%) rotate(${Math.random() * 360}deg)`;

    const angle = baseAngle + (Math.random() - 0.5) * spread;
    const velocity = 6 + Math.random() * 9;
    const vx = Math.cos(angle) * velocity;
    const vy = -Math.sin(angle) * velocity;

    // Animate using WAAPI so we don't need any additional libs.
    el.animate(
      [
        { transform: `translate(-50%, -50%) translate(0px, 0px) rotate(0deg)`, opacity: 0.95 },
        {
          transform: `translate(-50%, -50%) translate(${vx * 26}px, ${vy * 26 + 140}px) rotate(${360 + Math.random() * 360}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 1100 + Math.random() * 350,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        fill: 'forwards',
      }
    );

    root.appendChild(el);
  }

  document.body.appendChild(root);
  window.setTimeout(() => root.remove(), 1400);
};

export const Confetti = () => {
  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      burst({
        particleCount: 18,
        angle: 60,
        spread: 65,
        origin: { x: 0.12, y: 0.45 },
        colors: ['#C94D5F', '#FFD1DC', '#FFE5E5'],
      });
      burst({
        particleCount: 18,
        angle: 120,
        spread: 65,
        origin: { x: 0.88, y: 0.45 },
        colors: ['#C94D5F', '#FFD1DC', '#FFE5E5'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return null;
};
