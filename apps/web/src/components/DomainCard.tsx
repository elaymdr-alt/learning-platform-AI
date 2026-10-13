import { Link } from 'react-router-dom';

import { Badge } from './Badge.js';
import { Button, buttonClasses } from './Button.js';
import { Card } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';

/** Props for `DomainCard`. */
export interface DomainCardProps {
  /** Machine slug of the domain, e.g. `python`. */
  readonly slug: string;
  /** Whether the current learner is enrolled in this domain. */
  readonly enrolled: boolean;
  /** True while the enrol mutation is in flight. */
  readonly isPending: boolean;
  /** Calls `onEnroll` to enrol this learner in the domain. */
  readonly onEnroll: () => void;
  /** `react-router-dom` destination for “Continue” once enrolled. */
  readonly learnHref: string;
}

/**
 * One domain in the Explore catalogue: the translated name, the “Enrolled”
 * badge when the learner already has a seat, and the correct next action —
 * a loading “Start learning” button until enrolment lands, then a styled
 * “Continue” link into the learning session.
 */
export function DomainCard({
  slug,
  enrolled,
  isPending,
  onEnroll,
  learnHref,
}: DomainCardProps): React.JSX.Element {
  const { t, label } = useI18n();

  return (
    <Card>
      <div className="p-5">
        <h3 className="font-heading text-h3 text-foreground">{label('domain', slug)}</h3>

        {enrolled ? (
          <div className="mt-3 flex flex-col gap-3">
            <Badge variant="outline">{t('explore.enrolled')}</Badge>
            <Link to={learnHref} className={buttonClasses('secondary')}>
              {t('explore.continue')}
            </Link>
          </div>
        ) : (
          <Button isLoading={isPending} onClick={onEnroll}>
            {t('explore.enroll')}
          </Button>
        )}
      </div>
    </Card>
  );
}
