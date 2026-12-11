import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ParentCardGrid } from '@/components/parent/ParentCardGrid';

export const dynamic = 'force-dynamic';

export default async function ParentMetaPage() {
  const session = await getSession();
  if (!session || session.role !== 'PARENT') redirect('/login');

  const passengers = await prisma.passenger.findMany({
    where: { parentId: session.sub },
    include: { bus: { select: { label: true } } },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div className="space-y-3">
      <h2 className="text-base font-bold">My Passengers</h2>
      <ParentCardGrid
        passengers={passengers.map((p) => ({
          id: p.id,
          name: p.name,
          age: p.age,
          imageUrl: p.imageUrl,
          description: p.description,
          isOnBus: p.isOnBus,
          busLabel: p.bus.label,
        }))}
      />
    </div>
  );
}
