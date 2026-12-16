import { useCallback, useEffect, useState } from 'react';
import { getAnswers, removeAnswer } from '../api.js';
import { ACTIVITIES } from '../config.js';

const KEY_STORAGE = 'date-admin-key';

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtTime24(t) {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
function fmtCreated(s) {
  return new Date(s).toLocaleString();
}

function Login({ onLogin, error }) {
  const [pw, setPw] = useState('');
  return (
    <div className="adm-login">
      <form onSubmit={e => { e.preventDefault(); onLogin(pw); }}>
        <div className="adm-logo">💌</div>
        <h1>Answers</h1>
        <p>Enter the admin password from <code>server/.env</code></p>
        <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Password" autoFocus />
        {error && <div className="adm-err">{error}</div>}
        <button className="adm-btn" type="submit">Log in</button>
      </form>
    </div>
  );
}

function InviteLink() {
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/?${new URLSearchParams({ to: to || 'Nərmin', from: from || 'Ziya' })}`;
  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <section className="adm-card adm-invite">
      <h2>Create an invite link</h2>
      <div className="adm-row">
        <input placeholder="Her name (to)" value={to} onChange={e => setTo(e.target.value)} />
        <input placeholder="Your name (from)" value={from} onChange={e => setFrom(e.target.value)} />
      </div>
      <div className="adm-row">
        <input readOnly value={link} onFocus={e => e.target.select()} />
        <button className="adm-btn" onClick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
        <a className="adm-btn ghost" href={link} target="_blank" rel="noreferrer">Open</a>
      </div>
    </section>
  );
}

export default function Admin() {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY_STORAGE) || '');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (k = key) => {
    try {
      const data = await getAnswers(k);
      setRows(data);
      setError('');
      return true;
    } catch (e) {
      if (e.status === 401) {
        sessionStorage.removeItem(KEY_STORAGE);
        setKey('');
        setError('Wrong password');
      } else {
        setError('Could not reach the server');
      }
      return false;
    }
  }, [key]);

  useEffect(() => {
    if (!key) return;
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [key, load]);

  const login = async pw => {
    if (await load(pw)) {
      sessionStorage.setItem(KEY_STORAGE, pw);
      setKey(pw);
    }
  };

  const del = async id => {
    if (!confirm('Delete this answer?')) return;
    await removeAnswer(key, id);
    load();
  };

  if (!key) return <div className="admin"><Login onLogin={login} error={error} /></div>;

  return (
    <div className="admin">
      <header className="adm-head">
        <h1>💌 Answers {rows && <span className="adm-count">{rows.length}</span>}</h1>
        <div>
          <button className="adm-btn ghost" onClick={() => load()}>↻ Refresh</button>
          <button className="adm-btn ghost" onClick={() => { sessionStorage.removeItem(KEY_STORAGE); setKey(''); setRows(null); }}>Log out</button>
        </div>
      </header>

      <InviteLink />
      {error && <div className="adm-err">{error}</div>}

      {rows === null ? (
        <p className="adm-empty">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="adm-empty">No answers yet. Send the link and wait 🤞</p>
      ) : (
        <div className="adm-list">
          {rows.map(r => (
            <article key={r.id} className="adm-card adm-answer">
              <div className="adm-answer-top">
                <div>
                  <div className="adm-name">{r.to_name} <span>said YES 💖</span></div>
                  <div className="adm-meta">to {r.from_name} · answered {fmtCreated(r.created_at)} · #{r.id}</div>
                </div>
                <button className="adm-del" onClick={() => del(r.id)} title="Delete">🗑</button>
              </div>
              <div className="adm-when">
                <div><small>DATE</small><b>{fmtDate(r.date)}</b></div>
                <div><small>TIME</small><b>{fmtTime24(r.time)}</b></div>
                <div><small>TRIED “NO”</small><b>{r.no_count}×</b></div>
              </div>
              <div className="adm-chips">
                {r.activities.map(id => {
                  const a = ACTIVITIES.find(x => x.id === id);
                  return <span key={id}>{a ? `${a.ico} ${a.label}` : id}</span>;
                })}
              </div>
              {r.ticket_no && <div className="adm-ticket">Ticket NO. {r.ticket_no}</div>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
