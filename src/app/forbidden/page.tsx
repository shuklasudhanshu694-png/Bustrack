import Link from 'next/link';

export default function Forbidden() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-8 text-center max-w-sm w-full">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-xl font-bold mb-2">Access denied</h1>
        <p className="text-sm text-slate-500 mb-6">
          You don&apos;t have permission to view this page.
        </p>
        <Link
          href="/"
          className="inline-block bg-blue-600 text-white rounded-xl px-5 py-3 text-sm font-semibold"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
