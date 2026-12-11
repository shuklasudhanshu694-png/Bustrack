import dynamic from 'next/dynamic';

export const DriverMap = dynamic(
  () => import('./DriverMapClient').then((m) => m.DriverMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white rounded-2xl h-[calc(100vh-15rem)] min-h-[320px] flex items-center justify-center text-sm text-slate-500">
        Loading map…
      </div>
    ),
  }
);
