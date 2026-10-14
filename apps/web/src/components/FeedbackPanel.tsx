import { Badge } from './Badge.js';
import { Button } from './Button.js';
import { Card, CardDescription, CardHeader, CardTitle } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import { useExplainMutation, type AnswerResult } from '../lib/queries.js';

/**
 * The scoring verdict after an answer. Renders only what the server returned:
 * correctness, the revealed expected answer, a deterministic hint and the
 * mastery movement. Nothing is computed here.
 */
export function FeedbackPanel({
  result,
  activityId,
  response,
}: {
  readonly result: AnswerResult;
  readonly activityId?: string;
  readonly response?: string;
}): React.JSX.Element {
  const explain = useExplainMutation();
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
        {!correct && activityId !== undefined && response !== undefined ? (
          <div className="mt-4 flex flex-col gap-2">
            <div>
              <Button
                type="button"
                variant="secondary"
                isLoading={explain.isPending}
                onClick={() => explain.mutate({ activityId, response })}
              >
                {t('learn.explainWithAIMentor')}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{t('mentor.privacy')}</p>
            {explain.isError ? <p role="alert" className="text-sm text-foreground">{t('mentor.error')}</p> : null}
            {explain.data === undefined ? null : (
              <div role="status" className="rounded-xl border border-border/50 p-3">
                <Badge>{explain.data.source === 'model' ? t('mentor.sourceModel') : t('mentor.sourceStandard')}</Badge>
                <p className="mt-2 font-body text-body text-foreground">{explain.data.text}</p>
              </div>
            )}
          </div>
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
