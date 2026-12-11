import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { startOfDay } from '@/lib/dates';
import { isValidCoord } from '@/lib/geo';
import { emitToBusAndAdmin } from '@/lib/emit';
import { auditLog } from '@/lib/audit';
import { clientIp } from '@/lib/rateLimit';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'DRIVER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const passenger = await prisma.passenger.findUnique({
    where: { id: params.id },
    include: { bus: { select: { id: true, driverId: true, lat: true, lng: true } } },
  });
  if (!passenger) {
    return NextResponse.json({ error: 'Passenger not found' }, { status: 404 });
  }
  if (passenger.bus.driverId !== s.sub) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  if (!passenger.isOnBus) {
    return NextResponse.json({ error: 'Passenger is not on the bus' }, { status: 400 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    lat?: number;
    lng?: number;
  };
  const lat = isValidCoord(body.lat, body.lng) ? body.lat! : passenger.bus.lat;
  const lng = isValidCoord(body.lat, body.lng) ? body.lng! : passenger.bus.lng;

  if (lat === null || lng === null) {
    return NextResponse.json(
      { error: 'No location available — allow location access on the Map tab first' },
      { status: 400 }
    );
  }

  const today = startOfDay();
  const now = new Date();

  await prisma.$transaction([
    prisma.trip.upsert({
      where: { passengerId_date: { passengerId: passenger.id, date: today } },
      create: {
        passengerId: passenger.id,
        busId: passenger.bus.id,
        date: today,
        status: 'DROPPED',
        dropAt: now,
        dropLat: lat,
        dropLng: lng,
      },
      update: {
        status: 'DROPPED',
        dropAt: now,
        dropLat: lat,
        dropLng: lng,
      },
    }),
    prisma.passenger.update({
      where: { id: passenger.id },
      data: { isOnBus: false },
    }),
  ]);

  emitToBusAndAdmin(passenger.bus.id, 'passenger:status', {
    passengerId: passenger.id,
    busId: passenger.bus.id,
    isOnBus: false,
    at: now.toISOString(),
  });

  await auditLog({
    actorId: s.sub,
    action: 'DROP',
    target: passenger.id,
    ip: clientIp(req),
    meta: { lat, lng, name: passenger.name },
  });

  return NextResponse.json({ ok: true });
}
