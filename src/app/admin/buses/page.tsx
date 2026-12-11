import { prisma } from '@/lib/prisma';
import { BusCard } from '@/components/bus/BusCard';
import { AddBusButton } from '@/components/bus/AddBusButton';

export const dynamic = 'force-dynamic';

export default async function AdminBusesPage() {
  const buses = await prisma.bus.findMany({
    include: {
      driver: { select: { name: true } },
      _count: { select: { passengers: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Buses</h2>
        <AddBusButton />
      </div>

      {buses.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
          No buses yet. Click <b>+ Add Bus</b> to create one.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {buses.map((b) => (
            <BusCard
              key={b.id}
              bus={{
                id: b.id,
                label: b.label,
                plate: b.plate,
                driverName: b.driver?.name ?? null,
                passengerCount: b._count.passengers,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
