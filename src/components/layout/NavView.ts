export type NavView =
  | 'dashboard'
  | 'economic'
  | 'physical'
  | 'mental'
  | 'goals'
  | 'reviews'
  | 'analytics'
  | 'settings';

export interface NavigationIntent {
  view: NavView;
  subTab?: string;
}

const PENDING_SUBTAB_KEY = 'kairos_pending_subtab';

export function navigateToSection(view: NavView, subTab?: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (subTab) {
      sessionStorage.setItem(PENDING_SUBTAB_KEY, JSON.stringify({ view, subTab }));
    } else {
      sessionStorage.removeItem(PENDING_SUBTAB_KEY);
    }
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(
    new CustomEvent<NavigationIntent>('kairos:navigate', {
      detail: { view, subTab },
    })
  );
}

export function consumePendingSubTab<T extends string>(
  view: NavView,
  allowed: readonly T[]
): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PENDING_SUBTAB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NavigationIntent;
    if (parsed.view !== view || !parsed.subTab) return null;
    if ((allowed as readonly string[]).includes(parsed.subTab)) {
      sessionStorage.removeItem(PENDING_SUBTAB_KEY);
      return parsed.subTab as T;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function subscribeSubTabNavigation<T extends string>(
  view: NavView,
  allowed: readonly T[],
  onSubTab: (subTab: T) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<NavigationIntent>).detail;
    if (!detail || detail.view !== view || !detail.subTab) return;
    if ((allowed as readonly string[]).includes(detail.subTab)) {
      try {
        sessionStorage.removeItem(PENDING_SUBTAB_KEY);
      } catch {
        // ignore storage errors
      }
      onSubTab(detail.subTab as T);
    }
  };
  window.addEventListener('kairos:navigate', handler);
  return () => window.removeEventListener('kairos:navigate', handler);
}
