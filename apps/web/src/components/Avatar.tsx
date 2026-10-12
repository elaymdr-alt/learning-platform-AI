import { useI18n } from '../lib/i18n/index.js'
import type { ReactNode } from 'react'

/**
 * Manual NovaLearn-token Avatar — a profile picture with an initials fallback.
 *
 * When `src` is empty (the common case for this read-only app where avatars
 * are never loaded from disk), `AvatarFallback` renders the user's initials
 * inside a circular frame. No `@base-ui/react`; no `<img>` is ever emitted
 * until a real source exists.
 *
 * Usage:
 *   <Avatar>
 *     <AvatarImage src={user.avatar_url} />
 *     <AvatarFallback>AL</AvatarFallback>
 *   </Avatar>
 */
export interface AvatarProps {
  readonly size?: 'sm' | 'default' | 'lg'
  readonly className?: string
  readonly children?: ReactNode
}

const AVATAR_SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'size-6',
  default: 'size-8',
  lg: 'size-10',
}

export function Avatar({ size = 'default', className = '', children }: AvatarProps): React.JSX.Element {
  const { t } = useI18n()
  return (
    <span
      aria-label={t('common.avatar')}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${AVATAR_SIZE_CLASSES[size]} align-middle ${className}`}
    >
      {children}
    </span>
  )
}

export interface AvatarImageProps {
  readonly src?: string
  readonly alt?: string
  readonly className?: string
}

export function AvatarImage({ src, alt = '', className = '' }: AvatarImageProps): React.JSX.Element {
  if (!src) {
    // Mirror the Base UI behaviour: a missing source never emits an `<img>`
    // that would 404 and log a broken-image error.
    return <></>
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`absolute inset-0 size-full rounded-full object-cover ${className}`}
    />
  )
}

export interface AvatarFallbackProps {
  readonly children: ReactNode
  readonly className?: string
  readonly delayMs?: number
}

export function AvatarFallback({ children, className = '' }: AvatarFallbackProps): React.JSX.Element {
  return (
    <span
      aria-hidden={children === undefined}
      className={`absolute inset-0 flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground ${className}`}
    >
      {children}
    </span>
  )
}