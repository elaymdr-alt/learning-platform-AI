# Operations runbook (phase 12)

## Environments

| Environment | Persistence | Model provider | Purpose |
|---|---|---|---|
| local | memory, or postgres (approved and activated — local PostgreSQL 16 via Docker, container `lpa-postgres`, port `5532`) | stub | development, tests, evaluation runs |
| development | memory or postgres (approved; same local PostgreSQL 16 Docker setup as `local` today — no separate development database provisioned yet) | stub | shared integration work |
| staging | postgres (approved; not yet provisioned) | approved provider | release candidate validation |
| production | postgres (approved; not yet provisioned) | approved provider | learner-facing |

Configuration is environment-specific and validated at boot
(`packages/platform/src/config.ts`). Production cannot start on the in-memory
adapter, and `enforce` cost policy cannot start without a budget — both are boot
failures, not runtime surprises.

## Running locally

```bash
npm install
npm run verify            # typecheck + 301 tests
npm run start:api         # API on http://127.0.0.1:8080 (LPA_API_PORT)
npm run jobs:once         # run the worker jobs once and exit
```

Verify the loop by hand:

```bash
curl -s localhost:8080/health
curl -s localhost:8080/v1/domains | head -c 200
```

Learner-scoped routes accept either an `Authorization: Bearer <session-token>` from
`/v1/auth/login`, or the legacy `x-learner-id` header naming the learner it acts for,
rejecting any mismatch. The header path was extended, not replaced, by the session
mechanism: it remains a fully-privileged, unauthenticated bypass — anyone who knows
or guesses a `learner_id` can act as that learner via the header alone, no session
required. See Known operational gaps.

## Streaming

`POST /v1/learners/{id}/next-action/stream` returns `text/event-stream` frames in
this order: `session`, `stage`, `stage`, `result`, `done`.

- Partial output is never canonical learner state.
- A client disconnect cancels the session (`finalization_status: discarded`).
- A replayed request is claimed once; a second finalization is discarded rather than
  persisted twice.

## Target SLOs (not yet measured — no deployed environment)

| Indicator | Target | Source of truth |
|---|---|---|
| API availability | 99.5% monthly | `@lpa/observability` spans |
| Decision latency (p95) | < 400 ms | `decide_next_action` workflow spans |
| Workflow completion rate | > 99% excluding dead-letters | `workflow_instance.completion_status` |
| Dead-letter rate | < 0.5% of workflow starts | `dead_letter_reason` |
| Assessment completion rate | > 95% of started assessments | `assessment.status` |
| Agent/model degradation rate | recorded, no target until a provider is approved | `ModelInvocationRecord.degraded` |
| Cost per learning session | within the approved budget policy | `CostRecord` by `learning_session` |

Alerting must be derived from the telemetry fields in master §16 and must never
carry learner content — identifiers only.

## Recovery

- **Interrupted workflow.** The `workflow_recovery` worker job runs the sweeper over
  `workflows.listIncomplete()`: an instance touched inside the 5-minute grace window is
  left alone, a stale one is resumed from its last checkpoint (skipping completed steps
  by idempotency key), and one incomplete for more than 24 hours is dead-lettered with
  the reason recorded. The sweep is idempotent — recovered instances leave the
  incomplete index. Without a resume capability wired into the process it runs in
  **report-only** mode rather than dead-lettering recoverable work.
- **Dead-lettered workflow.** Non-retryable and requires operator action; the reason
  is stored on the instance and returned as a `DEAD_LETTERED` error.
- **Event delivery failure.** Subscriber failures are recorded in the dead-letter
  queue and never roll back the state change that already happened.
- **Unapproved spend.** `ProviderRegistry` refuses non-approved providers; the
  registry and configuration fail loudly rather than spending silently.

## Backup and restore

Not implemented. The target design follows from phase 07: snapshots, evidence and
events are append-only, so point-in-time recovery plus a rebuild of projections is
sufficient. This is untested and must be rehearsed before real learner data exists.

## Incident classes to plan for

1. Model provider outage → agents degrade to deterministic responses; teaching
   quality drops visibly rather than the request failing.
2. Retrieval unavailable → evidence-gathering paths continue without citations;
   source-grounded claims must be withheld.
