import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';
import { auditLog } from '@/lib/audit';
import { clientIp } from '@/lib/rateLimit';

const createSchema = z.object({
  label: z.string().min(1).max(40),
  plate: z.string().min(1).max(30),
  description: z.string().max(700).optional().default(''),
  driverName: z.string().min(2).max(60),
  driverPhone: z.string().min(8).max(20),
  driverUsername: z.string().min(3).max(30),
  driverPassword: z.string().min(6).max(100),
});

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const buses = await prisma.bus.findMany({
    include: {
      driver: { select: { name: true } },
      _count: { select: { passengers: true } },
    },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json({ buses });
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fd = await req.formData();
  const raw = Object.fromEntries(fd.entries());
  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const words = d.description.trim().split(/\s+/).filter(Boolean).length;
  if (words > 100) {
    return NextResponse.json({ error: 'Description exceeds 100 words' }, { status: 400 });
  }

  const dup = await prisma.user.findUnique({ where: { username: d.driverUsername } });
  if (dup) {
    return NextResponse.json({ error: 'Driver username already taken' }, { status: 409 });
  }
  const dupPlate = await prisma.bus.findUnique({ where: { plate: d.plate } });
  if (dupPlate) {
    return NextResponse.json({ error: 'Plate number already exists' }, { status: 409 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const driver = await tx.user.create({
        data: {
          role: 'DRIVER',
          name: d.driverName,
          phone: d.driverPhone,
          username: d.driverUsername,
          passwordHash: await hashPassword(d.driverPassword),
        },
      });
      return tx.bus.create({
        data: {
          label: d.label,
          plate: d.plate,
          description: d.description || null,
          driverId: driver.id,
        },
      });
    });

    await auditLog({
      actorId: s.sub,
      action: 'BUS_CREATE',
      target: result.id,
      ip: clientIp(req),
      meta: { label: d.label, plate: d.plate },
    });

    return NextResponse.json({ id: result.id }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Create failed' },
      { status: 500 }
    );
  }
}
