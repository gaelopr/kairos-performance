export type TokenVerifyFailureCode = 'TOKEN_EXPIRED' | 'TOKEN_REVOKED' | 'TOKEN_INVALID';

const JWT_SEGMENT_PATTERN = /^[A-Za-z0-9_-]+$/;

export function extractBearerToken(authHeader: string | string[] | undefined): string | null {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (typeof raw !== 'string') {
    return null;
  }

  const match = /^Bearer\s+(.+)$/i.exec(raw.trim());
  const token = match?.[1]?.trim() ?? '';
  if (!token || token === 'null' || token === 'undefined' || /\s/.test(token)) {
    return null;
  }

  return token;
}

export function isLikelyJwt(token: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  return parts.every((part) => part.length > 0 && JWT_SEGMENT_PATTERN.test(part));
}

export function classifyFirebaseVerifyError(error: unknown): {
  code: TokenVerifyFailureCode;
  authErrorCode: string;
} {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  if (rawCode === 'auth/id-token-expired') {
    return { code: 'TOKEN_EXPIRED', authErrorCode: rawCode };
  }
  if (rawCode === 'auth/id-token-revoked') {
    return { code: 'TOKEN_REVOKED', authErrorCode: rawCode };
  }
  return {
    code: 'TOKEN_INVALID',
    authErrorCode: rawCode || 'unknown',
  };
}
