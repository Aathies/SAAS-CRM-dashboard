import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertOctagon } from 'lucide-react';
import { Button } from '../ui/Button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error inside PulseCRM application boundary:', error, errorInfo);
  }

  private handleReset = () => {
    // Clear localStorage values and reload page
    localStorage.removeItem('pulse-crm-store');
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100 text-center">
          <div className="w-full max-w-md p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6 items-center">
            <div className="h-16 w-16 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center border border-red-200 dark:border-red-900/50">
              <AlertOctagon className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight mb-2">Something went wrong</h2>
              <p className="text-sm text-slate-400 dark:text-slate-500 max-w-sm">
                An unexpected crash occurred inside PulseCRM. Resetting the session cache usually fixes this immediately.
              </p>
              {this.state.error && (
                <pre className="text-left text-[11px] font-mono text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 p-3 rounded-lg mt-4 max-h-32 overflow-y-auto w-full">
                  {this.state.error.message}
                </pre>
              )}
            </div>
            <div className="flex gap-3 w-full">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={this.handleReset}
              >
                Reset Store
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
