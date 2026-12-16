import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Platform ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4FAFB] text-[#0F242B] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#D4E8EC] rounded-2xl p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Learn Swahili With Asaa
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold">
              Something went wrong while syncing
            </h1>
            <p className="mt-2 text-sm text-[#3A545D] leading-relaxed">
              {this.state.message.startsWith('{')
                ? 'A cloud database security or connectivity check paused this action. Refresh to continue.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
            >
              Reload Platform
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
