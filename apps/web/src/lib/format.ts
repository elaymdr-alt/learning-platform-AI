/**
 * Formatting helpers shared across pages.
 *
 * Kept dependency-free and locale-explicit so a value's presentation lives in
 * one place: `initialsOf` feeds both the header avatar and the profile hero,
 * and `formatDateLong` is the single "1 February 2026" spelling.
 */

/** `Ada Lovelace` → `AL`; `ada` → `A`. Never returns an empty string. */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter((part) => part.length > 0);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase();
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase();
}

/**
 * `2026-01-01T00:00:00Z` → `1 January 2026`, in the viewer's own locale and
 * timezone (pass `dateLocale` from `useI18n()` to follow the interface language). Falls back to the raw string when the timestamp will not parse, so
 * a bad server value shows itself instead of becoming `Invalid Date`.
 */
export function formatDateLong(iso: string, locale?: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}
