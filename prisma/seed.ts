import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.passenger.deleteMany();
  await prisma.bus.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      role: 'ADMIN',
      name: 'System Admin',
      username: 'admin',
      passwordHash: await bcrypt.hash('Admin@123', 12),
    },
  });

  const driver = await prisma.user.create({
    data: {
      role: 'DRIVER',
      name: 'Ravi Kumar',
      phone: '+91 98765 43210',
      username: 'driver1',
      passwordHash: await bcrypt.hash('Driver@123', 12),
    },
  });

  const bus = await prisma.bus.create({
    data: {
      label: 'Bus 01',
      plate: 'KA-01-AB-1234',
      description:
        'Morning route Whitefield to Electronic City. AC, CCTV, GPS enabled.',
      driverId: driver.id,
      lat: 12.9352,
      lng: 77.6245,
      isTracking: false,
    },
  });

  const parent = await prisma.user.create({
    data: {
      role: 'PARENT',
      name: 'Rajesh Sharma',
      phone: '+91 90000 11111',
      username: 'parent1',
      passwordHash: await bcrypt.hash('Parent@123', 12),
    },
  });

  const p1 = await prisma.passenger.create({
    data: {
      name: 'Aarav Sharma',
      age: 8,
      imageUrl: 'https://i.pravatar.cc/150?img=12',
      description: 'Cheerful boy, loves football, always carries his blue lunchbox.',
      parentId: parent.id,
      busId: bus.id,
    },
  });
  const p2 = await prisma.passenger.create({
    data: {
      name: 'Ananya Sharma',
      age: 6,
      imageUrl: 'https://i.pravatar.cc/150?img=25',
      description: 'Youngest in family, enjoys singing rhymes during ride.',
      parentId: parent.id,
      busId: bus.id,
    },
  });
  const p3 = await prisma.passenger.create({
    data: {
      name: 'Diya Patel',
      age: 7,
      imageUrl: 'https://i.pravatar.cc/150?img=45',
      description: 'Quiet and studious, always reading a book.',
      parentId: parent.id,
      busId: bus.id,
    },
  });

  for (let i = 1; i <= 5; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    for (const p of [p1, p2, p3]) {
      if (Math.random() < 0.2) continue;
      await prisma.trip.create({
        data: {
          passengerId: p.id,
          busId: bus.id,
          date: d,
          status: 'DROPPED',
          pickupAt: new Date(d.getTime() + 7 * 3600e3 + Math.random() * 30 * 60e3),
          pickupLat: 12.9352,
          pickupLng: 77.6245,
          dropAt: new Date(d.getTime() + 16 * 3600e3 + Math.random() * 30 * 60e3),
          dropLat: 12.94,
          dropLng: 77.63,
        },
      });
    }
  }

  console.log('✅ Seed complete');
  console.log('   Admin  → admin   / Admin@123');
  console.log('   Driver → driver1 / Driver@123');
  console.log('   Parent → parent1 / Parent@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
