import dynamic from 'next/dynamic';

export const AdminBusMap = dynamic(
  () => import('./AdminBusMapClient').then((m) => m.AdminBusMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-slate-100 flex items-center justify-center text-sm text-slate-500">
        Loading map…
      </div>
    ),
  }
);
