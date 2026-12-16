import { useRef, useState } from 'react';
import Cat from '../components/Cat.jsx';
import ScratchCard from '../components/ScratchCard.jsx';
import { NO_TEXTS, TO } from '../config.js';

export default function Ask({ screenRef, onYes }) {
  const [revealed, setRevealed] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [noPos, setNoPos] = useState(null); // null = still in the row
  const noRef = useRef(null);
  const yesRef = useRef(null);

  const dodge = e => {
    e?.preventDefault();
    e?.stopPropagation();
    const box = screenRef.current.getBoundingClientRect();
    const btn = noRef.current.getBoundingClientRect();
    const yes = yesRef.current.getBoundingClientRect();

    const pick = () => {
      const bw = btn.width + 20, bh = btn.height;
      let x, y, tries = 0;
      do {
        x = 16 + Math.random() * (box.width - bw - 32);
        y = 60 + Math.random() * (box.height - bh - 120);
        tries++;
      } while (
        tries < 30 &&
        x < yes.right - box.left + 10 && x + bw > yes.left - box.left - 10 &&
        y < yes.bottom - box.top + 10 && y + bh > yes.top - box.top - 10
      );
      return { x, y };
    };

    if (!noPos) {
      // first escape: pin it where it is, then jump on the next frame so it animates
      setNoPos({ x: btn.left - box.left, y: btn.top - box.top });
      requestAnimationFrame(() => requestAnimationFrame(() => setNoPos(pick())));
    } else {
      setNoPos(pick());
    }
    setNoCount(c => c + 1);
  };

  return (
    <>
      <Cat pose="letter" />
      <div className="ask-area">
        <div className="bubble">
          <div className="hand">There's something I want to ask...</div>
          <div className="big">{TO}, want to go on a date with me?</div>
        </div>
        <ScratchCard onReveal={() => setRevealed(true)} />
      </div>
      <div className={`answers${revealed ? ' show' : ''}`}>
        <button ref={yesRef} className="btn yes" onClick={() => onYes(noCount)}
          style={{ transform: `scale(${Math.min(1.25, 1 + noCount * 0.03)})` }}>
          Yes
        </button>
        <button
          ref={noRef}
          className={`btn-ghost no${noPos ? ' free' : ''}`}
          style={noPos ? { left: noPos.x, top: noPos.y, transform: `scale(${Math.max(0.6, 1 - noCount * 0.04)})` } : undefined}
          onPointerEnter={e => e.pointerType === 'mouse' && dodge(e)}
          onPointerDown={dodge}
          onClick={dodge}
        >
          {noCount === 0 ? 'No' : NO_TEXTS[(noCount - 1) % NO_TEXTS.length]}
        </button>
      </div>
    </>
  );
}
