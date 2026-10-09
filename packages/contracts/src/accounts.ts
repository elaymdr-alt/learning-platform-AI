import { z } from 'zod';

import { TimestampSchema } from './common.js';
import { AuthSessionIdSchema, LearnerIdSchema, UserIdSchema } from './ids.js';

/**
 * Accounts, credentials, sessions, learner profiles.
 *
 * Identity is a separate plane from learning-domain data (master §10):
 * `UserAccount` owns who can sign in; `LearnerProfile` is the existing
 * learner identity (`lrn_`, used everywhere else in the system) linked to
 * the account that owns it. `UserCredential` is deliberately its own type —
 * never returned by any read path that also returns `UserAccount`, so a
 * password hash can't leak through a response shape meant for account data.
 */

export const UserAccountStatusSchema = z.enum(['active', 'suspended', 'deleted']);
export type UserAccountStatus = z.infer<typeof UserAccountStatusSchema>;

export const UserAccountSchema = z.object({
  user_id: UserIdSchema,
  /**
   * Task 4.4 (email normalization): the canonical form is trimmed and
   * lowercased, so `Ada@x.com` and `ada@x.com` cannot become two accounts.
   * `AuthService.signup`/`login` apply the same normalization to raw input
   * before it reaches either adapter (this schema is not on the live request
   * path today — see `packages/accounts/src/auth-service.ts`).
   */
  email: z.string().email().transform((email) => email.trim().toLowerCase()),
  display_name: z.string().min(1),
  status: UserAccountStatusSchema.default('active'),
  created_at: TimestampSchema,
  updated_at: TimestampSchema.optional(),
});
export type UserAccount = z.infer<typeof UserAccountSchema>;

export const UserCredentialSchema = z.object({
  user_id: UserIdSchema,
  password_hash: z.string().min(1),
  password_updated_at: TimestampSchema,
});
export type UserCredential = z.infer<typeof UserCredentialSchema>;

export const AuthSessionSchema = z.object({
  session_id: AuthSessionIdSchema,
  user_id: UserIdSchema,
  issued_at: TimestampSchema,
  expires_at: TimestampSchema,
  revoked_at: TimestampSchema.nullable().default(null),
});
export type AuthSession = z.infer<typeof AuthSessionSchema>;

export const LearnerProfileStatusSchema = z.enum(['active', 'archived']);
export type LearnerProfileStatus = z.infer<typeof LearnerProfileStatusSchema>;

export const LearnerProfileSchema = z.object({
  learner_id: LearnerIdSchema,
  user_id: UserIdSchema,
  timezone: z.string().min(1).default('UTC'),
  preferences: z.record(z.string(), z.unknown()).default({}),
  status: LearnerProfileStatusSchema.default('active'),
  created_at: TimestampSchema,
  updated_at: TimestampSchema.optional(),
});
export type LearnerProfile = z.infer<typeof LearnerProfileSchema>;
