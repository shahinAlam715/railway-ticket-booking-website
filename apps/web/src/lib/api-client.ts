/**
 * Typed fetch wrapper for the RailWay API.
 *
 * - always sends cookies (`credentials: 'include'`)
 * - normalizes the API error envelope into ApiError (code + requestId)
 * - resolves paths against the same-origin `/api/v1` BFF proxy by default
 *
 * Business endpoints are consumed through TanStack Query hooks built on this
 * client (added per roadmap phase).
 */
import { API_BASE_PATH } from '@railway/contracts';

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    requestId?: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }
}

function resolveUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/api')) {
    return path;
  }
  return `${API_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(resolveUrl(path), {
    ...init,
    credentials: 'include',
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  const requestId = response.headers.get('X-Request-Id') ?? undefined;

  if (!response.ok) {
    let code = 'INTERNAL';
    let message = `Request failed with status ${response.status}`;
    let details: unknown;

    try {
      const body = (await response.json()) as ApiErrorEnvelope;
      if (body.error) {
        code = body.error.code;
        message = body.error.message;
        details = body.error.details;
      }
    } catch {
      // Non-JSON error body (proxy/HTML) — keep defaults.
    }

    throw new ApiError(response.status, code, message, requestId, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
