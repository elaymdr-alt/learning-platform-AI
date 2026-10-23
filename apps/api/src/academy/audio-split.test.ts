import { describe, expect, it } from 'vitest';

import { findSilences, parseWav, planBoundaries, skipAnnouncement, slice, toMp3 } from './audio-split.js';

const RATE = 8000;

/** A WAV made of [seconds, loud] stretches: a tone where loud, nothing where not. */
function wav(parts: readonly (readonly [number, boolean])[]): Buffer {
  const samples: number[] = [];
  for (const [seconds, loud] of parts) {
    for (let i = 0; i < seconds * RATE; i += 1) samples.push(loud ? Math.round(9000 * Math.sin((i / RATE) * 2 * Math.PI * 220)) : 0);
  }
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(s, i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'latin1');
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8, 'latin1');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'latin1');
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

// Three lessons (40 s, 40 s, 20 s of speech) with short pauses (0.4 s) inside and a long one (1.5 s) between lessons.
const SPEECH: readonly (readonly [number, boolean])[] = [
  [10, true], [0.4, false], [10, true], [0.4, false], [10, true], [0.4, false], [10, true],
  [1.5, false],
  [10, true], [0.4, false], [10, true], [0.4, false], [10, true], [0.4, false], [10, true],
  [1.5, false],
  [10, true], [0.4, false], [10, true],
];

describe('splitting one recording into lessons', () => {
  const parsed = parseWav(wav(SPEECH));

  it('reads a WAV and finds every pause', () => {
    expect(parsed.sampleRate).toBe(RATE);
    expect(findSilences(parsed)).toHaveLength(9);
    expect(findSilences(parsed, 1)).toHaveLength(2);
  });

  it('puts each boundary in the long pause nearest where the characters say it should be', () => {
    const total = parsed.samples.length / RATE;
    const reports = planBoundaries(findSilences(parsed), total, [4000, 4000, 2000]);
    expect(reports).toHaveLength(2);
    // First long pause: after 4 x 10 s of speech and 3 x 0.4 s of short pauses, 1.5 s long.
    expect(reports[0]?.cut).toBeCloseTo(41.2 + 0.75, 0);
    expect(reports[0]?.sure).toBe(true);
    expect(reports[1]?.cut).toBeGreaterThan(reports[0]?.cut as number);
    expect(reports[1]?.sure).toBe(true);
  });

  it('says so when the recording cannot belong to the text', () => {
    expect(() => planBoundaries([], 100, [1, 1])).toThrow(/does not match/);
  });

  it('skips a short spoken announcement at the start of a lesson', () => {
    const silences = [{ start: 10, end: 10.5 }, { start: 11.8, end: 12.1 }, { start: 30, end: 30.5 }];
    expect(skipAnnouncement(silences, 10.5)).toBeCloseTo(12.1, 5);
    expect(skipAnnouncement(silences, 20)).toBe(20);
  });

  it('slices samples and encodes them as mp3', () => {
    const part = slice(parsed, 0, 2);
    expect(part.length).toBe(2 * RATE);
    const mp3 = toMp3(part, RATE);
    expect(mp3.length).toBeGreaterThan(100);
    expect(mp3[0]).toBe(0xff);
  });
});
