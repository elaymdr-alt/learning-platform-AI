import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LessonAudio } from '../components/LessonAudio.js';
import type { AcademyLessonView } from './queries.js';
import { lessonSpeechChunks, splitForSpeech, useSpeech } from './speech.js';

/**
 * jsdom has no speech engine, so the tests supply one. The fake records the utterances it is given
 * and lets a test finish one by hand — which is the only way to check what happens *between*
 * chunks, the part that decides whether stop actually stops.
 */
class FakeUtterance {
  public text: string;
  public lang = '';
  public rate = 1;
  public voice: unknown = null;
  public onend: (() => void) | null = null;
  public onerror: ((event: { error: string }) => void) | null = null;
  public constructor(text: string) {
    this.text = text;
  }
}

interface FakeEngine {
  readonly spoken: FakeUtterance[];
  readonly cancel: ReturnType<typeof vi.fn>;
  readonly pause: ReturnType<typeof vi.fn>;
  readonly resume: ReturnType<typeof vi.fn>;
}

function installEngine(voices: readonly { lang: string; name: string }[]): FakeEngine {
  const spoken: FakeUtterance[] = [];
  const cancel = vi.fn();
  const pause = vi.fn();
  const resume = vi.fn();
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => voices,
    speak: (utterance: FakeUtterance) => spoken.push(utterance),
    cancel,
    pause,
    resume,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  return { spoken, cancel, pause, resume };
}

function Harness(): React.JSX.Element {
  const speech = useSpeech([
    { id: 'a', text: 'بخش یک' },
    { id: 'b', text: 'بخش دو' },
  ]);
  return (
    <>
      <LessonAudio speech={speech} />
      <output data-testid="speaking">{speech.speakingId ?? '-'}</output>
    </>
  );
}

const LESSON = {
  id: 'python-c1-l1',
  title: 'شروع پایتون',
  objective: 'اولین برنامه را بنویسی',
  minutes: 20,
  completed: false,
  sections: [
    { heading: 'بخش اول', paragraphs: ['پاراگراف اول'], bullets: ['نکته‌ی اول'] },
    { heading: 'بخش دوم', paragraphs: ['پاراگراف دوم'], code: { language: 'python', code: 'print(1)' } },
  ],
  key_points: ['کلید'],
  pitfalls: ['دام'],
  pro_tip: 'تیپ',
} as unknown as AcademyLessonView;

