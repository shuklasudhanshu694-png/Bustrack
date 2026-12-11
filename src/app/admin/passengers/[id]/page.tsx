import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { PassengerEditClient } from '@/components/passenger/PassengerEditClient';

export const dynamic = 'force-dynamic';

export default async function PassengerEditPage({ params }: { params: { id: string } }) {
  const p = await prisma.passenger.findUnique({
    where: { id: params.id },
    include: {
      parent: true,
      bus: { select: { id: true, label: true } },
    },
  });
  if (!p) notFound();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Link
          href={`/admin/buses/${p.bus.id}`}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← {p.bus.label}
        </Link>
        <div className="text-sm font-bold">Passenger</div>
        <div className="w-12" />
      </div>

      <PassengerEditClient
        passenger={{
          id: p.id,
          name: p.name,
          age: p.age,
          imageUrl: p.imageUrl,
          description: p.description,
          parent: {
            id: p.parent.id,
            name: p.parent.name,
            phone: p.parent.phone,
            username: p.parent.username,
          },
        }}
        backHref={`/admin/buses/${p.bus.id}`}
      />
    </div>
  );
}
