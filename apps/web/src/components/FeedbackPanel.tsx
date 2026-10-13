import { CheckCircle, XCircle, Info } from '@phosphor-icons/react';

import { useI18n } from '../lib/i18n/index.js';

interface FeedbackPanelProps {
  readonly answer: string | null;
  readonly isCorrect: boolean;
  readonly explanation?: string;
  readonly keyPoints?: string[];
  readonly onExplain?: () => void;
  readonly className?: string;
}

/**
 * A panel that presents user answer feedback, correctness status, and optional
 * AI-generated explanations or key points.
 * 
 * Shows one of three visual states:
 * 1. Correct ✓ – green checkmark with success message
 * 2. Incorrect ✗ – red X with opportunity to ask AI for help
 * 3. Empty – neutral state waiting for answer submission
 * 
 * The panel is read-only; all interaction is managed by parent components.
 * When AI explanations are available, the "Explain this" button triggers
 * the AI mentor's deterministic fallback service.
 */
export function FeedbackPanel({
  answer,
  isCorrect,
  explanation,
  keyPoints,
  onExplain,
  className = '',
}: FeedbackPanelProps): React.JSX.Element {
  const { t } = useI18n();

  const showExplainButton = !isCorrect && onExplain && !explanation;
  const hasExplanation = isCorrect && explanation;

  return (
    <div className={`rounded-lg border bg-card p-6 shadow-sm ${className}`}>
      {/* Status header */}
      <div className="mb-4 flex items-center gap-3">
        {isCorrect ? (
          <CheckCircle
            aria-hidden="true"
            weight="fill"
            className="size-6 text-green-600"
          />
        ) : answer ? (
          <XCircle
            aria-hidden="true"
            weight="fill"
            className="size-6 text-red-600"
          />
        ) : (
          <Info
            aria-hidden="true"
            weight="regular"
            className="size-6 text-muted-foreground"
          />
        )}
        <div>
          <h3 className="font-heading text-h3 font-semibold">
            {isCorrect
              ? t('learn.correct')
              : answer
              ? t('learn.incorrect')
              : t('learn.waitingForAnswer')}
          </h3>
          <p className="font-body text-sm text-muted-foreground">
            {isCorrect
              ? t('learn.yourAnswerWasCorrect')
              : answer
              ? t('learn.yourAnswerWasIncorrect')
              : t('learn.answerToSeeFeedback')}
          </p>
        </div>
      </div>

      {/* Answer display */}
      {answer && (
        <div className="mb-4 rounded-md bg-muted/50 p-3">
          <p className="font-body text-sm">
            <span className="font-semibold">{t('learn.yourAnswer')}:</span> {answer}
          </p>
        </div>
      )}

      {/* Explanation section */}
      {hasExplanation && (
        <div className="mb-4 space-y-3">
          <div>
            <h4 className="font-heading text-h4 font-medium mb-2">
              {t('learn.explanation')}
            </h4>
            <p className="font-body text-body text-foreground whitespace-pre-wrap">
              {explanation}
            </p>
          </div>

          {keyPoints && keyPoints.length > 0 && (
            <div>
              <h5 className="font-heading text-h5 font-medium mb-2">
                {t('learn.keyPoints')}
              </h5>
              <ul className="list-disc space-y-1 ps-5">
                {keyPoints.map((point, index) => (
                  <li key={index} className="font-body text-sm text-foreground">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* AI explanation trigger */}
      {showExplainButton && (
        <div className="mt-4">
          <button
            type="button"
            onClick={onExplain}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-body text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <Info aria-hidden="true" weight="regular" className="size-4" />
            {t('learn.explainWithAIMentor')}
          </button>
        </div>
      )}
    </div>
  );
}