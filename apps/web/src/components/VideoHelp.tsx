import { useState } from 'react';

import { Button } from './Button.js';
import { Card } from './Card.js';
import { Spinner } from './Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useVideosQuery } from '../lib/queries.js';

/**
 * "Learn with video": one click searches YouTube for the current topic and lists three
 * videos. When no video can be read, an honest search link is shown instead.
 */
export function VideoHelp({ topic }: { readonly topic: string }): React.JSX.Element {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const query = useVideosQuery(topic, open);

  return (
    <div className="flex flex-col gap-3">
      <div>
        <Button type="button" variant="secondary" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {t('video.button')}
        </Button>
      </div>
      {!open ? null : query.isPending ? (
        <Spinner size="sm" label={t('video.loading')} />
      ) : (
        <Card padding="sm">
          {query.data !== undefined && query.data.videos.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {query.data.videos.map((video) => (
                <li key={video.id}>
                  <a href={video.url} target="_blank" rel="noreferrer noopener" className="font-medium text-accent underline-offset-4 hover:underline">
                    {video.title}
                  </a>
                  <p className="text-sm text-muted-foreground">
                    {video.channel}
                    {video.duration === '' ? '' : ` · ${video.duration}`}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('video.none')}</p>
          )}
          <a
            href={query.data?.search_url ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(topic)}`}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-3 inline-block text-sm text-accent underline-offset-4 hover:underline"
          >
            {t('video.search')}
          </a>
        </Card>
      )}
    </div>
  );
}
