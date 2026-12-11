import Link from 'next/link';
import { BusForm } from '@/components/bus/BusForm';

export default function NewBusPage() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Link href="/admin/buses" className="text-sm text-slate-500">
          ← Buses
        </Link>
        <div className="text-sm font-bold">Add Bus</div>
        <div className="w-12" />
      </div>
      <div className="bg-white rounded-2xl p-4">
        <BusForm mode="create" />
      </div>
    </div>
  );
}
