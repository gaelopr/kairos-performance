import React from 'react';
import { WifiOff } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useAppPreferences();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-4 left-[max(1rem,env(safe-area-inset-left))] right-[max(1rem,env(safe-area-inset-right))] sm:right-auto z-50 flex items-center gap-2 rounded-xl border border-[var(--pe-accent-amber)]/65 bg-[var(--pe-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--pe-text)] shadow-lg backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[var(--pe-accent-amber)] shrink-0" />
      <span>{t.core.pwa.offlineNotice}</span>
    </div>
  );
};
