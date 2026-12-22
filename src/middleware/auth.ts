import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';
import {
  classifyFirebaseVerifyError,
  extractBearerToken,
  isLikelyJwt,
} from '../lib/security/authToken.ts';

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized: Missing authentication token',
      code: 'TOKEN_MISSING',
    });
  }

  if (!isLikelyJwt(token)) {
    return res.status(401).json({
      error: 'Unauthorized: Invalid or expired token',
      code: 'TOKEN_INVALID',
    });
  }

  let decodedToken: DecodedIdToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch (error) {
    const { code, authErrorCode } = classifyFirebaseVerifyError(error);
    console.warn(`Firebase ID token verification failed (${authErrorCode})`);
    return res.status(401).json({
      error: 'Unauthorized: Invalid or expired token',
      code,
    });
  }

  req.user = decodedToken;

  try {
    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || '',
      decodedToken.name || null,
      decodedToken.picture || null
    );
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Error synchronizing authenticated user record:', error);
    return res.status(500).json({
      error: 'Unable to load your account right now. Please try again.',
      code: 'ACCOUNT_SYNC_ERROR',
    });
  }
};

export const requireVerifiedEmail = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user?.email_verified) {
    return res.status(403).json({
      error: 'Please verify your email address before accessing billing, affiliate, or social features.',
      code: 'EMAIL_NOT_VERIFIED',
    });
  }
  next();
};

