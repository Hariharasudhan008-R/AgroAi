import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let message = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed.error && parsed.operationType) {
        message = `Database ${parsed.operationType} error at ${parsed.path ?? 'unknown path'}: ${parsed.error}`;
      }
    } catch {
      // Keep plain error message
    }
    return { hasError: true, errorMessage: message };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F6F2] p-6 dark:bg-[#0C1410]">
          <div className="w-full max-w-lg space-y-5 rounded-xl border border-[#DDE3D8] bg-white p-8 dark:border-[#24382E] dark:bg-[#131F19]">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-xl font-bold text-[#13261B] dark:text-white">
                Something interrupted this session
              </h1>
              <p className="break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {this.state.errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#0C1410]"
            >
              <RotateCcw className="h-4 w-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