describe('reading a lesson aloud', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('reads the first section, then the next when the engine finishes one', async () => {
    const engine = installEngine([{ lang: 'fa-IR', name: 'Dilara' }]);
    render(<Harness />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Read the lesson' }));

    expect(engine.spoken).toHaveLength(1);
    expect(engine.spoken[0]?.text).toBe('بخش یک');
    expect(engine.spoken[0]?.lang).toBe('fa-IR');
    expect(engine.spoken[0]?.rate).toBe(1);
    expect(engine.spoken[0]?.voice).toMatchObject({ name: 'Dilara' });
    expect(screen.getByTestId('speaking')).toHaveTextContent('a');

    act(() => engine.spoken[0]?.onend?.());
    expect(engine.spoken[1]?.text).toBe('بخش دو');
    expect(screen.getByTestId('speaking')).toHaveTextContent('b');

    // The last section ends the reading instead of looping.
    act(() => engine.spoken[1]?.onend?.());
    expect(screen.getByTestId('speaking')).toHaveTextContent('-');
    expect(engine.spoken).toHaveLength(2);
  });

  it('restarts the current section at the new speed and remembers the choice', async () => {
    const engine = installEngine([{ lang: 'fa-IR', name: 'Dilara' }]);
    render(<Harness />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Read the lesson' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Speed' }), '1.5');

    expect(engine.spoken).toHaveLength(2);
    expect(engine.spoken[1]?.rate).toBe(1.5);
    expect(engine.spoken[1]?.text).toBe('بخش یک');
    expect(window.localStorage.getItem('novalearn-speech-rate')).toBe('1.5');
  });

  it('stops for real: the sentence it cut off cannot restart the reading', async () => {
    const engine = installEngine([{ lang: 'fa-IR', name: 'Dilara' }]);
    render(<Harness />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Read the lesson' }));
    await user.click(screen.getByRole('button', { name: 'Stop' }));

    expect(engine.cancel).toHaveBeenCalled();
    expect(screen.getByTestId('speaking')).toHaveTextContent('-');

    // A cancelled utterance still fires its callback in the real engine; it must be ignored.
    act(() => engine.spoken[0]?.onend?.());
    expect(engine.spoken).toHaveLength(1);
  });

  it('pauses and resumes the engine instead of starting over', async () => {
    const engine = installEngine([{ lang: 'fa-IR', name: 'Dilara' }]);
    render(<Harness />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Read the lesson' }));
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(engine.pause).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Resume' }));
    expect(engine.resume).toHaveBeenCalledTimes(1);
    expect(engine.spoken).toHaveLength(1);
  });

  it('says so when the device has no Persian voice', async () => {
    installEngine([{ lang: 'en-US', name: 'Zira' }]);
    render(<Harness />);

    expect(await screen.findByText(/No Persian voice was found/)).toBeInTheDocument();
    // It still offers to read: the engine works, only the pronunciation is wrong.
    expect(screen.getByRole('button', { name: 'Read the lesson' })).toBeEnabled();
  });

  it('keeps the highlight on the section while a long paragraph is read in pieces', async () => {
    const engine = installEngine([{ lang: 'fa-IR', name: 'Dilara' }]);
    const long = Array.from({ length: 10 }, () => 'این جمله برای بلند کردن پاراگراف تکرار شده است.').join(' ');
    function LongHarness(): React.JSX.Element {
      const speech = useSpeech([{ id: 'a', text: long }]);
      return (
        <>
          <LessonAudio speech={speech} />
          <output data-testid="speaking">{speech.speakingId ?? '-'}</output>
        </>
      );
    }
    render(<LongHarness />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Read the lesson' }));
    expect(engine.spoken).toHaveLength(1);
    expect(screen.getByTestId('speaking')).toHaveTextContent('a');

    act(() => engine.spoken[0]?.onend?.());
    expect(engine.spoken).toHaveLength(2);
    // A new utterance, the same block: the highlight does not jump mid-paragraph.
    expect(screen.getByTestId('speaking')).toHaveTextContent('a');
    expect(engine.spoken[1]?.text).not.toBe(engine.spoken[0]?.text);
  });
});

describe('splitForSpeech', () => {
  it('keeps a short block whole', () => {
    expect(splitForSpeech('یک جمله‌ی کوتاه.')).toEqual(['یک جمله‌ی کوتاه.']);
  });

  it('cuts a long block at sentence boundaries without losing a word', () => {
    const sentence = 'این یک جمله‌ی نسبتاً بلند برای آزمون است.';
    const long = Array.from({ length: 12 }, () => sentence).join(' ');
    const pieces = splitForSpeech(long);

    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.every((piece) => piece.length <= 300)).toBe(true);
    expect(pieces.join(' ')).toBe(long);
  });

  it('leaves a single over-long sentence alone rather than cutting mid-word', () => {
    const oneSentence = `${'کلمه '.repeat(200)}.`;
    expect(splitForSpeech(oneSentence)).toHaveLength(1);
  });
});

describe('lessonSpeechChunks', () => {
  it('reads the prose in page order and leaves code and quizzes out', () => {
    const chunks = lessonSpeechChunks(LESSON, 'fa');
    expect(chunks.map((chunk) => chunk.id)).toEqual(['intro', 'section-0', 'section-1', 'key-points', 'pitfalls', 'pro-tip']);
    expect(chunks[0]?.text).toBe('شروع پایتون. اولین برنامه را بنویسی');
    expect(chunks[1]?.text).toBe('بخش اول. پاراگراف اول. نکته‌ی اول');
    // The heading is spoken even when a section is only a code block...
    expect(chunks[2]?.text).toBe('بخش دوم. پاراگراف دوم');
    // ...but the code itself is not.
    expect(chunks.some((chunk) => chunk.text.includes('print'))).toBe(false);
    expect(chunks[3]?.text).toBe('نکته‌های کلیدی. کلید');
  });

  it('skips the blocks a lesson does not have', () => {
    const bare = { ...LESSON, key_points: [], pitfalls: [], pro_tip: '' } as unknown as AcademyLessonView;
    expect(lessonSpeechChunks(bare, 'en').map((chunk) => chunk.id)).toEqual(['intro', 'section-0', 'section-1']);
  });
});
