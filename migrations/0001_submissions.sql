CREATE TABLE submission_claims (
  key TEXT PRIMARY KEY,
  reference TEXT,
  expires INTEGER NOT NULL,
  sent INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX submission_claims_expiry ON submission_claims(expires);

CREATE TABLE submission_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires INTEGER NOT NULL
);

CREATE INDEX submission_limits_expiry ON submission_limits(expires);
