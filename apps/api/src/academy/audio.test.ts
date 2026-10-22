import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { lessonAudioManifest, segmentPath } from './audio.js';

function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), 'lpa-audio-'));
  mkdirSync(join(dir, 'git-c1-l1'));
  writeFileSync(join(dir, 'git-c1-l1', 'manifest.json'), JSON.stringify({ lesson_id: 'git-c1-l1', segments: [{ index: 0, file: '0.mp3' }] }));
  writeFileSync(join(dir, 'git-c1-l1', '0.mp3'), 'x');
  return dir;
}

describe('lesson audio files', () => {
  it('returns the manifest of a finished lesson and nothing for one without audio', () => {
    const dir = fixture();
    expect(lessonAudioManifest(dir, 'git-c1-l1')).toMatchObject({ lesson_id: 'git-c1-l1' });
    expect(lessonAudioManifest(dir, 'git-c1-l2')).toBeUndefined();
  });

  it('finds a segment file but refuses names that could leave the folder', () => {
    const dir = fixture();
    expect(segmentPath(dir, 'git-c1-l1', '0.mp3')).toBeDefined();
    expect(segmentPath(dir, 'git-c1-l1', '9.mp3')).toBeUndefined();
    expect(segmentPath(dir, '..', '0.mp3')).toBeUndefined();
    expect(segmentPath(dir, 'git-c1-l1', '../0.mp3')).toBeUndefined();
    expect(lessonAudioManifest(dir, '../etc')).toBeUndefined();
  });
});
