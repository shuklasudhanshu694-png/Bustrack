import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';
import { saveImage } from '@/lib/upload';
import { auditLog } from '@/lib/audit';
import { clientIp } from '@/lib/rateLimit';

const schema = z.object({
  name: z.string().min(1).max(60),
  age: z.coerce.number().int().min(1).max(120),
  description: z.string().max(400).optional().default(''),
  parentName: z.string().min(2).max(60),
  parentPhone: z.string().min(8).max(20),
  parentPassword: z.string().max(100).optional().default(''),
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const p = await prisma.passenger.findUnique({
    where: { id: params.id },
    include: { parent: true, bus: true },
  });
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ passenger: p });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const existing = await prisma.passenger.findUnique({
    where: { id: params.id },
    include: { parent: true },
  });
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const fd = await req.formData();
  const raw = Object.fromEntries(fd.entries());
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const words = d.description.trim().split(/\s+/).filter(Boolean).length;
  if (words > 50) {
    return NextResponse.json({ error: 'Description exceeds 50 words' }, { status: 400 });
  }

  let newImageUrl: string | null | undefined = undefined;
  const file = fd.get('image');
  if (file instanceof File && file.size > 0) {
    try {
      newImageUrl = await saveImage(file);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : 'Image upload failed' },
        { status: 400 }
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: existing.parent.id },
      data: {
        name: d.parentName,
        phone: d.parentPhone,
        ...(d.parentPassword
          ? { passwordHash: await hashPassword(d.parentPassword) }
          : {}),
      },
    });
    await tx.passenger.update({
      where: { id: params.id },
      data: {
        name: d.name,
        age: d.age,
        description: d.description || null,
        ...(newImageUrl !== undefined ? { imageUrl: newImageUrl } : {}),
      },
    });
  });

  await auditLog({
    actorId: s.sub,
    action: 'PASSENGER_UPDATE',
    target: params.id,
    ip: clientIp(req),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const p = await prisma.passenger.findUnique({ where: { id: params.id } });
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await prisma.passenger.delete({ where: { id: params.id } });

  await auditLog({
    actorId: s.sub,
    action: 'PASSENGER_DELETE',
    target: params.id,
    ip: clientIp(req),
    meta: { name: p.name },
  });

  return NextResponse.json({ ok: true });
}
