import { loadLocalEnvFile } from '@lpa/platform';
import { isErr } from '@lpa/shared-kernel';

import { buildJobs, type Job, type JobReport } from './jobs.js';
import { composeWorker } from './wiring.js';

/**
 * Worker entry point.
 *
 * Scheduled execution is intentionally simple: an interval loop with a graceful
 * shutdown. Moving to a queue or a managed scheduler is a deferred technology
 * decision (`prv_workflow-runtime`); the job definitions do not change.
 */

const DEFAULT_INTERVAL_MS = 60 * 60 * 1000;

export async function runOnce(jobs: readonly Job[]): Promise<readonly JobReport[]> {
  const reports: JobReport[] = [];
  for (const job of jobs) {
    try {
      reports.push(await job.run());
    } catch (cause) {
      reports.push({
        job: job.name,
        status: 'failed',
        processed: 0,
        details: { error: cause instanceof Error ? cause.message : String(cause) },
        ran_at: new Date().toISOString(),
      });
    }
  }
  return reports;
}

async function main(): Promise<void> {
  loadLocalEnvFile();
  const composed = await composeWorker(process.env);
  if (isErr(composed)) {
    process.stderr.write(`worker configuration error: ${JSON.stringify(composed.error)}\n`);
    process.exitCode = 1;
    return;
  }

  const { deps } = composed.value;
  const logger = deps.logger;
  const jobs = buildJobs(deps);
  const intervalMs = Number(process.env['LPA_WORKER_INTERVAL_MS'] ?? DEFAULT_INTERVAL_MS);

  const tick = async (): Promise<void> => {
    for (const report of await runOnce(jobs)) {
      logger.info('job finished', { component: 'worker', ...report });
    }
  };

  await tick();
  const timer = setInterval(() => void tick(), Number.isNaN(intervalMs) ? DEFAULT_INTERVAL_MS : intervalMs);

  const shutdown = (signal: string): void => {
    logger.info('worker shutting down', { component: 'worker', signal });
    clearInterval(timer);
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void main();
