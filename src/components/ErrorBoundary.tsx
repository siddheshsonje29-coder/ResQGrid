import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[ResQGrid ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B1220] p-6 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-red-500/40 bg-[#111C2E] p-6 text-center shadow-2xl">
            <AlertTriangle className="mx-auto h-10 w-10 text-red-400" />
            <h1 className="mt-3 text-lg font-bold text-white">
              Display Recovery Needed
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {this.state.message}
            </p>
            <Button
              className="mt-5"
              onClick={() => window.location.reload()}
            >
              <RotateCcw className="h-4 w-4" />
              Reload ResQGrid
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
