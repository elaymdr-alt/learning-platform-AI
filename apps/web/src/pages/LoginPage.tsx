import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ChartLineUpIcon } from '@phosphor-icons/react/ChartLineUp';
import { ShieldCheckIcon } from '@phosphor-icons/react/ShieldCheck';
import { SparkleIcon } from '@phosphor-icons/react/Sparkle';
import { TargetIcon } from '@phosphor-icons/react/Target';

import { Button } from '../components/Button.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { TextField } from '../components/TextField.js';
import { Card } from '../components/Card.js';
import { ApiError } from '../lib/api-client.js';
import { signIn } from '../lib/session.js';
import { LoginFormSchema, fieldErrorsFrom } from '../lib/validation.js';

interface LoginPageProps {
  readonly onAuthenticated: () => void;
}

const VALUE_PROPS = [
  {
    icon: TargetIcon,
    title: 'Evidence-based mastery',
    body: 'Every projection is computed from work you actually submitted — never a guess.',
  },
  {
    icon: ChartLineUpIcon,
    title: 'A next step, with its reasons',
    body: 'Recommendations arrive with the typed rationale behind them, contribution included.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Your work, your record',
    body: 'One learner profile per account, with an auditable trail of every observation.',
  },
] as const;

/**
 * Sign-in: a two-panel composition — the brand argument on the left, the form
 * on the right.
 *
 * The form itself is byte-for-byte the logic the tests specify (validate before
 * the network, keep `onAuthenticated` out of the failure branch); only the
 * surrounding layout is new. The brand panel collapses below `md` so the form
 * is never pushed under the fold on a phone, and the whole page keeps
 * `<main>` as its root because it is a routed document outline — the heading
 * hierarchy starts here.
 */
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
    const parsed = LoginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFrom(parsed.error));
      return;
    }
    setFieldErrors({});
    mutation.mutate();
  }

  return (
    <main dir="ltr" lang="en" className="grid min-h-dvh w-full bg-background">
      {/* Ambient gradient orbs for depth */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 size-80 rounded-full bg-gradient-to-br from-accent/10 via-amber-600/5 to-transparent blur-[150px] animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 size-80 rounded-full bg-gradient-to-tr from-amber-600/5 via-accent/10 to-transparent blur-[150px] animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-96 rounded-full bg-gradient-to-r from-accent/5 via-transparent to-amber-600/5 blur-[200px]" />
      </div>

      {/* Brand panel — left side, full height on desktop */}
      <section aria-hidden="true" className="relative flex flex-col justify-between px-8 py-12 hidden md:block lg:grid lg:grid-cols-1 lg:col-span-1" style={{ background: 'linear-gradient(180deg, rgba(10,9,8,1) 0%, rgba(10,9,8,0.95) 50%, rgba(10,9,8,1) 100%)' }}>
        {/* Top brand mark */}
        <div className="relative z-10">
          <a href="/" className="relative flex w-fit items-center gap-2 font-heading text-h3 text-foreground">
            <span className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-amber-600">
              <SparkleIcon aria-hidden="true" weight="fill" className="size-5 text-on-accent" />
            </span>
            NovaLearn
          </a>
        </div>

        {/* Value propositions */}
        <div className="relative z-10 flex flex-col gap-8">
          <div>
            <h2 className="max-w-md font-heading text-display text-foreground tracking-tight">
              Mastery you can <em className="text-accent not-italic">see the working for.</em>
            </h2>
            <p className="mt-4 max-w-md font-body text-body text-muted-foreground leading-relaxed">
              Evidence over guesswork — every number on your dashboard cites the work behind it.
            </p>
          </div>
          
          <ul className="flex flex-col gap-6" role="list">
            {VALUE_PROPS.map(({ icon: PropIcon, title, body }) => (
              <li key={title} className="flex gap-4 animate-in fade-in slide-in-from-left-4 duration-500">
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/20 to-amber-600/10 border border-accent/20 text-accent backdrop-blur-sm">
                  <PropIcon size={20} weight="regular" />
                </span>
                <div>
                  <p className="font-body text-base font-semibold text-foreground">{title}</p>
                  <p className="mt-1 font-body text-sm text-muted-foreground leading-relaxed">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom brand tagline */}
        <p className="relative z-10 font-body text-sm text-muted-foreground/70">
          Evidence over guesswork — every number on your dashboard cites the work behind it.
        </p>
      </section>

      {/* Form panel — centred column, constrained to a comfortable measure */}
      <section className="relative z-10 flex items-center justify-center px-6 py-12 md:px-12 lg:col-span-1">
        <div className="flex w-full max-w-md flex-col gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
          {/* Form card with glassmorphism */}
          <Card variant="glass" padding="lg" className="w-full">
            <header className="flex flex-col items-center gap-2 text-center mb-2">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/20 to-amber-600/10 border border-accent/20">
                <SparkleIcon size={28} weight="fill" className="text-accent" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-heading text-h1 text-foreground">Welcome back</h1>
                <p className="mt-1 font-body text-body text-muted-foreground">Log in to pick up where you left off.</p>
              </div>
            </header>

            {failure !== undefined && (
              <ErrorBanner
                message={failure.message}
                retryable={retryable}
                {...(retryable ? { onRetry: () => mutation.mutate() } : {})}
                className="mb-4 animate-in fade-in slide-in-from-top-2 duration-300"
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
                placeholder="you@example.com"
                disabled={mutation.isPending}
              />
              <TextField
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                error={fieldErrors['password']}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                disabled={mutation.isPending}
              />
              <Button type="submit" className="w-full" size="lg" isLoading={mutation.isPending}>
                Log in
              </Button>
            </form>

            <p className="text-center font-body text-sm text-muted-foreground">
              No account yet?{' '}
              <a href="/signup" className="text-accent font-medium underline underline-offset-4 hover:no-underline transition-colors">
                Create one
              </a>
              .
            </p>
          </Card>
          
          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground/60">
            <span className="flex items-center gap-1.5">
              <ShieldCheckIcon size={12} weight="regular" aria-hidden="true" />
              Secure & private
            </span>
            <span className="flex items-center gap-1.5">
              <ChartLineUpIcon size={12} weight="regular" aria-hidden="true" />
              Evidence-based
            </span>
            <span className="flex items-center gap-1.5">
              <SparkleIcon size={12} weight="fill" aria-hidden="true" className="text-accent" />
              No guesswork
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
