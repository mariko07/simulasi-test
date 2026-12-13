const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  const response = await fetch(`${baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
    ...options,
    credentials: 'include',
    headers,
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload as { error?: { code?: string; message?: string } } | null;
    throw new ApiError(response.status, error?.error?.code ?? 'HTTP_ERROR', error?.error?.message ?? response.statusText);
  }
  return payload as T;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestInit) => apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body: unknown, options?: RequestInit) => {
    const headers = new Headers(options?.headers);
    if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    return apiRequest<T>(path, { ...options, method: 'POST', headers, body: JSON.stringify(body) });
  },
  put: <T>(path: string, body: unknown) => apiRequest<T>(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
};

// Uploaded images are stored as paths such as "/uploads/questions/<id>.png" relative to the API.
// External URLs are returned unchanged.
export function assetUrl(path?: string | null) {
  if (!path) return '';
  return path.startsWith('/uploads/') ? `${baseUrl}${path}` : path;
}

// Full URL of an API path, for <img src> of endpoints that need the session cookie (e.g. payment receipts).
export function apiUrl(path: string) {
  return `${baseUrl}${path}`;
}
