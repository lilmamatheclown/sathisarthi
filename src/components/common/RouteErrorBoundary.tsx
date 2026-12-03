import React from 'react';
import { Icon } from './Icon';

interface RouteErrorBoundaryProps {
  routeKey: string;
  onResetHome: () => void;
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unable to render this view.',
    };
  }

  override componentDidUpdate(prevProps: RouteErrorBoundaryProps) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-error-container text-error-ink flex items-center justify-center mx-auto">
            <Icon name="warning" className="text-[24px]" />
          </div>
          <h1 className="text-lg font-extrabold text-on-surface">
            This screen ran into a display snag
          </h1>
          <p className="text-xs text-on-surface-variant">
            {this.state.errorMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-xs font-extrabold text-on-surface"
            >
              Reload App
            </button>
            <button
              type="button"
              onClick={this.props.onResetHome}
              className="px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-xs font-extrabold text-on-surface"
            >
              Back Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
