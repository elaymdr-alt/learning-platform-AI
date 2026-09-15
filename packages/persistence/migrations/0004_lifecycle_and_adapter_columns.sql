-- =====================================================================
-- learning-platform-ai — migration 0004
-- Data lifecycle log (phase 07 §17) plus the record-envelope columns the
-- contracts declare but migrations 0001–0003 did not create.
--
-- The lifecycle log is the one table that must survive erasure: an executed
-- archival or deletion is a fact, and the fact outlives the data it removed
-- (master §P9). Additive and reversible: every statement is IF NOT EXISTS.
-- =====================================================================

BEGIN;

-- ------------------------------------------------------- lifecycle log
CREATE TABLE IF NOT EXISTS data_lifecycle_action (
  action_id         TEXT PRIMARY KEY,
  learner_id        TEXT NOT NULL,
  action            TEXT NOT NULL CHECK (action IN ('archive', 'delete')),
  trigger           TEXT NOT NULL CHECK (trigger IN ('inactivity', 'erasure_request')),
  dry_run           BOOLEAN NOT NULL,
  policy_version    TEXT NOT NULL,
  -- Per-store counts removed by the action. Survives the erasure itself, so the
  -- action stays auditable after the data is gone.
  counts            JSONB NOT NULL DEFAULT '{}'::jsonb,
  executed_at       TIMESTAMPTZ NOT NULL,
  schema_version    TEXT NOT NULL,
  provenance        JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS data_lifecycle_action_learner_idx
  ON data_lifecycle_action (learner_id, executed_at DESC);

-- ------------------------------------------- record envelope alignment
-- `RecordMetaSchema` (phase 07 §6) declares an optional audit reference on every
-- persisted record. Migration 0001 created it only where it was first needed;
-- these statements complete the alignment so the persistence adapter can store
-- and return the full contract shape without dropping fields.
-- Found by the DDL-vs-mapping test (`postgres.test.ts`): the adapter wrote two
-- columns migrations 0001–0003 never created, which would have failed only
-- against a real database. `learning_path_item.domain_slug` is the unit's domain
-- denormalised onto the item (the path is read as one unit); evidence carries the
-- same `updated_at` envelope as every other mutable record.
ALTER TABLE learning_evidence     ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
ALTER TABLE learning_path_item    ADD COLUMN IF NOT EXISTS domain_slug TEXT;

ALTER TABLE learning_activity     ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE learning_path         ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE learning_path         ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
ALTER TABLE learning_plan         ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE workflow_instance     ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE question              ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE question_version      ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE educational_source    ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE agent_execution       ADD COLUMN IF NOT EXISTS audit_ref JSONB;
ALTER TABLE evaluation_result     ADD COLUMN IF NOT EXISTS audit_ref JSONB;

-- `workflow_step.error_code` and `output_ref` exist; checkpoints need nothing
-- extra. Nothing in this block changes an existing constraint or default.

COMMIT;
