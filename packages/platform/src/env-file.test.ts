import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { loadLocalEnvFile } from './env-file.js';

const directories: string[] = [];
const touchedKeys: string[] = [];

afterEach(async () => {
  for (const key of touchedKeys.splice(0)) delete process.env[key];
  await Promise.all(directories.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function envFile(contents: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'lpa-env-'));
  directories.push(dir);
  const file = join(dir, '.env');
  await writeFile(file, contents, 'utf8');
  return file;
}

describe('loadLocalEnvFile', () => {
  it('loads variables from the file into process.env', async () => {
    touchedKeys.push('LPA_TEST_ENVFILE_A');
    const file = await envFile('LPA_TEST_ENVFILE_A=from-file\n');

    expect(loadLocalEnvFile(file)).toBe(true);
    expect(process.env['LPA_TEST_ENVFILE_A']).toBe('from-file');
  });

  it('does not override a variable already set in the real environment', async () => {
    touchedKeys.push('LPA_TEST_ENVFILE_B');
    process.env['LPA_TEST_ENVFILE_B'] = 'from-shell';
    const file = await envFile('LPA_TEST_ENVFILE_B=from-file\n');

    loadLocalEnvFile(file);

    expect(process.env['LPA_TEST_ENVFILE_B']).toBe('from-shell');
  });

  it('treats a missing file as "no local overrides"', () => {
    expect(loadLocalEnvFile(join(tmpdir(), 'lpa-definitely-missing', '.env'))).toBe(false);
  });

  it('surfaces any failure other than a missing file', () => {
    const denied = Object.assign(new Error('permission denied'), { code: 'EACCES' });
    expect(() =>
      loadLocalEnvFile('.env', () => {
        throw denied;
      }),
    ).toThrow(/could not load environment file .env: permission denied/);
  });
});
