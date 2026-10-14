import { Card, CardDescription, CardHeader, CardTitle } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import type { ActivityPresentation } from '../lib/queries.js';

/**
 * The `problem` half of the activity panes.
 *
 * Receives the whole `presentation` rather than individual fields: the pane
 * reads exactly the fields its `kind` guarantees, so the parent's switch is
 * the only place the union is narrowed. Nothing here is interactive — the
 * parent owns the Continue button — so this pane renders its body and stops.
 *
 * The problem view shows the learning challenge, hints, and expected answer
 * format without requiring user input. This sets expectations before the
 * question appears.
 */
export function ProblemView({
  presentation,
}: {
  readonly presentation: Extract<ActivityPresentation, { kind: 'problem' }>;
}): React.JSX.Element {
  const { t } = useI18n();

  return (
    <Card>
      <div className="p-5">
        <CardHeader>
          <CardTitle>{presentation.title}</CardTitle>
          <CardDescription>{t('learn.problem')}</CardDescription>
        </CardHeader>
        <p className="mt-3 font-body text-body text-foreground">{presentation.problem_statement}</p>
        
        {presentation.hint && (
          <div className="mt-4 rounded-md border border-border/50 bg-muted/30 p-4">
            <h4 className="font-heading text-h4 font-medium mb-2 text-foreground">
              {t('learn.hint')}
            </h4>
            <p className="font-body text-body text-muted-foreground whitespace-pre-wrap">
              {presentation.hint}
            </p>
          </div>
        )}
        
        {presentation.expected_answer_format && (
          <div className="mt-4 rounded-md border border-border/50 bg-muted/30 p-4">
            <h4 className="font-heading text-h4 font-medium mb-2 text-foreground">
              {t('learn.expectedAnswerFormat')}
            </h4>
            <p className="font-body text-body text-muted-foreground">
              {presentation.expected_answer_format}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}