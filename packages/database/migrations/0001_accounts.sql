CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  oidc_issuer TEXT NOT NULL CHECK(length(oidc_issuer) BETWEEN 1 AND 255),
  oidc_subject TEXT NOT NULL CHECK(length(oidc_subject) BETWEEN 1 AND 255),
  display_name TEXT CHECK(display_name IS NULL OR length(display_name) BETWEEN 1 AND 100),
  email TEXT,
  created_at INTEGER NOT NULL CHECK(created_at >= 0),
  deleted_at INTEGER,
  UNIQUE(oidc_issuer, oidc_subject)
) STRICT;

CREATE TABLE host_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE CHECK(length(token_hash) = 64),
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  absolute_expires_at INTEGER NOT NULL,
  revoked_at INTEGER,
  CHECK(created_at <= last_seen_at AND last_seen_at < expires_at AND expires_at <= absolute_expires_at)
) STRICT;
CREATE INDEX sessions_by_owner ON host_sessions(user_id);
CREATE INDEX sessions_by_expiry ON host_sessions(expires_at);
CREATE INDEX sessions_by_revocation ON host_sessions(revoked_at) WHERE revoked_at IS NOT NULL;

CREATE TABLE oidc_flows (
  binding_hash TEXT PRIMARY KEY NOT NULL CHECK(length(binding_hash) = 64),
  state TEXT NOT NULL,
  nonce TEXT NOT NULL,
  verifier TEXT NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX oidc_flows_by_expiry ON oidc_flows(expires_at);
