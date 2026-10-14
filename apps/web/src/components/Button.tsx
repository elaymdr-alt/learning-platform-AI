import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { CircleNotch } from '@phosphor-icons/react';

import { useI18n } from '../lib/i18n/index.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'glass';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly isLoading?: boolean;
  readonly children: ReactNode;
}

/** Geometry and type shared by every variant; a variant only swaps the colour. */
const BUTTON_BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-xl font-body font-medium transition-all duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 min-w-9 px-3 text-xs',
  md: 'min-h-11 min-w-11 px-5 py-2.5 text-sm',
  lg: 'min-h-12 min-w-12 px-6 py-3 text-base',
  icon: 'min-h-11 min-w-11 p-0',
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-to-r from-accent to-amber-600 text-on-accent shadow-lg shadow-amber-500/25 hover:scale-[1.02] hover:shadow-amber-500/40 active:scale-[0.98]',
  secondary: 'bg-card text-foreground border border-border/50 hover:bg-muted hover:border-border active:scale-[0.98]',
  ghost: 'text-foreground hover:bg-muted active:scale-[0.98]',
  outline: 'border-2 border-border/50 bg-transparent hover:bg-muted hover:border-border active:scale-[0.98]',
  glass: 'bg-white/5 backdrop-blur-xl border border-white/10 text-foreground hover:bg-white/10 hover:border-white/20 active:scale-[0.98]',
};

/**
 * The paint a `Button` renders, for callers that need a real *anchor*.
 */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return `${BUTTON_BASE_CLASSES} ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]}`;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  isLoading = false, 
  disabled, 
  className = '', 
  children, 
  ...rest 
}: ButtonProps): React.JSX.Element {
  const { t } = useI18n();
  const isDisabled = disabled === true || isLoading;
  
  return (
    <button
      {...rest}
      disabled={isDisabled}
      className={`${buttonClasses(variant, size)} ${className}`}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <>
          <CircleNotch size={16} className="animate-spin" aria-hidden="true" />
          <span>{t('common.loading')}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
