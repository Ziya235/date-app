import { useState } from 'react';
import Cat from '../components/Cat.jsx';
import { CalendarModal, TimeModal } from '../components/Pickers.jsx';
import { ACTIVITIES, TO, fmtTime } from '../config.js';

export function SaidYes({ onNext }) {
  return (
    <>
      <div className="cat-hearts">
        <i style={{ left: '30%', top: 0, fontSize: 30, animationDelay: '0s' }}>♥</i>
        <i style={{ left: '55%', top: 8, fontSize: 20, animationDelay: '.8s' }}>♥</i>
        <i style={{ left: '15%', top: 40, fontSize: 16, animationDelay: '1.5s' }}>♥</i>
        <Cat pose="happy" />
      </div>
      <div className="bubble">
        <div className="big">{TO}, wait, did you actually just say yes?</div>
        <div className="hand" style={{ marginTop: 8 }}>I really thought you'd say no</div>
      </div>
      <button className="btn" onClick={onNext}>Yes, yes, YES 🙌</button>
    </>
  );
}

export function When({ onNext }) {
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null); // {h, m}
  const [modal, setModal] = useState(null); // 'date' | 'time'

  return (
    <>
      <Cat pose="heart" small />
      <div className="bubble compact">
        <div className="big sm">{TO}, when works for you?</div>
        <div className="hand" style={{ marginTop: 4 }}>Pick a day and a time, I'll fit around it.</div>
      </div>
      <div className="fields">
        <label>DATE</label>
        <button className={`field${date ? ' filled' : ''}`} onClick={() => setModal('date')}>
          <span>{date ? date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Pick a day'}</span>
          <span>📅</span>
        </button>
        <label>TIME</label>
        <button className={`field${time ? ' filled' : ''}`} onClick={() => setModal('time')}>
          <span>{time ? fmtTime(time.h, time.m) : 'Pick a time'}</span>
          <span>🕗</span>
        </button>
      </div>
      <button className="btn" disabled={!date || !time} onClick={() => onNext(date, time)}>Next</button>

      {modal === 'date' && <CalendarModal value={date} onPick={setDate} onClose={() => setModal(null)} />}
      {modal === 'time' && (
        <TimeModal hour={time?.h ?? 20} minute={time?.m ?? 0}
          onDone={(h, m) => setTime({ h, m })} onClose={() => setModal(null)} />
      )}
    </>
  );
}

export function What({ onNext }) {
  const [picked, setPicked] = useState(() => new Set());
  const toggle = id => setPicked(p => {
    const n = new Set(p);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  return (
    <>
      <div className="bubble compact">
        <div className="big sm">{TO}, what should we do?</div>
        <div className="hand" style={{ marginTop: 4 }}>Pick whatever you feel like doing.</div>
      </div>
      <div className="acts">
        {ACTIVITIES.map(a => (
          <button key={a.id} className={`act${picked.has(a.id) ? ' on' : ''}`} onClick={() => toggle(a.id)}>
            <div className="check">✓</div>
            <div className="ico">{a.ico}</div>
            <span>{a.label}</span>
          </button>
        ))}
      </div>
      <button className="btn" disabled={picked.size === 0}
        onClick={() => onNext(ACTIVITIES.filter(a => picked.has(a.id)).map(a => a.id))}>
        Next
      </button>
    </>
  );
}
