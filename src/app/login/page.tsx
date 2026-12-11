import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(`/${session.role.toLowerCase()}`);

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-gradient-to-br from-blue-900 to-blue-600">
      <div className="bg-white p-8 rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="text-2xl font-extrabold text-center mb-1">🚌 BusTrack</div>
        <p className="text-center text-sm text-slate-500 mb-6">Sign in to continue</p>
        <LoginForm />
      </div>
    </div>
  );
}
