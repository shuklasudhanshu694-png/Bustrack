import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { FooterNav } from '@/components/layout/FooterNav';
import { AppHeader } from '@/components/layout/AppHeader';

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== 'DRIVER') redirect('/login');

  return (
    <div className="relative flex flex-col h-screen max-w-md mx-auto bg-slate-50">
      <AppHeader title="Driver Portal" subtitle={session.name} />
      <main className="flex-1 overflow-y-auto p-4 pb-24">{children}</main>
      <FooterNav
        items={[
          { key: 'home', label: 'Home', icon: '🏠', href: '/driver' },
          { key: 'map', label: 'Map', icon: '📍', href: '/driver/map' },
        ]}
      />
    </div>
  );
}
