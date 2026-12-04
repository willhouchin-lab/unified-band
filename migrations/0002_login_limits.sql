CREATE TABLE IF NOT EXISTS ub_login_limits (
  bucket TEXT PRIMARY KEY NOT NULL,
  window_start INTEGER NOT NULL,
  attempts INTEGER NOT NULL CHECK(attempts >= 1)
);
CREATE INDEX IF NOT EXISTS ub_login_limits_window ON ub_login_limits(window_start);
