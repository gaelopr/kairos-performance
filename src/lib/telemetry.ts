import { auth } from './firebase.ts';

type TelemetryKind = 'error' | 'event';

const sentErrorKeys = new Set<string>();
let listenersInstalled = false;

function currentSafePath(): string {
  if (typeof window === 'undefined') return '/';
  const raw = `${window.location.pathname || '/'}${window.location.search || ''}`;
  return raw.slice(0, 160);
}

function shouldIgnoreClientError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('resizeobserver loop') ||
    lower.includes('script error.') ||
    lower.includes('websocket') ||
    lower.includes('vite') ||
    lower.includes('networkerror when attempting to fetch')
  );
}

async function sendTelemetry(kind: TelemetryKind, name: string, message = '', path?: string): Promise<void> {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  const cleanName = name.replace(/[^a-zA-Z0-9_.:-]/g, '_').slice(0, 80);
  if (!cleanName) return;

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const currentUser = auth?.currentUser;
    if (currentUser) {
      const token = await currentUser.getIdToken().catch(() => null);
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    await fetch('/api/telemetry/event', {
      method: 'POST',
      headers,
      keepalive: true,
      body: JSON.stringify({
        kind,
        name: cleanName,
        message: message.slice(0, 400),
        path: (path || currentSafePath()).slice(0, 160),
      }),
    });
  } catch {
    // Telemetry is best-effort and must never break UX
  }
}

export function trackEvent(name: string, path?: string): void {
  void sendTelemetry('event', name, '', path);
}

export function reportClientError(name: string, message: string, path?: string): void {
  const trimmed = (message || '').trim();
  if (!trimmed || shouldIgnoreClientError(trimmed)) return;
  const dedupeKey = `${name}:${trimmed.slice(0, 80)}`;
  if (sentErrorKeys.has(dedupeKey) || sentErrorKeys.size >= 20) return;
  sentErrorKeys.add(dedupeKey);
  void sendTelemetry('error', name, trimmed, path);
}

export function installGlobalErrorListeners(): void {
  if (typeof window === 'undefined' || listenersInstalled) return;
  listenersInstalled = true;

  window.addEventListener('error', (event) => {
    const msg = event.message || event.error?.message || 'Unknown window error';
    reportClientError('window_error', String(msg));
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
          ? reason
          : 'Unhandled promise rejection';
    reportClientError('unhandled_rejection', msg);
  });
}
