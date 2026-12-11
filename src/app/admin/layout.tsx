import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { FooterNav } from '@/components/layout/FooterNav';
import { AppHeader } from '@/components/layout/AppHeader';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');

  return (
    <div className="relative flex flex-col h-screen max-w-md mx-auto bg-slate-50">
      <AppHeader title="Admin Console" subtitle={session.name} />
      <main className="flex-1 overflow-y-auto p-4 pb-24">{children}</main>
      <FooterNav
        items={[
          { key: 'home', label: 'Home', icon: '🏠', href: '/admin' },
          { key: 'buses', label: 'Buses', icon: '🚌', href: '/admin/buses' },
        ]}
      />
    </div>
  );
}
