import { Component, ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: "",
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "Unexpected rendering error.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("CareerOS UI ErrorBoundary caught error:", error, info.componentStack);
  }

  private handleRecover = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900"
        >
          <div className="max-w-md w-full rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <h1 className="font-display text-lg font-bold text-slate-900">
              Something interrupted your CareerOS view
            </h1>
            <p className="text-sm text-slate-600">
              Your saved student progress in this browser is safe. Try reloading this view.
            </p>
            {this.state.errorMessage && (
              <p className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono text-slate-700">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleRecover}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              Restore CareerOS
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
