'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Global application error:', error);
    }
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f6f7fb] text-[#171a2b] antialiased">
        <main className="grid min-h-screen place-items-center px-6 py-16">
          <div className="max-w-md text-center">
            <p className="text-sm font-bold tracking-[0.2em] text-[#ed766c] uppercase">
              Application error
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">
              The application could not start.
            </h1>
            <p className="mt-4 text-sm leading-7 text-[#68718a]">
              Refresh the application or try again. Contact support if the problem continues.
            </p>
            <button
              className="mt-8 rounded-xl bg-[#5954d6] px-5 py-3 text-sm font-semibold text-white"
              onClick={reset}
              type="button"
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
