-- D1 schema for active mode (docs/active-mode-plan.md, "Server contract"). Database `relish-active`, bound as DB.
-- Apply: node scripts/active/migrate.mjs (prints the wrangler command). Idempotent: safe to run again.
-- Every table keyed by uid is wiped by deleteAll() in functions/_lib/activeSrv.js; add new ones there too.

-- One row per signed-in person: the whole validated state (schema.js) as JSON, its version, and the daily jar cap.
CREATE TABLE IF NOT EXISTS users (
  uid TEXT PRIMARY KEY,
  state TEXT NOT NULL,
  ver INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL DEFAULT 0,
  day TEXT,                            -- UTC date the day_done count belongs to
  day_done INTEGER NOT NULL DEFAULT 0  -- done entries counted into jar/crews that UTC day (cap 10)
);

-- Personal agent tokens. Only the SHA-256 hash of the token is stored; the plaintext is shown once.
CREATE TABLE IF NOT EXISTS tokens (
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  hash TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  scopes TEXT NOT NULL,                -- "read" or "read,write"
  created INTEGER NOT NULL,
  last_used INTEGER,
  revoked INTEGER                      -- ms when revoked, NULL while active
);
CREATE INDEX IF NOT EXISTS tokens_uid ON tokens(uid);

-- Crews: invite-code groups filling one jar together. No free-text names anywhere.
CREATE TABLE IF NOT EXISTS crews (
  code TEXT PRIMARY KEY,
  goal INTEGER NOT NULL,               -- crew jar size for a week, 5..200
  created INTEGER NOT NULL,
  owner TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS crew_members (
  code TEXT NOT NULL,
  uid TEXT NOT NULL,
  name TEXT NOT NULL,                  -- generated "Mango Otter" style name
  joined INTEGER NOT NULL,
  PRIMARY KEY (code, uid)
);
CREATE INDEX IF NOT EXISTS crew_members_uid ON crew_members(uid);
CREATE TABLE IF NOT EXISTS crew_counts (
  code TEXT NOT NULL,
  uid TEXT NOT NULL,
  week TEXT NOT NULL,                  -- Monday of the UTC week, YYYY-MM-DD
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (code, uid, week)
);
CREATE INDEX IF NOT EXISTS crew_counts_uid ON crew_counts(uid);

-- The community jar: anonymous site-wide done count per UTC week.
CREATE TABLE IF NOT EXISTS jar (
  week TEXT PRIMARY KEY,
  done INTEGER NOT NULL DEFAULT 0
);

-- Calendar feed tokens (the token in the URL is the secret). One per person; rotating replaces it.
CREATE TABLE IF NOT EXISTS cal (
  token TEXT PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  created INTEGER NOT NULL
);

-- Accounts deleted in the last 2 hours (uid, time). A sign-in pass issued before the deletion stays valid for up to an
-- hour, so without this a tab left open could save new data for an account that no longer exists. Rows older than 2 hours
-- are removed on the next write by anyone (functions/_lib/auth.js), so nothing about a deleted account stays longer.
CREATE TABLE IF NOT EXISTS gone (
  uid TEXT PRIMARY KEY,
  at INTEGER NOT NULL
);
