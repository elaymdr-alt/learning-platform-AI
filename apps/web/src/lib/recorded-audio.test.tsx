import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from './api-client.js';
import { blockAt, useRecordedAudio } from './recorded-audio.js';

const fetchJson = vi.hoisted(() => vi.fn());
vi.mock('./api-client.js', async (original) => ({
  ...(await original<typeof import('./api-client.js')>()),
  apiFetch: fetchJson,
  apiFetchBlob: vi.fn(async () => new Blob(['x'])),
}));
vi.mock('./queries.js', () => ({ currentLearnerId: () => 'lrn_local-owner' }));

const segment = { index: 0, file: '0.mp3', seconds: 10, blocks: [{ id: 'intro', chars: 100 }, { id: 'section-0', chars: 300 }] };

class FakeAudio {
  public static instances: FakeAudio[] = [];
  public src = '';
  public playbackRate = 1;
  public duration = 10;
  public currentTime = 0;
  public ontimeupdate: (() => void) | null = null;
  public onended: (() => void) | null = null;
  public play = vi.fn(() => Promise.resolve());
  public pause = vi.fn();
  public constructor() {
    FakeAudio.instances.push(this);
  }
}

function Harness(): React.JSX.Element {
  const speech = useRecordedAudio('git-c1-l1');
  return (
    <>
      <output data-testid="has">{speech === null ? 'none' : 'recorded'}</output>
      <button onClick={() => speech?.toggle()}>play</button>
      <output data-testid="speaking">{speech?.speakingId ?? '-'}</output>
      <button onClick={() => speech?.seek?.skip(10)}>forward</button>
      <button onClick={() => speech?.seek?.skip(-10)}>back</button>
      <button onClick={() => speech?.seek?.seekTo(250)}>jump</button>
    </>
  );
}

function renderHarness(): void {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Harness />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  FakeAudio.instances = [];
  fetchJson.mockReset();
  vi.unstubAllGlobals();
});

describe('blockAt', () => {
  it('follows the playback position through the blocks of a segment', () => {
    expect(blockAt(segment, 0)).toBe('intro');
    expect(blockAt(segment, 0.3)).toBe('section-0');
    expect(blockAt(segment, 0.99)).toBe('section-0');
  });
});

describe('useRecordedAudio', () => {
  it('is absent for a lesson with no recording, so the device voice is used', async () => {
    fetchJson.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'none', false));
    renderHarness();
    await waitFor(() => expect(fetchJson).toHaveBeenCalled());
    expect(screen.getByTestId('has')).toHaveTextContent('none');
  });

  it('plays the recorded segment when the lesson has a manifest', async () => {
    fetchJson.mockResolvedValue({ lesson_id: 'git-c1-l1', segments: [segment] });
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }));
    renderHarness();
    await waitFor(() => expect(screen.getByTestId('has')).toHaveTextContent('recorded'));
    await userEvent.click(screen.getByText('play'));
    await waitFor(() => expect(FakeAudio.instances[0]?.play).toHaveBeenCalled());
    expect(FakeAudio.instances[0]?.src).toBe('blob:x');
    expect(screen.getByTestId('speaking')).toHaveTextContent('intro');
  });
  it('skips and jumps inside the recording and never goes below zero or past the end', async () => {
    fetchJson.mockResolvedValue({ lesson_id: 'git-c1-l1', segments: [segment] });
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }));
    renderHarness();
    await waitFor(() => expect(screen.getByTestId('has')).toHaveTextContent('recorded'));
    await userEvent.click(screen.getByText('play'));
    await waitFor(() => expect(FakeAudio.instances[0]?.play).toHaveBeenCalled());
    const audio = FakeAudio.instances[0] as FakeAudio;
    audio.currentTime = 4;
    await userEvent.click(screen.getByText('forward'));
    expect(audio.currentTime).toBe(10); // the recording is 10 s long: 14 is clamped to the end
    await userEvent.click(screen.getByText('back'));
    expect(audio.currentTime).toBe(0);
    await userEvent.click(screen.getByText('jump'));
    expect(audio.currentTime).toBe(10);
  });
});
