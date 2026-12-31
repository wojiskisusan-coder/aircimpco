import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('AIRCIMPco UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60svh] items-center justify-center bg-[#f7f8fa] px-6 py-24 text-[#090a0e]">
          <div className="max-w-lg rounded-3xl border border-[#090a0e]/10 bg-white p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">Something went wrong</h2>
            <p className="text-sm leading-relaxed text-[#525966]">
              We encountered an unexpected error while rendering this view. Please refresh the page
              or return home.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="inline-flex min-h-[42px] items-center rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
