import { attachFileSnapshot } from '@lpa/persistence';
import { loadLocalEnvFile } from '@lpa/platform';
import { isErr } from '@lpa/shared-kernel';

import { startServer } from './server.js';
import { compose } from './wiring.js';

/**
 * API entry point.
 *
 * Fails at boot on invalid configuration rather than at the first request that
 * needs a missing value (phase 12 §16).
 */
async function main(): Promise<void> {
  // Local development keeps its settings (and the model API key) in a git-ignored `.env`;
  // real environment variables take precedence over it.
  loadLocalEnvFile();
  const composed = await compose(process.env);
  if (isErr(composed)) {
    process.stderr.write(`configuration error: ${JSON.stringify(composed.error)}\n`);
    process.exitCode = 1;
    return;
  }

  // Single-user local run: keep progress across restarts in a JSON file (git-ignored `data/`).
  const dataFile = process.env['LPA_DATA_FILE'];
  const snapshot = dataFile === undefined || dataFile === '' ? undefined : attachFileSnapshot(composed.value.deps.store, dataFile);
  // The personal log (study minutes, exercise attempts, explain-back grades) sits next to it.
  const personal =
    dataFile === undefined || dataFile === ''
      ? undefined
      : attachFileSnapshot(composed.value.deps.coach.store, dataFile.replace(/\.json$/, '') + '.personal.json');

  const running = await startServer(composed.value.deps);

  const shutdown = async (signal: string): Promise<void> => {
    composed.value.deps.logger.info('shutting down', { component: 'api', signal });
    await running.close();
    snapshot?.stop();
    personal?.stop();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void main();
