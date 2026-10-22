import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import type { ServerResponse } from 'node:http';
import { join } from 'node:path';

/**
 * Lesson narration written by `scripts/academy/generate-audio.mts` (ADR-0015): files on disk, served as they are.
 * Nothing here calls a model; a lesson with no manifest simply has no recorded narration yet.
 */

/** Ids are matched strictly, so a request can never leave the audio folder. */
const LESSON_ID = /^[a-z0-9][a-z0-9-]{0,80}$/i;
const SEGMENT_FILE = /^(\d{1,3})\.mp3$/;

export function audioDir(): string {
  const configured = process.env['LPA_AUDIO_DIR'];
  return configured === undefined || configured === '' ? join('data', 'audio') : configured;
}

/** The manifest of a finished lesson, or undefined when it has none. */
export function lessonAudioManifest(dir: string, lessonId: string): unknown {
  if (!LESSON_ID.test(lessonId)) return undefined;
  const path = join(dir, lessonId, 'manifest.json');
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as unknown) : undefined;
}

/** Path of one segment file, or undefined for a bad name or a missing file. */
export function segmentPath(dir: string, lessonId: string, file: string): string | undefined {
  if (!LESSON_ID.test(lessonId) || !SEGMENT_FILE.test(file)) return undefined;
  const path = join(dir, lessonId, file);
  return existsSync(path) ? path : undefined;
}

/** Streams an mp3 with byte-range support, which the browser needs to seek and to learn the duration. */
export function sendSegment(res: ServerResponse, path: string, range: string | undefined): void {
  const size = statSync(path).size;
  const match = range === undefined ? null : /^bytes=(\d*)-(\d*)$/.exec(range);
  const headers = { 'content-type': 'audio/mpeg', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' };
  if (match === null || (match[1] === '' && match[2] === '')) {
    res.writeHead(200, { ...headers, 'content-length': size });
    createReadStream(path).pipe(res);
    return;
  }
  const start = match[1] === '' ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = match[1] === '' || match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  if (start > end || start >= size) {
    res.writeHead(416, { 'content-range': `bytes */${size}` });
    res.end();
    return;
  }
  res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
  createReadStream(path, { start, end }).pipe(res);
}
