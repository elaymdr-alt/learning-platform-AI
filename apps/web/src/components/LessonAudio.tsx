import { ClockClockwiseIcon } from '@phosphor-icons/react/ClockClockwise';
import { ClockCounterClockwiseIcon } from '@phosphor-icons/react/ClockCounterClockwise';
import { PauseIcon } from '@phosphor-icons/react/Pause';
import { PlayIcon } from '@phosphor-icons/react/Play';
import { StopIcon } from '@phosphor-icons/react/Stop';

import { Button } from './Button.js';
import { Card } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import { SPEECH_RATES, type Speech, type SpeechRate } from '../lib/speech.js';

/** 0:42 or 12:05, for the playback position. */
const clock = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const SKIP_SECONDS = 10;

/**
 * The "read this lesson to me" bar: play / pause / stop and a speed picker.
 *
 * It renders nothing when the browser has no speech engine at all, so a page never shows a control
 * that cannot work. The speed is remembered between lessons and visits (`useSpeech` owns that), and
 * the bar says when the device has no Persian voice — in that case reading still runs, but with the
 * wrong pronunciation, and pretending otherwise would be worse than saying it.
 */
export function LessonAudio({ speech }: { readonly speech: Speech }): React.JSX.Element | null {
  const { t } = useI18n();
  if (!speech.supported) return null;

  const playing = speech.status === 'speaking';
  const paused = speech.status === 'paused';

  return (
    <Card padding="sm" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={speech.toggle} aria-pressed={playing}>
          {playing ? <PauseIcon size={16} aria-hidden="true" /> : <PlayIcon size={16} aria-hidden="true" />}
          <span>{playing ? t('audio.pause') : paused ? t('audio.resume') : t('audio.play')}</span>
        </Button>
        {speech.status === 'idle' ? null : (
          <Button size="sm" variant="outline" onClick={speech.stop}>
            <StopIcon size={16} aria-hidden="true" />
            <span>{t('audio.stop')}</span>
          </Button>
        )}
        <label className="ms-auto flex items-center gap-2 text-sm text-muted-foreground">
          {t('audio.speed')}
          <select
            value={speech.rate}
            onChange={(event) => speech.setRate(Number(event.target.value) as SpeechRate)}
            className="min-h-9 rounded-lg border border-border/50 bg-card px-2 text-sm text-foreground"
          >
            {SPEECH_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>
        </label>
      </div>
      {speech.seek === undefined || speech.status === 'idle' ? null : (
        // A media player reads left to right whatever the page language: the start of the recording is on the left.
        <div dir="ltr" className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => speech.seek?.skip(-SKIP_SECONDS)} aria-label={t('audio.back10')}>
            <ClockCounterClockwiseIcon size={18} aria-hidden="true" />
          </Button>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.round(speech.seek.duration))}
            step={1}
            value={Math.min(Math.round(speech.seek.position), Math.max(1, Math.round(speech.seek.duration)))}
            disabled={speech.seek.duration <= 0}
            onChange={(event) => speech.seek?.seekTo(Number(event.target.value))}
            aria-label={t('audio.position')}
            className="h-2 min-w-0 flex-1 cursor-pointer accent-accent"
          />
          <Button size="sm" variant="ghost" onClick={() => speech.seek?.skip(SKIP_SECONDS)} aria-label={t('audio.forward10')}>
            <ClockClockwiseIcon size={18} aria-hidden="true" />
          </Button>
          <span className="w-24 shrink-0 text-center text-xs tabular-nums text-muted-foreground">
            {clock(speech.seek.position)} / {clock(speech.seek.duration)}
          </span>
        </div>
      )}
      {speech.hasPersianVoice ? null : <p className="text-xs leading-relaxed text-muted-foreground">{t('audio.noVoice')}</p>}
    </Card>
  );
}
