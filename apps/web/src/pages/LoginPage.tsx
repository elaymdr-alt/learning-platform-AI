import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';

import { Button } from '../components/Button.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { TextField } from '../components/TextField.js';
import { ApiError } from '../lib/api-client.js';
import { signIn } from '../lib/session.js';
import { LoginFormSchema, fieldErrorsFrom } from '../lib/validation.js';

interface LoginPageProps {
  /**
   * Called once the auth store holds a complete session. Routing belongs to the
   * caller (`App`), so this page never imports the router — that keeps it
   * testable without a router and lets `App` decide the destination.
   */
  readonly onAuthenticated: () => void;
}

export function LoginPage({ onAuthenticated }: LoginPageProps): React.JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async () => signIn(email, password),
    onSuccess: () => onAuthenticated(),
  });

  const failure = mutation.error instanceof Error ? mutation.error : undefined;
  const retryable = failure instanceof ApiError ? failure.retryable : false;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    // Validate before the network so an obviously incomplete form never costs a
    // round-trip — but keep `onAuthenticated` out of this branch so the parent
    // only ever hears about a session the server actually issued.
    const parsed = LoginFormSchema.safeParse({ email, password });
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
        <h1 className="font-heading text-display text-foreground">Welcome back</h1>
        <p className="font-body text-body text-muted-foreground">Log in to pick up where you left off.</p>
      </header>

      {failure !== undefined && (
        <ErrorBanner
          message={failure.message}
          retryable={retryable}
          {...(retryable ? { onRetry: () => mutation.mutate() } : {})}
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          error={fieldErrors['email']}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          error={fieldErrors['password']}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" className="w-full" isLoading={mutation.isPending}>
          Log in
        </Button>
      </form>

      <p className="font-body text-small text-muted-foreground">
        No account yet? <a href="/signup" className="text-accent underline underline-offset-4">Create one</a>.
      </p>
    </main>
  );
}