import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  readonly isLoading?: boolean;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  secondary: 'bg-card text-foreground border border-border hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
};

export function Button({ variant = 'primary', isLoading = false, disabled, className = '', children, ...rest }: ButtonProps): React.JSX.Element {
  return (
    <button
      {...rest}
      disabled={disabled === true || isLoading}
      className={`min-h-11 min-w-11 rounded-md px-5 py-2.5 font-body text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {isLoading ? 'Loading…' : children}
    </button>
  );
}
