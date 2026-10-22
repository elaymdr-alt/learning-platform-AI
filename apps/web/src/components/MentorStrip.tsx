import { Link } from 'react-router-dom';

import { useI18n } from '../lib/i18n/index.js';
import { useJourneyQuery, useMentorGreetingQuery, type JourneyNode } from '../lib/queries.js';
import { useTeacherStore } from '../lib/teacher.js';
import { buttonClasses, Button } from './Button.js';
import { Card } from './Card.js';
import { hrefOfNode } from './JourneyMap.js';

const DOT: Record<JourneyNode['state'], string> = {
  done: 'border-accent bg-accent',
  current: 'border-accent bg-background ring-4 ring-accent/30 motion-safe:animate-pulse',
  next: 'border-accent/60 bg-background',
  later: 'border-border bg-background',
};

/** A few dots of the road around the learner: how far they came and what is next, without the whole map. */
function Trail({ nodes, currentIndex }: { readonly nodes: readonly JourneyNode[]; readonly currentIndex: number }): React.JSX.Element {
  const from = Math.max(0, currentIndex - 3);
  const window = nodes.slice(from, currentIndex + 5);
  return (
    <ol className="flex flex-wrap items-center gap-1" aria-hidden="true">
      {window.map((node, index) => (
        <li key={node.skill_id} className="flex items-center gap-1">
          <span className={`h-4 w-4 rounded-full border-2 ${DOT[node.state]}`} title={node.title} />
          {index < window.length - 1 ? <span className={`w-5 border-t-2 border-dashed ${node.state === 'done' ? 'border-accent' : 'border-border'}`} /> : null}
        </li>
      ))}
    </ol>
  );
}

/**
 * The first thing on the home page: the mentor says what to do today, one button starts it, and a short trail
 * shows where the learner is on the road. This is what answers "what should I study now?" the moment they arrive.
 */
export function MentorStrip(): React.JSX.Element | null {
  const { t } = useI18n();
  const trip = useJourneyQuery();
  const greeting = useMentorGreetingQuery();
  const openMentor = useTeacherStore((state) => state.openWith);
  const data = trip.data;
  if (data === undefined || !Array.isArray(data.nodes)) return null;
  const current = data.nodes[data.current_index];

  return (
    <Card padding="md" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-h3 text-foreground">{t('mentor.title')}</h2>
        {greeting.data === undefined ? null : <p className="whitespace-pre-line leading-relaxed text-foreground">{greeting.data.text}</p>}
      </div>
      <Trail nodes={data.nodes} currentIndex={Math.max(0, data.current_index)} />
      <p className="text-sm text-muted-foreground">{t('journey.progress', { done: String(data.done), total: String(data.total) })}</p>
      <div className="flex flex-wrap gap-2">
        {current === undefined ? (
          <p className="text-accent">{t('journey.allDone')}</p>
        ) : (
          <Link to={hrefOfNode(current)} className={buttonClasses('primary')}>
            {t('journey.continue', { title: current.title })}
          </Link>
        )}
        <Link to="/app/roadmap" className={buttonClasses('outline')}>
          {t('journey.fullMap')}
        </Link>
        <Button type="button" variant="ghost" onClick={() => openMentor()}>
          {t('mentor.talk')}
        </Button>
      </div>
    </Card>
  );
}
