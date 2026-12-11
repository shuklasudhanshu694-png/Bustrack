import prisma from './prisma';

export async function auditLog(opts: {
  actorId: string | null;
  action: string;
  target?: string;
  ip?: string;
  meta?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: opts.actorId,
        action: opts.action,
        target: opts.target,
        ip: opts.ip,
        meta: opts.meta ? JSON.stringify(opts.meta) : null,
      },
    });
  } catch (e) {
    console.error('audit_log_failed', e);
  }
}
