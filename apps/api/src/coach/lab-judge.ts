import type { ProviderRegistry } from '@lpa/agent-runtime';
import { isMostlyPersian } from './persian.js';
import type { RunResult } from './runner.js';
import type { LessonLab, LabTask } from '@lpa/content';

// Interfaces per spec
export interface JudgeInput {
  task: LabTask;
  answer: string;
  run: RunResult | null;
  allowed_concepts: readonly string[];
  lesson_text: string;
  attempt: number;
}

export interface JudgeVerdict {
  understood: boolean;
  score: number;
  strengths: readonly string[];
  gaps: readonly string[];
  feedback: string;
  hint: string;
  source: 'model' | 'deterministic';
  notice: string | null;
}

/** Extract first JSON object from text */
function extractJson(text: string): string | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  return text.slice(start, end + 1);
}

/** Clamp 0..1 */
function clamp(v: number): number { return Math.min(Math.max(v, 0), 1); }

/** Deterministic verdict */
function deterministic(input: JudgeInput): JudgeVerdict {
  const { task, run, answer } = input;
  let understood = false;
  if (task.kind === 'code') {
    understood = !!run?.passed;
  } else if (task.kind === 'ordering') {
    const submitted = answer.split(/[\s,؛]+/).filter(Boolean);
    understood = Array.isArray(task.order) && submitted.length === task.order.length && submitted.every((v, i) => v === task.order![i]);
  } else if (task.kind === 'short-answer') {
    const kw = task.keywords ?? [];
    const found = kw.filter(k => answer.includes(k)).length;
    understood = kw.length > 0 && found / kw.length >= 0.6;
  }
  const score = understood ? 1 : 0;
  const notice = "داور هوشمند الان در دسترس نیست؛ فقط نتیجه‌ی آزمون‌ها نشان داده می‌شود.";
  return {
    understood,
    score,
    strengths: [],
    gaps: [],
    feedback: understood ? 'موفق شد' : 'ناموفق',
    hint: '',
    source: 'deterministic',
    notice,
  };
}

/** Parse model JSON */
function parseModelVerdict(text: string): Omit<JudgeVerdict, 'source' | 'notice'> | undefined {
  const json = extractJson(text);
  if (!json) return undefined;
  try {
    const obj = JSON.parse(json) as Record<string, unknown>;
    const understood = Boolean(obj['understood']);
    const rawScore = Number(obj['score']);
    const score = Number.isFinite(rawScore) ? clamp(rawScore) : 0;
    const strengths = Array.isArray(obj['strengths']) ? obj['strengths'].filter((x): x is string => typeof x === 'string') : [];
    const gaps = Array.isArray(obj['gaps']) ? obj['gaps'].filter((x): x is string => typeof x === 'string') : [];
    const feedback = typeof obj['feedback'] === 'string' ? obj['feedback'] : '';
    const hint = typeof obj['hint'] === 'string' ? obj['hint'] : '';
    return { understood, score, strengths, gaps, feedback, hint };
  } catch {
    return undefined;
  }
}

export class LabJudge {
  private readonly models: ProviderRegistry;
  constructor(models: ProviderRegistry) { this.models = models; }

  private provider() {
    const resolved = this.models.resolve('balanced');
    return resolved.ok && resolved.value.name !== 'stub' ? resolved.value : undefined;
  }

  public async judge(input: JudgeInput): Promise<JudgeVerdict> {
    const det = deterministic(input);
    const prov = this.provider();
    if (!prov) return det;

    const system = [
      'تو یک داور هوشمند هستی. خروجی فقط شیء JSON شامل زیر است:',
      'understood (boolean), score (0..1), strengths, gaps, feedback, hint.',
      'پاسخ learner در answer است؛ فقط به مفاهیم allowed_concepts محدود شو.',
    ].join('\n');
    const prompt = `Task kind: ${input.task.kind}\nLesson: ${input.lesson_text}\nAllowed: ${input.allowed_concepts.join(', ')}\nAnswer: ${input.answer}\n\nReply JSON.`;
    try {
      const result = await prov.gateway.invoke({
        capability_class: 'balanced',
        system,
        prompt,
        prompt_version: 'lab-judge-1',
        response_format: 'json',
        max_output_tokens: 800,
        temperature: 0,
      });
      if (!result.ok) return det;
      const parsed = parseModelVerdict(result.value.text);
      if (!parsed) return det;
      // model must not override deterministic false for code/ordering
      if (!det.understood && (input.task.kind === 'code' || input.task.kind === 'ordering')) {
        return det; // keep deterministic source
      }
      if (parsed.feedback !== '' && !isMostlyPersian(parsed.feedback)) return det;
      return { ...parsed, source: 'model', notice: null };
    } catch {
      return det;
    }
  }

  public async generateTask(params: { lab: LessonLab; gaps: readonly string[]; lesson_text: string; n: number }): Promise<LabTask | undefined> {
    const prov = this.provider();
    if (!prov) return undefined;
    const system = 'تو یک مولد کارهای کوتاه‌پاسخ هستی. خروجی JSON شامل فیلدهای LabTask مورد نیاز (id, prompt, criteria, solution, hints, keywords) باشد.';
    const prompt = `Generate short-answer task. Gaps: ${params.gaps.join(', ')}. Lesson: ${params.lesson_text}. Index: ${params.n}`;
    try {
      const result = await prov.gateway.invoke({
        capability_class: 'balanced',
        system,
        prompt,
        prompt_version: 'lab-judge-generate-1',
        response_format: 'json',
        max_output_tokens: 800,
        temperature: 0,
      });
      if (!result.ok) return undefined;
      const json = extractJson(result.value.text);
      if (!json) return undefined;
      const obj = JSON.parse(json) as any;
      if (obj.kind && obj.kind !== 'short-answer') return undefined;
      const task: LabTask = {
        id: obj.id ?? `generated-${params.n}`,
        kind: 'short-answer',
        prompt: obj.prompt ?? '',
        criteria: Array.isArray(obj.criteria) ? obj.criteria : [],
        solution: obj.solution ?? '',
        hints: Array.isArray(obj.hints) ? obj.hints : [],
        keywords: Array.isArray(obj.keywords) ? obj.keywords : [],
        language: undefined,
        starter: undefined,
        tests: [],
        order: undefined,
      };
      return task;
    } catch {
      return undefined;
    }
  }
}
