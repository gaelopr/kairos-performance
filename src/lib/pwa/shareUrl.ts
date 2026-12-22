const AI_STUDIO_DEV_HOST_RE = /^ais-dev-([a-z0-9-]+)\.([a-z0-9-]+)\.run\.app$/i;

export function isPrivatePreviewHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]'
  ) {
    return true;
  }
  return host.startsWith('ais-dev-') && host.endsWith('.run.app');
}

export function isPrivatePreviewOrigin(origin: string): boolean {
  try {
    const parsed = new URL(origin);
    return isPrivatePreviewHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function deriveAiStudioSharedUrl(origin: string): string | null {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:') return null;
    const match = AI_STUDIO_DEV_HOST_RE.exec(parsed.hostname);
    if (!match) return null;
    const [, appSlug, region] = match;
    if (!appSlug || !region) return null;
    return `https://ais-pre-${appSlug}.${region}.run.app`;
  } catch {
    return null;
  }
}

export function normalizeCustomPublicUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    if (isPrivatePreviewHost(parsed.hostname)) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}
