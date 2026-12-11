import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';
import { signJWT } from '@/lib/jwt';
import { loginSchema } from '@/lib/validators';
import { rateLimit, clientIp } from '@/lib/rateLimit';
import { auditLog } from '@/lib/audit';

export async function POST(req: Request) {
  const ip = clientIp(req);

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
  const { username, password } = parsed.data;

  const key = `login:${ip}:${username}`;
  if (!rateLimit(key, 5, 60_000)) {
    await auditLog({
      actorId: null,
      action: 'LOGIN_RATE_LIMITED',
      ip,
      meta: { username },
    });
    return NextResponse.json(
      { error: 'Too many attempts. Please wait 1 minute.' },
      { status: 429 }
    );
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    await auditLog({
      actorId: null,
      action: 'LOGIN_FAILED',
      ip,
      meta: { username, reason: 'unknown_user' },
    });
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    await auditLog({
      actorId: user.id,
      action: 'LOGIN_FAILED',
      ip,
      meta: { username, reason: 'bad_password' },
    });
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const token = await signJWT({
    sub: user.id,
    role: user.role,
    name: user.name,
    username: user.username,
  });

  await auditLog({
    actorId: user.id,
    action: 'LOGIN_SUCCESS',
    ip,
    meta: { role: user.role },
  });

  const res = NextResponse.json({ ok: true, role: user.role, name: user.name });
  res.cookies.set('bustrack_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
