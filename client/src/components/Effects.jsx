import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';

export function Sparkles() {
  const items = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        i,
        heart: Math.random() < 0.3,
        style: {
          left: Math.random() * 100 + '%',
          top: Math.random() * 100 + '%',
          '--d': 3 + Math.random() * 4 + 's',
          '--dl': Math.random() * 4 + 's',
          '--s': 6 + Math.random() * 10 + 'px',
        },
      })),
    []
  );
  return (
    <div className="sparkles" aria-hidden="true">
      {items.map(it => (
        <span key={it.i} style={{ ...it.style, color: it.heart ? '#f7a3be' : undefined }}>
          {it.heart ? '♥' : '✦'}
        </span>
      ))}
    </div>
  );
}

/** Floating hearts overlay. Call ref.current.burst(n) to fire. */
export const HeartBurst = forwardRef(function HeartBurst(_props, ref) {
  const box = useRef(null);
  useImperativeHandle(ref, () => ({
    burst(n = 24, emojis = ['💖', '💕', '💗', '✨', '💘']) {
      if (!box.current) return;
      for (let i = 0; i < n; i++) {
        const s = document.createElement('span');
        s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        s.style.left = Math.random() * 100 + '%';
        s.style.setProperty('--s', 16 + Math.random() * 22 + 'px');
        s.style.setProperty('--d', 2.5 + Math.random() * 2.5 + 's');
        s.style.setProperty('--x', Math.random() * 120 - 60 + 'px');
        s.style.setProperty('--r', Math.random() * 80 - 40 + 'deg');
        s.style.animationDelay = Math.random() * 0.8 + 's';
        box.current.appendChild(s);
        setTimeout(() => s.remove(), 6000);
      }
    },
  }));
  return <div className="float-hearts" ref={box} aria-hidden="true" />;
});
