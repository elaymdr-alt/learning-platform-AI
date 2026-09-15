-- =====================================================================
-- learning-platform-ai — migration 0002
-- The learning loop: evidence → state → decision → plan → activity → evidence
-- plus durable workflows, the event store and the transactional outbox.
--
-- Phase 07 §18 defines this as the authoritative cross-phase data contract.
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------- evidence
-- Append-only. A correction writes a compensating record with status
-- 'superseded' / 'retracted'; rows are never updated in place.
CREATE TABLE IF NOT EXISTS learning_evidence (
  evidence_id       TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  domain_slug       TEXT NOT NULL,
  skill_id          TEXT,
  concept_id        TEXT,
  evidence_type     TEXT NOT NULL,
  observations      JSONB NOT NULL,
  observation_count INTEGER NOT NULL DEFAULT 0,
  observed_at       TIMESTAMPTZ NOT NULL,
  source_ref        TEXT NOT NULL,
  activity_ref      TEXT,
  workflow_ref      TEXT,
  agent_execution_ref TEXT,
  trace_id          TEXT,
  status            TEXT NOT NULL CHECK (status IN ('recorded', 'superseded', 'retracted')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  provenance        JSONB NOT NULL,
  audit_ref         JSONB
);

CREATE INDEX IF NOT EXISTS learning_evidence_learner_time_idx
  ON learning_evidence (learner_id, observed_at DESC);
CREATE INDEX IF NOT EXISTS learning_evidence_skill_idx
  ON learning_evidence (skill_id, observed_at DESC);

-- ---------------------------------------------------------------- decisions
CREATE TABLE IF NOT EXISTS learning_decision (
  decision_id       TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  target_domain     TEXT NOT NULL,
  target_skill_id   TEXT,
  action_type       TEXT NOT NULL,
  priority          NUMERIC(5, 4) NOT NULL CHECK (priority BETWEEN 0 AND 1),
  confidence        NUMERIC(5, 4) NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  rationale         JSONB NOT NULL,
  evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
  constraints       JSONB NOT NULL DEFAULT '[]'::jsonb,
  expected_outcome  JSONB NOT NULL,
  -- Traceability chain (phase 01 §19): the decision must remain explainable
  -- from the learner-state version and policy version that produced it.
  state_snapshot_version INTEGER NOT NULL,
  state_fingerprint TEXT NOT NULL,
  policy_version    TEXT NOT NULL,
  engine_version    TEXT NOT NULL,
  trace_id          TEXT,
  workflow_ref      TEXT,
  outcome_ref       JSONB,
  status            TEXT NOT NULL CHECK (status IN ('proposed', 'accepted', 'rejected', 'superseded', 'expired')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL,
  audit_ref         JSONB
);

CREATE INDEX IF NOT EXISTS learning_decision_learner_idx
  ON learning_decision (learner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS learning_decision_outcome_pending_idx
  ON learning_decision (learner_id) WHERE outcome_ref IS NULL;

-- ---------------------------------------------------------------- activities
CREATE TABLE IF NOT EXISTS learning_activity (
  activity_id       TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  domain_slug       TEXT NOT NULL,
  unit_id           TEXT,
  plan_id           TEXT,
  decision_ref      TEXT,
  activity_type     TEXT NOT NULL,
  teacher_agent_id  TEXT NOT NULL,
  objective         TEXT NOT NULL,
  stage             TEXT NOT NULL,
  difficulty        NUMERIC(5, 4) NOT NULL CHECK (difficulty BETWEEN 0 AND 1),
  content_ref       TEXT,
  started_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  duration_seconds  INTEGER,
  evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('planned', 'in_progress', 'awaiting_evidence', 'completed', 'abandoned')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS learning_activity_open_idx
  ON learning_activity (learner_id, status)
  WHERE status IN ('planned', 'in_progress', 'awaiting_evidence');

-- Interaction sessions are operational state, never learner state (phase 12 §18).
CREATE TABLE IF NOT EXISTS interaction_session (
  session_id        TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  trace_id          TEXT NOT NULL,
  workflow_ref      TEXT,
  activity_ref      TEXT,
  request_id        TEXT NOT NULL,
  streaming_state   TEXT NOT NULL CHECK (streaming_state IN ('idle', 'streaming', 'cancelled', 'completed', 'failed')),
  partial_output    BOOLEAN NOT NULL DEFAULT FALSE,
  finalization_status TEXT NOT NULL CHECK (finalization_status IN ('pending', 'validated', 'persisted', 'discarded')),
  started_at        TIMESTAMPTZ NOT NULL,
  last_heartbeat_at TIMESTAMPTZ NOT NULL,
  reconnect_count   INTEGER NOT NULL DEFAULT 0,
  cancelled_at      TIMESTAMPTZ,
  timeout_at        TIMESTAMPTZ
);

-- ---------------------------------------------------------------- workflows
CREATE TABLE IF NOT EXISTS workflow_instance (
  workflow_id       TEXT PRIMARY KEY,
  workflow_name     TEXT NOT NULL,
  workflow_version  TEXT NOT NULL,
  learner_id        TEXT,
  trace_id          TEXT NOT NULL,
  current_step      TEXT NOT NULL,
  state             JSONB NOT NULL DEFAULT '{}'::jsonb,
  evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
  decision_refs     TEXT[] NOT NULL DEFAULT '{}',
  retry_policy      JSONB NOT NULL,
  circuit_breaker   JSONB NOT NULL,
  retries_total     INTEGER NOT NULL DEFAULT 0,
  completion_status TEXT NOT NULL CHECK (completion_status IN ('pending', 'running', 'completed', 'failed', 'cancelled', 'dead_lettered', 'awaiting_human')),
  dead_letter_reason TEXT,
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS workflow_instance_incomplete_idx
  ON workflow_instance (completion_status)
  WHERE completion_status IN ('pending', 'running');

CREATE TABLE IF NOT EXISTS workflow_step (
  workflow_id       TEXT NOT NULL REFERENCES workflow_instance (workflow_id) ON DELETE CASCADE,
  step_name         TEXT NOT NULL,
  sequence          INTEGER NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed', 'skipped')),
  attempts          INTEGER NOT NULL DEFAULT 0,
  idempotency_key   TEXT NOT NULL,
  started_at        TIMESTAMPTZ,
  finished_at       TIMESTAMPTZ,
  error_code        TEXT,
  output_ref        TEXT,
  PRIMARY KEY (workflow_id, step_name)
);

-- Idempotency guard: a step key may hold at most one completed execution.
CREATE UNIQUE INDEX IF NOT EXISTS workflow_step_idempotency_idx
  ON workflow_step (idempotency_key) WHERE status = 'completed';

CREATE TABLE IF NOT EXISTS workflow_checkpoint (
  checkpoint_id     TEXT PRIMARY KEY,
  workflow_id       TEXT NOT NULL REFERENCES workflow_instance (workflow_id) ON DELETE CASCADE,
  step_name         TEXT NOT NULL,
  sequence          INTEGER NOT NULL,
  state_fingerprint TEXT NOT NULL,
  resumable         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workflow_id, sequence)
);

-- ------------------------------------------------------------------- events
-- Append-only event log (master §14). Events are facts, not commands.
CREATE TABLE IF NOT EXISTS domain_event (
  event_id          TEXT PRIMARY KEY,
  event_type        TEXT NOT NULL,
  event_version     INTEGER NOT NULL DEFAULT 1,
  aggregate_type    TEXT NOT NULL,
  aggregate_id      TEXT NOT NULL,
  learner_id        TEXT,
  workflow_id       TEXT,
  trace_id          TEXT,
  correlation_id    TEXT,
  payload           JSONB NOT NULL,
  policy_version    TEXT,
  producer          TEXT NOT NULL,
  schema_version    TEXT NOT NULL,
  occurred_at       TIMESTAMPTZ NOT NULL,
  recorded_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS domain_event_learner_idx ON domain_event (learner_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS domain_event_aggregate_idx ON domain_event (aggregate_type, aggregate_id, occurred_at);
CREATE INDEX IF NOT EXISTS domain_event_workflow_idx ON domain_event (workflow_id, occurred_at);

CREATE TABLE IF NOT EXISTS event_delivery (
  event_id          TEXT NOT NULL REFERENCES domain_event (event_id) ON DELETE CASCADE,
  subscriber        TEXT NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('pending', 'delivered', 'failed', 'dead_lettered')),
  attempts          INTEGER NOT NULL DEFAULT 0,
  last_error        TEXT,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, subscriber)
);

-- Transactional outbox: written in the same transaction as the state change,
-- published after commit. Prevents phantom events from failed transactions.
CREATE TABLE IF NOT EXISTS outbox (
  outbox_id         BIGSERIAL PRIMARY KEY,
  event_id          TEXT NOT NULL,
  payload           JSONB NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at      TIMESTAMPTZ,
  attempts          INTEGER NOT NULL DEFAULT 0,
  last_error        TEXT
);

CREATE INDEX IF NOT EXISTS outbox_unpublished_idx ON outbox (outbox_id) WHERE published_at IS NULL;

COMMIT;
