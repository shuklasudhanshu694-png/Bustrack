import type { Server, Socket } from 'socket.io';
import { jwtVerify } from 'jose';
import prisma from '../lib/prisma';

type Session = { sub: string; role: 'ADMIN' | 'DRIVER' | 'PARENT'; name: string };

function parseCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

async function verifyCookie(header: string | undefined): Promise<Session | null> {
  const token = parseCookie(header, 'bustrack_session');
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    if (
      typeof payload.sub !== 'string' ||
      (payload.role !== 'ADMIN' && payload.role !== 'DRIVER' && payload.role !== 'PARENT')
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
      name: String(payload.name ?? ''),
    };
  } catch {
    return null;
  }
}

export function setupSocket(io: Server) {
  (globalThis as { __io?: Server }).__io = io;

  io.use(async (socket: Socket, next) => {
    const session = await verifyCookie(socket.handshake.headers.cookie);
    if (!session) return next(new Error('Unauthorized'));
    (socket.data as { session: Session }).session = session;
    next();
  });

  io.on('connection', async (socket) => {
    const session = (socket.data as { session: Session }).session;

    try {
      if (session.role === 'ADMIN') {
        await socket.join('admin');
      } else if (session.role === 'DRIVER') {
        const bus = await prisma.bus.findFirst({
          where: { driverId: session.sub },
          select: { id: true },
        });
        if (bus) await socket.join(`bus:${bus.id}`);
      } else if (session.role === 'PARENT') {
        const passengers = await prisma.passenger.findMany({
          where: { parentId: session.sub },
          select: { busId: true },
        });
        const busIds = Array.from(new Set(passengers.map((p) => p.busId)));
        for (const id of busIds) await socket.join(`bus:${id}`);
      }
    } catch {
      /* swallow — user still connected but won't receive room events */
    }
  });
}
