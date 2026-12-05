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

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected error',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="glass-panel max-w-md w-full rounded-3xl p-6 text-center space-y-4">
            <h2 className="font-editorial text-xl font-bold">
              Something went wrong
            </h2>
            <p className="text-sm opacity-80 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-3 min-h-[44px] rounded-xl bg-[#1f7a4f] text-white font-semibold text-sm hover:bg-[#23895a] transition-colors"
            >
              Reload Safai Rath
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
