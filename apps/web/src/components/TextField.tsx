import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle';
import { useId, type InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly error?: string;
  readonly helperText?: string;
}

/**
 * A labelled text input with inline validation.
 *
 * The label is always a real `<label>`, never a placeholder — MASTER.md's
 * accessibility gate. Nothing here sets `autoComplete="off"` and no handler
 * touches paste, so password managers and pasting are never blocked; that rule
 * is satisfied by omission, and adding either would break it.
 *
 * The error text is `text-foreground` (≈17.9:1 on the dark background), not
 * `text-destructive`. `--color-destructive` (#DC2626) measures ≈4.1:1 on
 * `--color-background` (#0A0908) — over the 3:1 floor for icons and UI
 * components, but under the 4.5:1 floor MASTER.md's accessibility gate sets for
 * body text, and this text is 14px normal weight. So red carries the input's
 * border and the warning icon, while the words the user has to read stay at
 * full contrast. This is the same split `ErrorBanner` uses, so the two error
 * surfaces in the app read as one pattern.
 */
export function TextField({ label, error, helperText, id, className = '', ...rest }: TextFieldProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error !== undefined ? `${inputId}-error` : helperText !== undefined ? `${inputId}-helper` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-body text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy}
        className={`min-h-11 rounded-md border bg-card px-3.5 py-2.5 font-body text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-accent ${error !== undefined ? 'border-destructive' : 'border-border'} ${className}`}
      />
      {error !== undefined && (
        <p id={`${inputId}-error`} role="alert" className="flex items-start gap-2 font-body text-sm text-foreground">
          {/* Decorative: the message beside it already says everything, and it
              is `aria-hidden` so it never reaches the `aria-describedby` text.
              `mt-0.5` (2px) centres the 16px icon against `text-sm`'s 20px line
              box, so it aligns with the first line when the error wraps. */}
          <WarningCircleIcon aria-hidden="true" weight="regular" className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span className="min-w-0">{error}</span>
        </p>
      )}
      {error === undefined && helperText !== undefined && (
        <p id={`${inputId}-helper`} className="font-body text-sm text-muted-foreground">
          {helperText}
        </p>
      )}
    </div>
  );
}
