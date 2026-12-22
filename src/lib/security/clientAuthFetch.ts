export interface AuthorizedFetchParams {
  url: string;
  options?: RequestInit;
  forceRefresh?: boolean;
  getToken: (forceRefresh: boolean) => Promise<string | null>;
  fetchImpl?: typeof fetch;
  onMissingAuth: () => Error;
}

function buildRequestHeaders(
  baseHeaders: HeadersInit | undefined,
  token: string,
  body: RequestInit['body'] | undefined
): Headers {
  const headers = new Headers(baseHeaders);
  headers.set('Authorization', `Bearer ${token}`);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
}

export async function executeAuthorizedFetch({
  url,
  options = {},
  forceRefresh = false,
  getToken,
  fetchImpl = fetch,
  onMissingAuth,
}: AuthorizedFetchParams): Promise<Response> {
  const initialToken = (await getToken(forceRefresh))?.trim();
  if (!initialToken) {
    throw onMissingAuth();
  }

  const firstHeaders = buildRequestHeaders(options.headers, initialToken, options.body);
  const firstResponse = await fetchImpl(url, {
    ...options,
    headers: firstHeaders,
  });

  if (firstResponse.status !== 401 || forceRefresh) {
    return firstResponse;
  }

  let refreshedToken: string | null = null;
  try {
    refreshedToken = (await getToken(true))?.trim() || null;
  } catch {
    return firstResponse;
  }

  if (!refreshedToken) {
    return firstResponse;
  }

  const retryHeaders = buildRequestHeaders(options.headers, refreshedToken, options.body);
  return fetchImpl(url, {
    ...options,
    headers: retryHeaders,
  });
}
