/**
 * Stable identifier prefixes.
 *
 * Master §19: every canonical entity has a stable identifier. Prefixes keep
 * identifiers self-describing across events, logs and audit records, and let
 * contracts reject identifiers that belong to the wrong aggregate.
 */

export type IdPrefix =
  | 'usr' // user
  | 'lrn' // learner profile
  | 'dom' // educational domain
  | 'skl' // skill
  | 'cnc' // concept
  | 'prq' // prerequisite edge
  | 'unt' // learning unit
  | 'pth' // learning path
  | 'pln' // learning plan
  | 'act' // learning activity
  | 'dec' // learning decision
  | 'evd' // learning evidence
  | 'asm' // assessment
  | 'qst' // question
  | 'qvr' // question version
  | 'ans' // answer
  | 'src' // educational source
  | 'cnt' // content unit
  | 'wfl' // workflow instance
  | 'agn' // agent (definition or execution)
  | 'exc' // agent execution
  | 'evt' // domain event
  | 'evl' // evaluation result
  | 'prv' // provider decision
  | 'ses' // interaction session
  | 'ath' // auth session (distinct from 'ses' — that's an InteractionSession)
  | 'lca' // lifecycle action record
  | 'xpr' // experiment definition
  | 'xva' // experiment variant
  | 'xas' // experiment assignment
  | 'xob' // shadow observation (experiment comparison)
  | 'trc'; // trace

/**
 * Identifiers are `<prefix>_<token>` where the token starts alphanumeric and may
 * contain `.`, `-` and `:` so human-readable identifiers stay available
 * (for example `agn_teacher-python`, `dec_assess-0001`).
 */
export const idPattern = (prefix: IdPrefix): RegExp =>
  new RegExp(`^${prefix}_[A-Za-z0-9][A-Za-z0-9._:-]{2,}$`);

/**
 * Token entropy per prefix, in bytes. Ordinary identifiers only need to be
 * unguessable-as-a-sequence — 10 bytes (80 bits) — because they live in logs
 * and events, not in anyone's Authorization header. `ath` is the exception:
 * an auth session id is handed to the client as a bearer token (accounts
 * spec), so it carries 32 bytes = 256 bits (audit 4.1).
 */
const TOKEN_BYTES: Readonly<Partial<Record<IdPrefix, number>>> = { ath: 32 };
const DEFAULT_TOKEN_BYTES = 10;

/**
 * Generates a new identifier. Implementations are injected with randomness so
 * tests can be deterministic.
 */
export function newId(
  prefix: IdPrefix,
  randomHex: (bytes: number) => string = defaultRandomHex,
): string {
  return `${prefix}_${randomHex(TOKEN_BYTES[prefix] ?? DEFAULT_TOKEN_BYTES)}`;
}

function defaultRandomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(buffer);
  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Deterministic hex generator for tests and fixtures. */
export function sequenceRandomHex(seed = 0): (bytes: number) => string {
  let counter = seed;
  return (bytes: number): string => {
    let out = '';
    for (let i = 0; i < bytes; i += 1) {
      counter += 1;
      out += counter.toString(16).padStart(2, '0');
    }
    return out;
  };
}
