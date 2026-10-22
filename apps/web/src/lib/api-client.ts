/// <reference types="vite/client" />

export class ApiError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly retryable: boolean;

  public constructor(status: number, code: string, message: string, retryable: boolean) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

const BASE_URL = import.meta.env['VITE_API_BASE_URL'] ?? 'http://localhost:8080';

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  // Imported lazily inside the function (not at module top) to avoid a
  // circular-import edge case between api-client.ts and auth-store.ts should
  // either ever need to reference the other more deeply; both are tiny
  // modules today, so this is defensive, not currently load-bearing.
  const { useAuthStore } = await import('./auth-store.js');
  const { token, learnerProfiles } = useAuthStore.getState();
  const learnerId = learnerProfiles[0]?.learner_id;

  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
    ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    // Local single-user mode: the API (LPA_ENV=local) trusts this header.
    ...(token === undefined && learnerId !== undefined ? { 'x-learner-id': learnerId } : {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, { ...init, headers });

  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const error = (body as { error?: { code?: string; message?: string; retryable?: boolean } } | undefined)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN',
      error?.message ?? `request to ${path} failed with status ${response.status}`,
      error?.retryable ?? false,
    );
  }

  return body as T;
}

/** Fetches a binary file (recorded lesson audio) with the same local-learner headers as `apiFetch`. */
export async function apiFetchBlob(path: string): Promise<Blob> {
  const { useAuthStore } = await import('./auth-store.js');
  const { token, learnerProfiles } = useAuthStore.getState();
  const learnerId = learnerProfiles[0]?.learner_id;
  const headers: Record<string, string> = {
    ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    ...(token === undefined && learnerId !== undefined ? { 'x-learner-id': learnerId } : {}),
  };
  const response = await fetch(`${BASE_URL}${path}`, { headers });
  if (!response.ok) throw new ApiError(response.status, 'UNKNOWN', `request to ${path} failed with status ${response.status}`, false);
  return response.blob();
}

/** Uploads a recording as the narration of a lesson (the file is sent as it is; the API checks what it is). */
export async function apiUploadFile(path: string, file: File): Promise<void> {
  const { useAuthStore } = await import('./auth-store.js');
  const { token, learnerProfiles } = useAuthStore.getState();
  const learnerId = learnerProfiles[0]?.learner_id;
  const headers: Record<string, string> = {
    'content-type': file.type === '' ? 'application/octet-stream' : file.type,
    ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    ...(token === undefined && learnerId !== undefined ? { 'x-learner-id': learnerId } : {}),
  };
  const response = await fetch(`${BASE_URL}${path}`, { method: 'PUT', headers, body: file });
  if (response.ok) return;
  const body = (await response.json().catch(() => undefined)) as { error?: { code?: string; message?: string; retryable?: boolean } } | undefined;
  throw new ApiError(response.status, body?.error?.code ?? 'UNKNOWN', body?.error?.message ?? `upload to ${path} failed with status ${response.status}`, body?.error?.retryable ?? false);
}
