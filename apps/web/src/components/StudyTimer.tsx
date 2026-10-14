import { useEffect, useState } from 'react';

import { Button } from './Button.js';
import { Card } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';

/** Start time of a running focus session, kept so a reload does not lose it. */
const STORAGE_KEY = 'novalearn-timer-start';

function readStart(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

function writeStart(value: number | null): void {
  try {
    if (value === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // private mode: the timer still works for this page view
  }
}

/**
 * A focus timer: start, pause, then save the whole minutes to the study log.
 * The server owns the totals; this only measures and reports.
 */
export function StudyTimer({
  onSave,
  saving,
}: {
  readonly onSave: (minutes: number) => void;
  readonly saving: boolean;
}): React.JSX.Element {
  const { t } = useI18n();
  const [start, setStart] = useState<number | null>(readStart);
  const [banked, setBanked] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (start === null) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [start]);

  const elapsedMs = banked + (start === null ? 0 : Math.max(now - start, 0));
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const clock = `${String(minutes).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`;

  const toggle = (): void => {
    if (start === null) {
      const at = Date.now();
      setStart(at);
      setNow(at);
      writeStart(at);
    } else {
      setBanked(elapsedMs);
      setStart(null);
      writeStart(null);
    }
  };

  const save = (): void => {
    if (minutes < 1) return;
    onSave(minutes);
    setBanked(0);
    setStart(null);
    writeStart(null);
  };

  return (
    <Card padding="md">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{t('timer.title')}</p>
          <p className="font-heading text-h1 text-foreground" dir="ltr" aria-live="off">
            {clock}
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant={start === null ? 'primary' : 'secondary'} onClick={toggle}>
            {start === null ? t('timer.start') : t('timer.pause')}
          </Button>
          <Button type="button" variant="outline" onClick={save} disabled={minutes < 1} isLoading={saving}>
            {t('timer.save')}
          </Button>
        </div>
      </div>
    </Card>
  );
}
