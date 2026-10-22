import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LessonAudioTools } from './LessonAudioTools.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LessonAudioTools', () => {
  it('copies the lesson text to the clipboard and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(<LessonAudioTools text="متن درس" onUpload={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /Copy lesson text|کپی متن درس/ }));
    expect(writeText).toHaveBeenCalledWith('متن درس');
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/copied|کپی شد/));
  });

  it('says when the clipboard refuses instead of pretending it worked', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    render(<LessonAudioTools text="x" onUpload={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /Copy lesson text|کپی متن درس/ }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Could not copy|کپی نشد/));
  });

  it('hands the chosen file to onUpload and confirms the save', async () => {
    const onUpload = vi.fn().mockResolvedValue(undefined);
    render(<LessonAudioTools text="x" onUpload={onUpload} />);
    const file = new File(['RIFF'], 'lesson.wav', { type: 'audio/wav' });
    await userEvent.upload(screen.getByLabelText(/Upload recording|بارگذاری صدا/), file);
    expect(onUpload).toHaveBeenCalledWith(file);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/saved|ذخیره شد/));
  });

  it('shows the reason when the upload fails', async () => {
    render(<LessonAudioTools text="x" onUpload={vi.fn().mockRejectedValue(new Error('the file is not an mp3'))} />);
    await userEvent.upload(screen.getByLabelText(/Upload recording|بارگذاری صدا/), new File(['x'], 'a.wav', { type: 'audio/wav' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('the file is not an mp3'));
  });

  it('cannot copy an empty lesson', () => {
    render(<LessonAudioTools text="" onUpload={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Copy lesson text|کپی متن درس/ })).toBeDisabled();
  });
});
