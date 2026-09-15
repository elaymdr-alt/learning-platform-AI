/**
 * Canonical error taxonomy.
 *
 * Phase 01 §8 / master §18: deterministic services own failure behaviour.
 * Every failure crossing a module boundary must be classified so that retry,
 * circuit-breaking and escalation policy can be applied without inspecting
 * provider-specific error shapes.
 */

export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'POLICY_VIOLATION'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'NOT_IMPLEMENTED'
  | 'TIMEOUT'
  | 'RATE_LIMITED'
  | 'PROVIDER_FAILURE'
  | 'CIRCUIT_OPEN'
  | 'DEAD_LETTERED';

export interface LpaError {
  readonly code: ErrorCode;
  readonly message: string;
  readonly retryable: boolean;
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface LpaErrorOptions {
  readonly retryable?: boolean;
  readonly details?: Readonly<Record<string, unknown>>;
}

const RETRYABLE_BY_DEFAULT: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  'TIMEOUT',
  'RATE_LIMITED',
  'PROVIDER_FAILURE',
]);

export function lpaError(
  code: ErrorCode,
  message: string,
  options: LpaErrorOptions = {},
): LpaError {
  const retryable = options.retryable ?? RETRYABLE_BY_DEFAULT.has(code);
  return options.details === undefined
    ? { code, message, retryable }
    : { code, message, retryable, details: options.details };
}

export const validationFailed = (
  message: string,
  details?: Readonly<Record<string, unknown>>,
): LpaError => lpaError('VALIDATION_FAILED', message, { details });

export const policyViolation = (
  message: string,
  details?: Readonly<Record<string, unknown>>,
): LpaError => lpaError('POLICY_VIOLATION', message, { details });

export const notFound = (what: string, id?: string): LpaError =>
  lpaError('NOT_FOUND', id === undefined ? `${what} not found` : `${what} not found: ${id}`);

export const notImplemented = (what: string): LpaError =>
  lpaError('NOT_IMPLEMENTED', `${what} is declared by contract but not implemented yet`, {
    retryable: false,
    details: { component: what },
  });

export const conflict = (
  message: string,
  details?: Readonly<Record<string, unknown>>,
): LpaError => lpaError('CONFLICT', message, { details });

/** Throwable wrapper for call sites that cannot return a Result. */
export class LpaException extends Error {
  public readonly error: LpaError;

  public constructor(error: LpaError) {
    super(`[${error.code}] ${error.message}`);
    this.name = 'LpaException';
    this.error = error;
  }
}
