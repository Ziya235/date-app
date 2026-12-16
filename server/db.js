import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Put your Neon connection string in server/.env');
  process.exit(1);
}

// Neon connection strings include ?sslmode=require, pg picks that up automatically.
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30_000,
});
pool.on('error', err => console.error('Postgres pool error:', err.message));

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS responses (
      id          SERIAL PRIMARY KEY,
      to_name     TEXT        NOT NULL,
      from_name   TEXT        NOT NULL,
      date        DATE        NOT NULL,
      time        TEXT        NOT NULL,           -- HH:MM (24h)
      activities  TEXT[]      NOT NULL,
      no_count    INTEGER     NOT NULL DEFAULT 0, -- how many times she tried to press "No"
      ticket_no   TEXT,
      user_agent  TEXT,
      ip          TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

export async function insertResponse(r) {
  const { rows } = await pool.query(
    `INSERT INTO responses (to_name, from_name, date, time, activities, no_count, ticket_no, user_agent, ip)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [r.to, r.from, r.date, r.time, r.activities, r.noCount, r.ticketNo, r.userAgent, r.ip]
  );
  return rows[0].id;
}

export async function listResponses() {
  const { rows } = await pool.query(
    `SELECT id, to_name, from_name, to_char(date, 'YYYY-MM-DD') AS date, time, activities,
            no_count, ticket_no, user_agent, ip, created_at
     FROM responses ORDER BY id DESC`
  );
  return rows;
}

export async function deleteResponse(id) {
  const { rowCount } = await pool.query('DELETE FROM responses WHERE id = $1', [id]);
  return rowCount > 0;
}
