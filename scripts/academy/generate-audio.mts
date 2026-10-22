/**
 * Generates the narration of every academy lesson with Gemini TTS (ADR-0015) and writes it to disk.
 *
 *   npm run audio:generate                       all lessons, resumable
 *   npm run audio:generate -- --course=git       one course
 *   npm run audio:generate -- --lesson=<id>      one lesson
 *   npm run audio:generate -- --limit=20         stop after 20 segments (a trial run)
 *   npm run audio:generate -- --delay=15         seconds between requests (default 8)
 *
 * Output: data/audio/<lesson-id>/<n>.mp3 and, once every segment of the lesson exists, manifest.json.
 * Finished segments are skipped, so the script can be stopped and started again at any time. A daily
 * quota error ends the run cleanly: start it again tomorrow. Needs GEMINI_API_KEY in .env.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { Mp3Encoder } from '@breezystack/lamejs';

import { ACADEMY_COURSES, DEFAULT_PROFILE, academySkillById, planAudioSegments, studyOrder } from '../../packages/content/src/index.js';
import { lessonSpeechChunks } from '../../apps/web/src/lib/speech.js';

const MODEL = 'gemini-2.5-flash-preview-tts';
const VOICE = 'Kore';
const SAMPLE_RATE = 24000;
const MP3_KBPS = 48;

function arg(name: string): string | undefined {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit?.slice(name.length + 3);
}

/** GEMINI_API_KEY, then GEMINI_API_KEY_2, _3: when one key's daily quota is used up the next one takes over. */
function loadKeys(): string[] {
  const file = existsSync('.env') ? readFileSync('.env', 'utf8').split(String.fromCharCode(10)).map((l) => l.trim()) : [];
  const keys: string[] = [];
  for (const name of ['GEMINI_API_KEY', 'GEMINI_API_KEY_2', 'GEMINI_API_KEY_3']) {
    const line = file.find((l) => l.startsWith(`${name}=`));
    const value = process.env[name] ?? (line === undefined ? '' : line.slice(name.length + 1).trim());
    if (value !== '') keys.push(value);
  }
  if (keys.length === 0) throw new Error('GEMINI_API_KEY is missing: put it in .env (ADR-0015)');
  return keys;
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function pcmToMp3(pcm: Buffer): Buffer {
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  const encoder = new Mp3Encoder(1, SAMPLE_RATE, MP3_KBPS);
  const parts: Uint8Array[] = [];
  for (let i = 0; i < samples.length; i += 1152) {
    const frame = encoder.encodeBuffer(samples.subarray(i, i + 1152));
    if (frame.length > 0) parts.push(Buffer.from(frame.buffer, frame.byteOffset, frame.length));
  }
  const tail = encoder.flush();
  if (tail.length > 0) parts.push(Buffer.from(tail.buffer, tail.byteOffset, tail.length));
  return Buffer.concat(parts);
}

class DailyQuotaError extends Error {}

/** One request; returns raw 16-bit PCM. Retries rate limits and the model's occasional empty answers. */
async function synthesize(key: string, text: string): Promise<Buffer> {
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
        },
      }),
    });
    const raw = await response.text();
    if (response.ok) {
      const data = (JSON.parse(raw) as { candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[] }).candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (data !== undefined) return Buffer.from(data, 'base64');
      console.warn(`  empty answer (attempt ${attempt}), retrying`);
      await sleep(5000);
      continue;
    }
    if (response.status === 429) {
      if (/PerDay|per day/i.test(raw)) throw new DailyQuotaError(raw.slice(0, 300));
      const wait = /"retryDelay":\s*"(\d+(?:\.\d+)?)s"/.exec(raw);
      const seconds = wait === null ? 30 * attempt : Number(wait[1]) + 2;
      console.warn(`  rate limited, waiting ${seconds}s`);
      await sleep(seconds * 1000);
      continue;
    }
    if (response.status >= 500) {
      console.warn(`  server error ${response.status}, retrying`);
      await sleep(10000 * attempt);
      continue;
    }
    throw new Error(`Gemini ${response.status}: ${raw.slice(0, 300)}`);
  }
  throw new Error('gave up after 6 attempts');
}

async function main(): Promise<void> {
  const keys = loadKeys();
  let keyIndex = 0;
  const onlyCourse = arg('course');
  const onlyLesson = arg('lesson');
  const limit = Number(arg('limit') ?? '0') || Number.POSITIVE_INFINITY;
  const delayMs = (Number(arg('delay') ?? '8') || 8) * 1000;

  const synthesizeWithFallback = async (text: string): Promise<Buffer> => {
    for (;;) {
      try {
        return await synthesize(keys[keyIndex] as string, text);
      } catch (error) {
        if (!(error instanceof DailyQuotaError) || keyIndex + 1 >= keys.length) throw error;
        keyIndex += 1;
        console.warn(`  daily quota used up, switching to key ${keyIndex + 1}`);
      }
    }
  };

  let made = 0;
  let lessonsDone = 0;
  let lessonsTotal = 0;
  try {
    // In the order the learner will study them (so the free quota goes to the lessons needed first), then the rest.
    const allLessons = new Map(ACADEMY_COURSES.flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => [lesson.id, { course: course.id, lesson }] as const))));
    const ordered = [
      ...studyOrder(DEFAULT_PROFILE).flatMap((skillId) => academySkillById(skillId)?.lesson_ids ?? []),
      ...allLessons.keys(),
    ].filter((id, index, all) => all.indexOf(id) === index);
    for (const id of ordered) {
      const entry = allLessons.get(id);
      if (entry === undefined) continue;
      const { course, lesson } = entry;
      {
        if (onlyCourse !== undefined && course !== onlyCourse) continue;
        if (onlyLesson !== undefined && lesson.id !== onlyLesson) continue;
        lessonsTotal += 1;
        const dir = join('data', 'audio', lesson.id);
        if (existsSync(join(dir, 'manifest.json'))) {
          lessonsDone += 1;
          continue;
        }
        const chunks = lessonSpeechChunks(lesson as never, 'fa');
        const segments = planAudioSegments(chunks);
        mkdirSync(dir, { recursive: true });
        const entries: { index: number; file: string; seconds: number; blocks: unknown }[] = [];
        for (const segment of segments) {
          const file = `${segment.index}.mp3`;
          const path = join(dir, file);
          let bytes: Buffer;
          if (existsSync(path)) {
            bytes = readFileSync(path);
          } else {
            if (made >= limit) throw new LimitReached();
            console.log(`${lesson.id} #${segment.index + 1}/${segments.length} (${segment.text.length} chars)`);
            bytes = pcmToMp3(await synthesizeWithFallback(segment.text));
            writeFileSync(path, bytes);
            made += 1;
            await sleep(delayMs);
          }
          entries.push({ index: segment.index, file, seconds: Math.round((bytes.length * 8) / (MP3_KBPS * 1000) * 10) / 10, blocks: segment.blocks });
        }
        writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ lesson_id: lesson.id, model: MODEL, voice: VOICE, segments: entries }, null, 2));
        lessonsDone += 1;
      }
    }
  } catch (error) {
    if (error instanceof LimitReached) console.log(`stopped: --limit reached`);
    else if (error instanceof DailyQuotaError) console.log(`stopped: daily quota is used up, run it again tomorrow.\n${error.message}`);
    else throw error;
  }
  console.log(`segments made this run: ${made}; lessons complete: ${lessonsDone}/${lessonsTotal}`);
}

class LimitReached extends Error {}

await main();
