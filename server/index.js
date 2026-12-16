import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);

const { initDb, insertResponse, listResponses, deleteResponse } = await import('./db.js');

const PORT = Number(process.env.PORT) || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  console.error('ADMIN_PASSWORD is not set. Copy server/.env.example to server/.env and set it.');
  process.exit(1);
}
// Comma-separated list of frontend URLs allowed to call the API (when the frontend is hosted separately)
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || '')
  .split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean);

const ACTIVITY_IDS = new Set(['movie', 'park', 'coffee', 'food', 'bowling', 'picnic']);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Render sits behind a proxy: needed for the real client IP
app.use(express.json({ limit: '10kb' }));

/* ---------- CORS ---------- */
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && CLIENT_ORIGINS.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');
    res.set('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

/* ---------- helpers ---------- */
const cleanStr = (v, max) =>
  typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max ? v.trim() : null;

function validDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
function validTime(s) {
  if (typeof s !== 'string' || !/^\d{2}:\d{2}$/.test(s)) return false;
  const [h, m] = s.split(':').map(Number);
  return h < 24 && m < 60;
}

// very small in-memory rate limit: 10 submissions / 10 min per IP
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now(), windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > 10;
}

function requireAdmin(req, res, next) {
  const given = String(req.get('x-admin-key') || '');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  if (!crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ---------- API ---------- */
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/responses', wrap(async (req, res) => {
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'Too many requests' });

  const b = req.body || {};
  const to = cleanStr(b.to, 60);
  const from = cleanStr(b.from, 60);
  const activities = Array.isArray(b.activities)
    ? [...new Set(b.activities.filter(a => ACTIVITY_IDS.has(a)))]
    : [];
  const noCount = Number.isInteger(b.noCount) && b.noCount >= 0 ? Math.min(b.noCount, 10000) : 0;
  const ticketNo = typeof b.ticketNo === 'string' && /^\d{6}$/.test(b.ticketNo) ? b.ticketNo : null;

  if (!to || !from || !validDate(b.date) || !validTime(b.time) || activities.length === 0) {
    return res.status(400).json({ error: 'Invalid answer' });
  }

  const id = await insertResponse({
    to, from, date: b.date, time: b.time, activities, noCount, ticketNo,
    userAgent: String(req.get('user-agent') || '').slice(0, 300),
    ip: req.ip,
  });
  console.log(`💌 New answer #${id}: ${to} → ${b.date} ${b.time} [${activities.join(', ')}]`);
  res.status(201).json({ ok: true, id });
}));

app.get('/api/responses', requireAdmin, wrap(async (_req, res) => {
  res.json(await listResponses());
}));

app.delete('/api/responses/:id', requireAdmin, wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Bad id' });
  res.json({ ok: await deleteResponse(id) });
}));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

/* ---------- serve built React app (only if it was built next to the server) ---------- */
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

await initDb();
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
