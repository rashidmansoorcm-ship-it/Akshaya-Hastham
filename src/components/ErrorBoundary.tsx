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
        <div className="mx-auto my-8 max-w-xl rounded-2xl border border-[#9d174d]/25 bg-white/70 p-6 text-[#0f1a3a] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/75 dark:text-[#fce7f3]">
          <h2 className="text-lg font-bold text-[#9d174d] dark:text-[#f472b6]">
            Something interrupted this action
          </h2>
          <p className="mt-2 text-sm text-[#4a5585] dark:text-[#c7ccec]">{friendly}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 min-h-[44px] rounded-xl bg-[#9d174d] px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
