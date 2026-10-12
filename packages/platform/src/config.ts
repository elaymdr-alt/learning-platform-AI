import { lpaError, ok, type Result } from '@lpa/shared-kernel';
import { z } from 'zod';

/**
 * Runtime configuration — phase 12 §16, phase 09 §19.
 *
 * Configuration is environment-specific and validated at startup: an invalid
 * production configuration must fail at boot, not on the first request that
 * happens to need the missing value.
 *
 * Cross-field guards encode the architectural, not merely syntactic, rules:
 *  - production must not use the in-memory persistence adapter
 *  - a non-memory adapter requires its connection string
 *  - `enforce` cost policy requires a budget to enforce
 *  - a real model provider requires a key, and the default is the free stub
 */

export const PlatformConfigSchema = z.object({
  env: z.enum(['local', 'development', 'staging', 'production']),
  api_port: z.number().int().positive().max(65535),
  log_level: z.enum(['debug', 'info', 'warn', 'error']),
  persistence_adapter: z.enum(['memory', 'postgres']),
  database_url: z.string().min(1).optional(),
  retrieval_adapter: z.enum(['memory', 'pgvector']),
  vector_store_url: z.string().min(1).optional(),
  model_provider: z.string().min(1),
  model_api_key: z.string().min(1).optional(),
  /** OpenAI-compatible endpoint (e.g. a local 9router) — required for any non-stub provider. */
  model_base_url: z.string().url().optional(),
  /** Model or router-combo name sent to that endpoint — required for any non-stub provider. */
  model_name: z.string().min(1).optional(),
  cost_policy_mode: z.enum(['observe', 'enforce']),
  monthly_budget_usd: z.number().nonnegative().optional(),
  trace_exporter: z.enum(['none', 'otlp']),
  otlp_endpoint: z.string().min(1).optional(),
  /** Data lifecycle policy (phase 07 §17); dry_run default keeps erasure explicit. */
  lifecycle_archive_after_days: z.number().int().positive(),
  lifecycle_delete_after_days: z.number().int().positive(),
  lifecycle_dry_run: z.boolean(),
  approvals_file: z.string().min(1).optional(),
  /** Legacy header control — phase 07 §17, phase 10 §16. */
  allow_legacy_header: z.boolean().optional(),
});

export type PlatformConfig = z.infer<typeof PlatformConfigSchema>;

export type RawEnvironment = Readonly<Record<string, string | undefined>>;

export const DEFAULT_MODEL_PROVIDER = 'stub';

