/**
 * The browser's own saved copy of a lesson's recording (IndexedDB). Playing then needs no download at all, so it
 * starts at once and no download manager sits in the way. Every call degrades to "no copy" when IndexedDB is
 * missing or refuses (private window, cleared site data): the recording is still on the server.
 */

const DATABASE = 'lpa-narration';
const STORE = 'audio';

interface Saved {
  readonly bytes: number;
  readonly blob: Blob;
}

function open(): Promise<IDBDatabase | undefined> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(undefined);
      const request = indexedDB.open(DATABASE, 1);
      request.onupgradeneeded = (): void => {
        request.result.createObjectStore(STORE);
      };
      request.onsuccess = (): void => resolve(request.result);
      request.onerror = (): void => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

/** The saved recording of `key`, only when it is the same size as the one the server has now. */
export async function getSavedNarration(key: string, bytes: number | undefined): Promise<Blob | undefined> {
  if (bytes === undefined) return undefined;
  const db = await open();
  if (db === undefined) return undefined;
  return new Promise((resolve) => {
    try {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      request.onsuccess = (): void => {
        const saved = request.result as Saved | undefined;
        resolve(saved !== undefined && saved.bytes === bytes ? saved.blob : undefined);
      };
      request.onerror = (): void => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

export async function saveNarration(key: string, blob: Blob): Promise<void> {
  const db = await open();
  if (db === undefined) return;
  await new Promise<void>((resolve) => {
    try {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put({ bytes: blob.size, blob } satisfies Saved, key);
      transaction.oncomplete = (): void => resolve();
      transaction.onerror = (): void => resolve();
      transaction.onabort = (): void => resolve();
    } catch {
      resolve();
    }
  });
}
