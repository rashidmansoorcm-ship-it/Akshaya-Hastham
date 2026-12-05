import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          friendly = `${parsed.operationType || 'Operation'} failed on ${parsed.path || 'database'}: ${parsed.error}`;
        }
      } catch {
        // non-JSON error message
      }

      return (
        <div className="mx-auto my-8 max-w-xl rounded-2xl border border-red-200 bg-white p-6 text-slate-900 dark:border-red-900/50 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="text-lg font-bold text-red-700 dark:text-red-400">
            Something interrupted this action
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{friendly}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 min-h-[44px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
