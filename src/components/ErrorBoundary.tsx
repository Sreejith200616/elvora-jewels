import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0A08] text-[#F5EFE2] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#151310] border border-[#2A251C] p-8 text-center">
            <div className="text-4xl mb-4" aria-hidden="true">⚠️</div>
            <h1 className="font-display text-2xl text-[#DFC378] mb-3">Something went wrong</h1>
            <p className="text-sm text-[#B4A994] mb-6 leading-relaxed">
              We encountered an unexpected display issue. Please reload the page to continue browsing.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] font-semibold text-sm hover:bg-[#DFC378] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
