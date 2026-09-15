/**
 * Canonical JSON and fingerprinting.
 *
 * Master §13 / §18 require idempotency keys and checkpoint comparison. Both
 * need a stable serialisation whose byte output does not depend on key order.
 */

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { readonly [key: string]: JsonValue };

export function stableStringify(value: JsonValue): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value) ?? 'null';
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  const parts = keys.map((key) => `${JSON.stringify(key)}:${stableStringify(value[key] as JsonValue)}`);
  return `{${parts.join(',')}}`;
}

/** FNV-1a 64-bit-ish digest, hex encoded. Non-cryptographic, stable, fast. */
export function fnv1a(input: string): string {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= BigInt(input.charCodeAt(index));
    hash = (hash * prime) & mask;
  }
  return hash.toString(16).padStart(16, '0');
}

export const fingerprint = (value: JsonValue): string => fnv1a(stableStringify(value));

/** Deterministic idempotency key for a (scope, payload) pair. */
export const idempotencyKey = (scope: string, payload: JsonValue): string =>
  `${scope}:${fingerprint(payload)}`;

export function parseJson<T>(raw: string): T | undefined {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}
