import React, { useState } from 'react';
import { MailCheck, RefreshCw, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';

interface EmailVerificationNoticeProps {
  className?: string;
}

export const EmailVerificationNotice: React.FC<EmailVerificationNoticeProps> = ({
  className = '',
}) => {
  const { firebaseUser, resendVerificationEmail, refreshEmailVerification } = useAuth();
  const { t } = useAppPreferences();
  const ev = t.monetizationLegal.emailVerification;

  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  if (!firebaseUser || firebaseUser.emailVerified) {
    return null;
  }

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    try {
      await resendVerificationEmail();
      setFeedback({ kind: 'ok', text: ev.sentSuccess });
    } catch {
      setFeedback({ kind: 'err', text: ev.sendError });
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setChecking(true);
    setFeedback(null);
    try {
      const verified = await refreshEmailVerification();
      setFeedback({
        kind: verified ? 'ok' : 'err',
        text: verified ? ev.verifiedSuccess : ev.stillUnverified,
      });
    } catch {
      setFeedback({ kind: 'err', text: ev.stillUnverified });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      role="status"
      className={`rounded-xl border border-[#D97706]/40 bg-amber-50/85 dark:border-[#FBBF24]/35 dark:bg-[#231B10] p-3.5 space-y-2.5 text-xs ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <MailCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309] dark:text-[#FBBF24]" />
        <div className="space-y-1 min-w-0">
          <div className="font-semibold text-[#92400E] dark:text-[#FDE68A]">
            {ev.title}
          </div>
          <p className="text-[#78350F] dark:text-[#FDE68A]/85 leading-relaxed">
            {ev.description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={sending || checking}
          onClick={handleResend}
          className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#92400E] text-white hover:bg-[#78350F] dark:bg-[#FBBF24] dark:text-navy dark:hover:bg-[#F59E0B] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5 shrink-0" />
          <span>{sending ? ev.sendingBtn : ev.resendBtn}</span>
        </button>

        <button
          type="button"
          disabled={sending || checking}
          onClick={handleRefresh}
          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D97706]/45 bg-white text-[#92400E] hover:bg-amber-50 dark:border-[#FBBF24]/40 dark:bg-[#18181B] dark:text-[#FDE68A] dark:hover:bg-[#27272A] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${checking ? 'animate-spin' : ''}`} />
          <span>{checking ? ev.checkingBtn : ev.refreshBtn}</span>
        </button>
      </div>

      {feedback && (
        <p
          className={`text-[11px] font-medium ${
            feedback.kind === 'ok'
              ? 'text-teal-deep dark:text-teal-muted'
              : 'text-[#B91C1C] dark:text-[#FCA5A5]'
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
};

export default EmailVerificationNotice;
