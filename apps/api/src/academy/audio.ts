import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import type { ServerResponse } from 'node:http';
import { join } from 'node:path';

/**
 * Lesson narration written by `scripts/academy/generate-audio.mts` (ADR-0015): files on disk, served as they are.
 * Nothing here calls a model; a lesson with no manifest simply has no recorded narration yet.
 */

/** Ids are matched strictly, so a request can never leave the audio folder. */
const LESSON_ID = /^[a-z0-9][a-z0-9-]{0,80}$/i;
const SEGMENT_FILE = /^(\d{1,3})\.(mp3|wav|m4a|ogg)$/;

const CONTENT_TYPES: Readonly<Record<string, string>> = { mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg' };

/** Not audio/*, so a download manager does not take the response over; the web app restores the real type. */
export const NARRATION_TYPE = 'application/x-lpa-narration';

/** The largest narration file the owner can upload (a 10-minute 24 kHz WAV from AI Studio is about 29 MB). */
export const MAX_UPLOAD_BYTES = 80 * 1024 * 1024;

export function audioDir(): string {
  const configured = process.env['LPA_AUDIO_DIR'];
  return configured === undefined || configured === '' ? join('data', 'audio') : configured;
}

/**
 * The manifest of a finished lesson, or undefined when it has none. Each segment also carries the size of its file
 * (`bytes`), which the browser uses to know whether its own saved copy of the recording is still the current one.
 */
export function lessonAudioManifest(dir: string, lessonId: string): unknown {
  if (!LESSON_ID.test(lessonId)) return undefined;
  const path = join(dir, lessonId, 'manifest.json');
  if (!existsSync(path)) return undefined;
  const manifest = JSON.parse(readFileSync(path, 'utf8')) as { segments?: { file?: string }[] };
  if (!Array.isArray(manifest.segments)) return manifest;
  const segments = manifest.segments.map((segment) => {
    const file = typeof segment.file === 'string' && SEGMENT_FILE.test(segment.file) ? join(dir, lessonId, segment.file) : undefined;
    return file !== undefined && existsSync(file) ? { ...segment, bytes: statSync(file).size } : segment;
  });
  return { ...manifest, segments };
}

/** Path of one segment file, or undefined for a bad name or a missing file. */
export function segmentPath(dir: string, lessonId: string, file: string): string | undefined {
  if (!LESSON_ID.test(lessonId) || !SEGMENT_FILE.test(file)) return undefined;
  const path = join(dir, lessonId, file);
  return existsSync(path) ? path : undefined;
}

/**
 * Path of segment number `index` whatever its format, for requests that name no file extension. A download manager
 * (IDM) captures URLs that end in .wav/.mp3 and responses typed audio/*, which broke playback; the narration is
 * therefore also reachable as `/audio/<lesson>/<index>` and sent with a neutral type (see `NARRATION_TYPE`).
 */
export function segmentPathByIndex(dir: string, lessonId: string, index: string): string | undefined {
  if (!LESSON_ID.test(lessonId) || !/^\d{1,3}$/.test(index)) return undefined;
  for (const extension of Object.keys(CONTENT_TYPES)) {
    const path = segmentPath(dir, lessonId, `${index}.${extension}`);
    if (path !== undefined) return path;
  }
  return undefined;
}

/** Streams an audio file with byte-range support, which the browser needs to seek and to learn the duration. */
export function sendSegment(res: ServerResponse, path: string, range: string | undefined, neutralType = false): void {
  const size = statSync(path).size;
  const match = range === undefined ? null : /^bytes=(\d*)-(\d*)$/.exec(range);
  // no-cache, not max-age: an uploaded recording replaces the old file under the same name.
  const extension = path.slice(path.lastIndexOf('.') + 1).toLowerCase();
  const headers = { 'content-type': neutralType ? NARRATION_TYPE : (CONTENT_TYPES[extension] ?? 'audio/mpeg'), 'accept-ranges': 'bytes', 'cache-control': 'private, no-cache' };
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

/** The audio format of a file, read from its first bytes (the name and the declared type are not trusted). */
export function detectAudioFormat(bytes: Buffer): 'mp3' | 'wav' | 'm4a' | 'ogg' | undefined {
  if (bytes.length < 12) return undefined;
  const head = bytes.toString('latin1', 0, 12);
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WAVE') return 'wav';
  if (head.startsWith('OggS')) return 'ogg';
  if (head.slice(4, 8) === 'ftyp') return 'm4a';
  if (head.startsWith('ID3') || (bytes[0] === 0xff && ((bytes[1] as number) & 0xe0) === 0xe0)) return 'mp3';
  return undefined;
}

/** `intro:72,section-0:645` -> blocks; undefined when it is malformed. Blocks drive the "being read" highlight. */
export function parseBlocks(raw: string | null): readonly { id: string; chars: number }[] | undefined {
  if (raw === null || raw === '') return [];
  const blocks: { id: string; chars: number }[] = [];
  for (const part of raw.split(',')) {
    const match = /^([a-z0-9-]{1,40}):(\d{1,7})$/i.exec(part);
    if (match === null) return undefined;
    blocks.push({ id: match[1] as string, chars: Number(match[2]) });
  }
  return blocks;
}

/**
 * Stores a recording the owner made elsewhere (for example in Google AI Studio) as the lesson's narration.
 * It becomes one segment covering the whole lesson and replaces any earlier narration of that lesson.
 */
export function saveUploadedNarration(
  dir: string,
  lessonId: string,
  bytes: Buffer,
  blocks: readonly { id: string; chars: number }[],
): { ok: true; file: string } | { ok: false; message: string } {
  if (!LESSON_ID.test(lessonId)) return { ok: false, message: 'bad lesson id' };
  const format = detectAudioFormat(bytes);
  if (format === undefined) return { ok: false, message: 'the file is not an mp3, wav, m4a or ogg recording' };
  const lessonDir = join(dir, lessonId);
  mkdirSync(lessonDir, { recursive: true });
  const file = `0.${format}`;
  writeFileSync(join(lessonDir, file), bytes);
  const manifest = { lesson_id: lessonId, model: 'uploaded', voice: 'uploaded', segments: [{ index: 0, file, seconds: 0, blocks }] };
  writeFileSync(join(lessonDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  // Segments of an earlier recording (other numbers, or the same number in another format) are now unreferenced.
  for (const name of readdirSync(lessonDir)) if (SEGMENT_FILE.test(name) && name !== file) rmSync(join(lessonDir, name));
  return { ok: true, file };
}
