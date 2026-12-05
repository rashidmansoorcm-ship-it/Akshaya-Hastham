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
        <div className="mx-auto my-8 max-w-xl rounded-2xl border border-pink-200 bg-white p-6 text-[#0f1a3a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3]">
          <h2 className="text-lg font-bold text-[#c82d63] dark:text-[#ff7aa8]">
            Something interrupted this action
          </h2>
          <p className="mt-2 text-sm text-[#525c8a] dark:text-[#b5bce0]">{friendly}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 min-h-[44px] rounded-xl bg-[#1b2a6b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030]"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
