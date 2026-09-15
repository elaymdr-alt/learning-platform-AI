#!/usr/bin/env node
import { execSync, spawn } from 'node:child_process';

/**
 * Dev launcher: frees the target port, starts the API in watch mode on it,
 * then opens the browser once the server actually answers.
 *
 * The platform has no web UI yet (learner-facing UI is a deferred
 * deliverable) — this opens `/health`, the one route guaranteed to render
 * something meaningful, not a rendered app.
 */

const PORT = Number(process.env['DEV_PORT'] ?? 10000);
const URL = `http://localhost:${PORT}/health`;

killPort(PORT);

const child = spawn('npx tsx watch apps/api/src/main.ts', {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, LPA_API_PORT: String(PORT) },
});

child.on('exit', (code) => process.exit(code ?? 0));
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));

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

async function waitAndOpen() {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(URL);
      if (res.ok) {
        openBrowser(URL);
        return;
      }
    } catch {
      // server not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  console.warn(`[dev] gave up waiting for ${URL} to respond; not opening the browser`);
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
