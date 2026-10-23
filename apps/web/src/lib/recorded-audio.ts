import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, apiFetch, apiFetchBlob, apiUploadFile } from './api-client.js';
import type { SpeechChunk, SpeechRate, SpeechSeek, SpeechStatus } from './speech.js';
import { readStoredRate, storeRate, type Speech } from './speech.js';
import { getSavedNarration, saveNarration } from './narration-cache.js';
import { currentLearnerId } from './queries.js';

/**
 * Recorded lesson narration (ADR-0015): the files that `scripts/academy/generate-audio.mts` wrote, played in
 * order. It has the same shape as the browser-voice `Speech`, so the lesson page uses whichever exists:
 * the recording when the lesson has a manifest, the device voice otherwise.
 */

interface ManifestSegment {
  readonly index: number;
  readonly file: string;
  readonly seconds: number;
  /** Size of the file on the server; the saved copy in this browser is valid only while it matches. */
  readonly bytes?: number;
  readonly blocks: readonly { readonly id: string; readonly chars: number }[];
}
interface Manifest {
  readonly lesson_id: string;
  readonly segments: readonly ManifestSegment[];
}

const audioPath = (lessonId: string, file = ''): string => {
  const learner = currentLearnerId() ?? '';
  return `/v1/learners/${encodeURIComponent(learner)}/academy/audio/${encodeURIComponent(lessonId)}${file === '' ? '' : `/${file}`}`;
};

/**
 * Uploads a recording the owner made elsewhere (Google AI Studio) as this lesson's narration. The chunks tell the
 * API how the lesson's blocks are laid out, so the page can still highlight the section being read.
 */
export function useUploadNarration(lessonId: string | undefined, chunks: readonly SpeechChunk[]): (file: File) => Promise<void> {
  const queryClient = useQueryClient();
  return useCallback(
    async (file: File): Promise<void> => {
      if (lessonId === undefined) throw new Error('no lesson to attach the recording to');
      const blocks = chunks.map((chunk) => `${chunk.id}:${chunk.text.length}`).join(',');
      await apiUploadFile(`${audioPath(lessonId)}?blocks=${encodeURIComponent(blocks)}`, file);
      // Keep the file in this browser too, so playing it never has to download it again.
      await saveNarration(`${lessonId}/0`, file);
      await queryClient.invalidateQueries({ queryKey: ['academy-audio', lessonId] });
    },
    [lessonId, chunks, queryClient],
  );
}

