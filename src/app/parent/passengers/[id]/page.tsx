import Link from 'next/link';
import Image from 'next/image';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { last7Days, dayKey } from '@/lib/dates';
import { MetadataTable, type MetadataDay } from '@/components/metadata/MetadataTable';

export const dynamic = 'force-dynamic';

export default async function ParentPassengerProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession();
  if (!session || session.role !== 'PARENT') redirect('/login');

  const p = await prisma.passenger.findUnique({
    where: { id: params.id },
    include: { bus: { select: { label: true, plate: true } } },
  });
  if (!p) notFound();
  if (p.parentId !== session.sub) notFound();

  const days = last7Days();
  const trips = await prisma.trip.findMany({
    where: { passengerId: p.id, date: { gte: days[0] } },
  });
  const byKey = new Map(trips.map((t) => [dayKey(t.date), t]));

  const rows: MetadataDay[] = days.map((d) => {
    const t = byKey.get(dayKey(d));
    if (!t || t.status === 'ABSENT') {
      return { date: dayKey(d), status: 'ABSENT', pickup: null, drop: null };
    }
    return {
      date: dayKey(d),
      status: t.status,
      pickup:
        t.pickupAt && t.pickupLat !== null && t.pickupLng !== null
          ? { time: t.pickupAt, lat: t.pickupLat, lng: t.pickupLng }
          : null,
      drop:
        t.dropAt && t.dropLat !== null && t.dropLng !== null
          ? { time: t.dropAt, lat: t.dropLat, lng: t.dropLng }
          : null,
    };
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Link href="/parent/meta" className="text-sm text-slate-500 hover:text-slate-700">
          ← Back
        </Link>
        <div className="text-sm font-bold">Passenger</div>
        <div className="w-12" />
      </div>

      <div className="bg-white rounded-2xl p-5 text-center shadow-sm">
        <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden relative mx-auto mb-3">
          {p.imageUrl ? (
            <Image
              src={p.imageUrl}
              alt={p.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-2xl">
              {p.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="text-lg font-bold">{p.name}</div>
        <div className="text-xs text-slate-500 mt-0.5">
          Age {p.age} · {p.bus.label} · {p.bus.plate}
        </div>
        <span
          className={`inline-block mt-3 text-[11px] font-bold px-3 py-1 rounded-full ${
            p.isOnBus ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {p.isOnBus ? '● Currently on bus' : '○ Not on bus'}
        </span>
        {p.description && (
          <div className="mt-4 text-sm leading-relaxed text-slate-600 bg-slate-50 rounded-xl p-3.5 text-left">
            {p.description}
          </div>
        )}
      </div>

      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide px-1">
        Last 7 Days Activity
      </div>
      <MetadataTable days={rows} />
    </div>
  );
}
