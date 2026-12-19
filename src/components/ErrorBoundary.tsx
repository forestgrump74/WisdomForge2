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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#110E0B] text-[#F2EAE0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#342B22] bg-[#181410] p-8 space-y-4">
            <h1 className="font-display text-2xl text-[#DDA052]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#CFC3B2] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer"
            >
              Reload Wisdom Forge
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
