import { auth } from './firebase.ts';
import { executeAuthorizedFetch } from './security/clientAuthFetch.ts';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequestConfig {
  forceRefresh?: boolean;
}

async function resolveCurrentUserToken(forceRefresh: boolean): Promise<string | null> {
  if (!auth.currentUser && typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
  }
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return null;
  }
  return currentUser.getIdToken(forceRefresh);
}

export async function authorizedFetch(
  path: string,
  options: RequestInit = {},
  config: ApiRequestConfig = {}
): Promise<Response> {
  const targetUrl = path.startsWith('http') ? path : `${API_BASE}${path}`;
  return executeAuthorizedFetch({
    url: targetUrl,
    options,
    forceRefresh: Boolean(config.forceRefresh),
    getToken: resolveCurrentUserToken,
    onMissingAuth: () => new ApiError('Authentication required', 401, 'UNAUTHORIZED'),
  });
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  config: ApiRequestConfig = {}
): Promise<T> {
  const res = await authorizedFetch(path, options, config);

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
      if (body?.code) code = String(body.code);
    } catch {
      // ignore json parse failure
    }
    throw new ApiError(message, res.status, code);
  }

  return res.json() as Promise<T>;
}
