import { z } from 'zod';

/**
 * Form schemas for the two public auth forms.
 *
 * Messages are written the way a person would say them and are shown inline
 * beside the field, so they never need to name the field themselves.
 *
 * Signup requires 8 characters because that is the backend's floor (see
 * `@lpa/accounts`); matching it in the browser means a mismatch is caught
 * before a round-trip rather than after. Login deliberately requires only 1
 * character — applying the signup rule here would tell a user with a valid
 * short password that their password is wrong when it is not.
 */
export const SignupFormSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1, 'Enter your name'),
});
export type SignupForm = z.infer<typeof SignupFormSchema>;

export const LoginFormSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
export type LoginForm = z.infer<typeof LoginFormSchema>;

/**
 * Flattens a Zod failure into `{ fieldName: firstMessage }`, which is the shape
 * the pages keep in state to hand to `TextField`'s `error` prop.
 *
 * First-wins rather than last-wins so a field reported by several rules shows
 * the rule nearest its own definition instead of whichever ran last.
 */
export function fieldErrorsFrom(error: z.ZodError<unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    if (field !== 'undefined' && errors[field] === undefined) errors[field] = issue.message;
  }
  return errors;
}