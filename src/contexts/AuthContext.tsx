import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import { ApiError, apiRequest } from '../lib/api.ts';
import { dayKeyForUser, shiftIsoDate } from '../lib/utils/day.ts';
import {
  mergeWorkspaceHistoryChunk,
  mergeWorkspacePatch,
  type WorkspaceHistoryChunk,
} from '../lib/workspace/historyMerge.ts';
import type {
  BootstrapPayload,
  WorkspacePatch,
  WorkspaceSummaryPayload,
} from '../types/domain.ts';

export type WorkspaceHistoryDomain = 'economic' | 'physical' | 'mental' | 'reviews';

interface EnsureHistoryOptions {
  days?: number;
  all?: boolean;
}

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  authLoading: boolean;
  workspaceLoading: boolean;
  workspaceError: string | null;
  data: BootstrapPayload | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshEmailVerification: () => Promise<boolean>;
  logout: () => Promise<void>;
  refreshWorkspace: (options?: { forceTokenRefresh?: boolean }) => Promise<void>;
  syncWorkspaceSilent: () => Promise<void>;
  applyWorkspacePatch: (patch: WorkspacePatch | null | undefined) => void;
  ensureDomainHistory: (domain: WorkspaceHistoryDomain, options?: EnsureHistoryOptions) => Promise<void>;
  historyLoading: Record<WorkspaceHistoryDomain, boolean>;
  setData: React.Dispatch<React.SetStateAction<BootstrapPayload | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const INITIAL_HISTORY_LOADING: Record<WorkspaceHistoryDomain, boolean> = {
  economic: false,
  physical: false,
  mental: false,
  reviews: false,
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [historyLoading, setHistoryLoading] = useState<Record<WorkspaceHistoryDomain, boolean>>(
    INITIAL_HISTORY_LOADING
  );

  const dataRef = useRef<BootstrapPayload | null>(null);
  dataRef.current = data;

  const historyInFlightRef = useRef<Map<string, Promise<void>>>(new Map());
  const hydratedRangeDaysRef = useRef<Record<WorkspaceHistoryDomain, number>>({
    economic: 30,
    physical: 30,
    mental: 30,
    reviews: 30,
  });

  const resetHistoryTracking = useCallback(() => {
    historyInFlightRef.current.clear();
    hydratedRangeDaysRef.current = {
      economic: 30,
      physical: 30,
      mental: 30,
      reviews: 30,
    };
    setHistoryLoading(INITIAL_HISTORY_LOADING);
  }, []);

  const applyWorkspacePatch = useCallback((patch: WorkspacePatch | null | undefined) => {
    if (!patch) return;
    setData((prev) => mergeWorkspacePatch(prev, patch));
  }, []);

  const refreshWorkspace = useCallback(async (options?: { forceTokenRefresh?: boolean }) => {
    const activeUser = auth.currentUser;
    if (!activeUser) {
      resetHistoryTracking();
      setData(null);
      return;
    }
    const activeUid = activeUser.uid;
    setWorkspaceLoading(true);
    setWorkspaceError(null);
    try {
      const payload = await apiRequest<BootstrapPayload>(
        '/api/bootstrap',
        {},
        { forceRefresh: options?.forceTokenRefresh }
      );
      if (auth.currentUser?.uid !== activeUid) return;
      resetHistoryTracking();
      setData(payload);
    } catch (err: any) {
      if (auth.currentUser?.uid !== activeUid) return;
      if (err instanceof ApiError && err.status === 401) {
        // Token remained invalid/revoked even after automatic force-refresh retry; reset stale session cleanly
        try {
          await signOut(auth);
        } catch {
          // ignore sign-out failure
        }
        resetHistoryTracking();
        setData(null);
        setWorkspaceError(null);
        return;
      }
      setWorkspaceError(err?.message || 'Unable to load workspace');
    } finally {
      setWorkspaceLoading(false);
    }
  }, [resetHistoryTracking]);

  const syncWorkspaceSilent = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const summary = await apiRequest<WorkspaceSummaryPayload>('/api/workspace/summary');
      setData((prev) => mergeWorkspacePatch(prev, summary));
    } catch {
      // keep current optimistic client state if background sync fails temporarily
    }
  }, []);

  const ensureDomainHistory = useCallback(
    async (domain: WorkspaceHistoryDomain, options?: EnsureHistoryOptions) => {
      if (!auth.currentUser) return;
      const current = dataRef.current;
      if (!current) return;

      const meta = current.bootstrapMeta;
      if (meta?.loadedDomains?.[domain]) {
        return;
      }

      const targetDays = options?.all ? Number.POSITIVE_INFINITY : Math.max(30, options?.days ?? 365);
      const alreadyCoveredDays = hydratedRangeDaysRef.current[domain] ?? 30;
      if (alreadyCoveredDays >= targetDays) {
        return;
      }

      const cacheKey = `${domain}:${options?.all ? 'all' : targetDays}`;
      const existingPromise = historyInFlightRef.current.get(cacheKey);
      if (existingPromise) {
        return existingPromise;
      }

      const params = new URLSearchParams({
        domain,
        limit: '1000',
      });
      if (!options?.all) {
        const userToday = dayKeyForUser(current.profile);
        params.set('from', shiftIsoDate(userToday, -(targetDays - 1)));
      }

      const task = (async () => {
        setHistoryLoading((prev) => ({ ...prev, [domain]: true }));
        try {
          const chunk = await apiRequest<WorkspaceHistoryChunk>(
            `/api/workspace/history?${params.toString()}`
          );
          setData((prev) => (prev ? mergeWorkspaceHistoryChunk(prev, chunk) : prev));
          if (chunk.isFullRange || options?.all) {
            hydratedRangeDaysRef.current[domain] = Number.POSITIVE_INFINITY;
            if (domain === 'reviews') {
              hydratedRangeDaysRef.current.economic = Number.POSITIVE_INFINITY;
              hydratedRangeDaysRef.current.physical = Number.POSITIVE_INFINITY;
              hydratedRangeDaysRef.current.mental = Number.POSITIVE_INFINITY;
            }
          } else {
            hydratedRangeDaysRef.current[domain] = Math.max(
              hydratedRangeDaysRef.current[domain] ?? 30,
              targetDays
            );
            if (domain === 'reviews') {
              hydratedRangeDaysRef.current.economic = Math.max(
                hydratedRangeDaysRef.current.economic,
                targetDays
              );
              hydratedRangeDaysRef.current.physical = Math.max(
                hydratedRangeDaysRef.current.physical,
                targetDays
              );
              hydratedRangeDaysRef.current.mental = Math.max(
                hydratedRangeDaysRef.current.mental,
                targetDays
              );
            }
          }
        } catch {
          // keep 30d data resilient if history hydration fails offline
        } finally {
          historyInFlightRef.current.delete(cacheKey);
          setHistoryLoading((prev) => ({ ...prev, [domain]: false }));
        }
      })();

      historyInFlightRef.current.set(cacheKey, task);
      return task;
    },
    []
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (user) {
        await refreshWorkspace();
      } else {
        resetHistoryTracking();
        setData(null);
      }
    });
    return () => unsub();
  }, [refreshWorkspace, resetHistoryTracking]);

  const signInWithGoogle = useCallback(async () => {
    setWorkspaceError(null);
    await signInWithPopup(auth, googleAuthProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setWorkspaceError(null);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, displayName?: string) => {
    setWorkspaceError(null);
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = (displayName || '').trim();
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
      await cred.user.getIdToken(true);
      await refreshWorkspace({ forceTokenRefresh: true });
    }
  }, [refreshWorkspace]);

  const resendVerificationEmail = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (!activeUser) {
      throw new Error('No authenticated user');
    }
    await sendEmailVerification(activeUser);
  }, []);

  const refreshEmailVerification = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (!activeUser) return false;
    await activeUser.reload();
    await activeUser.getIdToken(true);
    setFirebaseUser(auth.currentUser);
    const verified = Boolean(auth.currentUser?.emailVerified);
    if (verified) {
      await refreshWorkspace({ forceTokenRefresh: true });
    }
    return verified;
  }, [refreshWorkspace]);

  const logout = useCallback(async () => {
    await signOut(auth);
    resetHistoryTracking();
    setData(null);
  }, [resetHistoryTracking]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authLoading,
        workspaceLoading,
        workspaceError,
        data,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        refreshEmailVerification,
        logout,
        refreshWorkspace,
        syncWorkspaceSilent,
        applyWorkspacePatch,
        ensureDomainHistory,
        historyLoading,
        setData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

export function useOptionalAuth() {
  return useContext(AuthContext);
}