3. Database failover → workflow resume after the store is reachable again.
4. Cost threshold breach in `enforce` mode → escalation path recorded in
   `CostPolicy.escalation_conditions`.
5. Prompt-injection attempt through learner content → guardrail `source_grounding`
   escalates; the runtime records the refusal as an `AgentExecution`.

## Data lifecycle (phase 07 §17)

The `data_lifecycle_scan` worker job runs the retention policy daily:

1. A learner inactive for `LPA_LIFECYCLE_ARCHIVE_AFTER_DAYS` (default 365) gets an
   archival closing snapshot (`status: archived`). Idempotent: the second run is a
   no-op.
2. A learner archived for `LPA_LIFECYCLE_DELETE_AFTER_DAYS` (default 730, and it
   must exceed the archival window — validated at boot) is erased: evidence, events,
   decisions, activities, paths, plans, agent executions, workflows and every state
   snapshot.
3. Every executed action is appended to the lifecycle log and emitted as
   `LearnerArchived` / `LearnerDataErased`, so an erasure remains auditable after
   the data is gone.

`LPA_LIFECYCLE_DRY_RUN=true` (the default) reports candidates without writing.
Erasure is only enabled by setting it to `false` explicitly.

The same policy runs against either adapter: `DataStore.purgeLearner(learnerId)` is a
contract both the in-memory store and the PostgreSQL adapter implement. Erasure covers
the identity tables this plan activated, with sibling-aware semantics:

- `learner_profile` (the row addressed by `learner_id`) is always deleted;
- `app_user`, `user_credential` and `auth_session` are deleted only when the erased
  profile was the account's last — an account that still owns another learner profile
  keeps its login, password hash and live sessions (learner-scoped erasure, ADR-0009);
- the owner account is resolved from the profile's own `user_id`. An earlier revision
  compared `user_id` against the `lrn_…` learner id, matched no rows and silently
  left every identity table in place. The regression tests pin the behaviour:
  `in-memory-accounts.test.ts` and `postgres-accounts.test.ts` (three cases each, the
  latter against a fake SQL client) plus a full `data_lifecycle_scan` in
  `jobs.test.ts` asserting all four identity tables are gone.

## Experimentation (phase 13 §16, ADR-0010)

No experiment is registered at boot, so every decision runs on the baseline policy.
Registering one is a composition-root act (there is no HTTP route for it yet), and
while an experiment is `running`:

- each decision for a learner is routed onto that learner's variant policy version,
  recorded once per (experiment, learner) — a learner never switches variant mid-run;
- if the experiment declares a `shadow_policy_version`, the candidate is evaluated
  against the *same* state and context as the decision that was served, and the
  comparison is recorded. The learner never sees the shadow result;
- pausing the experiment (`status: 'paused'`) returns every learner to the baseline
  policy immediately, which is the stop button;
- `ExperimentationService.report(experimentId)` reports divergence rate, priority
  movement and per-variant sample adequacy; `ready_for_decision` stays false until
  every variant meets `min_sample_per_variant`, so a thin sample cannot be read as a
  result.

Promoting a winning variant is a governance act — register and activate the policy
version (`@lpa/governance`) — not something the router does by itself.

## Admitting PostgreSQL (ADR-0006)

The adapter is written and tested (`packages/persistence/src/postgres.ts`,
`postgres.test.ts`): row mappings round-trip, snapshots and evidence are insert-only,
and `purgeLearner` deletes the learning-domain rows it targets (evidence, events,
decisions, activities, paths, plans, agent executions, workflows, state snapshots)
as well as the identity tables this plan activated — `learner_profile` always, and
`app_user`/`user_credential`/`auth_session` when it was the account's last profile
(see the data-lifecycle section above and Known operational gaps).

The adapter's mappings and the DDL are checked against each other statically (the
DDL-vs-mapping case in `postgres.test.ts`): the check found two columns the adapter
wrote that no migration created, and migration `0004` now declares them.

`prv_persistence-postgres` is now `approved` (`packages/platform/src/technology-decisions.ts`:
`decision_status` and `cost_approval_status` both `approved`; see
`docs/governance/technology-approvals.md` for the recorded approval artefact). Admission
still requires two independent governance acts, both now satisfied for local
development:

