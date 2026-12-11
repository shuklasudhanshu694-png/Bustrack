import dynamic from 'next/dynamic';

export const ParentMap = dynamic(
  () => import('./ParentMapClient').then((m) => m.ParentMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white rounded-2xl h-[calc(100vh-13rem)] min-h-[320px] flex items-center justify-center text-sm text-slate-500">
        Loading map…
      </div>
    ),
  }
);
