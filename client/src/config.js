// Names come from the link:  https://your-site/?to=Nərmin&from=Ziya
const params = new URLSearchParams(window.location.search);
export const TO = (params.get('to') || 'Nərmin').trim().slice(0, 60);
export const FROM = (params.get('from') || 'Ziya').trim().slice(0, 60);

export const NO_TEXTS = [
  'Really?', 'Are you sure?', 'Think again 🥺', 'Pretty please?', 'Nope 😌',
  'Catch me!', 'Wrong button', 'Try the pink one', 'Last chance…', '🙈',
];

// ids must match ACTIVITY_IDS in server/index.js
export const ACTIVITIES = [
  { id: 'movie', ico: '🍿', label: 'Movie' },
  { id: 'park', ico: '🌳', label: 'Park' },
  { id: 'coffee', ico: '☕', label: 'Coffee shop' },
  { id: 'food', ico: '🍝', label: 'Restaurant' },
  { id: 'bowling', ico: '🎳', label: 'Bowling' },
  { id: 'picnic', ico: '🧺', label: 'Picnic' },
];

export const pad = n => String(n).padStart(2, '0');
export const fmtTime = (h, m) => `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
export const toISODate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
