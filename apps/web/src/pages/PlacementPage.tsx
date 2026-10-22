import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { DontKnowOption, DontKnowVerdict } from '../components/DontKnowOption.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { usePlacementAnswerMutation, usePlacementStartMutation, type PlacementVerdict, type PlacementViewData } from '../lib/queries.js';

const VERDICT: Record<PlacementVerdict, MessageKey> = {
  known: 'placement.verdict.known',
  inferred_known: 'placement.verdict.inferred_known',
  unknown: 'placement.verdict.unknown',
  inferred_unknown: 'placement.verdict.inferred_unknown',
  undecided: 'placement.verdict.undecided',
};

interface Feedback {
  readonly choice: number;
  readonly correct: boolean;
  readonly dont_know: boolean;
  readonly answer_index: number;
  readonly why: string;
  readonly next: PlacementViewData;
}

/**
 * The placement test of one course: a short adaptive set of questions that finds what the learner already
 * knows (so it can be skipped). Click-first: pick an option; tick "I'm not sure" first if it is a guess.
 */
export function PlacementPage(): React.JSX.Element {
  const { t } = useI18n();
  const { course } = useParams<{ course: string }>();
  const start = usePlacementStartMutation();
  const answer = usePlacementAnswerMutation();
  const [view, setView] = useState<PlacementViewData | undefined>(undefined);
  const [unsure, setUnsure] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | undefined>(undefined);
  const started = useRef(false);

  useEffect(() => {
    if (course === undefined || started.current) return;
    started.current = true;
    start.mutate(course, { onSuccess: setView });
  }, [course, start]);

  if (start.isError || answer.isError) return <ErrorBanner message={t('placement.error')} />;
  if (view === undefined) return <Spinner label={t('learn.loading')} />;

  const choose = (choice: number, sureOverride?: boolean): void => {
    if (view.item === null || feedback !== undefined) return;
    answer.mutate(
      { session_id: view.session_id, item_id: view.item.item_id, choice, sure: sureOverride ?? !unsure },
      {
        onSuccess: (data) =>
          setFeedback({ choice, correct: data.correct, dont_know: data.dont_know, answer_index: data.answer_index, why: data.why, next: data }),
      },
    );
  };
  const next = (): void => {
    if (feedback === undefined) return;
    setView(feedback.next);
    setFeedback(undefined);
    setUnsure(false);
  };

  const finished = view.item === null && feedback === undefined;
  if (finished) {
    const { result } = view;
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header>
          <h1 className="font-heading text-h1 text-foreground">{t('placement.result')}</h1>
          <p className="mt-1 text-foreground">{result.start_chapter === null ? t('placement.allKnown') : t('placement.startAt', { n: String(result.start_chapter) })}</p>
          <p className="text-sm text-muted-foreground">{t('placement.asked', { n: String(result.items_asked) })}</p>
        </header>
        <ol className="flex flex-col gap-2">
          {result.skills.map((s) => (
            <li key={s.skill_id}>
              <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-foreground">{s.chapter_index}</span>
                <Badge variant={s.verdict === 'known' || s.verdict === 'inferred_known' ? 'primary' : 'outline'}>{t(VERDICT[s.verdict])}</Badge>
              </Card>
            </li>
          ))}
        </ol>
        <Link to="/app/today" className={buttonClasses('primary')}>
          {t('placement.toPlan')}
        </Link>
      </div>
    );
  }

  const item = view.item;
  if (item === null) {
    // The last answer finished the test: show its feedback first, then the result on "next".
    return <PlacementFeedback feedback={feedback as Feedback} options={[]} onNext={next} />;
  }
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('placement.testTitle')}</h1>
        <p className="mt-1 text-muted-foreground">{t('placement.intro')}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t('placement.asked', { n: String(view.result.items_asked) })}</p>
      </header>
      <Card padding="md">
        <p className="leading-relaxed text-foreground">{item.prompt}</p>
        <div className="mt-3 flex flex-col gap-2">
          {item.options.map((option, choice) => {
            const mark =
              feedback === undefined ? '' : choice === feedback.answer_index ? 'border-accent bg-muted' : feedback.choice === choice ? 'border-destructive' : '';
            return (
              <button
                key={choice}
                type="button"
                disabled={feedback !== undefined || answer.isPending}
                onClick={() => choose(choice)}
                className={`min-h-11 rounded-xl border border-border/50 px-4 py-2 text-start text-foreground transition-colors duration-200 hover:bg-muted ${mark}`}
              >
                {option}
              </button>
            );
          })}
          {/* Fifth option: "I don't know". It enters the search as an unsure miss, not a wrong guess. */}
          <DontKnowOption
            selected={feedback?.choice === item.options.length}
            disabled={feedback !== undefined || answer.isPending}
            onSelect={() => choose(item.options.length, false)}
          />
        </div>
        <label className="mt-3 flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={unsure} disabled={feedback !== undefined} onChange={(e) => setUnsure(e.target.checked)} />
          {t('placement.unsure')}
        </label>
        {feedback === undefined ? null : <PlacementFeedback feedback={feedback} options={item.options} onNext={next} />}
      </Card>
    </div>
  );
}

function PlacementFeedback({ feedback, onNext }: { readonly feedback: Feedback; readonly options: readonly string[]; readonly onNext: () => void }): React.JSX.Element {
  const { t } = useI18n();
  return (
    <div className="mt-3 flex flex-col gap-3">
      {feedback.dont_know ? <DontKnowVerdict /> : null}
      <p role="status" className="text-sm leading-relaxed text-foreground">
        <span className={feedback.correct ? 'font-medium text-accent' : 'font-medium'}>{feedback.correct ? `✓ ${t('placement.correct')}` : `✗ ${t('placement.wrong')}`}</span> {feedback.why}
      </p>
      <Button type="button" onClick={onNext}>
        {t('placement.next')}
      </Button>
    </div>
  );
}
