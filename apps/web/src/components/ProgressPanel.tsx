import { Card, CardDescription, CardHeader, CardTitle } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import type { DomainState } from '../lib/queries.js';
import { CheckCircle, Clock, TrendUp } from '@phosphor-icons/react';

interface ProgressPanelProps {
  readonly domainState: DomainState;
  readonly domainSlug: string;
  readonly className?: string;
}

/**
 * A dashboard panel showing mastery progress for a single domain.
 */
export function ProgressPanel({
  domainState,
  domainSlug,
  className = '',
}: ProgressPanelProps): React.JSX.Element {
  const { t } = useI18n();

  const masteryPercentage = Math.round(domainState.mastery_projection);
  const confidencePercentage = Math.round(domainState.confidence_projection);
  const skillsCount = Object.keys(domainState.skills).length;

  const getProgressWidth = (percentage: number): string => {
    return `w-[${percentage}%]`;
  };

  return (
    <Card className={className}>
      <div className="p-5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendUp size={20} className="text-primary" />
            {domainSlug}
          </CardTitle>
          <CardDescription>{t('stats.aria')}</CardDescription>
        </CardHeader>

        <div className="mt-4 space-y-4">
          {/* Mastery Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span className="font-body text-sm font-medium text-foreground">
                  {t('stats.mastery.label')}
                </span>
              </div>
              <span className="font-body text-sm font-semibold text-foreground">
                {masteryPercentage}% {t('stats.mastery.caption')}
              </span>
            </div>
            <div className="relative h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-green-500 transition-all duration-300 ${getProgressWidth(masteryPercentage)}`}
                role="progressbar"
                aria-valuenow={masteryPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${t('stats.mastery.label')} ${masteryPercentage}%`}
              />
            </div>
            <p className="font-body text-xs text-muted-foreground">
              {t('stats.mastery.caption')}
            </p>
          </div>

          {/* Confidence Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                <span className="font-body text-sm font-medium text-foreground">
                  {t('stats.confidence.label')}
                </span>
              </div>
              <span className="font-body text-sm font-semibold text-foreground">
                {confidencePercentage}% {t('stats.confidence.caption')}
              </span>
            </div>
            <div className="relative h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-blue-500 transition-all duration-300 ${getProgressWidth(confidencePercentage)}`}
                role="progressbar"
                aria-valuenow={confidencePercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${t('stats.confidence.label')} ${confidencePercentage}%`}
              />
            </div>
            <p className="font-body text-xs text-muted-foreground">
              {t('stats.confidence.caption')}
            </p>
          </div>

          {/* Skills Count Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-purple-600" />
                <span className="font-body text-sm font-medium text-foreground">
                  {t('stats.evidence.label')}
                </span>
              </div>
              <span className="font-body text-sm font-semibold text-foreground">
                {skillsCount}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              {t('stats.evidence.caption')}
            </div>
          </div>

          {/* Skills List */}
          {skillsCount > 0 && (
            <div className="mt-4 border-t border-border/50 pt-4">
              <h4 className="font-heading text-h4 font-medium mb-3 text-foreground">
                Skills tracked
              </h4>
              <div className="space-y-2">
                {Object.entries(domainState.skills).map(([skillId, skill]) => (
                  <div key={skillId} className="flex items-center justify-between">
                    <span className="font-body text-sm text-foreground">
                      {skill.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="relative h-1.5 w-16 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-300 w-[${skill.mastery}%]`}
                          role="progressbar"
                          aria-valuenow={skill.mastery}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${skill.label} ${skill.mastery}% mastery`}
                        />
                      </div>
                      <span className="font-body text-xs font-medium text-foreground">
                        {skill.mastery}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}