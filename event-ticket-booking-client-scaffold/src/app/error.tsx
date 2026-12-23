'use client';

import { useEffect } from 'react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Route error:', error);
    }
  }, [error]);

  return (
    <main className="bg-background grid min-h-screen place-items-center px-6 py-16">
      <div className="max-w-md text-center">
        <p className="text-accent text-sm font-bold tracking-[0.2em] uppercase">
          Something went wrong
        </p>
        <h1 className="text-foreground mt-4 text-3xl font-semibold tracking-tight">
          We could not load this page.
        </h1>
        <p className="text-muted mt-4 text-sm leading-7">
          Please try again. Your action has not been reported as successful.
        </p>
        {error.digest ? <p className="text-muted mt-3 text-xs">Reference: {error.digest}</p> : null}
        <button
          className="bg-brand text-brand-foreground mt-8 rounded-xl px-5 py-3 text-sm font-semibold transition hover:opacity-90"
          onClick={reset}
          type="button"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
