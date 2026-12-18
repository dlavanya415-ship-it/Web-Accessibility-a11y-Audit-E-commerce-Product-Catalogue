import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Accessible error boundary that renders a safe recovery prompt without exposing internals.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Intentionally suppressed from UI to avoid leaking internal stack traces.
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#FAF9F6] text-[#111827] flex items-center justify-center px-6 py-16">
          <section
            role="alert"
            aria-labelledby="error-boundary-heading"
            className="max-w-lg w-full bg-white border border-[#D1D5DB] rounded-lg p-8"
          >
            <h1 id="error-boundary-heading" className="text-2xl font-semibold text-[#111827]">
              Something went wrong displaying the catalogue
            </h1>
            <p className="mt-3 text-base text-[#4B5563]">
              An unexpected display issue occurred. Your session remains safe and no data was lost.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={this.handleReset}
                className="min-h-[44px] px-5 py-2.5 bg-[#111827] text-white text-sm font-medium rounded-md hover:bg-[#1F2937] transition-colors cursor-pointer"
              >
                Reload Catalogue View
              </button>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
