'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';

export type DriverPassenger = {
  id: string;
  name: string;
  age: number;
  imageUrl: string | null;
  isOnBus: boolean;
  parentName: string;
};

type PendingAction = {
  id: string;
  action: 'pickup' | 'drop';
  name: string;
} | null;

function getCurrentPosition(): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 5000 }
    );
  });
}

export function DriverPassengerList({ passengers }: { passengers: DriverPassenger[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<PendingAction>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string>('');

  const onBoard = passengers.filter((p) => p.isOnBus).length;

  function ask(p: DriverPassenger, action: 'pickup' | 'drop') {
    setPending({ id: p.id, action, name: p.name });
  }

  async function confirm() {
    if (!pending) return;
    setBusy(true);
    try {
      const pos = await getCurrentPosition();
      const body = pos
        ? { lat: pos.coords.latitude, lng: pos.coords.longitude }
        : {};
      const res = await fetch(
        `/api/driver/passengers/${pending.id}/${pending.action}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      );
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast(data.error || 'Action failed');
        setBusy(false);
        return;
      }
      setToast(
        pending.action === 'pickup'
          ? `${pending.name} picked up ✓`
          : `${pending.name} dropped ✓`
      );
      setPending(null);
      setBusy(false);
      router.refresh();
      setTimeout(() => setToast(''), 2200);
    } catch {
      setToast('Network error');
      setBusy(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold">Passengers in bus</h2>
        <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
          {onBoard} / {passengers.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {passengers.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
            No passengers assigned to your bus yet.
          </div>
        )}

        {passengers.map((p) => (
          <div
            key={p.id}
            className={`bg-white rounded-2xl p-3 flex items-center gap-3 shadow-sm transition-opacity ${
              p.isOnBus ? '' : 'opacity-70'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden shrink-0 relative">
              {p.imageUrl ? (
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  {p.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">
                {p.name} · {p.age}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {p.parentName} · {p.isOnBus ? '🟢 On bus' : '⚪ Not picked'}
              </div>
            </div>

            {p.isOnBus ? (
              <Button
                size="sm"
                variant="danger"
                onClick={() => ask(p, 'drop')}
                disabled={busy}
              >
                − Drop
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => ask(p, 'pickup')}
                disabled={busy}
                className="!bg-green-600 hover:!bg-green-700"
              >
                + Pickup
              </Button>
            )}
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={pending !== null}
        onClose={() => (busy ? null : setPending(null))}
        onConfirm={confirm}
        title={pending?.action === 'pickup' ? 'Confirm Pickup' : 'Confirm Drop'}
        message={
          pending
            ? pending.action === 'pickup'
              ? `Mark ${pending.name} as picked up? Pickup time & location will be recorded.`
              : `Mark ${pending.name} as dropped? Drop time & location will be recorded.`
            : ''
        }
        confirmLabel={busy ? 'Saving…' : pending?.action === 'pickup' ? 'Pickup' : 'Drop'}
        variant={pending?.action === 'pickup' ? 'primary' : 'danger'}
      />

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg z-50">
          {toast}
        </div>
      )}
    </>
  );
}
