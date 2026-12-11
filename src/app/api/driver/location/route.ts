import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { isValidCoord } from '@/lib/geo';
import { emitToBusAndAdmin } from '@/lib/emit';

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== 'DRIVER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    lat?: number;
    lng?: number;
  };
  if (!isValidCoord(body.lat, body.lng)) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 });
  }

  const bus = await prisma.bus.findFirst({ where: { driverId: s.sub } });
  if (!bus) {
    return NextResponse.json({ error: 'No bus assigned' }, { status: 404 });
  }

  await prisma.bus.update({
    where: { id: bus.id },
    data: {
      lat: body.lat!,
      lng: body.lng!,
      lastSeen: new Date(),
      isTracking: true,
    },
  });

  const [onBoard, total] = await Promise.all([
    prisma.passenger.count({ where: { busId: bus.id, isOnBus: true } }),
    prisma.passenger.count({ where: { busId: bus.id } }),
  ]);

  emitToBusAndAdmin(bus.id, 'bus:location', {
    busId: bus.id,
    lat: body.lat!,
    lng: body.lng!,
    at: new Date().toISOString(),
    onBoard,
    total,
  });

  return NextResponse.json({ ok: true });
}
