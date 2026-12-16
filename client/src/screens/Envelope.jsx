import { useState } from 'react';
import { Heart } from '../components/Cat.jsx';
import { TO } from '../config.js';

export default function Envelope({ onOpen }) {
  const [opening, setOpening] = useState(false);
  const postDate = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short' }).toUpperCase();

  const open = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(onOpen, 1400);
  };

  return (
    <div className={`envelope-screen${opening ? ' opening' : ''}`} onClick={open} role="button" tabIndex={0}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && open()}>
      <div className="eyebrow"><b>♥</b> A LETTER FOR YOU</div>
      <div className="env-wrap">
        <div className="envelope">
          <div className="letter-peek" />
          <svg className="lines" viewBox="0 0 160 100" preserveAspectRatio="none">
            <path d="M0 0 L80 58 L160 0" fill="none" stroke="#d9c7bb" strokeWidth=".5" />
            <path d="M0 100 L62 46 M160 100 L98 46" fill="none" stroke="#e6d8ce" strokeWidth=".4" />
          </svg>
          <div className="flap" />
          <div className="by-hand">BY HAND ONLY</div>
          <div className="seal"><Heart size={24} /></div>
          <div className="to"><small>TO</small><div>{TO}</div></div>
          <div className="stamp">
            <svg className="waves" viewBox="0 0 40 26">
              <path d="M0 4 q5 -4 10 0 t10 0 t10 0 t10 0 M0 13 q5 -4 10 0 t10 0 t10 0 t10 0 M0 22 q5 -4 10 0 t10 0 t10 0 t10 0"
                fill="none" stroke="rgba(170,30,70,.6)" strokeWidth="2" />
            </svg>
            <div className="post">{postDate}</div>
            <div className="sq">🌹</div>
          </div>
        </div>
      </div>
      <div className="tap">Tap to open</div>
    </div>
  );
}
