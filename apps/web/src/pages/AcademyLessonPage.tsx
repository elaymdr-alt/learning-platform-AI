import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { DontKnowOption, DontKnowVerdict } from '../components/DontKnowOption.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { LessonAudio } from '../components/LessonAudio.js';
import { LessonAudioTools } from '../components/LessonAudioTools.js';
import { useRecordedAudio, useUploadNarration } from '../lib/recorded-audio.js';
import { Spinner } from '../components/Spinner.js';
import { VideoHelp } from '../components/VideoHelp.js';
import { useI18n } from '../lib/i18n/index.js';
import { useAcademyLessonQuery, useCompleteLessonMutation, useLabQuery, useLessonQuizMutation } from '../lib/queries.js';
import { lessonSpeechChunks, useSpeech } from '../lib/speech.js';
import { useOpenTeacher, useTeacherDetail } from '../lib/teacher.js';

function QuizItem({
  lessonId,
  index,
  prompt,
  options,
  onAsk,
}: {
  readonly lessonId: string;
  readonly index: number;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly onAsk: (prompt: string) => void;
}) {
  const { t } = useI18n();
  const answer = useLessonQuizMutation(lessonId);
  // "I'm not sure" before answering: a guess then proves less than a confident answer (the mastery model weighs it).
  const [unsure, setUnsure] = useState(false);
  const result = answer.data;
  return (
    <Card padding="md">
      <p className="leading-relaxed text-foreground">
        {index + 1}. {prompt}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {options.map((option, choice) => {
          const mark = result === undefined ? '' : choice === result.answer_index ? 'border-accent bg-muted' : answer.variables?.choice === choice ? 'opacity-60' : 'opacity-80';
          return (
            <button
              key={choice}
              type="button"
              disabled={result !== undefined || answer.isPending}
              onClick={() => answer.mutate({ index, choice, sure: !unsure })}
              className={`min-h-11 rounded-xl border border-border/50 px-4 py-2 text-start text-foreground transition-colors duration-200 hover:bg-muted ${mark}`}
            >
              {option}
            </button>
          );
        })}
        {/* Fifth option: "I don't know" — scored as a gap, below a wrong answer. */}
        <DontKnowOption
          selected={answer.variables?.choice === options.length}
          disabled={result !== undefined || answer.isPending}
          onSelect={() => answer.mutate({ index, choice: options.length, sure: false })}
        />
      </div>
      {result !== undefined ? null : (
        <label className="mt-2 flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={unsure} onChange={(e) => setUnsure(e.target.checked)} />
          {t('placement.unsure')}
        </label>
      )}
      {result === undefined ? null : (
        <div className="mt-3 flex flex-col gap-2">
          {result.dont_know ? <DontKnowVerdict /> : null}
          <p role="status" className="text-sm leading-relaxed text-foreground">
            <span className={result.correct ? 'font-medium text-accent' : 'font-medium'}>{result.correct ? '✓ ' : '✗ '}</span>
            {result.why}
          </p>
        </div>
      )}
      {/* The panel knows the question you are looking at, not just the lesson (§1.2.1). */}
      <Button type="button" size="sm" variant="ghost" className="mt-2" onClick={() => onAsk(prompt)}>
        {t('teacher.askThis')}
      </Button>
    </Card>
  );
}

