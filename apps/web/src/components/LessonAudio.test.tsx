import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LessonAudio } from './LessonAudio.js';
import { useLanguageStore } from '../lib/i18n/index.js';
import type { Speech } from '../lib/speech.js';

function speech(over: Partial<Speech>): Speech {
  return {
    supported: true,
    hasPersianVoice: true,
    status: 'speaking',
    speakingId: null,
    rate: 1,
    setRate: vi.fn(),
    toggle: vi.fn(),
    stop: vi.fn(),
    ...over,
  };
}

describe('LessonAudio position bar', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));

  it('moves the playback position and skips ten seconds either way', async () => {
    const seekTo = vi.fn();
    const skip = vi.fn();
    render(<LessonAudio speech={speech({ seek: { position: 42, duration: 390, seekTo, skip } })} />);
    expect(screen.getByText('0:42 / 6:30')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('slider', { name: 'Playback position' }), { target: { value: '120' } });
    expect(seekTo).toHaveBeenCalledWith(120);
    await userEvent.click(screen.getByRole('button', { name: '10 seconds back' }));
    await userEvent.click(screen.getByRole('button', { name: '10 seconds forward' }));
    expect(skip.mock.calls).toEqual([[-10], [10]]);
  });

  it('is not shown for the device voice, nor while nothing plays', () => {
    const { rerender } = render(<LessonAudio speech={speech({})} />);
    expect(screen.queryByRole('slider')).toBeNull();
    rerender(<LessonAudio speech={speech({ status: 'idle', seek: { position: 0, duration: 100, seekTo: vi.fn(), skip: vi.fn() } })} />);
    expect(screen.queryByRole('slider')).toBeNull();
  });

  it('disables the bar until the length of the recording is known', () => {
    render(<LessonAudio speech={speech({ seek: { position: 0, duration: 0, seekTo: vi.fn(), skip: vi.fn() } })} />);
    expect(screen.getByRole('slider', { name: 'Playback position' })).toBeDisabled();
  });
});
