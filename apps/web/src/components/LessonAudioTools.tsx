import { CopyIcon } from '@phosphor-icons/react/Copy';
import { UploadSimpleIcon } from '@phosphor-icons/react/UploadSimple';
import { useRef, useState } from 'react';

import { Button } from './Button.js';
import { Card } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';

type Notice = { readonly kind: 'ok' | 'error'; readonly message: string };

/**
 * The two steps around a voice made outside the platform: copy the lesson's text (to paste into
 * Google AI Studio), and upload the recording that comes back. Nothing here calls a model; the
 * uploaded file becomes the lesson's narration and `LessonAudio` plays it like any other.
 */
export function LessonAudioTools({
  text,
  onUpload,
}: {
  readonly text: string;
  readonly onUpload: (file: File) => Promise<void>;
}): React.JSX.Element {
  const { t } = useI18n();
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice({ kind: 'ok', message: t('audio.tools.copied') });
    } catch {
      setNotice({ kind: 'error', message: t('audio.tools.copyFailed') });
    }
  };

  const upload = async (file: File | undefined): Promise<void> => {
    if (file === undefined) return;
    setBusy(true);
    setNotice(null);
    try {
      await onUpload(file);
      setNotice({ kind: 'ok', message: t('audio.tools.uploaded') });
    } catch (error) {
      setNotice({ kind: 'error', message: t('audio.tools.uploadFailed', { reason: error instanceof Error ? error.message : String(error) }) });
    } finally {
      setBusy(false);
      // Picking the same file again must fire a change event, so the input is emptied.
      if (picker.current !== null) picker.current.value = '';
    }
  };

  return (
    <Card padding="sm" className="flex flex-col gap-2">
      <p className="text-xs leading-relaxed text-muted-foreground">{t('audio.tools.hint')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => void copy()} disabled={text === ''}>
          <CopyIcon size={16} aria-hidden="true" />
          <span>{t('audio.tools.copy')}</span>
        </Button>
        <Button size="sm" variant="outline" onClick={() => picker.current?.click()} disabled={busy}>
          <UploadSimpleIcon size={16} aria-hidden="true" />
          <span>{busy ? t('audio.tools.uploading') : t('audio.tools.upload')}</span>
        </Button>
        <input
          ref={picker}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.ogg"
          className="sr-only"
          aria-label={t('audio.tools.upload')}
          onChange={(event) => void upload(event.target.files?.[0])}
        />
      </div>
      <p role="status" className={`text-xs ${notice?.kind === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
        {notice?.message ?? ''}
      </p>
    </Card>
  );
}
