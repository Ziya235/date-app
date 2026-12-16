import { useEffect, useRef, useState } from 'react';
import { fmtTime, pad } from '../config.js';

function Modal({ title, onClose, children }) {
  return (
    <div className="modal" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label={title}>
        <div className="sheet-head">
          <h3>{title}</h3>
          <button className="x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- calendar ---------------- */
export function CalendarModal({ value, onPick, onClose }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = value || today;
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() });

  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const atCurrent = view.y === today.getFullYear() && view.m === today.getMonth();
  const shift = d => setView(v => {
    const dt = new Date(v.y, v.m + d, 1);
    return { y: dt.getFullYear(), m: dt.getMonth() };
  });

  return (
    <Modal title="Pick a day" onClose={onClose}>
      <div className="cal-nav">
        <button onClick={() => shift(-1)} disabled={atCurrent} aria-label="Previous month">‹</button>
        <span>{new Date(view.y, view.m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        <button onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>
      <div className="cal-grid">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <div key={d} className="dow">{d}</div>)}
        {Array.from({ length: first }, (_, i) => <div key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const dt = new Date(view.y, view.m, i + 1);
          const cls = [
            dt.getTime() === today.getTime() && 'today',
            value && dt.getTime() === value.getTime() && 'sel',
          ].filter(Boolean).join(' ');
          return (
            <button key={i} className={cls} disabled={dt < today}
              onClick={() => { onPick(dt); setTimeout(onClose, 250); }}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

/* ---------------- time wheel ---------------- */
const ITEM = 46;
const HOURS = Array.from({ length: 15 }, (_, i) => i + 9); // 9 AM … 11 PM
const MINS = Array.from({ length: 12 }, (_, i) => i * 5);

function Wheel({ items, value, render, onChange }) {
  const ref = useRef(null);
  const [active, setActive] = useState(Math.max(0, items.indexOf(value)));

  useEffect(() => { ref.current.scrollTop = active * ITEM; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const i = Math.min(items.length - 1, Math.max(0, Math.round(ref.current.scrollTop / ITEM)));
    if (i !== active) { setActive(i); onChange(items[i]); }
  };

  return (
    <div className="col" ref={ref} onScroll={onScroll}>
      {items.map((v, i) => (
        <div key={v} className={i === active ? 'on' : ''}
          onClick={() => ref.current.scrollTo({ top: i * ITEM, behavior: 'smooth' })}>
          {render(v)}
        </div>
      ))}
    </div>
  );
}

export function TimeModal({ hour, minute, onDone, onClose }) {
  const [h, setH] = useState(hour);
  const [m, setM] = useState(minute);
  return (
    <Modal title="Pick a time" onClose={onClose}>
      <div className="wheel">
        <Wheel items={HOURS} value={h} onChange={setH} render={v => `${v % 12 || 12} ${v < 12 ? 'AM' : 'PM'}`} />
        <Wheel items={MINS} value={m} onChange={setM} render={pad} />
      </div>
      <button className="btn wide" onClick={() => { onDone(h, m); onClose(); }}>
        Done · {fmtTime(h, m)}
      </button>
    </Modal>
  );
}
