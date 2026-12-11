import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { DriverPassengerList } from '@/components/driver/DriverPassengerList';

export const dynamic = 'force-dynamic';

export default async function DriverHomePage() {
  const session = await getSession();
  if (!session || session.role !== 'DRIVER') redirect('/login');

  const bus = await prisma.bus.findFirst({
    where: { driverId: session.sub },
    include: {
      passengers: {
        orderBy: { createdAt: 'asc' },
        include: { parent: { select: { name: true } } },
      },
    },
  });

  if (!bus) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
        No bus is assigned to your account. Please contact your administrator.
      </div>
    );
  }

  return (
    <DriverPassengerList
      passengers={bus.passengers.map((p) => ({
        id: p.id,
        name: p.name,
        age: p.age,
        imageUrl: p.imageUrl,
        isOnBus: p.isOnBus,
        parentName: p.parent.name,
      }))}
    />
  );
}
