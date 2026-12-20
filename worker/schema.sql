-- Model Arena — Admin Stats D1 Schema
-- Privacy-first: no IPs, no emails, no cookies.

CREATE TABLE IF NOT EXISTS visits (
  id          TEXT PRIMARY KEY,
  day         TEXT NOT NULL,              -- YYYY-MM-DD (UTC)
  started_at  INTEGER NOT NULL,
  last_seen   INTEGER NOT NULL,           -- heartbeat every 30s while visible
  active_sec  INTEGER NOT NULL DEFAULT 0, -- total active visible seconds
  country     TEXT,                       -- 2-letter ISO code from Cloudflare, "XX" if unknown
  source      TEXT,                       -- utm_source, referrer domain, or "direct"
  device      TEXT,                       -- mobile | tablet | desktop | bot
  os          TEXT,
  browser     TEXT,
  lang        TEXT,
  path        TEXT
);
CREATE INDEX IF NOT EXISTS idx_visits_day ON visits(day);
CREATE INDEX IF NOT EXISTS idx_visits_last ON visits(last_seen);

CREATE TABLE IF NOT EXISTS events (
  day         TEXT NOT NULL,
  name        TEXT NOT NULL,              -- kitchen_click | prompt_run | quiz_start | quiz_finish | export_png | export_md
  meta        TEXT NOT NULL DEFAULT '',
  n           INTEGER NOT NULL DEFAULT 1,
  last_at     INTEGER NOT NULL,
  PRIMARY KEY (day, name, meta)
);
CREATE INDEX IF NOT EXISTS idx_events_day ON events(day);

CREATE TABLE IF NOT EXISTS bugs (
  day         TEXT NOT NULL,
  side        TEXT NOT NULL,              -- client | server
  kind        TEXT NOT NULL,              -- js_error | promise
  message     TEXT NOT NULL,
  place       TEXT,
  device      TEXT,
  n           INTEGER NOT NULL DEFAULT 1,
  first_at    INTEGER NOT NULL,
  last_at     INTEGER NOT NULL,
  PRIMARY KEY (day, side, kind, message)
);
CREATE INDEX IF NOT EXISTS idx_bugs_last ON bugs(last_at);
