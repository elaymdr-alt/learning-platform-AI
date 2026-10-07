#!/usr/bin/env node
import { execSync, spawn } from 'node:child_process';

/**
 * Dev launcher: starts the API + the Vite web app together,
 * then opens the web app once both actually answer.
 *
 * - API  : `apps/api` via `tsx watch` on DEV_PORT (default 8080,
 *          matching LPA_API_PORT's own default in packages/platform).
 *          Health endpoint: http://localhost:<API_PORT>/health (JSON only).
 * - WEB  : `apps/web` (Vite SPA) on DEV_WEB_PORT (default 5173,
 *          matching vite.config.ts).
 *          Opens http://localhost:<WEB_PORT> — the real frontend.
 *
 * Why the old behaviour looked like a "black page":
 * the old script only started the API and opened `/health`,
 * which returns raw JSON, not HTML — so the browser showed
 * a blank/dark tab instead of a UI.
 */

const API_PORT = Number(process.env['DEV_PORT'] ?? process.env['LPA_API_PORT'] ?? 8080);
const WEB_PORT = Number(process.env['DEV_WEB_PORT'] ?? 5173);
const API_URL = `http://localhost:${API_PORT}/health`;
const WEB_URL = `http://localhost:${WEB_PORT}`;

killPort(API_PORT);
killPort(WEB_PORT);

const api = spawn('npx tsx watch apps/api/src/main.ts', {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, LPA_API_PORT: String(API_PORT) },
});

const web = spawn(`npm run dev --workspace=@lpa/web -- --port=${WEB_PORT} --host=127.0.0.1`, {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    VITE_API_BASE_URL: `http://localhost:${API_PORT}`,
  },
});

for (const child of [api, web]) {
  child.on('exit', (code) => {
    if (code !== null && code !== 0) process.exitCode = code;
  });
}
process.on('SIGINT', () => {
  api.kill('SIGINT');
  web.kill('SIGINT');
});
process.on('SIGTERM', () => {
  api.kill('SIGTERM');
  web.kill('SIGTERM');
});

void waitAndOpen();

function killPort(port) {
  try {
    if (process.platform === 'win32') {
      const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const pids = new Set(
        out
          .split('\n')
          .map((line) => line.trim().split(/\s+/).at(-1))
          .filter((pid) => pid !== undefined && /^\d+$/.test(pid) && pid !== '0'),
      );
      for (const pid of pids) {
        try {
          execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
          console.log(`[dev] killed process ${pid} on port ${port}`);
        } catch {
          // already gone
        }
      }
    } else {
      const out = execSync(`lsof -ti tcp:${port}`, { encoding: 'utf8' }).trim();
      for (const pid of out.split('\n').filter(Boolean)) {
        execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
        console.log(`[dev] killed process ${pid} on port ${port}`);
      }
    }
  } catch {
    // nothing was listening on the port — nothing to kill
  }
}

async function waitFor(url, label, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      // Vite dev server returns the SPA shell (200). API /health returns JSON (200).
      if (res.ok || res.status < 500) {
        console.log(`[dev] ${label} is up: ${url} (${res.status})`);
        return true;
      }
    } catch {
      // server not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  console.warn(`[dev] timed out waiting for ${label}: ${url}`);
  return false;
}

async function waitAndOpen() {
  const apiOk = await waitFor(API_URL, 'api', 20_000);
  if (!apiOk) {
    console.warn(`[dev] API did not answer at ${API_URL}; still waiting for web…`);
  }
  const webOk = await waitFor(WEB_URL, 'web', 90_000);
  if (webOk) {
    openBrowser(WEB_URL);
  } else {
    console.warn(`[dev] gave up waiting for ${WEB_URL} to respond; not opening the browser`);
  }
}

function openBrowser(url) {
  const command =
    process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  try {
    execSync(command, { stdio: 'ignore', shell: true });
    console.log(`[dev] opened ${url}`);
  } catch (cause) {
    console.warn(`[dev] could not open the browser automatically: ${String(cause)}`);
  }
}
