const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

// Don't leave the UI spinning forever if the API doesn't answer.
const TIMEOUT_MS = 8000;

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, code?: string) {
    super(code ?? `Request failed with status ${status}`);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const signal = init.signal ? AbortSignal.any([init.signal, controller.signal]): controller.signal;

  try {
    const res = await fetch(`${API_URL}${path}`, { ...init, signal: signal });
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }
    return (await res.json()) as T;
  } catch (err) {
    if(init.signal?.aborted) throw err;
    throw new Error('Network error');
  } finally {
    clearTimeout(timer);
  }
}

export function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, { signal });
}

export function apiSend<T>(method: 'POST' | 'PATCH', path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}