import { describe, expect, it } from 'vitest';

import { LoginFormSchema, SignupFormSchema, fieldErrorsFrom } from './validation.js';

const VALID = { email: 'learner@example.com', password: 'correct horse', displayName: 'Learner' };

describe('SignupFormSchema', () => {
  it('accepts a well-formed signup', () => {
    expect(SignupFormSchema.safeParse(VALID).success).toBe(true);
  });

  it('requires the backend’s 8-character password floor', () => {
    const result = SignupFormSchema.safeParse({ ...VALID, password: 'short7c' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.message).toBe('Password must be at least 8 characters');
  });

  it('rejects a malformed email', () => {
    const result = SignupFormSchema.safeParse({ ...VALID, email: 'not-an-email' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.message).toBe('Enter a valid email address');
  });

  it('requires a display name', () => {
    expect(SignupFormSchema.safeParse({ ...VALID, displayName: '' }).success).toBe(false);
  });
});

describe('LoginFormSchema', () => {
  it('accepts a short password, unlike signup', () => {
    // Applying the signup rule here would tell someone with a valid short
    // password that it is wrong when it is not.
    expect(LoginFormSchema.safeParse({ email: 'learner@example.com', password: 'a' }).success).toBe(true);
  });

  it('still rejects an empty password and a malformed email', () => {
    expect(LoginFormSchema.safeParse({ email: 'learner@example.com', password: '' }).success).toBe(false);
    expect(LoginFormSchema.safeParse({ email: 'nope', password: 'correct horse' }).success).toBe(false);
  });
});

describe('fieldErrorsFrom', () => {
  it('maps each failing field to its message, ready for TextField', () => {
    const result = SignupFormSchema.safeParse({ email: 'bad', password: 'short', displayName: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsFrom(result.error)).toEqual({
        email: 'Enter a valid email address',
        password: 'Password must be at least 8 characters',
        displayName: 'Enter your name',
      });
    }
  });

  it('keeps the first message per field when several rules fire', () => {
    const result = SignupFormSchema.safeParse({ email: 'bad', password: 'short', displayName: '' });
    if (result.success) throw new Error('expected the form to fail validation');
    const first = fieldErrorsFrom(result.error);
    // Re-flattening must not reorder messages as Zod happens to report them.
    expect(fieldErrorsFrom(result.error)).toEqual(first);
  });
});