import { useI18n } from '../lib/i18n/index.js';

/**
 * The fifth option on every four-option question: "I don't know".
 *
 * It exists because the alternative is a guess, and a guess is worse than useless here — it teaches
 * the mastery model something false and it hides a real gap. Picking it is deliberately not free:
 * the server records it as declared ignorance, which scores *below* a wrong answer (a wrong answer
 * can still be a near-miss inside a subject you can locate; "I don't know" says the subject itself is
 * missing — see `packages/content/src/academy/mastery.ts`). The hint under the button says that
 * before the learner commits, so nobody clicks it casually, and the verdict after answering says the
 * one useful thing: read the lesson, then come back.
 *
 * Rendered as a plain button (not a radio) because every quiz surface here is click-to-answer; the
 * caller owns the `selected`/`disabled` state and decides what the click means.
 */
export function DontKnowOption({
  selected = false,
  disabled = false,
  onSelect,
}: {
  readonly selected?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}): React.JSX.Element {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={selected}
        disabled={disabled}
        onClick={onSelect}
        className={`min-h-11 w-full rounded-xl border border-dashed px-4 py-2 text-start transition-colors duration-200 ${
          selected ? 'border-destructive bg-muted text-foreground' : 'border-border text-muted-foreground hover:bg-muted'
        }`}
      >
        {t('quiz.dontKnow')}
      </button>
      <p className="px-1 text-xs leading-relaxed text-muted-foreground">{t('quiz.dontKnowHint')}</p>
    </div>
  );
}

/** The verdict shown after a "don't know" answer, wherever the answer is scored. */
export function DontKnowVerdict(): React.JSX.Element {
  const { t } = useI18n();
  return (
    <p role="status" className="text-sm leading-relaxed text-foreground">
      {t('quiz.dontKnowVerdict')}
    </p>
  );
}
