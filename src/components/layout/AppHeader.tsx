'use client';

import { useRouter } from 'next/navigation';

export function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-200 shrink-0">
      <div>
        <div className="text-sm font-bold">{title}</div>
        {subtitle && <div className="text-xs text-slate-500">{subtitle}</div>}
      </div>
      <button
        onClick={logout}
        className="text-xs text-slate-500 border border-slate-200 rounded-lg px-3 py-1.5 hover:text-red-500 hover:border-red-500 transition-colors"
      >
        Logout
      </button>
    </header>
  );
}