1. The static flip above, plus an approval artefact (decision id, approver, timestamp,
   rationale) supplied to `createPostgresDataStore` — normally via
   `LPA_APPROVALS_FILE` (default `./config/approvals.json`, git-ignored operational
   data, loaded by `apps/api`/`apps/worker`'s composition root). A malformed or
   unknown artefact is refused as `VALIDATION_FAILED` / `NOT_FOUND` before the gate is
   even consulted.
2. With both satisfied, `LPA_PERSISTENCE_ADAPTER=postgres` now boots successfully.
   The adapter takes a `SqlClient` port; `createPgSqlClient` (`packages/persistence/src/pg-client.ts`)
   binds the real `pg` driver. Locally this points at `lpa-postgres`
   (Docker, PostgreSQL 16, port `5532`, `DATABASE_URL` in `.env.example`), with
   migrations `0001–0005` applied and signup/login verified end-to-end against it.
3. What remains before a database carries real learner data: staging/production
   provisioning (no database exists in those environments yet), and rehearsing
   backup/restore.

## Model provider (ADR-0011)

- `LPA_MODEL_PROVIDER=stub` (default) needs nothing. `openai-compatible` needs
  `LPA_MODEL_BASE_URL`, `LPA_MODEL_API_KEY`, `LPA_MODEL_NAME` and a `prv_model-provider` entry in
  `LPA_APPROVALS_FILE`; without the entry the API refuses to boot with `NOT_IMPLEMENTED`.
- Local development puts these in a git-ignored `.env`; `apps/api` and `apps/worker` load it at
  startup, and real environment variables override it.
- Fallback order and model choice live in the 9router combo. If the router is down the call fails
  with `PROVIDER_FAILURE`; agents that declared a deterministic fallback degrade, the rest fail.
- Free-tier models may retain prompts: send no real learner personal data until the combo is
  restricted to non-retaining models.

## Known operational gaps

- No deployed environment, so every SLO above is a target, not a measurement.
- No dashboards or alert rules.
- No scheduler for `apps/worker` beyond an interval loop.
- No soak testing against a deployed environment: the read and write paths have
  in-process concurrency tests only.
- No staging/production database: the PostgreSQL adapter now runs against a real `pg`
  client locally (`lpa-postgres`), with signup/login verified end-to-end, but
  `purgeLearner` and `withTx` atomicity have only been observed there, not in a
  deployed environment.
- No experiment has been registered against live traffic; experimentation is tested
  in-process only.
- Closed 2026-10-08 (Tasks 3.1–3.3): erasure (`purgeLearner`, both adapters) now
  deletes `learner_profile` unconditionally and `app_user`/`user_credential`/
  `auth_session` when it was the account's last profile, after resolving the owner
  from the profile's own `user_id` (the original code compared `user_id` against the
  `lrn_…` learner id, matched nothing and left every identity row behind). Behaviour
  and regression tests are described under the data-lifecycle section above. What is
  still open is exposure, not behaviour: identity-row deletion has only been
  exercised against a fake SQL client and the in-memory adapter, never a deployed
  database — see the staging/production gap above.
- The legacy `x-learner-id` header is a fully-privileged, unauthenticated bypass of the
  session-based auth, kept only for local development and the existing API tests. It is
  off by default; `LPA_ALLOW_LEGACY_HEADER=true` turns it on, and config validation
  (`packages/platform/src/config.ts`) refuses to boot any `LPA_ENV` other than `local`
  with it enabled (tightened 2026-10-12 from production-only; covered by
  `platform.test.ts`). Do not set it outside a local run.
- Accepted risk, logged 2026-10-08 (Task 4.2): signup enumerates emails. A duplicate
  address on `POST /v1/auth/signup` answers `CONFLICT` naming the email, so anyone can
  probe which addresses have accounts. It stays this way deliberately: the non-leaking
  answer ("if this email weren't registered, a confirmation email would have been
  sent") only works if real confirmation email is sent, and there is no email provider
  anywhere in this codebase — adding one is a separate infrastructure/financial
  decision. Returning a generic success without sending anything would silently
  swallow legitimate duplicate signups, which is worse than the leak. Closing this
  gap means adding transactional email first, then answering every signup with the
  same generic response. The same reasoning is recorded as a comment at the `CONFLICT`
  return in `packages/accounts/src/auth-service.ts` (`signup`).
