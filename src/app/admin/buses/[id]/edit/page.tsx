import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { BusForm } from '@/components/bus/BusForm';

export const dynamic = 'force-dynamic';

export default async function EditBusPage({ params }: { params: { id: string } }) {
  const bus = await prisma.bus.findUnique({
    where: { id: params.id },
    include: { driver: true },
  });
  if (!bus) notFound();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Link
          href={`/admin/buses/${bus.id}`}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← Back
        </Link>
        <div className="text-sm font-bold">Edit {bus.label}</div>
        <div className="w-12" />
      </div>

      <div className="bg-white rounded-2xl p-4">
        <BusForm
          mode="edit"
          initial={{
            id: bus.id,
            label: bus.label,
            plate: bus.plate,
            description: bus.description,
            driverName: bus.driver?.name ?? null,
            driverPhone: bus.driver?.phone ?? null,
            driverUsername: bus.driver?.username ?? null,
          }}
        />
      </div>
    </div>
  );
}
