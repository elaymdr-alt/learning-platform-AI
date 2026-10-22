/**
 * Splits a lesson's spoken blocks into narration segments: runs of consecutive blocks that fit in one
 * text-to-speech request. Pure, so the generation script and its tests share one definition.
 */

export interface SpokenBlock {
  readonly id: string;
  readonly text: string;
}

export interface AudioSegment {
  readonly index: number;
  /** The blocks this segment narrates, in order; used by the player to highlight the section being read. */
  readonly blocks: readonly { readonly id: string; readonly chars: number }[];
  readonly text: string;
}

export const DEFAULT_SEGMENT_CHARS = 1600;

/** Cuts text at sentence boundaries into pieces of at most `max` characters; a longer sentence stays whole. */
export function splitSentences(text: string, max: number): readonly string[] {
  const sentences = text
    .split(/(?<=[.!?؟…])\s+/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== '');
  const pieces: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (current !== '' && current.length + sentence.length + 1 > max) {
      pieces.push(current);
      current = sentence;
    } else {
      current = current === '' ? sentence : `${current} ${sentence}`;
    }
  }
  if (current !== '') pieces.push(current);
  return pieces.length === 0 ? [text] : pieces;
}

export function planAudioSegments(blocks: readonly SpokenBlock[], maxChars = DEFAULT_SEGMENT_CHARS): readonly AudioSegment[] {
  const segments: AudioSegment[] = [];
  let texts: string[] = [];
  let used: { id: string; chars: number }[] = [];
  let length = 0;

  const flush = (): void => {
    if (texts.length === 0) return;
    segments.push({ index: segments.length, blocks: used, text: texts.join('\n') });
    texts = [];
    used = [];
    length = 0;
  };
  const add = (id: string, text: string): void => {
    if (length > 0 && length + text.length + 1 > maxChars) flush();
    texts.push(text);
    const last = used[used.length - 1];
    if (last !== undefined && last.id === id) last.chars += text.length;
    else used.push({ id, chars: text.length });
    length += text.length + 1;
  };

  for (const block of blocks) {
    const text = block.text.trim();
    if (text === '') continue;
    for (const piece of text.length > maxChars ? splitSentences(text, maxChars) : [text]) add(block.id, piece);
  }
  flush();
  return segments;
}
