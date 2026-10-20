/**
 * A deterministic check that a model reply is actually in Persian.
 *
 * PLATFORM-INTEGRATION.md §1.2.3 asks for a guard, not a wish: the prompt says
 * "answer in Persian", and this function is what decides whether that happened.
 * It is deliberately a *word-count* ratio rather than a regex over the whole
 * string, because a Persian answer about code legitimately contains English
 * identifiers (`Array.prototype.map`, `SELECT`) — those must not trip the guard,
 * while Finglish ("in kar ra anjam bede") must.
 *
 * Code is removed before counting: fenced blocks and inline spans are quoted
 * material, not the teacher's own voice. Removing them means an answer that is
 * only a code block has no Persian words and is therefore rejected, which is the
 * honest outcome — the learner asked a question, not for a snippet.
 */

const PERSIAN_LETTER = /[\u0600-\u06FF]/;
const LATIN_WORD = /^[A-Za-z][A-Za-z'’-]*$/;

/** Fenced and inline code, replaced by a space so words on either side stay separate. */
export function stripCode(text: string): string {
  return text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');
}

export interface LanguageMix {
  readonly persian: number;
  readonly latin: number;
}

/** Words containing a Persian letter vs words written only in Latin letters. */
export function languageMix(text: string): LanguageMix {
  const words = stripCode(text).match(/[\p{L}\p{M}]+/gu) ?? [];
  let persian = 0;
  let latin = 0;
  for (const word of words) {
    if (PERSIAN_LETTER.test(word)) persian += 1;
    else if (LATIN_WORD.test(word)) latin += 1;
  }
  return { persian, latin };
}

/**
 * True when at least half of the prose words carry Persian letters.
 *
 * A Persian sentence quoting a few English terms passes; an English sentence
 * with one Persian word in it does not. An empty or code-only reply never
 * passes: there is nothing Persian to show the learner.
 */
export function isMostlyPersian(text: string): boolean {
  const { persian, latin } = languageMix(text);
  return persian > 0 && persian >= latin;
}

/** Appended to the system prompt for the single retry the guard allows. */
export const PERSIAN_RETRY_INSTRUCTION =
  'دوباره بنویس. این بار کل پاسخ باید فارسی باشد؛ حتی توضیح‌ها و جمله‌های کوتاه. اصطلاح فنی را می‌توانی یک بار با معادل انگلیسی در پرانتز بیاوری، اما هیچ جمله‌ای را به انگلیسی یا فینگلیش ننویس.';

/** Shown instead of English text when the retry also fails (§1.2.3). */
export const PERSIAN_UNAVAILABLE =
  'پاسخ فارسی آماده نشد. یک بار دیگر بپرسید؛ اگر تکرار شد، سؤال را کوتاه‌تر یا مشخص‌تر بنویسید.';
