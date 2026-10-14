import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * File snapshot for the in-memory store — lets a single-user local run keep its
 * progress across restarts without a database server.
 *
 * It walks the store generically: every repository's `Map` and array fields are
 * written as JSON and refilled in place on start. The question bank and source
 * registry are skipped because they are re-seeded from authored content on first
 * use, so editing a course never leaves stale questions behind.
 */
const SKIPPED_REPOSITORIES = new Set(['questions', 'sources']);

type Snapshot = Record<string, Record<string, { readonly kind: 'map' | 'array'; readonly data: unknown }>>;

function repositories(store: object): [string, Record<string, unknown>][] {
  return Object.entries(store).filter(
    (entry): entry is [string, Record<string, unknown>] =>
      typeof entry[1] === 'object' && entry[1] !== null && !SKIPPED_REPOSITORIES.has(entry[0]),
  );
}

/** Serialises the store to a JSON string. */
export function serializeStore(store: object): string {
  const snapshot: Snapshot = {};
  for (const [repoName, repo] of repositories(store)) {
    const fields: Snapshot[string] = {};
    for (const [field, value] of Object.entries(repo)) {
      if (value instanceof Map) fields[field] = { kind: 'map', data: [...value.entries()] };
      else if (Array.isArray(value)) fields[field] = { kind: 'array', data: value };
    }
    snapshot[repoName] = fields;
  }
  return JSON.stringify(snapshot);
}

/** Refills the store in place from a string made by `serializeStore`. */
export function restoreStore(store: object, text: string): void {
  const snapshot = JSON.parse(text) as Snapshot;
  for (const [repoName, repo] of repositories(store)) {
    const fields = snapshot[repoName];
    if (fields === undefined) continue;
    for (const [field, saved] of Object.entries(fields)) {
      const target = repo[field];
      if (saved.kind === 'map' && target instanceof Map) {
        target.clear();
        for (const [key, value] of saved.data as [unknown, unknown][]) target.set(key, value);
      } else if (saved.kind === 'array' && Array.isArray(target)) {
        target.length = 0;
        target.push(...(saved.data as unknown[]));
      }
    }
  }
}

export interface FileSnapshot {
  /** Writes now if anything changed since the last write. */
  readonly flush: () => void;
  /** Stops the timer after a final flush. */
  readonly stop: () => void;
}

/**
 * Loads `path` into the store if it exists, then saves changes every `intervalMs`.
 * Writes go to a temp file and are renamed so a crash cannot leave half a file.
 */
export function attachFileSnapshot(store: object, path: string, intervalMs = 3000): FileSnapshot {
  if (existsSync(path)) restoreStore(store, readFileSync(path, 'utf8'));
  let last = serializeStore(store);

  const flush = (): void => {
    const current = serializeStore(store);
    if (current === last) return;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(`${path}.tmp`, current, 'utf8');
    renameSync(`${path}.tmp`, path);
    last = current;
  };

  const timer = setInterval(flush, intervalMs);
  timer.unref();
  return {
    flush,
    stop: () => {
      clearInterval(timer);
      flush();
    },
  };
}
