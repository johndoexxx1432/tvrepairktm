import React from "react";

type ErrorBoundaryProps = {
  children: React.ReactNode;
  resetKey?: string;
  title?: string;
};

type ErrorBoundaryState = {
  hasError: boolean;
  message?: string;
};

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Page error boundary caught an error:", error, errorInfo);
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: undefined });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="mx-auto my-10 max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">Page error</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950">{this.props.title || "This page could not be displayed."}</h1>
        <p className="mt-3 text-sm text-slate-700">
          Something went wrong while loading this section. You can keep using the rest of the app or try refreshing the page.
        </p>
        {this.state.message && <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-slate-500">{this.state.message}</p>}
        <button
          type="button"
          onClick={() => this.setState({ hasError: false, message: undefined })}
          className="mt-5 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Try again
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
