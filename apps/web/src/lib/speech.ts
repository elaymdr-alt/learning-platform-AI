import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { translate, type Language } from './i18n/index.js';
import type { AcademyLessonView } from './queries.js';

/**
 * Reading a lesson out loud, with the browser's own speech engine.
 *
 * Why the Web Speech API and not a recorded audio file: a lesson is text that changes with the
 * content, and 539 lessons of Persian audio is a pipeline (TTS, storage, caching, invalidation) that
 * this project does not need yet. `speechSynthesis` is in every current browser, costs nothing, works
 * offline, and — the part that matters for a learner — supports a playback rate.
 *
 * Three behaviours are deliberate:
 *  - **One utterance per section, not one per lesson.** Chrome silently stops long utterances after
 *    roughly fifteen seconds, and a single utterance would give no way to know where the reader is.
 *    Chunking also gives the highlight for free.
 *  - **A generation counter.** `cancel()` fires `onerror`/`onend` on the utterance it interrupted;
 *    without the counter those callbacks would restart reading after the learner pressed stop.
 *  - **The device's Persian voice, or none.** There is no bundled voice: if the machine has no `fa`
 *    voice the engine still speaks, but the pronunciation will be wrong, so the toolbar says so
 *    instead of pretending.
 */

export interface SpeechChunk {
  /** Matches a `data-speak-id` in the page, so the section being read can be highlighted. */
  readonly id: string;
  readonly text: string;
}

/** One utterance: a slice of a block, short enough that the engine never drops it. */
interface SpeechPiece {
  readonly chunkId: string;
  readonly text: string;
}

/** Offered speeds. 1 is the engine's own pace; slower is for dense material, faster for review. */
export const SPEECH_RATES = [0.75, 1, 1.25, 1.5] as const;
export type SpeechRate = (typeof SPEECH_RATES)[number];

export type SpeechStatus = 'idle' | 'speaking' | 'paused';

const RATE_STORAGE_KEY = 'novalearn-speech-rate';
const VOICE_LANG = 'fa-IR';

export function readStoredRate(): SpeechRate {
  try {
    const stored = Number(window.localStorage.getItem(RATE_STORAGE_KEY));
    return SPEECH_RATES.find((rate) => rate === stored) ?? 1;
  } catch {
    // Blocked storage: the speed still works for this page view, it just is not remembered.
    return 1;
  }
}

export function storeRate(rate: SpeechRate): void {
  try {
    window.localStorage.setItem(RATE_STORAGE_KEY, String(rate));
  } catch {
    // Ignored on purpose (private browsing).
  }
}

