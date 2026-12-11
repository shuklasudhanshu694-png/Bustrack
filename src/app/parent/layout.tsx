import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { FooterNav } from '@/components/layout/FooterNav';
import { AppHeader } from '@/components/layout/AppHeader';

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== 'PARENT') redirect('/login');

  return (
    <div className="relative flex flex-col h-screen max-w-md mx-auto bg-slate-50">
      <AppHeader title="Parent Portal" subtitle={session.name} />
      <main className="flex-1 overflow-y-auto p-4 pb-24">{children}</main>
      <FooterNav
        items={[
          { key: 'home', label: 'Home', icon: '🏠', href: '/parent' },
          { key: 'meta', label: 'Meta', icon: '👤', href: '/parent/meta' },
        ]}
      />
    </div>
  );
}