export function loadConfig(raw: RawEnvironment): Result<PlatformConfig> {
  const parsed = PlatformConfigSchema.safeParse({
    env: raw['LPA_ENV'] ?? 'local',
    api_port: toNumber(raw['LPA_API_PORT'], 8080),
    log_level: raw['LPA_LOG_LEVEL'] ?? 'info',
    persistence_adapter: raw['LPA_PERSISTENCE_ADAPTER'] ?? 'memory',
    ...(raw['DATABASE_URL'] === undefined ? {} : { database_url: raw['DATABASE_URL'] }),
    retrieval_adapter: raw['LPA_RETRIEVAL_ADAPTER'] ?? 'memory',
    ...(raw['LPA_VECTOR_STORE_URL'] === undefined ? {} : { vector_store_url: raw['LPA_VECTOR_STORE_URL'] }),
    model_provider: raw['LPA_MODEL_PROVIDER'] ?? DEFAULT_MODEL_PROVIDER,
    ...(raw['LPA_MODEL_API_KEY'] === undefined ? {} : { model_api_key: raw['LPA_MODEL_API_KEY'] }),
    ...optionalText('model_base_url', raw['LPA_MODEL_BASE_URL']),
    ...optionalText('model_name', raw['LPA_MODEL_NAME']),
    cost_policy_mode: raw['LPA_COST_POLICY_MODE'] ?? 'observe',
    ...(raw['LPA_MONTHLY_BUDGET_USD'] === undefined
      ? {}
      : { monthly_budget_usd: toNumber(raw['LPA_MONTHLY_BUDGET_USD'], 0) }),
    trace_exporter: raw['LPA_TRACE_EXPORTER'] ?? 'none',
    ...(raw['LPA_OTLP_ENDPOINT'] === undefined ? {} : { otlp_endpoint: raw['LPA_OTLP_ENDPOINT'] }),
    lifecycle_archive_after_days: toNumber(raw['LPA_LIFECYCLE_ARCHIVE_AFTER_DAYS'], 365),
    lifecycle_delete_after_days: toNumber(raw['LPA_LIFECYCLE_DELETE_AFTER_DAYS'], 730),
    lifecycle_dry_run: (raw['LPA_LIFECYCLE_DRY_RUN'] ?? 'true') !== 'false',
    ...(raw['LPA_APPROVALS_FILE'] === undefined ? {} : { approvals_file: raw['LPA_APPROVALS_FILE'] }),
    ...(raw['LPA_ALLOW_LEGACY_HEADER'] === undefined
      ? {}
      : { allow_legacy_header: raw['LPA_ALLOW_LEGACY_HEADER'] === 'true' }),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: lpaError('VALIDATION_FAILED', 'invalid platform configuration', {
        retryable: false,
        details: { issues: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`) },
      }),
    };
  }

  const violations = crossFieldViolations(parsed.data);
  if (violations.length > 0) {
    return {
      ok: false,
      error: lpaError('VALIDATION_FAILED', 'platform configuration violates platform policy', {
        retryable: false,
        details: { violations },
      }),
    };
  }

  return ok(parsed.data);
}

function crossFieldViolations(config: PlatformConfig): string[] {
  const violations: string[] = [];

  if (config.persistence_adapter === 'postgres' && config.database_url === undefined) {
    violations.push('persistence_adapter=postgres requires DATABASE_URL');
  }
  if (config.env === 'production' && config.persistence_adapter === 'memory') {
    violations.push('the in-memory persistence adapter must not be used in production');
  }
  if (config.retrieval_adapter === 'pgvector' && config.vector_store_url === undefined) {
    violations.push('retrieval_adapter=pgvector requires LPA_VECTOR_STORE_URL');
  }
  if (config.cost_policy_mode === 'enforce' && config.monthly_budget_usd === undefined) {
    violations.push('cost_policy_mode=enforce requires LPA_MONTHLY_BUDGET_USD');
  }
  if (config.model_provider !== DEFAULT_MODEL_PROVIDER && config.model_api_key === undefined) {
    violations.push(`model_provider=${config.model_provider} requires LPA_MODEL_API_KEY`);
  }
  if (config.model_provider !== DEFAULT_MODEL_PROVIDER) {
    if (config.model_base_url === undefined) {
      violations.push(`model_provider=${config.model_provider} requires LPA_MODEL_BASE_URL`);
    }
    if (config.model_name === undefined) {
      violations.push(`model_provider=${config.model_provider} requires LPA_MODEL_NAME`);
    }
  }
  if (config.trace_exporter === 'otlp' && config.otlp_endpoint === undefined) {
    violations.push('trace_exporter=otlp requires LPA_OTLP_ENDPOINT');
  }
  if (config.lifecycle_delete_after_days <= config.lifecycle_archive_after_days) {
    violations.push('LPA_LIFECYCLE_DELETE_AFTER_DAYS must exceed LPA_LIFECYCLE_ARCHIVE_AFTER_DAYS');
  }
  // The legacy x-learner-id header is an unauthenticated bypass: it may be switched on
  // only for a purely local run (P0-1). Any shared environment must use bearer sessions.
  if (config.env !== 'local' && config.allow_legacy_header === true) {
    violations.push(
      `${config.env} must not allow legacy x-learner-id header bypass; unset LPA_ALLOW_LEGACY_HEADER (only LPA_ENV=local may enable it)`,
    );
  }

  return violations;
}

/** An env var that is unset or blank (`LPA_X=`) is "not provided", not an empty value. */
function optionalText<K extends string>(key: K, value: string | undefined): { [P in K]?: string } {
  if (value === undefined || value.trim() === '') return {};
  return { [key]: value.trim() } as { [P in K]?: string };
}

function toNumber(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

/** Redacts secrets so a config can be logged safely. */
export function redactConfig(config: PlatformConfig): Readonly<Record<string, unknown>> {
  return {
    ...config,
    model_api_key: config.model_api_key === undefined ? undefined : '[redacted]',
    database_url: config.database_url === undefined ? undefined : '[redacted]',
  };
}
