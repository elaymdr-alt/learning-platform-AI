-- =====================================================================
-- learning-platform-ai — migration 0005
-- Credentials and sessions for the account system. `app_user` and
-- `learner_profile` already exist (migration 0001) but nothing wrote to
-- them until now — see docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md
-- §2 for how that was found and why the account system is what fills them.
--
-- Credentials are split from app_user on purpose: no query that returns a
-- UserAccount can accidentally also return a password hash.
-- =====================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS user_credential (
  user_id               TEXT PRIMARY KEY REFERENCES app_user (user_id) ON DELETE CASCADE,
  password_hash         TEXT NOT NULL,
  password_updated_at   TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_session (
  session_id    TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES app_user (user_id) ON DELETE CASCADE,
  issued_at     TIMESTAMPTZ NOT NULL,
  expires_at    TIMESTAMPTZ NOT NULL,
  revoked_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS auth_session_user_idx ON auth_session (user_id);

COMMIT;
