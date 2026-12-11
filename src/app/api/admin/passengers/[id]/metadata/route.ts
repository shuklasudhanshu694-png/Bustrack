import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { last7Days, dayKey } from '@/lib/dates';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const p = await prisma.passenger.findUnique({ where: { id: params.id } });
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const days = last7Days();
  const trips = await prisma.trip.findMany({
    where: { passengerId: p.id, date: { gte: days[0] } },
  });
  const byKey = new Map(trips.map((t) => [dayKey(t.date), t]));

  const rows = days.map((d) => {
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

  return NextResponse.json({ rows });
}
