/**
 * Loads a local `.env` file into `process.env` for an app entry point.
 *
 * Called from `main.ts` only — never from `compose`/`loadConfig` — so tests and
 * library code keep reading exactly the environment they are handed.
 *
 * Variables already present in the real environment win over the file, which is
 * what lets CI and deployments override a developer's local values.
 *
 * Only "the file does not exist" is tolerated (a deployed environment normally
 * has no `.env`). An unreadable or malformed file throws: silently ignoring it
 * would boot with defaults the owner believes they have overridden (CLAUDE.md §4).
 */
export function loadLocalEnvFile(path = '.env', loader: (path: string) => void = (file) => process.loadEnvFile(file)): boolean {
  try {
    loader(path);
    return true;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') return false;
    throw new Error(`could not load environment file ${path}: ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    });
  }
}
