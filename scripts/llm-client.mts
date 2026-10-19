/**
 * Minimal OpenAI-compatible client for offline content scripts (translation, distractors).
 * Uses LPA_TRANSLATE_* (falling back to LPA_MODEL_*) from .env; a comma-separated model list
 * lets OpenRouter fall back from a free model to a cheap paid one.
 */
import { loadLocalEnvFile } from '@lpa/platform';

loadLocalEnvFile();
const env = process.env;
// LPA_LLM_* overrides let content builds use another endpoint (e.g. the local 9router).
const BASE = (env['LPA_LLM_BASE_URL'] ?? env['LPA_TRANSLATE_BASE_URL'] ?? env['LPA_MODEL_BASE_URL'] ?? '').replace(/\/$/, '');
const KEY = env['LPA_LLM_API_KEY'] ?? env['LPA_TRANSLATE_API_KEY'] ?? env['LPA_MODEL_API_KEY'] ?? '';
// LPA_LLM_MODEL lets one script (e.g. the long depth layers) pick a faster model list.
const MODELS = (env['LPA_LLM_MODEL'] ?? env['LPA_TRANSLATE_MODEL'] ?? env['LPA_MODEL_NAME'] ?? '')
  .split(',')
  .map((m) => m.trim())
  .filter((m) => m !== '');
if (BASE === '' || MODELS.length === 0) throw new Error('set LPA_TRANSLATE_BASE_URL and LPA_TRANSLATE_MODEL in .env');

function replyText(raw: string): string {
  const trimmed = raw.trim();
  // SSE may open with comment lines such as ": OPENROUTER PROCESSING".
  if (!trimmed.startsWith('data:') && !trimmed.startsWith(':')) {
    const body = JSON.parse(trimmed) as { choices?: { message?: { content?: string } }[] };
    return body.choices?.[0]?.message?.content ?? '';
  }
  let out = '';
  for (const line of trimmed.split(/\r?\n/)) {
    const data = line.replace(/^data:\s*/, '').trim();
    if (!data.startsWith('{')) continue;
    try {
      const chunk = JSON.parse(data) as { choices?: { delta?: { content?: string } }[] };
      out += chunk.choices?.[0]?.delta?.content ?? '';
    } catch {
      // keep-alive or partial line
    }
  }
  return out;
}

/** Sends one JSON payload and returns the JSON object the model replies with (retries 3x). */
export async function askJson(system: string, payload: unknown, attempt = 1): Promise<Record<string, unknown>> {
  try {
    const response = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      // A hung stream must fail and retry, not block a whole build.
      signal: AbortSignal.timeout(Number(env['LPA_LLM_TIMEOUT_MS'] ?? 120_000)),
      headers: { 'content-type': 'application/json', ...(KEY === '' ? {} : { authorization: `Bearer ${KEY}` }) },
      body: JSON.stringify({
        // Outside OpenRouter, rotate through the list on each retry: a model out of quota hands over to the next.
        model: BASE.includes('openrouter.ai') ? MODELS[0] : MODELS[(attempt - 1) % MODELS.length],
        ...(MODELS.length > 1 && BASE.includes('openrouter.ai') ? { models: MODELS } : {}),
        // OpenRouter: route to the fastest provider; slow ones outlast this network's ~60 s limit.
        ...(BASE.includes('openrouter.ai') ? { provider: { sort: 'throughput' } } : {}),
        temperature: 0.3,
        // Streamed: long replies keep bytes flowing, so the connection is not dropped mid-answer.
        stream: true,
        max_tokens: Number(env['LPA_LLM_MAX_TOKENS'] ?? 2500),
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      }),
    });
    if (response.status === 429 || response.status >= 500) throw new Error(`status ${response.status}`);
    if (!response.ok) throw new Error(`status ${response.status}: ${(await response.text()).slice(0, 200)}`);
    const text = replyText(await response.text()).replace(/<think>[\s\S]*?<\/think>/g, '');
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end <= start) throw new Error('no JSON in reply');
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
  } catch (error) {
    if (attempt >= 4) throw error;
    // Free tiers rate-limit: back off longer each time.
    await new Promise((r) => setTimeout(r, 8000 * attempt));
    return askJson(system, payload, attempt + 1);
  }
}
