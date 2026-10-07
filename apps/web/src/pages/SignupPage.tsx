import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';

import { Button } from '../components/Button.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { TextField } from '../components/TextField.js';
import { ApiError } from '../lib/api-client.js';
import { signUp } from '../lib/session.js';
import { SignupFormSchema, fieldErrorsFrom } from '../lib/validation.js';

interface SignupPageProps {
  /** See `LoginPage`'s prop of the same name — routing is the caller's job. */
  readonly onAuthenticated: () => void;
}

export function SignupPage({ onAuthenticated }: SignupPageProps): React.JSX.Element {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async () => signUp(displayName, email, password),
    onSuccess: () => onAuthenticated(),
  });

  const failure = mutation.error instanceof Error ? mutation.error : undefined;

  // A duplicate email is a fact about one field, so it is shown on that field
  // rather than as a page-level banner. The backend reports it as 409/CONFLICT
  // with the message "email already registered: …"; every other failure stays
  // in the banner, where there is no single field to blame.
  const emailTaken =
    failure instanceof ApiError && failure.status === 409
      ? failure.message
      : undefined;
  const bannerMessage = emailTaken === undefined ? failure?.message : undefined;
  const retryable = failure instanceof ApiError ? failure.retryable : false;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const parsed = SignupFormSchema.safeParse({ displayName, email, password });
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFrom(parsed.error));
      return;
    }

    setFieldErrors({});
    mutation.mutate();
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-6 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-display text-foreground">Create your account</h1>
        <p className="font-body text-body text-muted-foreground">
          One account, one learner profile, and a path built around you.
        </p>
      </header>

      {bannerMessage !== undefined && (
        <ErrorBanner
          message={bannerMessage}
          retryable={retryable}
          {...(retryable ? { onRetry: () => mutation.mutate() } : {})}
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          id="displayName"
          label="Your name"
          autoComplete="name"
          value={displayName}
          error={fieldErrors['displayName']}
          onChange={(event) => setDisplayName(event.target.value)}
        />
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          error={fieldErrors['email'] ?? emailTaken}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          helperText="At least 8 characters."
          error={fieldErrors['password']}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" className="w-full" isLoading={mutation.isPending}>
          Create account
        </Button>
      </form>

      <p className="font-body text-small text-muted-foreground">
        Already have an account? <a href="/login" className="text-accent underline underline-offset-4">Log in</a>.
      </p>
    </main>
  );
}