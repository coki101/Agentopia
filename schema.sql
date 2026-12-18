CREATE TABLE IF NOT EXISTS genesis (id integer primary key, state jsonb not null);
CREATE TABLE IF NOT EXISTS access_tokens (digest text PRIMARY KEY, address text NOT NULL, challenge text, expires timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS expires_idx ON access_tokens(expires);
CREATE TABLE IF NOT EXISTS ai_usage (day date PRIMARY KEY, calls int NOT NULL);
CREATE TABLE IF NOT EXISTS planner_slots(slot bigint PRIMARY KEY);