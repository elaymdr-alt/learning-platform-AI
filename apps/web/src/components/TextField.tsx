import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle';
import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly error?: string;
  readonly helperText?: string;
  readonly type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label: string;
  readonly error?: string;
  readonly helperText?: string;
}

/**
 * A labelled text input with inline validation and premium styling.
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
const INPUT_BASE_CLASSES = 
  'min-h-11 w-full rounded-xl bg-card px-4 py-3 font-body text-base text-foreground outline-none placeholder:text-muted-foreground ' +
  'border-2 transition-all duration-200 ease-out ' +
  'focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted/50 ' +
  'hover:border-border/70';

export function TextField({ label, error, helperText, id, className = '', type = 'text', ...rest }: TextFieldProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error !== undefined ? `${inputId}-error` : helperText !== undefined ? `${inputId}-helper` : undefined;
  const hasError = error !== undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-body text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          {...rest}
          id={inputId}
          type={type}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          className={`${INPUT_BASE_CLASSES} ${hasError ? 'border-destructive/50 focus-visible:border-destructive focus-visible:ring-destructive/20' : 'border-border/50'} ${className}`}
        />
        {hasError && (
          <WarningCircleIcon 
            aria-hidden="true" 
            weight="regular" 
            className="absolute right-3 top-1/2 -translate-y-1/2 size-4.5 text-destructive" 
          />
        )}
      </div>
      {hasError && (
        <p id={`${inputId}-error`} role="alert" className="flex items-start gap-2 font-body text-sm text-foreground animate-in fade-in slide-in-from-top-1 duration-200">
          <WarningCircleIcon aria-hidden="true" weight="regular" className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span className="min-w-0">{error}</span>
        </p>
      )}
      {!hasError && helperText !== undefined && (
        <p id={`${inputId}-helper`} className="font-body text-sm text-muted-foreground animate-in fade-in duration-200">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function TextArea({ label, error, helperText, id, className = '', ...rest }: TextAreaProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error !== undefined ? `${inputId}-error` : helperText !== undefined ? `${inputId}-helper` : undefined;
  const hasError = error !== undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-body text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <textarea
          {...rest}
          id={inputId}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          className={`${INPUT_BASE_CLASSES} min-h-[120px] resize-y ${hasError ? 'border-destructive/50 focus-visible:border-destructive focus-visible:ring-destructive/20' : 'border-border/50'} ${className}`}
        />
        {hasError && (
          <WarningCircleIcon 
            aria-hidden="true" 
            weight="regular" 
            className="absolute right-3 top-3 size-4.5 text-destructive" 
          />
        )}
      </div>
      {hasError && (
        <p id={`${inputId}-error`} role="alert" className="flex items-start gap-2 font-body text-sm text-foreground animate-in fade-in slide-in-from-top-1 duration-200">
          <WarningCircleIcon aria-hidden="true" weight="regular" className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span className="min-w-0">{error}</span>
        </p>
      )}
      {!hasError && helperText !== undefined && (
        <p id={`${inputId}-helper`} className="font-body text-sm text-muted-foreground animate-in fade-in duration-200">
          {helperText}
        </p>
      )}
    </div>
  );
}
