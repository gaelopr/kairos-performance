const PENDING_REF_KEY = 'kairos_pending_ref_code';
const PENDING_INVITE_KEY = 'kairos_pending_friend_invite';

export function normalizeReferralCode(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 40);
}

export function normalizeUsername(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, '')
    .slice(0, 32);
}

export function extractInviteUsernameFromInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('://') || trimmed.includes('invite=')) {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://kairos.local/${trimmed.replace(/^\/+/, '')}`);
      const inviteParam = url.searchParams.get('invite');
      if (inviteParam) return normalizeUsername(inviteParam);
    }
  } catch {
    // fallback to plain username normalization
  }
  return normalizeUsername(trimmed);
}

export function captureReferralParamsFromUrl(search?: string): { refCode: string; inviteUsername: string } {
  if (typeof window === 'undefined') return { refCode: '', inviteUsername: '' };
  const query = search ?? window.location.search;
  const params = new URLSearchParams(query);

  const rawRef = params.get('ref') || params.get('promo') || params.get('creator');
  const rawInvite = params.get('invite') || params.get('friend');

  const refCode = normalizeReferralCode(rawRef);
  const inviteUsername = normalizeUsername(rawInvite);

  try {
    if (refCode) {
      localStorage.setItem(PENDING_REF_KEY, refCode);
    }
    if (inviteUsername) {
      localStorage.setItem(PENDING_INVITE_KEY, inviteUsername);
    }
  } catch {
    // ignore storage errors
  }

  return {
    refCode: refCode || readPendingReferralCode(),
    inviteUsername: inviteUsername || readPendingInviteUsername(),
  };
}

export function readPendingReferralCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    return normalizeReferralCode(localStorage.getItem(PENDING_REF_KEY));
  } catch {
    return '';
  }
}

export function readPendingInviteUsername(): string {
  if (typeof window === 'undefined') return '';
  try {
    return normalizeUsername(localStorage.getItem(PENDING_INVITE_KEY));
  } catch {
    return '';
  }
}

export function clearPendingReferralCode(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_REF_KEY);
  } catch {
    // ignore
  }
}

export function clearPendingInviteUsername(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_INVITE_KEY);
  } catch {
    // ignore
  }
}

export function clearPendingReferralTracking(): void {
  clearPendingReferralCode();
  clearPendingInviteUsername();
}

export function buildFriendInviteUrl(username: string): string {
  if (typeof window === 'undefined') return `?invite=${encodeURIComponent(username)}`;
  return `${window.location.origin}/?invite=${encodeURIComponent(username)}`;
}
