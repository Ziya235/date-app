const API = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const url = API + path;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const sendAnswer = answer =>
  request('/api/responses', { method: 'POST', body: JSON.stringify(answer) });

export const getAnswers = key =>
  request('/api/responses', { headers: { 'x-admin-key': key } });

export const removeAnswer = (key, id) =>
  request(`/api/responses/${id}`, { method: 'DELETE', headers: { 'x-admin-key': key } });
