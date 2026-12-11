import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { PassengerRow } from '@/components/passenger/PassengerRow';
import { AddPassengerButton } from '@/components/passenger/AddPassengerButton';

export const dynamic = 'force-dynamic';

export default async function BusProfilePage({ params }: { params: { id: string } }) {
  const bus = await prisma.bus.findUnique({
    where: { id: params.id },
    include: {
      driver: true,
      passengers: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!bus) notFound();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Link href="/admin/buses" className="text-sm text-slate-500 hover:text-slate-700">
          ← Buses
        </Link>
        <Link
          href={`/admin/buses/${bus.id}/edit`}
          className="text-sm font-semibold text-blue-600"
        >
          ✏️ Edit
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-4">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">
          Bus details
        </div>
        <h1 className="text-lg font-bold mb-1">
          🚌 {bus.label}{' '}
          <span className="text-sm text-slate-400 font-normal">· {bus.plate}</span>
        </h1>
        <Detail label="Driver" value={bus.driver?.name ?? 'Unassigned'} />
        <Detail label="Driver phone" value={bus.driver?.phone ?? '—'} />
        <Detail label="Driver username" value={bus.driver?.username ?? '—'} />
        <Detail label="Description" value={bus.description ?? '—'} multiline />
      </div>

      <div className="bg-white rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            Passengers ({bus.passengers.length})
          </div>
          <AddPassengerButton busId={bus.id} />
        </div>

        {bus.passengers.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">
            No passengers yet. Click <b>+ Add</b> to register the first one.
          </p>
        ) : (
          <div className="space-y-1">
            {bus.passengers.map((p) => (
              <PassengerRow
                key={p.id}
                p={{
                  id: p.id,
                  name: p.name,
                  age: p.age,
                  imageUrl: p.imageUrl,
                  description: p.description,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex justify-between py-1.5 text-[13px] border-b border-slate-100 last:border-0">
      <span className="text-slate-500 shrink-0 mr-3">{label}</span>
      <span className={`text-right ${multiline ? 'max-w-[60%] break-words' : ''}`}>
        {value}
      </span>
    </div>
  );
}
