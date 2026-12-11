'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { BusForm } from './BusForm';

export function AddBusButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        + Add Bus
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add New Bus">
        <BusForm mode="create" onSuccess={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
