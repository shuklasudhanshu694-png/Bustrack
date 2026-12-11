import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ParentMap } from '@/components/parent/ParentMap';
import { ParentLiveWatcher } from '@/components/parent/ParentLiveWatcher';

export const dynamic = 'force-dynamic';

export default async function ParentHomePage() {
  const session = await getSession();
  if (!session || session.role !== 'PARENT') redirect('/login');

  const passengers = await prisma.passenger.findMany({
    where: { parentId: session.sub },
    include: {
      bus: {
        select: { id: true, label: true, lat: true, lng: true, lastSeen: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  const anyOnBus = passengers.some((p) => p.isOnBus);

  return (
    <>
      <ParentLiveWatcher passengerIds={passengers.map((p) => p.id)} />

      {!anyOnBus ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Live Bus Location</h2>
            <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">
              IDLE
            </span>
          </div>
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
            <div className="text-6xl mb-4">🚌</div>
            <div className="font-bold text-base mb-2">
              None of your relative is in the bus
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              The map will appear automatically once your child is picked up.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Live Bus Location</h2>
            <span className="text-xs font-semibold bg-green-100 text-green-800 px-2.5 py-1 rounded-full">
              LIVE
            </span>
          </div>
          <ParentMap
            initial={passengers.map((p) => ({
              id: p.id,
              name: p.name,
              isOnBus: p.isOnBus,
              bus: {
                id: p.bus.id,
                label: p.bus.label,
                lat: p.bus.lat,
                lng: p.bus.lng,
                lastSeen: p.bus.lastSeen ? p.bus.lastSeen.toISOString() : null,
              },
            }))}
          />
        </div>
      )}
    </>
  );
}
