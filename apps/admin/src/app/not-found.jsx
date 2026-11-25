import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
      <h2 className="text-3xl font-bold font-serif mb-2">404 - Page Not Found</h2>
      <p className="text-sm text-slate-400 mb-6">
        The requested admin route does not exist.
      </p>
      <Link
        href="/dashboard"
        className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold"
      >
        Return to Admin Dashboard
      </Link>
    </div>
  );
}
