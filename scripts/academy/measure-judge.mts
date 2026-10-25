/**
 * Measures how fast and how reliably candidate models can act as the lab judge (a short Persian JSON verdict).
 * Uses the local 9router (LPA_LLM_BASE_URL / LPA_LLM_API_KEY). Run: npx tsx scripts/academy/measure-judge.mts [model ...]
 */
import { loadLocalEnvFile } from '@lpa/platform';

loadLocalEnvFile();
const base = (process.env['LPA_LLM_BASE_URL'] ?? '').replace(/\/$/, '');
const key = process.env['LPA_LLM_API_KEY'] ?? '';
const models = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ['G', 'code-free', 'ollama/gpt-oss:120b', 'gemini/gemini-3.8-flash', 'gemini/gemini-3.5-flash-lite', 'cf/@cf/meta/llama-3.3-70b-instruct-fp8-fast', 'oc/ling-3.1-flash-free'];
const SYSTEM = 'تو داور یک تمرین برنامه‌نویسی هستی. فقط یک شیء JSON برگردان: {"understood": boolean, "score": عدد ۰ تا ۱, "strengths": [رشته], "gaps": [رشته], "feedback": "حداکثر ۸۰ واژه فارسی", "hint": "راهنمایی فارسی"}.';
const CASES = [
  'تمرین: تگ HTML برای یک بند متن را بنویس.\nپاسخ شاگرد: <div>سلام</div>\nمعیار: تگ p استفاده شده باشد.',
  'تمرین: توضیح بده چرا هر صفحه فقط یک h1 دارد.\nپاسخ شاگرد: چون عنوان اصلی صفحه است و موتور جست‌وجو آن را می‌فهمد.\nمعیار: به نقش عنوان اصلی و دسترس‌پذیری اشاره شود.',
];

async function ask(model: string, user: string): Promise<{ ms: number; ok: boolean }> {
  const started = Date.now();
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }], max_tokens: 700, temperature: 0 }),
      signal: AbortSignal.timeout(90_000),
    });
    const raw = await res.text();
    let text = '';
    if (raw.trim().startsWith('{')) text = (JSON.parse(raw) as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content ?? '';
    else for (const line of raw.split('\n')) {
      const d = line.replace(/^data:\s*/, '').trim();
      if (!d.startsWith('{')) continue;
      try { text += (JSON.parse(d) as { choices?: { delta?: { content?: string } }[] }).choices?.[0]?.delta?.content ?? ''; } catch { /* partial */ }
    }
    const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
    const parsed = JSON.parse(json) as { understood?: unknown; score?: unknown; feedback?: unknown };
    return { ms: Date.now() - started, ok: typeof parsed.understood === 'boolean' && Number.isFinite(Number(parsed.score)) && typeof parsed.feedback === 'string' };
  } catch {
    return { ms: Date.now() - started, ok: false };
  }
}

console.log('| model | median ms | valid JSON |\n|---|---|---|');
for (const model of models) {
  const results = [];
  for (const user of [...CASES, ...CASES]) results.push(await ask(model, user));
  const times = results.map((r) => r.ms).sort((a, b) => a - b);
  console.log(`| ${model} | ${times[Math.floor(times.length / 2)]} | ${results.filter((r) => r.ok).length}/${results.length} |`);
}