const MEDIA_TYPES: Readonly<Record<string, string>> = { mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg' };
const mediaType = (file: string): string => MEDIA_TYPES[file.slice(file.lastIndexOf('.') + 1).toLowerCase()] ?? 'audio/mpeg';

/** Which block of a segment is being read, from how far through the segment the playback is. */
export function blockAt(segment: ManifestSegment, fraction: number): string | null {
  const total = segment.blocks.reduce((sum, block) => sum + block.chars, 0);
  if (total === 0) return segment.blocks[0]?.id ?? null;
  let passed = 0;
  for (const block of segment.blocks) {
    passed += block.chars;
    if (fraction * total < passed) return block.id;
  }
  return segment.blocks[segment.blocks.length - 1]?.id ?? null;
}

export function useRecordedAudio(lessonId: string | undefined): Speech | null {
  const manifestQuery = useQuery({
    queryKey: ['academy-audio', lessonId],
    queryFn: async (): Promise<Manifest | null> => {
      try {
        return await apiFetch<Manifest>(audioPath(lessonId ?? ''));
      } catch (error) {
        // No recording yet is the normal case for a lesson that has not been generated.
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    enabled: lessonId !== undefined && currentLearnerId() !== undefined,
    retry: false,
    staleTime: 60_000,
  });
  const manifest = manifestQuery.data ?? null;

  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [rate, setRateState] = useState<SpeechRate>(readStoredRate);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urls = useRef(new Map<number, string>());
  const indexRef = useRef(0);
  const rateRef = useRef(rate);
  /** Bumped on stop and on lesson change, so a segment still downloading never starts afterwards. */
  const runRef = useRef(0);

  const urlOf = useCallback(
    async (index: number): Promise<string | undefined> => {
      const segment = manifest?.segments?.[index];
      if (segment === undefined || lessonId === undefined) return undefined;
      const cached = urls.current.get(index);
      if (cached !== undefined) return cached;
      const key = `${lessonId}/${segment.index}`;
      let blob = await getSavedNarration(key, segment.bytes);
      if (blob === undefined) {
        // Asked for by number, without a file extension, and sent with a neutral type: a download manager
        // (IDM) takes over .wav/.mp3 URLs and audio/* responses, and playback then never starts.
        const downloaded = await apiFetchBlob(audioPath(lessonId, String(segment.index)));
        blob = downloaded.slice(0, downloaded.size, mediaType(segment.file));
        if (segment.bytes !== undefined) void saveNarration(key, blob);
      }
      const url = URL.createObjectURL(blob);
      urls.current.set(index, url);
      return url;
    },
    [manifest, lessonId],
  );

  const release = useCallback((): void => {
    runRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    for (const url of urls.current.values()) URL.revokeObjectURL(url);
    urls.current.clear();
    setStatus('idle');
    setSpeakingId(null);
    setPosition(0);
    setDuration(0);
  }, []);

  const playSegment = useCallback(
    async (index: number): Promise<void> => {
      const segment = manifest?.segments?.[index];
      if (segment === undefined) {
        release();
        return;
      }
      runRef.current += 1;
      const run = runRef.current;
      indexRef.current = index;
      setStatus('speaking');
      setSpeakingId(segment.blocks[0]?.id ?? null);
      let url: string | undefined;
      try {
        url = await urlOf(index);
      } catch {
        if (runRef.current === run) release();
        return;
      }
      if (runRef.current !== run || url === undefined) return;

      const element = audioRef.current ?? new Audio();
      audioRef.current = element;
      element.src = url;
      element.playbackRate = rateRef.current;
      element.ontimeupdate = (): void => {
        if (runRef.current !== run) return;
        setPosition(element.currentTime);
        if (element.duration > 0) setSpeakingId(blockAt(segment, element.currentTime / element.duration));
      };
      element.onloadedmetadata = (): void => {
        if (runRef.current === run && Number.isFinite(element.duration)) setDuration(element.duration);
      };
      setPosition(0);
      setDuration(segment.seconds > 0 ? segment.seconds : 0);
      element.onended = (): void => {
        if (runRef.current === run) void playSegment(index + 1);
      };
      void element.play().catch(() => {
        if (runRef.current === run) release();
      });
      // The next segment downloads while this one plays, so there is no gap between them.
      void urlOf(index + 1).catch(() => undefined);
    },
    [manifest, urlOf, release],
  );

  // Another lesson, a replaced recording, or leaving the page: never keep playing (or caching) the previous recording.
  useEffect(() => release, [lessonId, manifest, release]);

  if (manifest === null || !Array.isArray(manifest.segments) || manifest.segments.length === 0) return null;

  const seek: SpeechSeek = {
    position,
    duration,
    seekTo: (seconds) => {
      const element = audioRef.current;
      if (element === null) return;
      const end = Number.isFinite(element.duration) && element.duration > 0 ? element.duration : seconds;
      element.currentTime = Math.min(Math.max(0, seconds), end);
      setPosition(element.currentTime);
    },
    skip: (seconds) => {
      const element = audioRef.current;
      if (element === null) return;
      const target = element.currentTime + seconds;
      const length = Number.isFinite(element.duration) ? element.duration : 0;
      if (target < 0 && indexRef.current > 0) {
        // Back past the start of this part: the end of the part before it (or its start when its length is not known).
        const previous = manifest.segments[indexRef.current - 1];
        void playSegment(indexRef.current - 1).then(() => {
          const again = audioRef.current;
          if (again !== null && previous !== undefined && previous.seconds > 0) again.currentTime = Math.max(0, previous.seconds + target);
        });
      } else if (length > 0 && target >= length && indexRef.current + 1 < manifest.segments.length) {
        void playSegment(indexRef.current + 1);
      } else {
        element.currentTime = Math.min(Math.max(0, target), length > 0 ? length : target);
        setPosition(element.currentTime);
      }
    },
  };

  return {
    supported: true,
    hasPersianVoice: true,
    seek,
    status,
    speakingId,
    rate,
    setRate: (next) => {
      setRateState(next);
      storeRate(next);
      rateRef.current = next;
      if (audioRef.current !== null) audioRef.current.playbackRate = next;
    },
    toggle: () => {
      const element = audioRef.current;
      if (status === 'speaking' && element !== null) {
        element.pause();
        setStatus('paused');
      } else if (status === 'paused' && element !== null) {
        void element.play();
        setStatus('speaking');
      } else {
        void playSegment(0);
      }
    },
    stop: release,
  };
}
