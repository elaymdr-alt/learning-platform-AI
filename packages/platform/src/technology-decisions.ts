import type { TechnologyDecision } from '@lpa/contracts';

/**
 * Technology decision record — phase 09 §18.
 *
 * Output contract consumed by phase 10 without re-opening approved architecture
 * constraints:
 *
 *   Architecture Requirement → Technology Decision → Approved / Rejected / Deferred
 *   → Implementation Input to Phase 10
 *
 * A technology choice is NOT a financial approval. Every paid or managed
 * dependency below is explicitly `deferred`: it stays unimplemented until the
 * user approves it (ADR-0006). The platform is fully runnable without any of
 * them because every adapter has a deterministic local implementation.
 */

const DECIDED_AT = '2026-09-15T00:00:00.000Z';

export const TECHNOLOGY_DECISIONS: readonly TechnologyDecision[] = [
  {
    decision_id: 'prv_language-runtime',
    capability: 'primary implementation language and runtime',
    selected_option: 'TypeScript on Node.js (ESM, strict)',
    provider: null,
    service: null,
    functional_reason:
      'Strong typing and schema validation across agent and API boundaries, one language for API, workers and domain logic, and native JSON/HTTP support for model integration',
    expected_usage: 'all services, workers and domain packages',
    cost_driver: 'none (open source runtime)',
    alternatives_considered: ['Python + FastAPI', 'Go', 'Java + Spring'],
    decision_status: 'approved',
    architecture_constraints: ['API-first', 'strong typing and schema validation', 'model-agnostic'],
    operational_constraints: ['single runtime to operate', 'container-friendly'],
    security_constraints: ['no dynamic code evaluation in domain logic'],
    cost_approval_status: 'approved',
    lock_in_considerations: 'low: standard HTTP/JSON boundaries; no vendor runtime services required',
    migration_path: 'domain packages are plain contracts; a Python service can consume the same JSON schemas',
    model_capability_class: null,
    interface_abstraction: 'ESM workspaces with explicit package boundaries',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_schema-validation',
    capability: 'runtime schema validation and contract enforcement',
    selected_option: 'Zod schemas in a dedicated contracts package',
    provider: null,
    service: null,
    functional_reason:
      'Phase 01 §6 and phase 08 §18 require validated inputs at every boundary; a single schema source also generates the TypeScript types',
    expected_usage: 'every module boundary, agent handoff and HTTP request',
    cost_driver: 'none (open source)',
    alternatives_considered: ['JSON Schema + Ajv', 'manual validation', 'class-validator'],
    decision_status: 'approved',
    architecture_constraints: ['explicit contracts', 'validated handoffs'],
    operational_constraints: ['validation cost is negligible relative to model latency'],
    security_constraints: ['reject unknown fields at trust boundaries'],
    cost_approval_status: 'approved',
    lock_in_considerations: 'low: schemas are declarative and portable',
    migration_path: 'JSON Schema can be emitted from the same definitions if a polyglot split is needed',
    model_capability_class: null,
    interface_abstraction: '@lpa/contracts',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_persistence-postgres',
    capability: 'canonical transactional persistence',
    selected_option: 'PostgreSQL (row-level canonical store, DDL in packages/persistence/migrations)',
    provider: 'self-hosted',
    service: 'PostgreSQL 16+',
    functional_reason:
      'Phase 07 requires transactional persistence, explicit constraints, append-only evidence/event logs and versioned snapshots; JSONB covers the flexible payloads',
    expected_usage: 'canonical learner state, evidence, decisions, plans, events, audit',
    cost_driver: 'compute and storage; zero licence cost when self-hosted',
    alternatives_considered: ['SQLite', 'MySQL', 'document store'],
    decision_status: 'approved',
    architecture_constraints: ['transactional persistence', 'stable cross-phase data contracts'],
    operational_constraints: ['requires an operational database to run'],
    security_constraints: ['encryption at rest', 'least-privilege database roles'],
    cost_approval_status: 'approved',
    lock_in_considerations: 'low-to-moderate: schema is plain SQL with no proprietary extensions except optional pgvector',
    migration_path: 'the in-memory adapter implements the same repository contract for local development',
    model_capability_class: null,
    interface_abstraction: '@lpa/persistence DataStore',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_vector-store',
    capability: 'semantic retrieval over educational content',
    selected_option: 'PostgreSQL with the pgvector extension (HNSW index)',
    provider: 'self-hosted',
    service: 'pgvector',
    functional_reason:
      'Master §11 requires semantic retrieval with metadata filtering and reranking; keeping vectors next to canonical data avoids a second consistency domain',
    expected_usage: 'teacher grounding, assessment source selection, citation lookup',
    cost_driver: 'embedding generation and index storage',
    alternatives_considered: ['managed vector database', 'keyword-only retrieval', 'in-process index'],
    decision_status: 'deferred',
    architecture_constraints: ['retrieval is an evidence provider only', 'no vector similarity as the learner model'],
    operational_constraints: ['requires database privileges to create the extension'],
    security_constraints: ['retrieval access control per learner'],
    cost_approval_status: 'deferred',
    lock_in_considerations: 'moderate: embeddings are provider-specific; dimension and model version are recorded per row',
    migration_path: 'keyword retrieval is implemented and works without any vector store (see @lpa/knowledge-retrieval)',
    model_capability_class: null,
    interface_abstraction: '@lpa/knowledge-retrieval RetrievalProvider',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_model-provider',
    capability: 'LLM and embedding inference',
    selected_option:
      'OpenAI-compatible chat endpoint served by a local 9router in front of free-tier models; the deterministic stub gateway remains the default',
    provider: '9router',
    service: 'local OpenAI-compatible proxy (combo "learning")',
    functional_reason:
      'Master §P10 forbids coupling the business architecture to one vendor. Agents request a capability class; the gateway maps it to a provider. A router that speaks the OpenAI chat format lets the owner swap and reorder models, with fallback, without any code change',
    expected_usage: 'teaching, generation, answer interpretation, diagnostic reasoning',
    cost_driver:
      'zero while the router combo contains only free-tier models; any paid model added to the combo is a new cost decision, constrained by cost policy',
    alternatives_considered: ['self-hosted open weights', 'single managed vendor', 'no model at all'],
    decision_status: 'approved',
    architecture_constraints: ['capability-class routing', 'declared fallback per agent'],
    operational_constraints: ['rate limits and latency are provider properties, not architecture'],
    security_constraints: [
      'no learner data beyond the minimum required context; prompt-injection defences at the boundary',
      'free-tier models may retain prompts: no real learner personal data until the combo is restricted to non-retaining models',
    ],
    cost_approval_status: 'approved',
    lock_in_considerations: 'kept low by the capability-class abstraction and the OpenAI-compatible wire format',
    migration_path: 'point LPA_MODEL_BASE_URL at another OpenAI-compatible endpoint; no domain code changes',
    model_capability_class: 'balanced',
    interface_abstraction: '@lpa/agent-runtime ModelGateway',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_speech-synthesis',
    capability: 'lesson narration (text-to-speech), generated offline',
    selected_option:
      'Gemini text-to-speech through Google AI Studio (free tier), run only by a local script that writes audio files to disk; the browser voice stays as the fallback',
    provider: 'google-ai-studio',
    service: 'gemini-2.5-flash-preview-tts via generateContent',
    functional_reason:
      'The browser voice depends on a Persian voice being installed. Pre-generated narration plays instantly, offline, with one consistent voice for every lesson',
    expected_usage: 'one-off batch generation of lesson narration (scripts/academy/generate-audio.mts); never on a learner request path',
    cost_driver: 'zero on the AI Studio free tier; moving to the paid tier is a new cost decision',
    alternatives_considered: ['browser speechSynthesis only', 'a paid cloud TTS', 'a local open-weights TTS'],
    decision_status: 'approved',
    architecture_constraints: ['generation is a script, not a runtime dependency', 'the app plays files from disk and works without the key'],
    operational_constraints: ['free-tier rate and daily limits: the script is resumable and skips finished files'],
    security_constraints: ['GEMINI_API_KEY lives only in the git-ignored .env', 'only public lesson text is sent, never learner data'],
    cost_approval_status: 'approved',
    lock_in_considerations: 'low: the audio is plain files and the player falls back to the browser voice',
    migration_path: 'regenerate with another TTS by changing the script; the manifest and files keep their format',
    model_capability_class: null,
    interface_abstraction: 'scripts/academy/generate-audio.mts + /academy/audio manifest',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_observability-otlp',
    capability: 'distributed tracing and telemetry export',
    selected_option: 'OpenTelemetry-compatible spans with an in-memory exporter by default',
    provider: null,
    service: 'OTLP collector (optional)',
    functional_reason:
      'Master §16 requires trace/agent/model/tool/retrieval correlation; OpenTelemetry keeps the export vendor-neutral',
    expected_usage: 'every workflow, agent execution and model invocation',
    cost_driver: 'managed observability pricing if a hosted backend is chosen',
    alternatives_considered: ['vendor-specific SDK', 'logs only'],
    decision_status: 'deferred',
    architecture_constraints: ['telemetry fields are part of the contract, not the exporter'],
    operational_constraints: ['collector availability must not block request paths'],
    security_constraints: ['telemetry must not carry learner content beyond identifiers'],
    cost_approval_status: 'deferred',
    lock_in_considerations: 'low: the internal span shape is OpenTelemetry-shaped',
    migration_path: 'swap the exporter in @lpa/observability; call sites are unchanged',
    model_capability_class: null,
    interface_abstraction: '@lpa/observability Tracer',
    decided_at: DECIDED_AT,
  },
  {
    decision_id: 'prv_workflow-runtime',
    capability: 'durable workflow execution',
    selected_option: 'in-process durable workflow engine on the canonical event store',
    provider: null,
    service: 'PostgreSQL-backed outbox and workflow tables',
    functional_reason:
      'Phase 06 requires checkpointed, idempotent, resumable workflows; a dedicated orchestrator is only justified once scale demands it (master §P4)',
    expected_usage: 'assessment, planning, evidence capture, retention sweeps, evaluation runs',
    cost_driver: 'none beyond the database',
    alternatives_considered: ['managed workflow service', 'queue + workers', 'event-sourced saga'],
    decision_status: 'deferred',
    architecture_constraints: ['lowest necessary orchestration complexity', 'no orphan events'],
    operational_constraints: ['recovery sweeper resumes incomplete workflows after deployment'],
    security_constraints: ['workflow state is tenant-isolated'],
    cost_approval_status: 'deferred',
    lock_in_considerations: 'low: workflow definitions are declarative data',
    migration_path: '@lpa/orchestration workflow definitions and handlers are transport-independent',
    model_capability_class: null,
    interface_abstraction: '@lpa/orchestration WorkflowEngine',
    decided_at: DECIDED_AT,
  },
];

export function technologyDecision(decisionId: string): TechnologyDecision | undefined {
  return TECHNOLOGY_DECISIONS.find((decision) => decision.decision_id === decisionId);
}

/** Paid or managed dependencies that are still awaiting explicit approval. */
export function deferredDependencies(): readonly TechnologyDecision[] {
  return TECHNOLOGY_DECISIONS.filter(
    (decision) => decision.decision_status === 'deferred' || decision.cost_approval_status === 'deferred',
  );
}
