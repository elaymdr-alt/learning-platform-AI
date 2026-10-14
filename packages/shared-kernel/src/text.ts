/**
 * Deterministic text primitives.
 *
 * Shared so that keyword retrieval, answer scoring and content matching all use
 * the same normalisation. Divergent tokenisers across components would make
 * retrieval scores and scoring scores incomparable (phase 11 §16).
 */

export const STOP_WORDS: ReadonlySet<string> = new Set([
  'the',
  'a',
  'an',
  'of',
  'to',
  'and',
  'or',
  'is',
  'it',
  'that',
  'this',
  'in',
  'on',
  'for',
  'with',
  'as',
  'be',
  'by',
]);

/**
 * Lower-cases and strips punctuation. Persian is kept and unified: Arabic yeh/kaf
 * become Persian ی/ک, diacritics and tatweel are dropped, the zero-width non-joiner
 * becomes a space and Persian/Arabic digits become Latin, so an answer typed on any
 * keyboard scores the same.
 */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/‌/g, ' ')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^a-z0-9ء-غف-يپچژکگی\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenise(text: string): readonly string[] {
  return normalise(text)
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/** Fraction of expected tokens present in the candidate text. */
export function tokenOverlap(candidate: string, expected: string): number {
  const candidateTokens = new Set(tokenise(candidate));
  const expectedTokens = tokenise(expected);
  if (expectedTokens.length === 0) return 0;
  const overlap = expectedTokens.filter((token) => candidateTokens.has(token)).length;
  return overlap / expectedTokens.length;
}
