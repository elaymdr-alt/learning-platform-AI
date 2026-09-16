import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  type BinaryLike,
  type ScryptOptions,
} from 'node:crypto';
import { promisify } from 'node:util';

/**
 * Password hashing — `node:crypto` `scrypt` (Global Constraints in the plan
 * this file implements: OWASP-acceptable, no native-binary dependency).
 *
 * Format: `scrypt$<salt-hex>$<hash-hex>`. Parameters (N=16384, r=8, p=1,
 * 64-byte key) are fixed constants, not stored per-hash — acceptable because
 * this codebase controls both write and read paths and has no legacy hashes
 * to support with different parameters.
 *
 * `scrypt` is overloaded (a 4-arg form without options and a 5-arg form
 * with options); `promisify` infers from the last-declared overload, which
 * is the 4-arg (no-options) form, so the promisified value is cast to the
 * signature this module actually calls.
 */

const scrypt = promisify(scryptCallback) as (
  password: BinaryLike,
  salt: BinaryLike,
  keylen: number,
  options: ScryptOptions,
) => Promise<Buffer>;

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[1] as string, 'hex');
  const expected = Buffer.from(parts[2] as string, 'hex');
  // Key length must always come from the KEY_LENGTH constant, never from the
  // stored value: `scrypt` accepts `keylen: 0` and returns an empty buffer,
  // and `timingSafeEqual(empty, empty)` is `true` — deriving the length from
  // `expected` would let a short/empty/malformed digest column (bad
  // migration, data-repair, truncation) verify against ANY password.
  if (expected.length !== KEY_LENGTH) return false;
  const derived = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}
