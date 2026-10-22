import { CheckIcon } from '@phosphor-icons/react/Check';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { useI18n } from '../lib/i18n/index.js';
import type { JourneyNode } from '../lib/queries.js';
import { Badge } from './Badge.js';

/** Where "continue" leads for a chapter: its first unread lesson, or the course when every lesson is read. */
export function hrefOfNode(node: JourneyNode): string {
  return node.lesson_id === null ? `/app/courses/${encodeURIComponent(node.course_id)}` : `/app/lesson/${encodeURIComponent(node.lesson_id)}`;
}

const DOT: Record<JourneyNode['state'], string> = {
  done: 'border-accent bg-accent text-on-accent',
  current: 'border-accent bg-background text-accent ring-4 ring-accent/30 motion-safe:animate-pulse',
  next: 'border-accent/60 bg-background text-accent',
  later: 'border-border bg-background text-muted-foreground',
};

/** One stop on the road: a dot on the dotted path and the chapter beside it. */
export function JourneyStop({ node, number, last }: { readonly node: JourneyNode; readonly number: number; readonly last: boolean }): React.JSX.Element {
  const { t } = useI18n();
  const here = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (node.state === 'current' && typeof here.current?.scrollIntoView === 'function') here.current.scrollIntoView({ block: 'center' });
  }, [node.state]);

  return (
    <li ref={here} className="flex gap-4" aria-current={node.state === 'current' ? 'step' : undefined}>
      <div className="flex flex-col items-center">
        <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium ${DOT[node.state]}`}>
          {node.state === 'done' ? <CheckIcon size={18} weight="bold" /> : number}
        </span>
        {last ? null : (
          <span aria-hidden="true" className={`my-1 min-h-6 w-0 grow border-s-2 border-dashed ${node.state === 'done' ? 'border-accent' : 'border-border'}`} />
        )}
      </div>
      <div className="min-w-0 flex-1 pb-5">
        <Link to={hrefOfNode(node)} className="block rounded-xl px-1 py-1 transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-accent">
          <span className={`block font-medium ${node.state === 'later' ? 'text-muted-foreground' : 'text-foreground'}`}>{node.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{t('today.minutes', { minutes: node.minutes })}</span>
            {node.state === 'current' ? <Badge variant="primary">{t('journey.here')}</Badge> : null}
            {node.weak ? <Badge variant="outline">{t('journey.weak')}</Badge> : null}
          </span>
        </Link>
      </div>
    </li>
  );
}

interface Station {
  readonly course_id: string;
  readonly title: string;
  readonly nodes: readonly JourneyNode[];
}

function stationsOf(nodes: readonly JourneyNode[]): readonly Station[] {
  const stations: { course_id: string; title: string; nodes: JourneyNode[] }[] = [];
  for (const node of nodes) {
    const last = stations[stations.length - 1];
    if (last !== undefined && last.course_id === node.course_id) last.nodes.push(node);
    else stations.push({ course_id: node.course_id, title: node.course_title, nodes: [node] });
  }
  return stations;
}

/**
 * The whole road as a game map: courses are stations, chapters are dots on a dotted path. Finished dots
 * are gold and light the path behind them, the pulsing dot is where the learner is, and the next few are
 * outlined. Only the station the learner is in is open; the others fold to a one-line summary.
 */
export function JourneyMap({ nodes }: { readonly nodes: readonly JourneyNode[] }): React.JSX.Element {
  const { t } = useI18n();
  const stations = stationsOf(nodes);
  const currentStation = stations.find((s) => s.nodes.some((n) => n.state === 'current'))?.course_id;
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());

  return (
    <ol className="flex flex-col gap-3" aria-label={t('journey.title')}>
      {stations.map((station) => {
        const done = station.nodes.filter((n) => n.state === 'done').length;
        const open = (station.course_id === currentStation) !== toggled.has(station.course_id);
        const finished = done === station.nodes.length;
        return (
          <li key={station.course_id} className="rounded-2xl border border-border/50 bg-card p-4">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setToggled((prev) => (prev.has(station.course_id) ? new Set([...prev].filter((id) => id !== station.course_id)) : new Set(prev).add(station.course_id)))}
              className="flex min-h-11 w-full items-center justify-between gap-3 text-start focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="font-heading text-h3 text-foreground">{station.title}</span>
              <span className={`shrink-0 text-sm ${finished ? 'text-accent' : 'text-muted-foreground'}`}>
                {t('journey.chapters', { done: String(done), total: String(station.nodes.length) })}
              </span>
            </button>
            {open ? (
              <ol className="mt-4 flex flex-col">
                {station.nodes.map((node, index) => (
                  <JourneyStop key={node.skill_id} node={node} number={index + 1} last={index === station.nodes.length - 1} />
                ))}
              </ol>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
