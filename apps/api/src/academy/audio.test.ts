import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { detectAudioFormat, lessonAudioManifest, parseBlocks, saveUploadedNarration, segmentPath, segmentPathByIndex } from './audio.js';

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

const WAV = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(8)]);
const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(16)]);

describe('narration uploaded by the owner', () => {
  it('recognises the format from the bytes, not from a name', () => {
    expect(detectAudioFormat(WAV)).toBe('wav');
    expect(detectAudioFormat(MP3)).toBe('mp3');
    expect(detectAudioFormat(Buffer.concat([Buffer.from([0xff, 0xfb]), Buffer.alloc(16)]))).toBe('mp3');
    expect(detectAudioFormat(Buffer.concat([Buffer.alloc(4), Buffer.from('ftypM4A '), Buffer.alloc(8)]))).toBe('m4a');
    expect(detectAudioFormat(Buffer.concat([Buffer.from('OggS'), Buffer.alloc(16)]))).toBe('ogg');
    expect(detectAudioFormat(Buffer.from('<html>this is not audio</html>'))).toBeUndefined();
    expect(detectAudioFormat(Buffer.alloc(3))).toBeUndefined();
  });

  it('parses the block list and refuses a malformed one', () => {
    expect(parseBlocks('intro:72,section-0:645')).toEqual([
      { id: 'intro', chars: 72 },
      { id: 'section-0', chars: 645 },
    ]);
    expect(parseBlocks(null)).toEqual([]);
    expect(parseBlocks('intro:abc')).toBeUndefined();
    expect(parseBlocks('../x:1')).toBeUndefined();
  });

  it('stores one segment, replaces older narration and rejects things that are not audio', () => {
    const dir = fixture();
    const saved = saveUploadedNarration(dir, 'git-c1-l1', WAV, [{ id: 'intro', chars: 10 }]);
    expect(saved).toEqual({ ok: true, file: '0.wav' });
    expect(existsSync(join(dir, 'git-c1-l1', '0.mp3'))).toBe(false);
    expect(segmentPath(dir, 'git-c1-l1', '0.wav')).toBeDefined();
    const manifest = JSON.parse(readFileSync(join(dir, 'git-c1-l1', 'manifest.json'), 'utf8')) as { model: string; segments: { file: string }[] };
    expect(manifest.model).toBe('uploaded');
    expect(manifest.segments).toHaveLength(1);
    expect(manifest.segments[0]?.file).toBe('0.wav');

    expect(saveUploadedNarration(dir, 'git-c1-l2', Buffer.from('not audio at all, just text'), []).ok).toBe(false);
    expect(existsSync(join(dir, 'git-c1-l2'))).toBe(false);
    expect(saveUploadedNarration(dir, '../escape', WAV, []).ok).toBe(false);
  });
});

describe('playing without a file extension', () => {
  it('finds a segment by its number in any format and adds the file size to the manifest', () => {
    const dir = fixture();
    expect(segmentPathByIndex(dir, 'git-c1-l1', '0')).toBe(segmentPath(dir, 'git-c1-l1', '0.mp3'));
    saveUploadedNarration(dir, 'git-c1-l1', WAV, []);
    expect(segmentPathByIndex(dir, 'git-c1-l1', '0')).toBe(segmentPath(dir, 'git-c1-l1', '0.wav'));
    expect(segmentPathByIndex(dir, 'git-c1-l1', '7')).toBeUndefined();
    expect(segmentPathByIndex(dir, '..', '0')).toBeUndefined();
    expect(segmentPathByIndex(dir, 'git-c1-l1', '0.wav')).toBeUndefined();
    const manifest = lessonAudioManifest(dir, 'git-c1-l1') as { segments: { bytes?: number }[] };
    expect(manifest.segments[0]?.bytes).toBe(WAV.length);
  });
});
