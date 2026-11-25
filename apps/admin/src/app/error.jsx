'use client';

export default function ErrorBoundary({ error, reset }) {
  console.error('SSR ERROR IN ERROR BOUNDARY:', error);
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
      <h2 className="text-2xl font-bold font-serif mb-2">Something went wrong</h2>
      <p className="text-xs text-slate-400 mb-6">{error?.message || 'An unexpected error occurred'}</p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold"
      >
        Try Again
      </button>
    </div>
  );
}
