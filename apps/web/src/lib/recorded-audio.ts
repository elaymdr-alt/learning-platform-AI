import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, apiFetch, apiFetchBlob, apiUploadFile } from './api-client.js';
import type { SpeechChunk, SpeechRate, SpeechStatus } from './speech.js';
import { readStoredRate, storeRate, type Speech } from './speech.js';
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
      await queryClient.invalidateQueries({ queryKey: ['academy-audio', lessonId] });
    },
    [lessonId, chunks, queryClient],
  );
}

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
      const url = URL.createObjectURL(await apiFetchBlob(audioPath(lessonId, segment.file)));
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
        if (runRef.current === run && element.duration > 0) setSpeakingId(blockAt(segment, element.currentTime / element.duration));
      };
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

  return {
    supported: true,
    hasPersianVoice: true,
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
