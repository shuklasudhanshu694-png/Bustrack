'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-8 text-center max-w-sm w-full">
        <div className="text-5xl mb-4">⚠️</div>
        <h1 className="text-xl font-bold mb-2">Something went wrong</h1>
        <p className="text-sm text-slate-500 mb-6">
          An unexpected error occurred. Try again or go back home.
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => reset()}
            className="flex-1 bg-blue-600 text-white rounded-xl py-3 text-sm font-semibold"
          >
            Try again
          </button>
          <a
            href="/"
            className="flex-1 bg-slate-100 text-slate-700 rounded-xl py-3 text-sm font-semibold text-center"
          >
            Home
          </a>
        </div>
      </div>
    </div>
  );
}
