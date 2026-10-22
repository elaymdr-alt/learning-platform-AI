import { useState } from 'react';

import { Button } from './Button.js';
import { Card, CardDescription, CardHeader, CardTitle } from './Card.js';
import { TextField } from './TextField.js';
import { useI18n } from '../lib/i18n/index.js';
import type { QuestionPresentation } from '../lib/queries.js';

/**
 * The answer form for a `question` activity.
 *
 * Multiple-choice renders one selectable option per row (radio semantics —
 * exactly one may be picked); every other format renders a free-text field.
 * Both submit the same way: the selected choice or the trimmed text. The
 * parent submits and owns the pending state, so this form only validates
 * locally — an empty answer cannot be submitted, and an option must be
 * picked first.
 */
export function QuestionView({
  presentation,
  onSubmit,
}: {
  readonly presentation: QuestionPresentation;
  readonly onSubmit: (response: string) => void;
}): React.JSX.Element {
  const { t } = useI18n();
  const isChoice = presentation.format === 'multiple_choice';
  // The fifth option. It travels as its own label because this form submits free text; the flow
  // grades it as a wrong answer, which is exactly the intent (see DontKnowOption for the academy
  // quizzes, where it is scored as declared ignorance instead of a guess).
  const dontKnow = t('quiz.dontKnow');

  const [selected, setSelected] = useState<string | null>(null);
  const [text, setText] = useState('');

  const trimmed = text.trim();
  const canSubmit = isChoice ? selected !== null : trimmed.length > 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit(isChoice ? (selected ?? '') : trimmed);
  };

  return (
    <Card>
      <div className="p-5">
        <CardHeader>
          <CardTitle>{presentation.title}</CardTitle>
          <CardDescription>{t('learn.question')}</CardDescription>
        </CardHeader>
        <p className="mt-3 font-body text-body text-foreground">{presentation.prompt}</p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {isChoice ? (
            <div role="radiogroup" aria-label={t('learn.pickOne')} className="flex flex-col gap-2">
              {presentation.options.map((option, index) => (
                <label
                  key={index}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-2.5 font-body text-sm text-foreground transition-all duration-200 hover:border-border hover:bg-muted has-checked:border-accent has-checked:bg-muted"
                >
                  <input
                    type="radio"
                    name={`question-${presentation.question_id}`}
                    value={option}
                    checked={selected === option}
                    onChange={() => setSelected(option)}
                    className="size-4 shrink-0 accent-accent"
                  />
                  <span className="min-w-0">{option}</span>
                </label>
              ))}
              <label className="flex min-h-11 cursor-pointer flex-col gap-1 rounded-xl border border-dashed border-border px-4 py-2.5 font-body text-sm text-muted-foreground transition-all duration-200 hover:bg-muted has-checked:border-destructive has-checked:text-foreground">
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name={`question-${presentation.question_id}`}
                    value={dontKnow}
                    checked={selected === dontKnow}
                    onChange={() => setSelected(dontKnow)}
                    className="size-4 shrink-0 accent-accent"
                  />
                  <span className="min-w-0">{dontKnow}</span>
                </span>
                <span className="ps-7 text-xs leading-relaxed">{t('quiz.dontKnowHint')}</span>
              </label>
            </div>
          ) : (
            <TextField
              label={t('learn.yourAnswer')}
              value={text}
              placeholder={t('learn.typeAnswer')}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => setText(event.target.value)}
            />
          )}

          <Button type="submit" disabled={!canSubmit}>
            {t('learn.submit')}
          </Button>
        </form>
      </div>
    </Card>
  );
}
