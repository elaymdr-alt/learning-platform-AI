import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs.js';
import { TeacherChat } from '../components/TeacherChat.js';
import { useI18n } from '../lib/i18n/index.js';
import { useExplainBackMutation, useLearnerStateQuery } from '../lib/queries.js';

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
 * The tutor page: the same teacher as everywhere else (one component, one
 * endpoint), plus the explain-back check that turns "I think I get it" into a
 * graded measurement. The skill picker now belongs to the explain-back tab only,
 * because the chat no longer needs to be told what it is about — it reads the
 * context the shell publishes for the current page.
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

      <Tabs value={mode} onValueChange={setMode}>
        <TabsList>
          <TabsTrigger value="chat">{t('tutor.tab.chat')}</TabsTrigger>
          <TabsTrigger value="explain">{t('tutor.tab.explain')}</TabsTrigger>
        </TabsList>
        <TabsContent value="chat">
          <Card padding="md">
            <TeacherChat context={{ route: '/app/tutor' }} page="page:/app/tutor" initialQuestion={params.get('prompt')} />
          </Card>
        </TabsContent>
        <TabsContent value="explain">
          <div className="flex flex-col gap-4">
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
            <ExplainBack skillId={skill === '' ? null : skill} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
