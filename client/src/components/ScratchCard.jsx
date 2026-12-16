import { useEffect, useRef, useState } from 'react';
import { HEART_PATH } from './Cat.jsx';

/** Canvas layer covering its parent; calls onReveal once >50% is scratched off. */
export default function ScratchCard({ onReveal }) {
  const canvasRef = useRef(null);
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;
  const [done, setDone] = useState(false);

  useEffect(() => {
    const cv = canvasRef.current;
    let alive = true;
    let finished = false;
    let ctx, cleanupListeners = () => {};

    (async () => {
      await document.fonts.ready;
      if (!alive) return;
      const parent = cv.parentElement;
      const dpr = window.devicePixelRatio || 1;
      const w = parent.offsetWidth, h = parent.offsetHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      const gr = ctx.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#ec6b9b'); gr.addColorStop(1, '#b8174f');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.roundRect(0, 0, w, h, 26); ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,.18)';
      const heart = new Path2D(HEART_PATH);
      for (let i = 0; i < 9; i++) {
        const s = (6 + Math.random() * 14) / 20;
        ctx.save(); ctx.translate(Math.random() * w, Math.random() * h); ctx.scale(s, s); ctx.fill(heart); ctx.restore();
      }
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '12px sans-serif';
      for (let i = 0; i < 10; i++) ctx.fillText('✦', Math.random() * w, Math.random() * h);
      ctx.fillStyle = '#fff'; ctx.font = '700 34px Caveat';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Scratch me', w / 2, h / 2);
      ctx.globalCompositeOperation = 'destination-out';

      let down = false, last = null, moves = 0;
      const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const check = () => {
        if (finished) return;
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let clear = 0, total = 0;
        for (let i = 3; i < d.length; i += 4 * 40) { total++; if (d[i] < 40) clear++; }
        if (clear / total > 0.5) {
          finished = true;
          setDone(true);
          setTimeout(() => onRevealRef.current?.(), 400);
        }
      };
      const scratch = p => {
        ctx.lineCap = 'round'; ctx.lineWidth = 44;
        ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, Math.PI * 2); ctx.fill();
        last = p;
        if (++moves % 12 === 0) check();
      };
      const onDown = e => { down = true; last = null; cv.setPointerCapture(e.pointerId); scratch(pos(e)); };
      const onMove = e => { if (down) scratch(pos(e)); };
      const onUp = () => { down = false; check(); };
      cv.addEventListener('pointerdown', onDown);
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp);
      cleanupListeners = () => {
        cv.removeEventListener('pointerdown', onDown);
        cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerup', onUp);
      };
    })();

    return () => { alive = false; cleanupListeners(); };
  }, []);

  return <canvas ref={canvasRef} className={`scratch${done ? ' done' : ''}`} />;
}
