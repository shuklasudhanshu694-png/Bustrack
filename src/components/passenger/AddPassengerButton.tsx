'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { PassengerForm } from './PassengerForm';

export function AddPassengerButton({ busId }: { busId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        + Add
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add Passenger">
        <PassengerForm busId={busId} onSuccess={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
