import { useId, type InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly error?: string;
  readonly helperText?: string;
}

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
        <p id={`${inputId}-error`} role="alert" className="font-body text-sm text-destructive">
          {error}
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
