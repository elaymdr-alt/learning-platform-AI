import type { ReactNode } from 'react'

/**
 * Manual NovaLearn-token Switch — a true/false toggle.
 *
 * Uses a hidden checkbox for state, with a custom styled thumb. Follows
 * MASTER.md accessibility requirements: always announces its label,
 * never a silent loading state. No `@base-ui/react`.
 *
 * Usage: <Switch checked={theme === 'light'} onCheckedChange={setTheme} />
 */
export interface SwitchProps {
  readonly checked?: boolean
  readonly onCheckedChange?: (checked: boolean) => void
  readonly disabled?: boolean
  readonly className?: string
  readonly label?: ReactNode
}

export function Switch({
  checked = false,
  onCheckedChange,
  disabled = false,
  className = '',
  label,
  ...rest
}: SwitchProps): React.JSX.Element {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCheckedChange?.(e.target.checked)
  }

  return (
    <label
      className={`inline-flex items-center cursor-pointer select-none ${disabled ? 'opacity-50' : ''} ${className}`}
      {...rest}
    >
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-flex h-5 w-9 items-center justify-center rounded-full border border-transparent transition-all duration-200 ease-out ${checked
            ? 'bg-gradient-to-r from-amber-500 to-yellow-500'
            : 'bg-input border-input/30'}`}
        >
          <span
            className={`pointer-events-none block shrink-0 h-4 w-4 rounded-full bg-white shadow ring-0 transition-transform duration-200 ${checked ? 'translate-x-4' : ''}`}
          />
        </span>
      </span>
      {label && (
        <span className="ml-2 text-sm font-medium text-foreground">{label}</span>
      )}
    </label>
  )
}