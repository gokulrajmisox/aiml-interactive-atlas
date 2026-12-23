import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Unexpected rendering error.",
    };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-2xl mx-auto px-6 py-20 text-center space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#b84a27]">
            Page Recovery
          </p>
          <h1 className="text-3xl font-semibold">Something interrupted this page</h1>
          <p className="text-sm text-[#393632]">{this.state.message}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: "" })}
              className="px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider cursor-pointer"
            >
              Try Again
            </button>
            <a
              href="/"
              className="px-5 py-2.5 rounded-full border border-[#0d0d0c]/25 text-xs font-mono uppercase tracking-wider"
            >
              Back to Home
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
