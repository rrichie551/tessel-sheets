-- Tessel schema (Cloudflare D1 / SQLite)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',          -- 'free' | 'pro'
  plan_interval TEXT,                         -- 'month' | 'year'
  plan_period_end INTEGER,                    -- unix seconds
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  pack_calls INTEGER NOT NULL DEFAULT 0,      -- prepaid calls that never expire
  fill_nudge_seen INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS users_customer ON users (stripe_customer_id);

CREATE TABLE IF NOT EXISTS tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER
);
CREATE INDEX IF NOT EXISTS tokens_user ON tokens (user_id);

CREATE TABLE IF NOT EXISTS usage (
  user_id TEXT NOT NULL,
  period TEXT NOT NULL,                       -- 'YYYY-MM' (UTC)
  calls INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, period)
);

CREATE TABLE IF NOT EXISTS cache (
  key TEXT PRIMARY KEY,                       -- sha256(user|quality|system|prompt)
  output TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS cache_created ON cache (created_at);

CREATE TABLE IF NOT EXISTS stripe_events (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
