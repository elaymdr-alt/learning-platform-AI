import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { LightningIcon } from '@phosphor-icons/react/Lightning';
import { PathIcon } from '@phosphor-icons/react/Path';
import { SparkleIcon } from '@phosphor-icons/react/Sparkle';
import { UsersIcon } from '@phosphor-icons/react/Users';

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

/**
 * The brand panel's value props, mirrored from `LoginPage`'s but written for
 * the first-run reader: the login panel argues *return*, this one argues
 * *begin*. Static content, so it lives here rather than in a shared config.
 */
const START_PROPS = [
  {
    icon: PathIcon,
    title: 'A path built around you',
    body: 'One profile, one mastery record — the dashboard grows from the work you do.',
  },
  {
    icon: LightningIcon,
    title: 'Minutes to first value',
    body: 'Sign up, submit your first evidence, and the projections start computing.',
  },
  {
    icon: UsersIcon,
    title: 'Learn alongside others',
    body: 'Community and shared curricula arrive in phase 2 — the seat is saved now.',
  },
] as const;

/**
 * Sign-up: the same two-panel composition as `LoginPage`, mirrored.
 *
 * The form logic is untouched from the tested version — validate locally,
 * follow a successful 201 with login and `/me`, blame a 409 on the email field
 * rather than the banner. Only the frame around it is new.
 */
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
    failure instanceof ApiError && failure.status === 409 ? failure.message : undefined;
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
    <main dir="ltr" lang="en" className="grid min-h-dvh w-full bg-background md:grid-cols-2">
      {/* Brand panel — same structure as LoginPage's, mirrored to the right so
          the two signed-out pages read as a pair when seen back to back. */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-card/40 p-10 md:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-accent/10 blur-[120px]"
        />
        <a href="/" className="relative flex w-fit items-center gap-2 font-heading text-h3 text-foreground">
          <SparkleIcon aria-hidden="true" weight="fill" className="size-5 text-accent" />
          NovaLearn
        </a>

        <div className="relative flex flex-col gap-8">
          <h2 className="max-w-md font-heading text-display text-foreground">
            Begin with a record that <em className="text-accent not-italic">keeps every receipt.</em>
          </h2>
          <ul className="flex max-w-md flex-col gap-6">
            {START_PROPS.map(({ icon: PropIcon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent"
                >
                  <PropIcon size={18} weight="regular" />
                </span>
                <div>
                  <p className="font-body text-small font-semibold text-foreground">{title}</p>
                  <p className="mt-1 font-body text-small text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-body text-small text-muted-foreground">
          Free while NovaLearn is in phase 1 — your evidence carries forward.
        </p>
      </section>


      {/* Form panel — the tested field set, unchanged. */}
      <section className="flex items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-md flex-col gap-6">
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
            Already have an account?{' '}
            <a href="/login" className="text-accent underline underline-offset-4">
              Log in
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}

