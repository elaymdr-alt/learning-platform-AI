import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs.js';
import { useI18n } from '../lib/i18n/index.js';
import {
  useExplainBackMutation,
  useLearnerStateQuery,
  useTutorChatMutation,
  type ChatTurn,
} from '../lib/queries.js';

const FIELD =
  'w-full rounded-xl border border-border bg-card p-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

/** Skills the learner has touched, plus the one named in the link that brought them here. */
function useSkillOptions(linked: { id: string; label: string } | null) {
  const state = useLearnerStateQuery();
  const options = new Map<string, string>();
  if (linked !== null) options.set(linked.id, linked.label);
  for (const domain of Object.values(state.data?.state.domains ?? {})) {
    for (const [id, skill] of Object.entries(domain.skills)) options.set(id, skill.label);
  }
  return [...options.entries()].map(([id, label]) => ({ id, label }));
}

function Chat({ skillId, initial }: { readonly skillId: string | null; readonly initial: string | null }): React.JSX.Element {
  const { t } = useI18n();
  const chat = useTutorChatMutation();
  const [turns, setTurns] = useState<readonly (ChatTurn & { readonly standard?: boolean })[]>([]);
  const [draft, setDraft] = useState('');
  const sentInitial = useRef(false);

  // A link may arrive with a ready question (e.g. the end-of-domain recap): ask it once.
  useEffect(() => {
    if (initial === null || sentInitial.current) return;
    sentInitial.current = true;
    const first = [{ role: 'user' as const, content: initial }];
    setTurns(first);
    chat.mutate(
      { messages: first, skillId },
      { onSuccess: (answer) => setTurns((c) => [...c, { role: 'assistant', content: answer.text, standard: answer.source !== 'model' }]) },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const send = (event: React.FormEvent, preset?: string): void => {
    event.preventDefault();
    const text = (preset ?? draft).trim();
    if (text.length === 0 || chat.isPending) return;
    const next = [...turns, { role: 'user' as const, content: text }];
    setTurns(next);
    setDraft('');
    chat.mutate(
      { messages: next.map(({ role, content }) => ({ role, content })), skillId },
      {
        onSuccess: (answer) =>
          setTurns((current) => [...current, { role: 'assistant', content: answer.text, standard: answer.source !== 'model' }]),
      },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3" aria-live="polite">
        {turns.length === 0 ? <p className="text-muted-foreground">{t('tutor.empty')}</p> : null}
        {turns.map((turn, index) => (
          <div
            key={index}
            className={`max-w-[85%] rounded-2xl p-3 leading-relaxed whitespace-pre-wrap ${
              turn.role === 'user' ? 'self-end bg-muted text-foreground' : 'self-start border border-border/50 bg-card text-foreground'
            }`}
          >
            {turn.content}
            {turn.standard === true ? (
              <div className="mt-2">
                <Badge variant="outline">{t('tutor.sourceStandard')}</Badge>
              </div>
            ) : null}
          </div>
        ))}
        {turns.length > 0 && turns[turns.length - 1]?.role === 'assistant' && !chat.isPending ? (
          <div className="flex flex-wrap gap-2">
            {(['tutor.quick.simpler', 'tutor.quick.example', 'tutor.quick.quiz', 'tutor.quick.deeper'] as const).map((key) => (
              <Button key={key} type="button" size="sm" variant="outline" onClick={(event) => send(event, t(key))}>
                {t(key)}
              </Button>
            ))}
          </div>
        ) : null}
        {chat.isPending ? <p className="text-sm text-muted-foreground">{t('tutor.thinking')}</p> : null}
        {chat.isError ? <ErrorBanner message={t('tutor.error')} /> : null}
      </div>
      <form onSubmit={send} className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="tutor-input">
          {t('tutor.placeholder')}
        </label>
        <textarea
          id="tutor-input"
          rows={2}
          value={draft}
          placeholder={t('tutor.placeholder')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) send(event);
          }}
          className={FIELD}
        />
        <Button type="submit" disabled={draft.trim().length === 0} isLoading={chat.isPending}>
          {t('tutor.send')}
        </Button>
      </form>
    </div>
  );
}

function ExplainBack({ skillId }: { readonly skillId: string | null }): React.JSX.Element {
  const { t } = useI18n();
  const grade = useExplainBackMutation();
  const [text, setText] = useState('');
  const result = grade.data;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-foreground">{t('tutor.explainPrompt')}</p>
      <label className="sr-only" htmlFor="explain-input">
        {t('tutor.explainPrompt')}
      </label>
      <textarea id="explain-input" rows={8} value={text} onChange={(event) => setText(event.target.value)} className={FIELD} />
      <div>
        <Button
          type="button"
          disabled={skillId === null || text.trim().length < 20}
          isLoading={grade.isPending}
          onClick={() => skillId !== null && grade.mutate({ skillId, explanation: text })}
        >
          {t('tutor.explainSubmit')}
        </Button>
      </div>
      {grade.isError ? <ErrorBanner message={t('tutor.error')} /> : null}
      {result === undefined ? null : (
        <Card padding="md">
          <div role="status" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-heading text-h3 text-foreground">{t('tutor.score', { score: Math.round(result.score * 100) })}</p>
              {result.source !== 'model' ? <Badge variant="outline">{t('tutor.approximate')}</Badge> : null}
            </div>
            {result.feedback.length > 0 ? <p className="leading-relaxed text-foreground">{result.feedback}</p> : null}
            {result.strengths.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-accent">{t('tutor.strengths')}</p>
                <ul className="mt-1 list-disc ps-5 text-foreground">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {result.gaps.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-foreground">{t('tutor.gaps')}</p>
                <ul className="mt-1 list-disc ps-5 text-muted-foreground">
                  {result.gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Card>
      )}
    </div>
  );
}

/**
 * The tutor: a Socratic conversation grounded in the course material, and the
 * explain-back check that turns "I think I get it" into a graded measurement.
 */
export function TutorPage(): React.JSX.Element {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const linkedId = params.get('skill');
  const linked = linkedId === null ? null : { id: linkedId, label: params.get('label') ?? linkedId };
  const options = useSkillOptions(linked);
  const [mode, setMode] = useState(params.get('mode') === 'explain' ? 'explain' : 'chat');
  const [skill, setSkill] = useState<string>(linkedId ?? '');

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('tutor.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('tutor.subtitle')}</p>
      </header>

      <div className="flex flex-col gap-2">
        <label htmlFor="tutor-skill" className="text-sm font-medium text-foreground">
          {t('tutor.skill')}
        </label>
        <select id="tutor-skill" value={skill} onChange={(event) => setSkill(event.target.value)} className={FIELD}>
          <option value="">{t('tutor.anySkill')}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <Tabs value={mode} onValueChange={setMode}>
        <TabsList>
          <TabsTrigger value="chat">{t('tutor.tab.chat')}</TabsTrigger>
          <TabsTrigger value="explain">{t('tutor.tab.explain')}</TabsTrigger>
        </TabsList>
        <TabsContent value="chat">
          <Chat skillId={skill === '' ? null : skill} initial={params.get('prompt')} />
        </TabsContent>
        <TabsContent value="explain">
          <ExplainBack skillId={skill === '' ? null : skill} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
