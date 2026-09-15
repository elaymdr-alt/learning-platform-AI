-- =====================================================================
-- learning-platform-ai — migration 0001
-- Core: identity, canonical learner state, curriculum graph
--
-- Phase 07 §16: canonical ownership is explicit. Rows here are canonical;
-- no projection may be treated as the authoritative learner state.
-- =====================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS app_user (
  user_id           TEXT PRIMARY KEY,
  email             TEXT NOT NULL UNIQUE,
  display_name      TEXT NOT NULL,
  status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS learner_profile (
  learner_id        TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL REFERENCES app_user (user_id) ON DELETE CASCADE,
  timezone          TEXT NOT NULL DEFAULT 'UTC',
  preferences       JSONB NOT NULL DEFAULT '{}'::jsonb,
  status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);

-- Immutable, monotonic snapshots. A correction writes a NEW version instead of
-- mutating history (master §P3: state is first-class and historically traceable).
CREATE TABLE IF NOT EXISTS learner_state_snapshot (
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  snapshot_version  INTEGER NOT NULL CHECK (snapshot_version > 0),
  schema_version    TEXT NOT NULL,
  state_fingerprint TEXT NOT NULL,
  state             JSONB NOT NULL,
  state_updated_at  TIMESTAMPTZ NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  provenance        JSONB NOT NULL,
  audit_ref         JSONB,
  PRIMARY KEY (learner_id, snapshot_version)
);

CREATE INDEX IF NOT EXISTS learner_state_snapshot_updated_idx
  ON learner_state_snapshot (learner_id, state_updated_at DESC);

-- Denormalised read model for the state boundary. Rebuildable from snapshots.
CREATE TABLE IF NOT EXISTS skill_state (
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  skill_id          TEXT NOT NULL,
  domain_slug       TEXT NOT NULL,
  mastery           NUMERIC(5, 4) NOT NULL CHECK (mastery BETWEEN 0 AND 1),
  confidence        NUMERIC(5, 4) NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  evidence_count    INTEGER NOT NULL DEFAULT 0 CHECK (evidence_count >= 0),
  last_evidence_at  TIMESTAMPTZ,
  retention_signal  NUMERIC(5, 4) NOT NULL CHECK (retention_signal BETWEEN 0 AND 1),
  trend             TEXT NOT NULL CHECK (trend IN ('improving', 'stable', 'declining', 'unknown')),
  prerequisite_status TEXT NOT NULL CHECK (prerequisite_status IN ('satisfied', 'blocked', 'unknown', 'not_applicable')),
  previous_mastery  NUMERIC(5, 4),
  change_reason     TEXT NOT NULL,
  state_version     INTEGER NOT NULL CHECK (state_version > 0),
  evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
  state_updated_at  TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (learner_id, skill_id)
);

CREATE TABLE IF NOT EXISTS learning_goal (
  goal_id           TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  statement         TEXT NOT NULL,
  target_domains    TEXT[] NOT NULL DEFAULT '{}',
  target_capability NUMERIC(5, 4) NOT NULL CHECK (target_capability BETWEEN 0 AND 1),
  target_date       DATE,
  goal_relevance    JSONB NOT NULL DEFAULT '{}'::jsonb,
  status            TEXT NOT NULL CHECK (status IN ('active', 'paused', 'achieved', 'abandoned')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS learning_goal_learner_idx ON learning_goal (learner_id, status);

-- ---------------------------------------------------------------- domains
CREATE TABLE IF NOT EXISTS domain (
  domain_id         TEXT PRIMARY KEY,
  slug              TEXT NOT NULL UNIQUE,
  label             TEXT NOT NULL,
  teacher_agent_id  TEXT NOT NULL UNIQUE,
  status            TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS concept (
  concept_id        TEXT PRIMARY KEY,
  domain_id         TEXT NOT NULL REFERENCES domain (domain_id),
  label             TEXT NOT NULL,
  description       TEXT NOT NULL,
  canonical_source_refs TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('canonical', 'proposed', 'deprecated')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS skill (
  skill_id          TEXT PRIMARY KEY,
  domain_id         TEXT NOT NULL REFERENCES domain (domain_id),
  label             TEXT NOT NULL,
  capability_aspects TEXT[] NOT NULL DEFAULT '{}',
  concept_ids       TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('canonical', 'proposed', 'deprecated')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);

-- ------------------------------------------------------------- curriculum
CREATE TABLE IF NOT EXISTS learning_unit (
  unit_id           TEXT PRIMARY KEY,
  domain_id         TEXT NOT NULL REFERENCES domain (domain_id),
  title             TEXT NOT NULL,
  objective         TEXT NOT NULL,
  skill_ids         TEXT[] NOT NULL DEFAULT '{}',
  concept_ids       TEXT[] NOT NULL DEFAULT '{}',
  target_capability NUMERIC(5, 4) NOT NULL,
  difficulty        TEXT NOT NULL CHECK (difficulty IN ('introductory', 'intermediate', 'advanced', 'expert')),
  expected_evidence TEXT[] NOT NULL,
  suggested_activities TEXT[] NOT NULL DEFAULT '{}',
  mastery_criteria  JSONB NOT NULL,
  review_policy     JSONB NOT NULL,
  exit_criteria     TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL DEFAULT 30,
  status            TEXT NOT NULL CHECK (status IN ('draft', 'published', 'retired')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);

-- Directed prerequisite graph (phase 02 §16). Cycles are rejected in the
-- application layer before insert; the unique key prevents duplicate edges.
CREATE TABLE IF NOT EXISTS prerequisite (
  prerequisite_id   TEXT PRIMARY KEY,
  from_unit_id      TEXT NOT NULL REFERENCES learning_unit (unit_id) ON DELETE CASCADE,
  to_unit_id        TEXT NOT NULL REFERENCES learning_unit (unit_id) ON DELETE CASCADE,
  strength          TEXT NOT NULL CHECK (strength IN ('hard', 'soft')),
  rationale         TEXT,
  UNIQUE (from_unit_id, to_unit_id)
);

CREATE TABLE IF NOT EXISTS learning_path (
  path_id           TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  goal_id           TEXT REFERENCES learning_goal (goal_id),
  version           INTEGER NOT NULL CHECK (version > 0),
  supersedes_path_id TEXT REFERENCES learning_path (path_id),
  status            TEXT NOT NULL CHECK (status IN ('active', 'completed', 'abandoned', 'superseded')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  provenance        JSONB NOT NULL,
  UNIQUE (learner_id, version)
);

CREATE UNIQUE INDEX IF NOT EXISTS learning_path_one_active_idx
  ON learning_path (learner_id) WHERE status = 'active';

CREATE TABLE IF NOT EXISTS learning_path_item (
  path_id           TEXT NOT NULL REFERENCES learning_path (path_id) ON DELETE CASCADE,
  unit_id           TEXT NOT NULL REFERENCES learning_unit (unit_id),
  sequence          INTEGER NOT NULL,
  state             TEXT NOT NULL CHECK (state IN ('pending', 'in_progress', 'completed', 'remediated', 'skipped')),
  mastery_achieved  NUMERIC(5, 4),
  evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
  scheduled_for     TIMESTAMPTZ,
  decision_ref      TEXT,
  PRIMARY KEY (path_id, unit_id)
);

CREATE TABLE IF NOT EXISTS learning_plan (
  plan_id           TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  path_id           TEXT NOT NULL REFERENCES learning_path (path_id),
  decision_ref      TEXT NOT NULL,
  pacing            JSONB NOT NULL,
  focus_skill_ids   TEXT[] NOT NULL DEFAULT '{}',
  -- Completed evidence survives replanning (phase 02 §18).
  preserved_evidence_refs TEXT[] NOT NULL DEFAULT '{}',
  replan_trigger    TEXT,
  status            TEXT NOT NULL CHECK (status IN ('active', 'replanned', 'completed', 'abandoned')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS learning_plan_one_active_idx
  ON learning_plan (learner_id) WHERE status = 'active';

COMMIT;
