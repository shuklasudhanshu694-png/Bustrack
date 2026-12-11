import { prisma } from '@/lib/prisma';
import { AdminBusMap } from '@/components/bus/AdminBusMap';

export const dynamic = 'force-dynamic';

export default async function AdminHomePage() {
  const buses = await prisma.bus.findMany({
    include: {
      driver: { select: { name: true } },
      _count: { select: { passengers: true } },
      passengers: { where: { isOnBus: true }, select: { id: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  const mapData = buses.map((b) => ({
    id: b.id,
    label: b.label,
    plate: b.plate,
    lat: b.lat,
    lng: b.lng,
    driverName: b.driver?.name ?? null,
    onBoard: b.passengers.length,
    total: b._count.passengers,
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">All Buses · Live</h2>
        <span className="text-xs font-semibold bg-green-100 text-green-800 px-2.5 py-1 rounded-full">
          ● LIVE
        </span>
      </div>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm h-[calc(100vh-13rem)] min-h-[320px]">
        <AdminBusMap initialBuses={mapData} />
      </div>
    </div>
  );
}
