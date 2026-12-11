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
  parentUsername: z.string().min(3).max(30),
  parentPassword: z.string().min(6).max(100),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s || s.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bus = await prisma.bus.findUnique({ where: { id: params.id } });
  if (!bus) return NextResponse.json({ error: 'Bus not found' }, { status: 404 });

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

  const dup = await prisma.user.findUnique({ where: { username: d.parentUsername } });
  if (dup) return NextResponse.json({ error: 'Parent username already taken' }, { status: 409 });

  let imageUrl: string | null = null;
  const file = fd.get('image');
  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await saveImage(file);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : 'Image upload failed' },
        { status: 400 }
      );
    }
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const parent = await tx.user.create({
        data: {
          role: 'PARENT',
          name: d.parentName,
          phone: d.parentPhone,
          username: d.parentUsername,
          passwordHash: await hashPassword(d.parentPassword),
        },
      });
      return tx.passenger.create({
        data: {
          name: d.name,
          age: d.age,
          description: d.description || null,
          imageUrl,
          parentId: parent.id,
          busId: bus.id,
        },
      });
    });

    await auditLog({
      actorId: s.sub,
      action: 'PASSENGER_CREATE',
      target: result.id,
      ip: clientIp(req),
      meta: { name: d.name, busId: bus.id },
    });

    return NextResponse.json({ id: result.id }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Create failed' },
      { status: 500 }
    );
  }
}
