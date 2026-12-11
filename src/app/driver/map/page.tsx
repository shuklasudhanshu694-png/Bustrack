import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { DriverMap } from '@/components/driver/DriverMap';

export const dynamic = 'force-dynamic';

export default async function DriverMapPage() {
  const session = await getSession();
  if (!session || session.role !== 'DRIVER') redirect('/login');

  const bus = await prisma.bus.findFirst({
    where: { driverId: session.sub },
    select: { label: true, plate: true, lat: true, lng: true },
  });

  if (!bus) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
        No bus is assigned to your account.
      </div>
    );
  }

  return (
    <DriverMap
      initialLat={bus.lat}
      initialLng={bus.lng}
      busLabel={`${bus.label} · ${bus.plate}`}
    />
  );
}
