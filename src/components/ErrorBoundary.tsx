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
    let message = 'Something went wrong while loading the boutique.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error.includes('Missing or insufficient permissions')
          ? 'Your session lacks permission for this action. Please sign in and try again.'
          : parsed.error;
      }
    } catch {
      message = error.message || message;
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F6F3] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-[#E8E5DF] p-8 text-center">
            <h2 className="font-serif text-3xl text-[#141413] mb-3">Tonia Luxe Prestige</h2>
            <p className="text-sm text-[#625F58] leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#0A0A0A] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#262523] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
