import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword } from './hashing.js';

describe('password hashing (scrypt, node:crypto)', () => {
  it('verifies a correct password and rejects a wrong one', async () => {
    const hash = await hashPassword('correct horse battery staple');
    expect(await verifyPassword('correct horse battery staple', hash)).toBe(true);
    expect(await verifyPassword('wrong password', hash)).toBe(false);
  });

  it('produces a different hash each time (random salt) for the same password', async () => {
    const first = await hashPassword('same password');
    const second = await hashPassword('same password');
    expect(first).not.toBe(second);
    expect(await verifyPassword('same password', first)).toBe(true);
    expect(await verifyPassword('same password', second)).toBe(true);
  });

  it('never stores the password in plaintext inside the hash string', async () => {
    const hash = await hashPassword('a very identifiable secret 12345');
    expect(hash).not.toContain('a very identifiable secret 12345');
  });

  it('rejects any password against a stored value with a truncated/empty digest segment', async () => {
    const real = await hashPassword('some password');
    const [prefix, saltHex] = real.split('$');
    const malformed = `${prefix}$${saltHex}$`;
    expect(await verifyPassword('some password', malformed)).toBe(false);
    expect(await verifyPassword('anything at all', malformed)).toBe(false);
  });
});
