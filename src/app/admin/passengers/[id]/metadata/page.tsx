import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { MetadataTable, type MetadataDay } from '@/components/metadata/MetadataTable';
import { last7Days, dayKey } from '@/lib/dates';

export const dynamic = 'force-dynamic';

export default async function PassengerMetadataPage({ params }: { params: { id: string } }) {
  const p = await prisma.passenger.findUnique({
    where: { id: params.id },
    include: { bus: { select: { id: true, label: true } } },
  });
  if (!p) notFound();

  const days = last7Days();
  const from = days[0];
  const trips = await prisma.trip.findMany({
    where: { passengerId: p.id, date: { gte: from } },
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
        <Link
          href={`/admin/passengers/${p.id}`}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← Back
        </Link>
        <div className="text-sm font-bold">Metadata · {p.name}</div>
        <div className="w-12" />
      </div>
      <div className="text-xs text-slate-500 px-1">{p.bus.label} · Last 7 days</div>
      <MetadataTable days={rows} />
    </div>
  );
}
