-- =====================================================================
-- learning-platform-ai — migration 0003
-- Assessment pipeline, knowledge/retrieval, agent runtime telemetry,
-- evaluation, cost observability and governance records.
--
-- The vector extension is REQUIRED for the retrieval adapter and is gated by
-- ADR-0006 (no paid or managed dependency is approved by default). Retrieval
-- output is evidence-only: nothing in this file is canonical learner state.
-- =====================================================================

BEGIN;

-- --------------------------------------------------------------- knowledge
CREATE TABLE IF NOT EXISTS educational_source (
  source_id         TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  domain_slug       TEXT NOT NULL,
  authority         TEXT NOT NULL CHECK (authority IN ('primary_reference', 'curated_course', 'academic_paper', 'community', 'internal')),
  uri               TEXT,
  version_label     TEXT NOT NULL,
  language          TEXT NOT NULL DEFAULT 'en',
  license           TEXT,
  ingested_at       TIMESTAMPTZ NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('registered', 'ingesting', 'indexed', 'failed', 'retired')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS content_unit (
  content_unit_id   TEXT PRIMARY KEY,
  source_id         TEXT NOT NULL REFERENCES educational_source (source_id) ON DELETE CASCADE,
  domain_slug       TEXT NOT NULL,
  heading           TEXT NOT NULL,
  body_ref          TEXT NOT NULL,
  concept_ids       TEXT[] NOT NULL DEFAULT '{}',
  skill_ids         TEXT[] NOT NULL DEFAULT '{}',
  chunk_index       INTEGER NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('indexed', 'stale', 'removed')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL,
  UNIQUE (source_id, chunk_index)
);

-- --------------------------------------------------------------- assessment
CREATE TABLE IF NOT EXISTS assessment_blueprint (
  blueprint_id      TEXT PRIMARY KEY,
  domain_slug       TEXT NOT NULL,
  objectives        JSONB NOT NULL,
  target_levels     TEXT[] NOT NULL,
  item_count        INTEGER NOT NULL CHECK (item_count > 0),
  difficulty_distribution JSONB NOT NULL,
  time_limit_minutes INTEGER,
  source_refs       TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('draft', 'validated', 'retired')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS question (
  question_id       TEXT PRIMARY KEY,
  domain_slug       TEXT NOT NULL,
  objective_id      TEXT NOT NULL,
  capability_level  TEXT NOT NULL CHECK (capability_level IN ('memorization', 'understanding', 'application', 'problem_solving', 'practical_ability')),
  format            TEXT NOT NULL,
  current_version_id TEXT NOT NULL,
  source_refs       TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('draft', 'validated', 'retired', 'quarantined')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

-- Question versions are immutable: editing a question creates a new version so
-- historical assessment interpretation is never silently altered (master §23).
CREATE TABLE IF NOT EXISTS question_version (
  version_id        TEXT PRIMARY KEY,
  question_id       TEXT NOT NULL REFERENCES question (question_id) ON DELETE CASCADE,
  version           INTEGER NOT NULL CHECK (version > 0),
  prompt            TEXT NOT NULL,
  expected_answer   TEXT NOT NULL,
  rubric            TEXT[] NOT NULL DEFAULT '{}',
  difficulty        NUMERIC(5, 4) NOT NULL,
  discrimination    NUMERIC(5, 4),
  generated_by      TEXT NOT NULL CHECK (generated_by IN ('model', 'human', 'import')),
  validation_status TEXT NOT NULL CHECK (validation_status IN ('pending', 'accepted', 'rejected', 'needs_review')),
  validation_notes  TEXT[] NOT NULL DEFAULT '{}',
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  provenance        JSONB NOT NULL,
  UNIQUE (question_id, version)
);

CREATE TABLE IF NOT EXISTS assessment (
  assessment_id     TEXT PRIMARY KEY,
  blueprint_id      TEXT NOT NULL REFERENCES assessment_blueprint (blueprint_id),
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  domain_slug       TEXT NOT NULL,
  raw_score         NUMERIC(10, 4) NOT NULL DEFAULT 0,
  normalised_score  NUMERIC(5, 4) NOT NULL DEFAULT 0 CHECK (normalised_score BETWEEN 0 AND 1),
  capability_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at      TIMESTAMPTZ,
  evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('completed', 'invalidated', 'abandoned')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL,
  audit_ref         JSONB
);

CREATE TABLE IF NOT EXISTS answer (
  answer_id         TEXT PRIMARY KEY,
  assessment_id     TEXT NOT NULL REFERENCES assessment (assessment_id) ON DELETE CASCADE,
  question_version_id TEXT NOT NULL REFERENCES question_version (version_id),
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  response          TEXT NOT NULL,
  submitted_at      TIMESTAMPTZ NOT NULL,
  duration_seconds  INTEGER,
  status            TEXT NOT NULL CHECK (status IN ('submitted', 'analysed', 'invalidated')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

-- Deterministic scoring output. Formula version is stored so a historical score
-- can always be reproduced (master §23 governance).
CREATE TABLE IF NOT EXISTS scoring_result (
  answer_id         TEXT NOT NULL REFERENCES answer (answer_id) ON DELETE CASCADE,
  score             NUMERIC(5, 4) NOT NULL CHECK (score BETWEEN 0 AND 1),
  max_score         NUMERIC(10, 4) NOT NULL DEFAULT 1,
  correctness       TEXT NOT NULL CHECK (correctness IN ('correct', 'partially_correct', 'incorrect')),
  capability_level  TEXT NOT NULL,
  rubric_hits       TEXT[] NOT NULL DEFAULT '{}',
  scoring_formula_version TEXT NOT NULL,
  deterministic     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (answer_id)
);

CREATE TABLE IF NOT EXISTS diagnostic_result (
  diagnostic_id     TEXT NOT NULL,
  assessment_id     TEXT NOT NULL REFERENCES assessment (assessment_id) ON DELETE CASCADE,
  learner_id        TEXT NOT NULL REFERENCES learner_profile (learner_id) ON DELETE CASCADE,
  findings          JSONB NOT NULL,
  proposed_state_updates JSONB NOT NULL DEFAULT '[]'::jsonb,
  requires_evidence BOOLEAN NOT NULL DEFAULT FALSE,
  status            TEXT NOT NULL CHECK (status IN ('proposed', 'committed', 'rejected')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL,
  PRIMARY KEY (diagnostic_id)
);

-- ----------------------------------------------------------- agent runtime
CREATE TABLE IF NOT EXISTS agent_definition (
  agent_id          TEXT NOT NULL,
  agent_version     TEXT NOT NULL,
  mission           TEXT NOT NULL,
  domain_scope      TEXT[] NOT NULL,
  input_schema_version TEXT NOT NULL,
  output_schema_version TEXT NOT NULL,
  tools             TEXT[] NOT NULL DEFAULT '{}',
  permissions       TEXT[] NOT NULL,
  model_policy      JSONB NOT NULL,
  guardrails        JSONB NOT NULL DEFAULT '[]'::jsonb,
  memory_policy     JSONB NOT NULL,
  failure_behavior  JSONB NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('active', 'shadow', 'deprecated', 'disabled')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL,
  PRIMARY KEY (agent_id, agent_version)
);

CREATE TABLE IF NOT EXISTS agent_execution (
  execution_id      TEXT PRIMARY KEY,
  agent_id          TEXT NOT NULL,
  agent_version     TEXT NOT NULL,
  trace_id          TEXT NOT NULL,
  workflow_id       TEXT,
  handoff_ref       TEXT,
  learner_id        TEXT,
  input_fingerprint TEXT NOT NULL,
  output_fingerprint TEXT,
  tool_invocations  JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_invocations JSONB NOT NULL DEFAULT '[]'::jsonb,
  retries           INTEGER NOT NULL DEFAULT 0,
  latency_ms        NUMERIC(12, 2) NOT NULL DEFAULT 0,
  outcome           TEXT NOT NULL CHECK (outcome IN ('success', 'invalid_output', 'failed', 'escalated', 'denied')),
  error_code        TEXT,
  status            TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed', 'escalated')),
  schema_version    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ,
  provenance        JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS agent_execution_trace_idx ON agent_execution (trace_id, created_at);

-- ------------------------------------------------------------- evaluation
CREATE TABLE IF NOT EXISTS evaluation_dataset (
  dataset_id        TEXT NOT NULL,
  version           TEXT NOT NULL,
  evaluator_kind    TEXT NOT NULL,
  provenance_ref    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dataset_id, version)
);

CREATE TABLE IF NOT EXISTS evaluation_case (
  dataset_id        TEXT NOT NULL,
  dataset_version   TEXT NOT NULL,
  case_id           TEXT NOT NULL,
  evaluator_kind    TEXT NOT NULL,
  input             JSONB NOT NULL,
  expected          JSONB NOT NULL,
  tags              TEXT[] NOT NULL DEFAULT '{}',
  adversarial       BOOLEAN NOT NULL DEFAULT FALSE,
  notes             TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (dataset_id, dataset_version, case_id),
  FOREIGN KEY (dataset_id, dataset_version) REFERENCES evaluation_dataset (dataset_id, version) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS evaluation_result (
  result_id         TEXT PRIMARY KEY,
  dataset_id        TEXT NOT NULL,
  dataset_version   TEXT NOT NULL,
  evaluator_kind    TEXT NOT NULL,
  evaluator_version TEXT NOT NULL,
  subject_ref       TEXT NOT NULL,
  metrics           JSONB NOT NULL,
  passed            BOOLEAN NOT NULL,
  failed_case_ids   TEXT[] NOT NULL DEFAULT '{}',
  duration_ms       NUMERIC(12, 2) NOT NULL DEFAULT 0,
  trace_id          TEXT,
  ran_at            TIMESTAMPTZ NOT NULL
);

-- Release gates: recorded decisions, never recomputed from scratch.
CREATE TABLE IF NOT EXISTS release_gate_decision (
  gate_id           TEXT NOT NULL,
  decided_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  decision          TEXT NOT NULL CHECK (decision IN ('pass', 'fail')),
  blocking_failures TEXT[] NOT NULL DEFAULT '{}',
  evaluated_result_ids TEXT[] NOT NULL DEFAULT '{}',
  policy_version    TEXT NOT NULL,
  PRIMARY KEY (gate_id, decided_at)
);

-- ------------------------------------------------------- cost & governance
CREATE TABLE IF NOT EXISTS cost_record (
  record_id         TEXT PRIMARY KEY,
  dimension         TEXT NOT NULL,
  dimension_value   TEXT NOT NULL,
  provider          TEXT NOT NULL,
  service           TEXT NOT NULL,
  units             NUMERIC(20, 4) NOT NULL,
  unit_name         TEXT NOT NULL,
  cost_usd          NUMERIC(12, 6),
  cost_known        BOOLEAN NOT NULL,
  trace_id          TEXT,
  workflow_id       TEXT,
  agent_id          TEXT,
  occurred_at       TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS cost_record_dimension_idx ON cost_record (dimension, dimension_value, occurred_at DESC);

CREATE TABLE IF NOT EXISTS technology_decision (
  decision_id       TEXT PRIMARY KEY,
  capability        TEXT NOT NULL,
  selected_option   TEXT NOT NULL,
  provider          TEXT,
  service           TEXT,
  functional_reason TEXT NOT NULL,
  expected_usage    TEXT NOT NULL,
  cost_driver       TEXT NOT NULL,
  alternatives      TEXT[] NOT NULL DEFAULT '{}',
  decision_status   TEXT NOT NULL,
  cost_approval_status TEXT NOT NULL,
  model_capability_class TEXT,
  interface_abstraction TEXT,
  lock_in_considerations TEXT NOT NULL,
  migration_path    TEXT NOT NULL,
  decided_at        TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS adr (
  adr_id            TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  problem           TEXT NOT NULL,
  context           TEXT NOT NULL,
  options           TEXT[] NOT NULL,
  trade_offs        TEXT[] NOT NULL,
  decision          TEXT NOT NULL,
  consequences      TEXT[] NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('approved', 'proposed', 'superseded', 'rejected')),
  decided_on        DATE NOT NULL,
  superseded_by     TEXT
);

CREATE TABLE IF NOT EXISTS versioned_artefact (
  artefact_type     TEXT NOT NULL,
  artefact_id       TEXT NOT NULL,
  version           TEXT NOT NULL,
  content_fingerprint TEXT NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('active', 'shadow', 'deprecated', 'rolled_back')),
  supersedes_version TEXT,
  registered_by     TEXT NOT NULL,
  registered_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes             TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (artefact_type, artefact_id, version)
);

CREATE UNIQUE INDEX IF NOT EXISTS versioned_artefact_single_active_idx
  ON versioned_artefact (artefact_type, artefact_id) WHERE status = 'active';

COMMIT;

-- =====================================================================
-- Vector retrieval (optional retention; enable once the retrieval adapter and
-- its financial approval are in place). Kept in a separate, reversible block
-- because `CREATE EXTENSION` requires elevated database privileges.
-- =====================================================================
-- CREATE EXTENSION IF NOT EXISTS vector;
-- CREATE TABLE IF NOT EXISTS content_unit_embedding (
--   content_unit_id TEXT PRIMARY KEY REFERENCES content_unit (content_unit_id) ON DELETE CASCADE,
--   model_ref       TEXT NOT NULL,
--   dimensions      INTEGER NOT NULL,
--   embedding       vector(1536) NOT NULL,
--   updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
-- );
-- CREATE INDEX IF NOT EXISTS content_unit_embedding_hnsw_idx
--   ON content_unit_embedding USING hnsw (embedding vector_cosine_ops);
