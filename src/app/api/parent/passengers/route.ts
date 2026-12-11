import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== 'PARENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const passengers = await prisma.passenger.findMany({
    where: { parentId: s.sub },
    include: {
      bus: {
        select: {
          id: true,
          label: true,
          lat: true,
          lng: true,
          lastSeen: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json({ passengers });
}
