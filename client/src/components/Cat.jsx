import { useId } from 'react';

export const HEART_PATH =
  'M0 -6 C -6 -16 -22 -12 -20 2 C -18 12 -6 18 0 24 C 6 18 18 12 20 2 C 22 -12 6 -16 0 -6Z';

export function Heart({ size = 22, color = '#fff' }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="-22 -18 44 44" aria-hidden="true">
      <path fill={color} d={HEART_PATH} />
    </svg>
  );
}

/** Cute cat. pose: "letter" | "happy" | "heart" */
export default function Cat({ pose = 'letter', small = false }) {
  const gid = 'fur' + useId().replace(/:/g, '');
  const fur = `url(#${gid})`;
  const paw = (cx, cy, rx, ry) => (
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fur} stroke="#ecd3a8" strokeWidth="1" />
  );

  return (
    <svg className={`cat${small ? ' sm' : ''}`} viewBox="0 0 220 235" aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx="45%" cy="35%" r="75%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f6ddb1" />
        </radialGradient>
      </defs>

      <g className="tail">
        <path d="M150 196 C196 192 200 150 180 126" stroke="#f3dcae" strokeWidth="17" fill="none" strokeLinecap="round" />
        <path d="M186 140 C186 132 184 128 180 126" stroke="#efa25e" strokeWidth="17" fill="none" strokeLinecap="round" />
      </g>
      <ellipse cx="110" cy="172" rx="52" ry="48" fill={fur} />
      <ellipse cx="86" cy="216" rx="17" ry="12" fill={fur} stroke="#ecd3a8" />
      <ellipse cx="134" cy="216" rx="17" ry="12" fill={fur} stroke="#ecd3a8" />

      <path d="M50 72 Q44 22 62 14 Q82 22 100 44 Z" fill={fur} />
      <path d="M59 60 Q56 32 64 27 Q77 33 89 47 Z" fill="#f2a66a" />
      <path d="M170 72 Q176 22 158 14 Q138 22 120 44 Z" fill={fur} />
      <path d="M161 60 Q164 32 156 27 Q143 33 131 47 Z" fill="#f2a66a" />
      <ellipse cx="110" cy="94" rx="72" ry="58" fill={fur} />
      <path d="M96 40 q6 -10 10 0 q4 -12 10 0" stroke="#f6e2bd" strokeWidth="5" fill="none" strokeLinecap="round" />

      {pose === 'letter' ? (
        <g className="eyes-open">
          <circle cx="82" cy="96" r="10.5" fill="#2b1a1a" />
          <circle cx="138" cy="96" r="10.5" fill="#2b1a1a" />
          <circle cx="86" cy="92" r="3.8" fill="#fff" />
          <circle cx="142" cy="92" r="3.8" fill="#fff" />
          <circle cx="79" cy="100" r="1.6" fill="#fff" />
          <circle cx="135" cy="100" r="1.6" fill="#fff" />
        </g>
      ) : (
        <path d="M70 99 Q82 85 94 99 M126 99 Q138 85 150 99" stroke="#2b1a1a" strokeWidth="5" fill="none" strokeLinecap="round" />
      )}

      <ellipse cx="66" cy="114" rx="13" ry="7.5" fill="#f79aa6" opacity=".55" />
      <ellipse cx="154" cy="114" rx="13" ry="7.5" fill="#f79aa6" opacity=".55" />
      <path d="M105 106 L115 106 L110 112 Z" fill="#f08b8b" stroke="#f08b8b" strokeWidth="2" strokeLinejoin="round" />

      {pose === 'letter' ? (
        <>
          <path d="M101 115 Q105.5 120 110 115 Q114.5 120 119 115" stroke="#5a2a2a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M104 118 Q110 129 116 118 Z" fill="#e5737f" />
        </>
      ) : (
        <path d="M100 115 Q110 132 120 115 Z" fill="#e5737f" stroke="#5a2a2a" strokeWidth="2" strokeLinejoin="round" />
      )}

      <g stroke="#7a5a4a" strokeWidth="1.6" strokeLinecap="round" opacity=".7">
        <path d="M58 106 L28 100 M58 112 L30 116 M162 106 L192 100 M162 112 L190 116" />
      </g>

      {pose === 'letter' && (
        <>
          <g transform="rotate(-4 110 158)">
            <rect x="70" y="132" width="80" height="54" rx="5" fill="#fff8ec" stroke="#ead6c2" strokeWidth="1.5" />
            <path d="M71 134 L110 162 L149 134" fill="none" stroke="#e2cbb6" strokeWidth="1.5" />
            <path d={HEART_PATH} transform="translate(110 162) scale(.42)" fill="#ef6b7b" />
          </g>
          {paw(70, 156, 14, 15)}
          {paw(150, 156, 14, 15)}
        </>
      )}
      {pose === 'heart' && (
        <>
          <path d={HEART_PATH} transform="translate(110 150) scale(1.75)" fill="#e8434f" />
          <path d="M86 140 q6 -10 14 -8" stroke="#ff8f97" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
          {paw(80, 162, 13, 14)}
          {paw(140, 162, 13, 14)}
        </>
      )}
      {pose === 'happy' && (
        <>
          <ellipse cx="110" cy="176" rx="28" ry="26" fill="#fffaf0" opacity=".7" />
          {paw(62, 122, 15, 19)}
          {paw(158, 122, 15, 19)}
        </>
      )}
    </svg>
  );
}
