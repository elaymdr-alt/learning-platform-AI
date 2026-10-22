import { PauseIcon } from '@phosphor-icons/react/Pause';
import { PlayIcon } from '@phosphor-icons/react/Play';
import { StopIcon } from '@phosphor-icons/react/Stop';

import { Button } from './Button.js';
import { Card } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import { SPEECH_RATES, type Speech, type SpeechRate } from '../lib/speech.js';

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
      {speech.hasPersianVoice ? null : <p className="text-xs leading-relaxed text-muted-foreground">{t('audio.noVoice')}</p>}
    </Card>
  );
}