/** The best Persian voice installed, preferring `fa-IR` over any other `fa-*`. */
function persianVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const persian = voices.filter((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith('fa'));
  return persian.find((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith('fa-ir')) ?? persian[0] ?? null;
}

/** Scrolls the section being read into view, but only when it has left the viewport. */
function keepVisible(id: string): void {
  if (typeof document === 'undefined') return;
  const element = document.querySelector(`[data-speak-id="${id}"]`);
  if (!(element instanceof HTMLElement) || typeof element.scrollIntoView !== 'function') return;
  const rect = element.getBoundingClientRect();
  const margin = 120;
  if (rect.top < margin || rect.bottom > window.innerHeight - margin) {
    element.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

/**
 * Cuts a block into utterance-sized pieces at sentence boundaries.
 *
 * Chrome drops utterances longer than roughly fifteen seconds when it uses a remote voice, which a
 * long paragraph easily reaches: the reading would stop mid-section with no error. Splitting keeps
 * every utterance short enough, and the pieces still report the same block id, so the highlight
 * stays on the section instead of jumping sentence by sentence.
 */
export function splitForSpeech(text: string, maxChars = 300): readonly string[] {
  const sentences = text
    .split(/(?<=[.!?؟…])\s+/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== '');
  if (sentences.length === 0) return [text];

  const pieces: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (current !== '' && current.length + sentence.length + 1 > maxChars) {
      pieces.push(current);
      current = sentence;
    } else {
      current = current === '' ? sentence : `${current} ${sentence}`;
    }
  }
  if (current !== '') pieces.push(current);
  return pieces;
}

export interface Speech {
  readonly supported: boolean;
  /** False when the device has no Persian voice: reading still works, the pronunciation will not. */
  readonly hasPersianVoice: boolean;
  readonly status: SpeechStatus;
  /** The `data-speak-id` of the section being read, or null. */
  readonly speakingId: string | null;
  readonly rate: SpeechRate;
  readonly setRate: (rate: SpeechRate) => void;
  /** Play from the start when idle, pause while speaking, resume while paused. */
  readonly toggle: () => void;
  readonly stop: () => void;
  /** Only a recording can be moved around; the device voice has no position, so it leaves this out. */
  readonly seek?: SpeechSeek;
}

export interface SpeechSeek {
  /** Seconds played of the current recording, and its length (0 until the browser knows it). */
  readonly position: number;
  readonly duration: number;
  readonly seekTo: (seconds: number) => void;
  /** Moves back (negative) or forward by some seconds; past either end it goes to the neighbouring part. */
  readonly skip: (seconds: number) => void;
}

export function useSpeech(chunks: readonly SpeechChunk[]): Speech {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [rate, setRateState] = useState<SpeechRate>(readStoredRate);
  const [hasPersianVoice, setHasPersianVoice] = useState(false);

  /** Which piece is being read, so a speed change can restart it in place. */
  const indexRef = useRef(0);
  /** Bumped by every start and stop; a callback from an older run is ignored. */
  const runRef = useRef(0);
  const rateRef = useRef(rate);
  const piecesRef = useRef<readonly SpeechPiece[]>([]);
  const speakRef = useRef<(index: number) => void>(() => {});

  // The blocks are the unit of highlighting; the pieces are the unit of speech (see `splitForSpeech`).
  const pieces = useMemo<readonly SpeechPiece[]>(
    () => chunks.flatMap((chunk) => splitForSpeech(chunk.text).map((text) => ({ chunkId: chunk.id, text }))),
    [chunks],
  );

  useEffect(() => {
    piecesRef.current = pieces;
  }, [pieces]);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  // `getVoices()` is empty until the engine has loaded, and Chrome only announces that with an
  // event. The timeout is the fallback for engines that never fire it.
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const update = (): void => setHasPersianVoice(persianVoice() !== null);
    update();
    synth.addEventListener?.('voiceschanged', update);
    const timer = window.setTimeout(update, 500);
    return () => {
      synth.removeEventListener?.('voiceschanged', update);
      window.clearTimeout(timer);
    };
  }, [supported]);

  const stop = useCallback((): void => {
    if (!supported) return;
    runRef.current += 1;
    window.speechSynthesis.cancel();
    setStatus('idle');
    setSpeakingId(null);
  }, [supported]);

  const speak = (index: number): void => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const list = piecesRef.current;
    const piece = list[index];
    if (piece === undefined) {
      stop();
      return;
    }

    runRef.current += 1;
    const run = runRef.current;
    // A fresh start must not queue behind the sentence still being spoken.
    const wasBusy = synth.speaking || synth.pending;
    synth.cancel();

    const start = (): void => {
      // The engine may have been stopped or restarted while this was waiting for its tick.
      if (runRef.current !== run) return;
      const utterance = new SpeechSynthesisUtterance(piece.text);
      utterance.lang = VOICE_LANG;
      utterance.rate = rateRef.current;
      const voice = persianVoice();
      if (voice !== null) utterance.voice = voice;

      utterance.onend = (): void => {
        if (runRef.current !== run) return;
        const next = index + 1;
        if (next >= list.length) {
          setStatus('idle');
          setSpeakingId(null);
          return;
        }
        speakRef.current(next);
      };
      utterance.onerror = (event): void => {
        if (runRef.current !== run) return;
        // "interrupted"/"canceled" are our own cancel(): stopping already reset the state.
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setStatus('idle');
        setSpeakingId(null);
      };
      synth.speak(utterance);
    };

    indexRef.current = index;
    setSpeakingId(piece.chunkId);
    setStatus('speaking');
    keepVisible(piece.chunkId);

    // Chrome drops an utterance queued in the same tick as `cancel()`. One tick of separation is
    // enough, and it is only needed when something was actually playing (a restart or a speed
    // change) — a first play has nothing to cancel and starts immediately.
    if (wasBusy) window.setTimeout(start, 0);
    else start();
  };

  // Assigned after every render so `onend` always calls the current closure.
  useEffect(() => {
    speakRef.current = speak;
  });

  const toggle = (): void => {
    if (!supported) return;
    if (status === 'speaking') {
      window.speechSynthesis.pause();
      setStatus('paused');
      return;
    }
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('speaking');
      return;
    }
    speak(0);
  };

  const setRate = (next: SpeechRate): void => {
    setRateState(next);
    storeRate(next);
    // The rate is fixed per utterance, so a change mid-sentence restarts the current section.
    rateRef.current = next;
    if (status !== 'idle') speak(indexRef.current);
  };

  // A different lesson replaces the chunk list: never keep reading the previous one. The check is
  // on the *content*, not on the array's identity — a caller that rebuilds the list on every render
  // (which is easy to do) must not silence the reader.
  const previousChunks = useRef<readonly SpeechChunk[] | null>(null);
  useEffect(() => {
    const previous = previousChunks.current;
    previousChunks.current = chunks;
    if (!supported || previous === null || previous === chunks) return;
    const same = previous.length === chunks.length && previous.every((chunk, index) => chunk.id === chunks[index]?.id && chunk.text === chunks[index]?.text);
    if (same) return;
    window.speechSynthesis.cancel();
    setStatus('idle');
    setSpeakingId(null);
  }, [chunks, supported]);

  // Leaving the page must stop the voice, or it keeps reading in the background.
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    return () => synth.cancel();
  }, [supported]);

  return { supported, hasPersianVoice, status, speakingId, rate, setRate, toggle, stop };
}

/**
 * The lesson as speech, one chunk per visual block.
 *
 * Code blocks and quiz questions are left out on purpose: reading code aloud is noise, and the quiz
 * is meant to be answered by looking at it. Everything a learner would read as prose is included,
 * in the same order it appears on the page.
 */
export function lessonSpeechChunks(lesson: AcademyLessonView, language: Language): readonly SpeechChunk[] {
  const chunks: SpeechChunk[] = [];
  const intro = [lesson.title, lesson.objective].filter((part) => part.trim() !== '').join('. ');
  if (intro !== '') chunks.push({ id: 'intro', text: intro });

  lesson.sections.forEach((section, index) => {
    const parts = [section.heading, ...section.paragraphs, ...(section.bullets ?? [])].filter((part) => part.trim() !== '');
    if (parts.length > 0) chunks.push({ id: `section-${index}`, text: parts.join('. ') });
  });

  if (lesson.key_points.length > 0) {
    chunks.push({ id: 'key-points', text: [translate(language, 'academy.keyPoints'), ...lesson.key_points].join('. ') });
  }
  if (lesson.pitfalls.length > 0) {
    chunks.push({ id: 'pitfalls', text: [translate(language, 'academy.pitfalls'), ...lesson.pitfalls].join('. ') });
  }
  if (lesson.pro_tip.trim() !== '') {
    chunks.push({ id: 'pro-tip', text: [translate(language, 'academy.proTip'), lesson.pro_tip].join('. ') });
  }

  return chunks;
}
