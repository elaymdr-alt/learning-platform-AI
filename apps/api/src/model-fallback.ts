import { spawn } from 'node:child_process';

/**
 * Optional backup endpoint for the model chain (LPA_MODEL_FALLBACK_*), typically the local
 * 9router. The owner does not keep it running: `ensureUp` starts it on demand and waits.
 */
export function fallbackFromEnv(env: NodeJS.ProcessEnv):
  | { baseUrl: string; apiKey: string; modelName: string; ensureUp: () => Promise<boolean> }
  | undefined {
  const baseUrl = env['LPA_MODEL_FALLBACK_BASE_URL'];
  const apiKey = env['LPA_MODEL_FALLBACK_API_KEY'];
  const modelName = env['LPA_MODEL_FALLBACK_NAME'];
  if (!baseUrl || !apiKey || !modelName) return undefined;
  const command = env['LPA_MODEL_FALLBACK_START_COMMAND'];
  let starting: Promise<boolean> | undefined;
  const up = async (): Promise<boolean> => {
    try {
      return (await fetch(`${baseUrl.replace(/\/+$/, '')}/models`, { signal: AbortSignal.timeout(2_000) })).status < 500;
    } catch {
      return false;
    }
  };
  const ensureUp = (): Promise<boolean> => {
    starting ??= (async () => {
      if (await up()) return true;
      if (!command) return false;
      try {
        spawn(command, [], { detached: true, stdio: 'ignore', windowsHide: true, shell: true }).on('error', () => undefined).unref();
      } catch {
        return false;
      }
      for (let i = 0; i < 40; i += 1) {
        await new Promise((r) => setTimeout(r, 1_000));
        if (await up()) return true;
      }
      return false;
    })().finally(() => {
      starting = undefined;
    });
    return starting;
  };
  return { baseUrl, apiKey, modelName, ensureUp };
}
