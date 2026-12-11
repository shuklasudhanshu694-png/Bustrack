import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';
import { auditLog } from '@/lib/audit';
import { clientIp } from '@/lib/rateLimit';

const updateSchema = z.object({
  label: z.string().min(1).max(40),
  plate: z.string().min(1).max(30),
  description: z.string().max(700).optional().default(''),
  driverName: z.string().min(2).max(60),
  driverPhone: z.string().min(8).max(20),
  driverUsername: z.string().min(3).max(30),
  driverPassword: z.string().max(100).optional().default(''),
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const bus = await prisma.bus.findUnique({
    where: { id: params.id },
    include: { driver: true },
  });
  if (!bus) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ bus });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const existing = await prisma.bus.findUnique({
    where: { id: params.id },
    include: { driver: true },
  });
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const fd = await req.formData();
  const raw = Object.fromEntries(fd.entries());
  const parsed = updateSchema.safeParse(raw);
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

  if (d.plate !== existing.plate) {
    const dup = await prisma.bus.findUnique({ where: { plate: d.plate } });
    if (dup) return NextResponse.json({ error: 'Plate already exists' }, { status: 409 });
  }
  if (existing.driver && d.driverUsername !== existing.driver.username) {
    const dup = await prisma.user.findUnique({ where: { username: d.driverUsername } });
    if (dup) return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
  }

  await prisma.$transaction(async (tx) => {
    if (existing.driver) {
      await tx.user.update({
        where: { id: existing.driver.id },
        data: {
          name: d.driverName,
          phone: d.driverPhone,
          username: d.driverUsername,
          ...(d.driverPassword
            ? { passwordHash: await hashPassword(d.driverPassword) }
            : {}),
        },
      });
    }
    await tx.bus.update({
      where: { id: params.id },
      data: {
        label: d.label,
        plate: d.plate,
        description: d.description || null,
      },
    });
  });

  await auditLog({
    actorId: s.sub,
    action: 'BUS_UPDATE',
    target: params.id,
    ip: clientIp(req),
    meta: { label: d.label, plate: d.plate },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bus = await prisma.bus.findUnique({ where: { id: params.id } });
  if (!bus) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await prisma.bus.delete({ where: { id: params.id } });

  await auditLog({
    actorId: s.sub,
    action: 'BUS_DELETE',
    target: params.id,
    ip: clientIp(req),
    meta: { label: bus.label, plate: bus.plate },
  });

  return NextResponse.json({ ok: true });
}
