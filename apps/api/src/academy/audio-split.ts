import { Mp3Encoder } from '@breezystack/lamejs';

/**
 * Cuts one long recording that narrates several lessons (made by hand in Google AI Studio from `export-batches`) into
 * one recording per lesson. Pure functions on 16-bit WAV, so no tool such as ffmpeg is needed.
 *
 * The lessons were pasted in a known order and each starts with the spoken line "درس شماره N". A lesson boundary is a
 * pause: the planner expects it where the character count says (speech runs at a nearly even pace) and takes the
 * longest pause near that spot. It reports how sure it is, because a wrong cut is only found by listening.
 */

export interface Wav {
  readonly sampleRate: number;
  readonly samples: Int16Array;
}

export interface Silence {
  readonly start: number;
  readonly end: number;
}

export function parseWav(bytes: Buffer): Wav {
  if (bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WAVE') throw new Error('not a WAV file');
  let offset = 12;
  let sampleRate = 0;
  let channels = 1;
  let bits = 16;
  while (offset + 8 <= bytes.length) {
    const id = bytes.toString('latin1', offset, offset + 4);
    let size = bytes.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === 'fmt ') {
      if (bytes.readUInt16LE(body) !== 1) throw new Error('only uncompressed PCM WAV is supported');
      channels = bytes.readUInt16LE(body + 2);
      sampleRate = bytes.readUInt32LE(body + 4);
      bits = bytes.readUInt16LE(body + 14);
    } else if (id === 'data') {
      if (bits !== 16) throw new Error('only 16-bit WAV is supported');
      // A streamed file may declare 0 or 0xFFFFFFFF for the size: the data then runs to the end.
      if (size === 0 || body + size > bytes.length) size = bytes.length - body;
      const frames = Math.floor(size / (2 * channels));
      const samples = new Int16Array(frames);
      for (let i = 0; i < frames; i += 1) samples[i] = bytes.readInt16LE(body + i * 2 * channels);
      return { sampleRate, samples };
    }
    offset = body + size + (size % 2);
  }
  throw new Error('WAV has no data chunk');
}

/** Stretches of at least `minSeconds` where the signal stays below `relative` times its loud level. */
export function findSilences(wav: Wav, minSeconds = 0.3, relative = 0.02): readonly Silence[] {
  const frame = Math.max(1, Math.round(wav.sampleRate * 0.01));
  const levels: number[] = [];
  for (let start = 0; start + frame <= wav.samples.length; start += frame) {
    let sum = 0;
    for (let i = start; i < start + frame; i += 1) sum += (wav.samples[i] as number) ** 2;
    levels.push(Math.sqrt(sum / frame));
  }
  const sorted = [...levels].sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.995)] ?? 0;
  const threshold = Math.max(loud * relative, 1);
  const silences: Silence[] = [];
  let from = -1;
  levels.forEach((level, index) => {
    if (level < threshold) {
      if (from < 0) from = index;
    } else if (from >= 0) {
      if ((index - from) * 0.01 >= minSeconds) silences.push({ start: from * 0.01, end: index * 0.01 });
      from = -1;
    }
  });
  if (from >= 0 && (levels.length - from) * 0.01 >= minSeconds) silences.push({ start: from * 0.01, end: levels.length * 0.01 });
  return silences;
}

export interface BoundaryReport {
  /** Seconds into the recording where the lesson after this boundary begins. */
  readonly cut: number;
  readonly expected: number;
  readonly pauseSeconds: number;
  /** Length of the best competing pause nearby; a boundary is "sure" when its pause is clearly the longest. */
  readonly runnerUpSeconds: number;
  readonly sure: boolean;
}

/** Where each lesson after the first begins, given the characters of every lesson in order. */
export function planBoundaries(
  silences: readonly Silence[],
  totalSeconds: number,
  characters: readonly number[],
  windowFraction = 0.06,
): readonly BoundaryReport[] {
  const total = characters.reduce((sum, n) => sum + n, 0);
  // Wide enough for an uneven pace, but never as wide as the neighbouring boundary (that would make two boundaries compete).
  const shortest = (Math.min(...characters) / total) * totalSeconds;
  const window = Math.min(Math.max(45, totalSeconds * windowFraction), shortest * 0.4);
  const reports: BoundaryReport[] = [];
  let before = 0;
  let passed = 0;
  for (let i = 0; i < characters.length - 1; i += 1) {
    passed += characters[i] as number;
    const expected = (totalSeconds * passed) / total;
    const near = silences
      .filter((s) => (s.start + s.end) / 2 > before && Math.abs((s.start + s.end) / 2 - expected) <= window)
      .map((s) => ({ s, length: s.end - s.start }))
      .sort((a, b) => b.length - a.length);
    const best = near[0];
    if (best === undefined) throw new Error(`no pause found near ${expected.toFixed(0)} s for lesson ${i + 2}: the recording does not match the text`);
    const cut = (best.s.start + best.s.end) / 2;
    const runnerUp = near[1]?.length ?? 0;
    reports.push({ cut, expected, pauseSeconds: best.length, runnerUpSeconds: runnerUp, sure: best.length >= runnerUp * 1.3 });
    before = cut;
  }
  return reports;
}

/**
 * Moves a lesson's start past the spoken "درس شماره N": the first pause that begins within `announcementSeconds`
 * of the boundary ends the announcement. When there is none the start stays where it is.
 */
export function skipAnnouncement(silences: readonly Silence[], from: number, announcementSeconds = 3.5): number {
  const pause = silences.find((s) => s.start > from + 0.4 && s.start <= from + announcementSeconds);
  return pause === undefined ? from : pause.end;
}

export function slice(wav: Wav, startSeconds: number, endSeconds: number): Int16Array {
  const from = Math.max(0, Math.round(startSeconds * wav.sampleRate));
  const to = Math.min(wav.samples.length, Math.round(endSeconds * wav.sampleRate));
  return wav.samples.slice(from, to);
}

export function toMp3(samples: Int16Array, sampleRate: number, kbps = 48): Buffer {
  const encoder = new Mp3Encoder(1, sampleRate, kbps);
  const parts: Buffer[] = [];
  for (let i = 0; i < samples.length; i += 1152) {
    const out = encoder.encodeBuffer(samples.subarray(i, i + 1152));
    if (out.length > 0) parts.push(Buffer.from(out.buffer, out.byteOffset, out.length));
  }
  const tail = encoder.flush();
  if (tail.length > 0) parts.push(Buffer.from(tail.buffer, tail.byteOffset, tail.length));
  return Buffer.concat(parts);
}
