import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, MessageSquarePlus, RefreshCw, RotateCcw } from 'lucide-react';
import { reportClientError } from '../../lib/telemetry.ts';
import { openFeedbackModal } from '../support/FeedbackModal.tsx';

interface ErrorBoundaryProps {
  children: ReactNode;
  scope?: 'root' | 'view';
  viewName?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message ? String(error.message) : '',
    };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const label = this.props.viewName ? `view:${this.props.viewName}` : this.props.scope ?? 'root';
    console.error(`[ErrorBoundary:${label}]`, error, errorInfo.componentStack);
    reportClientError(`boundary_${label}`, error?.message || 'React render error');
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  private handleReload = (): void => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  public override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isView = this.props.scope === 'view';
    const containerClass = isView
      ? 'w-full py-10 px-4 flex items-center justify-center'
      : 'min-h-[100dvh] bg-[#F8F7F4] dark:bg-[#111113] flex items-center justify-center pt-[max(3rem,env(safe-area-inset-top))] pb-[max(3rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))]';

    return (
      <div className={containerClass} role="alert" aria-live="assertive">
        <div className="max-w-lg w-full bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FEE2E2] dark:bg-[#7F1D1D]/40 text-[#DC2626] dark:text-[#FCA5A5] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-[#F4F4F5] leading-snug">
                Algo salió mal en esta sección · Something went wrong
              </h2>
              {this.props.viewName && (
                <p className="text-xs font-medium text-[#6F6F6A] dark:text-[#8E8E98]">
                  {this.props.viewName}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5 text-sm text-[#454542] dark:text-[#D4D4D8]">
            <p>
              Ocurrió un error inesperado al mostrar este contenido. Tus datos guardados están a salvo; puedes reintentar o recargar la aplicación.
            </p>
            <p className="text-xs text-[#6F6F6A] dark:text-[#8E8E98]">
              An unexpected error occurred while rendering this section. Your saved data is safe; you can retry or reload the application.
            </p>
          </div>

          {this.state.errorMessage && (
            <div className="px-3 py-2 rounded-lg bg-[#F2F0EB] dark:bg-[#111113] border border-[#E4E2DC] dark:border-[#27272A] text-xs font-mono text-[#6F6F6A] dark:text-[#A1A1AA] break-words">
              {this.state.errorMessage}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#0D7A5F] hover:bg-[#0A624C] text-white dark:bg-[#2CC295] dark:hover:bg-[#24A982] dark:text-[#111113] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reintentar / Retry</span>
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#202024] hover:bg-[#F2F0EB] dark:hover:bg-[#27272A] text-[#161615] dark:text-[#F4F4F5] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recargar / Reload</span>
            </button>
            <button
              type="button"
              onClick={() =>
                openFeedbackModal({
                  category: 'bug',
                  prefill: this.state.errorMessage
                    ? `[${this.props.viewName || this.props.scope || 'app'}] ${this.state.errorMessage}`
                    : '',
                })
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg text-[#6F6F6A] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-[#F4F4F5] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reportar / Report</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
