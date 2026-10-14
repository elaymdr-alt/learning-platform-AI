import { Badge } from './Badge.js';
import { Card, CardDescription, CardHeader, CardTitle } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import type { AnswerResult } from '../lib/queries.js';

/**
 * The scoring verdict after an answer. Renders only what the server returned:
 * correctness, the revealed expected answer, a deterministic hint and the
 * mastery movement. Nothing is computed here.
 */
export function FeedbackPanel({ result }: { readonly result: AnswerResult }): React.JSX.Element {
  const { t } = useI18n();
  const { feedback, movement } = result;
  const correct = feedback.correctness === 'correct';

  return (
    <Card>
      <div className="p-5" role="status">
        <CardHeader>
          <CardTitle>{correct ? t('learn.correct') : t('learn.incorrect')}</CardTitle>
          <CardDescription>
            {correct ? t('learn.yourAnswerWasCorrect') : t('learn.yourAnswerWasIncorrect')}
          </CardDescription>
        </CardHeader>
        {!correct ? (
          <p className="mt-3 font-body text-body text-foreground">
            <span className="text-muted-foreground">{t('learn.expectedAnswer')}: </span>
            {feedback.expected_answer}
          </p>
        ) : null}
        {feedback.hint !== null ? (
          <p className="mt-3 font-body text-body text-muted-foreground">{feedback.hint}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge>
            {movement.label}: {Math.round(movement.mastery * 100)}%
          </Badge>
          {result.unit_completed ? <Badge variant="primary">{t('learn.unitCompleted')}</Badge> : null}
        </div>
      </div>
    </Card>
  );
}
