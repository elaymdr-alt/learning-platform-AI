import { Card, CardDescription, CardHeader, CardTitle } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import type { ActivityPresentation } from '../lib/queries.js';

/**
 * The `explanation` half of the read-only activity panes.
 *
 * Receives the whole `presentation` rather than individual fields: the pane
 * reads exactly the fields its `kind` guarantees, so the parent's switch is
 * the only place the union is narrowed. Nothing here is interactive — the
 * parent owns the Continue button — so this pane renders its body and stops.
 *
 * Key points are a list (never joined prose) so a screen reader can walk
 * them one by one.
 */
export function ExplanationView({
  presentation,
}: {
  readonly presentation: Extract<ActivityPresentation, { kind: 'explanation' }>;
}): React.JSX.Element {
  const { t } = useI18n();

  return (
    <Card>
      <div className="p-5">
        <CardHeader>
          <CardTitle>{presentation.title}</CardTitle>
          <CardDescription>{t('learn.explanation')}</CardDescription>
        </CardHeader>
        <p className="mt-3 font-body text-body text-foreground">{presentation.explanation}</p>
        <h4 className="mt-4 font-heading text-h3 text-foreground">{t('learn.keyPoints')}</h4>
        <ul className="mt-2 flex list-disc flex-col gap-2 ps-5">
          {presentation.key_points.map((point, index) => (
            <li key={index} className="font-body text-body text-foreground">
              {point}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/**
 * The `worked_example` half: problem statement, step-by-step walkthrough,
 * and solution summary. Same ownership split as `ExplanationView` above.
 */
export function WorkedExampleView({
  presentation,
}: {
  readonly presentation: Extract<ActivityPresentation, { kind: 'worked_example' }>;
}): React.JSX.Element {
  const { t } = useI18n();

  return (
    <Card>
      <div className="p-5">
        <CardHeader>
          <CardTitle>{presentation.title}</CardTitle>
          <CardDescription>{t('learn.workedExample')}</CardDescription>
        </CardHeader>
        <p className="mt-3 font-body text-body text-foreground">{presentation.worked_example}</p>
        <p className="mt-4 font-body text-body text-muted-foreground">{presentation.explanation}</p>
      </div>
    </Card>
  );
}
