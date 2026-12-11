import Link from 'next/link';

export type BusCardData = {
  id: string;
  label: string;
  plate: string;
  driverName: string | null;
  passengerCount: number;
};

export function BusCard({ bus }: { bus: BusCardData }) {
  return (
    <Link
      href={`/admin/buses/${bus.id}`}
      className="block bg-white rounded-2xl p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
    >
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">🚌</span>
        <div className="min-w-0">
          <div className="font-bold text-sm truncate">{bus.label}</div>
          <div className="text-[11px] text-slate-500">{bus.plate}</div>
        </div>
      </div>
      <div className="flex flex-col gap-1 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
        <span>👤 {bus.driverName ?? 'No driver assigned'}</span>
        <span>
          👥 {bus.passengerCount} passenger{bus.passengerCount === 1 ? '' : 's'}
        </span>
      </div>
    </Link>
  );
}