/** One lesson: teach first (full text, code, key points, pitfalls, sources), test at the end. */
export function AcademyLessonPage(): React.JSX.Element {
  const { t, language } = useI18n();
  const { id } = useParams<{ id: string }>();
  const query = useAcademyLessonQuery(id);
  const complete = useCompleteLessonMutation();
  const openTeacher = useOpenTeacher();
  const loaded = query.data;
  // Tell the panel what "this" is on this page: the lesson, its course, and its title.
  useTeacherDetail(
    loaded === undefined ? {} : { lesson_id: loaded.id, lesson_title: loaded.title, course_id: loaded.course },
  );
  // The lesson as speech, rebuilt only when the lesson or the language changes: the chunk list is
  // also what stops the voice when the learner navigates to another lesson.
  const speechChunks = useMemo(() => (loaded === undefined ? [] : lessonSpeechChunks(loaded, language)), [loaded, language]);
  const deviceVoice = useSpeech(speechChunks);
  // A lesson with generated narration (ADR-0015) plays it; any other lesson falls back to the device voice.
  const recorded = useRecordedAudio(id);
  const labQuery = useLabQuery(id);
  const speech = recorded ?? deviceVoice;
  // The owner's own recording (made in Google AI Studio from the copied text) replaces the narration of this lesson.
  const uploadNarration = useUploadNarration(id, speechChunks);
  const narrationText = useMemo(() => speechChunks.map((chunk) => chunk.text).join('\n\n'), [speechChunks]);
  /** The block being read gets a quiet background so the eye can follow the voice. */
  const reading = (blockId: string): string => (speech.speakingId === blockId ? 'bg-muted/70' : '');

  if (query.isError) return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const lesson = query.data;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to={`/app/courses/${lesson.course}`} className="text-sm text-muted-foreground hover:text-foreground">
        {t('academy.backToSyllabus')}
      </Link>
      <header data-speak-id="intro" className={`-mx-3 -my-2 flex flex-col gap-2 rounded-xl px-3 py-2 transition-colors ${reading('intro')}`}>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-h1 text-foreground">{lesson.title}</h1>
          {lesson.completed ? <Badge variant="primary">{t('academy.read')}</Badge> : null}
        </div>
        <p className="text-muted-foreground">
          {lesson.objective} · {t('today.minutes', { minutes: lesson.minutes })}
        </p>
      </header>

      <LessonAudio speech={speech} />
      <LessonAudioTools text={narrationText} onUpload={uploadNarration} />

      {lesson.sections.map((section, sectionIndex) => (
        <section
          key={section.heading}
          data-speak-id={`section-${sectionIndex}`}
          className={`-mx-3 -my-2 flex flex-col gap-3 rounded-xl px-3 py-2 transition-colors ${reading(`section-${sectionIndex}`)}`}
        >
          <h2 className="font-heading text-h2 text-foreground">{section.heading}</h2>
          {section.paragraphs.map((p, i) => (
            <p key={i} className="leading-loose text-foreground">
              {p}
            </p>
          ))}
          {section.bullets !== undefined && section.bullets.length > 0 ? (
            <ul className="flex list-disc flex-col gap-1 ps-5 leading-relaxed text-foreground">
              {section.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
          {section.code !== undefined && section.code.code.trim() !== '' ? (
            <pre dir="ltr" className="overflow-x-auto rounded-xl bg-muted p-4 font-mono text-sm leading-relaxed text-foreground">
              {section.code.code}
            </pre>
          ) : null}
        </section>
      ))}

      <Card padding="md" data-speak-id="key-points" className={`transition-colors ${reading('key-points')}`}>
        <h2 className="font-heading text-h3 text-foreground">{t('academy.keyPoints')}</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 leading-relaxed text-foreground">
          {lesson.key_points.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </Card>
      {lesson.pitfalls.length > 0 ? (
        <Card padding="md" data-speak-id="pitfalls" className={`transition-colors ${reading('pitfalls')}`}>
          <h2 className="font-heading text-h3 text-foreground">{t('academy.pitfalls')}</h2>
          <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 leading-relaxed text-foreground">
            {lesson.pitfalls.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </Card>
      ) : null}
      {lesson.pro_tip !== '' ? (
        <Card padding="md" variant="bordered" data-speak-id="pro-tip" className={`transition-colors ${reading('pro-tip')}`}>
          <p className="text-sm font-medium text-accent">{t('academy.proTip')}</p>
          <p className="mt-1 leading-relaxed text-foreground">{lesson.pro_tip}</p>
        </Card>
      ) : null}

      {lesson.worked_examples !== undefined && lesson.worked_examples.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-h2 text-foreground">{t('academy.workedExamples')}</h2>
          {lesson.worked_examples.map((example) => (
            <Card key={example.title} padding="md">
              <h3 className="font-heading text-h3 text-foreground">{example.title}</h3>
              <p className="mt-2 leading-loose text-foreground">{example.body}</p>
              {example.code === undefined ? null : (
                <pre dir="ltr" className="mt-2 overflow-x-auto rounded-xl bg-muted p-4 font-mono text-sm leading-relaxed text-foreground">
                  {example.code.code}
                </pre>
              )}
            </Card>
          ))}
        </section>
      ) : null}
      {lesson.try_it !== undefined && lesson.try_it.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-h2 text-foreground">{t('academy.tryIt')}</h2>
          {lesson.try_it.map((task) => (
            <Card key={task.prompt} padding="md">
              <p className="leading-relaxed text-foreground">{task.prompt}</p>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-accent">{t('academy.showAnswer')}</summary>
                <p className="mt-2 leading-relaxed text-foreground">{task.answer}</p>
              </details>
            </Card>
          ))}
        </section>
      ) : null}
      {lesson.recap !== undefined && lesson.recap !== '' ? (
        <Card padding="md" variant="bordered">
          <h2 className="font-heading text-h3 text-foreground">{t('academy.recap')}</h2>
          <p className="mt-1 leading-relaxed text-foreground">{lesson.recap}</p>
          {lesson.next_text === undefined || lesson.next_text === null || lesson.next_text === '' ? null : (
            <p className="mt-2 text-sm text-muted-foreground">{lesson.next_text}</p>
          )}
        </Card>
      ) : null}

      <VideoHelp topic={lesson.title} />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h2 text-foreground">{t('academy.quiz')}</h2>
        {lesson.quiz.map((q, i) => (
          <QuizItem
            key={`${lesson.id}-${i}`}
            lessonId={lesson.id}
            index={i}
            prompt={q.prompt}
            options={q.options}
            onAsk={(prompt) => openTeacher({ lesson_id: lesson.id, lesson_title: lesson.title, course_id: lesson.course, quiz_question: prompt })}
          />
        ))}
      </section>

      {lesson.labs.length === 0 ? null : (
        <Card padding="md">
          <h2 className="font-heading text-h3 text-foreground">{t('academy.labs')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('academy.labBody')}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {lesson.labs.map((lab) => (
              <li key={lab.id}>
                <Link
                  to={`/app/practice/${encodeURIComponent(lab.id)}`}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border/50 px-3 text-foreground transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="text-sm">{lab.title}</span>
                  {lab.solved ? <Badge variant="primary">{t('practice.solved')}</Badge> : null}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* The inline chat moved into the panel: one component, one endpoint, on every page. */}
      <Card padding="md">
        <h2 className="font-heading text-h3 text-foreground">{t('ask.title')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('ask.subtitle')}</p>
        <div className="mt-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => openTeacher({ lesson_id: lesson.id, lesson_title: lesson.title, course_id: lesson.course })}
          >
            {t('teacher.openLesson')}
          </Button>
        </div>
      </Card>

      <section className="flex flex-col gap-1 text-xs text-muted-foreground">
        <p>{t('academy.sources')}</p>
        {lesson.sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" dir="ltr" className="underline-offset-4 hover:underline">
            {s.title}
          </a>
        ))}
      </section>

      {labQuery.data === undefined ? null : (
        <Link to={`/app/practice/lesson/${encodeURIComponent(lesson.id)}`} className={buttonClasses('primary')}>
          {t('lab.link')}
        </Link>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        {lesson.prev === null ? <span /> : (
          <Link to={`/app/lesson/${encodeURIComponent(lesson.prev.id)}`} className={buttonClasses('ghost')}>
            {t('academy.prev')}
          </Link>
        )}
        <div className="flex flex-wrap gap-2">
          {lesson.completed ? null : (
            <Button type="button" variant="secondary" onClick={() => complete.mutate(lesson.id)} isLoading={complete.isPending}>
              {t('academy.markRead')}
            </Button>
          )}
          {lesson.next === null ? null : (
            <Link
              to={`/app/lesson/${encodeURIComponent(lesson.next.id)}`}
              onClick={() => {
                if (!lesson.completed) complete.mutate(lesson.id);
              }}
              className={buttonClasses('primary')}
            >
              {t('academy.next', { title: lesson.next.title })}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
