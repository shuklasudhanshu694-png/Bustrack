'use client';

import { useRouter } from 'next/navigation';
import { useSocketEvent } from '@/hooks/useSocketEvent';

export function ParentLiveWatcher({ passengerIds }: { passengerIds: string[] }) {
  const router = useRouter();

  useSocketEvent<{ passengerId: string; isOnBus: boolean }>(
    'passenger:status',
    (data) => {
      if (passengerIds.includes(data.passengerId)) {
        router.refresh();
      }
    }
  );

  return null;
}
