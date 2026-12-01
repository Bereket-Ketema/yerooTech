/**
 * Resolve the API base URL dynamically:
 * 1. Server-side in Next.js runtime (SSR, Route Handlers, Server Actions):
 *    Uses Vercel's internal service binding `process.env.BACKEND_URL`.
 * 2. Explicit public API URL if configured via `NEXT_PUBLIC_API_URL`.
 * 3. Client-side browser in unified Vercel deployment:
 *    Uses same-origin relative `/api/v1` (routed by Vercel top-level rewrites).
 * 4. Fallback for standalone SSR in local dev:
 *    `http://127.0.0.1:8000/api/v1`.
 */
export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    if (process.env.BACKEND_URL) {
      return `${process.env.BACKEND_URL.replace(/\/+$/, '')}/api/v1`;
    }
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    return '/api/v1';
  }
  return 'http://127.0.0.1:8000/api/v1';
}

export function buildApiUrl(endpoint: string): string {
  const base = getApiBaseUrl();
  let path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (!path.includes('?') && !path.endsWith('/') && !path.includes('.')) {
    path = `${path}/`;
  }
  return `${base}${path}`;
}

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const PUBLIC_AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/register/participant',
  '/auth/google',
  '/auth/token/refresh',
];

function isPublicAuthEndpoint(endpoint: string): boolean {
  const normalized = endpoint.split('?')[0].replace(/\/+$/, '');
  return PUBLIC_AUTH_ENDPOINTS.includes(normalized);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = buildApiUrl(endpoint);
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Inject JWT token if available in localStorage (skip on public auth endpoints)
  if (typeof window !== 'undefined' && !isPublicAuthEndpoint(endpoint)) {
    const token = localStorage.getItem('access_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401 && typeof window !== 'undefined') {
    // If token expired, clear tokens
    // We could attempt refresh token here
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_profile');
  }

  const contentType = response.headers.get('content-type');
  let data: any = null;

  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else if (contentType && (contentType.includes('text/csv') || contentType.includes('application/pdf') || contentType.includes('spreadsheet'))) {
    // Return blob for exports
    return response.blob() as unknown as T;
  } else {
    data = await response.text();
  }

function formatFieldName(key: string): string {
  const cleaned = key.replace(/_/g, ' ').trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function extractErrorMessages(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => extractErrorMessages(item));
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const messages: string[] = [];
    for (const [key, val] of Object.entries(obj)) {
      const nested = extractErrorMessages(val);
      if (nested.length === 0) continue;
      if (key === 'non_field_errors' || key === 'detail' || key === 'message') {
        messages.push(...nested);
      } else {
        messages.push(`${formatFieldName(key)}: ${nested.join(' ')}`);
      }
    }
    return messages;
  }
  return [];
}

function formatApiError(data: any, status: number): string {
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (!trimmed || trimmed.startsWith('<')) {
      return `Request failed (${status}). Please try again.`;
    }
    return trimmed;
  }

  if (data && typeof data === 'object') {
    const target = data.message ?? data.detail ?? data.error?.detail ?? data.error ?? data;
    const extracted = extractErrorMessages(target);
    if (extracted.length > 0) {
      return extracted.join(' ');
    }
  }

  return `Request failed (${status}). Please try again.`;
}

  if (!response.ok) {
    throw new ApiError(formatApiError(data, response.status), response.status, data);
  }

  return data as T;
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  put: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  patch: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, {
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

