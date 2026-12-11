'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type Mode = 'create' | 'edit';

export function BusForm({
  mode,
  initial,
  onSuccess,
}: {
  mode: Mode;
  initial?: {
    id: string;
    label: string;
    plate: string;
    description: string | null;
    driverName: string | null;
    driverPhone: string | null;
    driverUsername: string | null;
  };
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [label, setLabel] = useState(initial?.label ?? '');
  const [plate, setPlate] = useState(initial?.plate ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [driverName, setDriverName] = useState(initial?.driverName ?? '');
  const [driverPhone, setDriverPhone] = useState(initial?.driverPhone ?? '');
  const [driverUsername, setDriverUsername] = useState(initial?.driverUsername ?? '');
  const [driverPassword, setDriverPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const words = description.trim().split(/\s+/).filter(Boolean).length;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const fd = new FormData();
    fd.append('label', label);
    fd.append('plate', plate);
    fd.append('description', description);
    fd.append('driverName', driverName);
    fd.append('driverPhone', driverPhone);
    fd.append('driverUsername', driverUsername);
    if (driverPassword) fd.append('driverPassword', driverPassword);

    const url = mode === 'create' ? '/api/admin/buses' : `/api/admin/buses/${initial!.id}`;
    const method = mode === 'create' ? 'POST' : 'PATCH';

    try {
      const res = await fetch(url, { method, body: fd });
      const data: { id?: string; error?: string } = await res.json();
      if (!res.ok) {
        setError(data.error || 'Save failed');
        setSubmitting(false);
        return;
      }
      onSuccess?.();
      if (mode === 'create' && data.id) {
        router.push(`/admin/buses/${data.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setError('Network error');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <Label>Bus label</Label>
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
          placeholder="Bus 04"
        />
      </div>
      <div>
        <Label>Plate number</Label>
        <Input
          value={plate}
          onChange={(e) => setPlate(e.target.value)}
          required
          placeholder="KA-04-GH-3456"
        />
      </div>
      <div>
        <Label>Description (max 100 words)</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Route, timings, notes…"
        />
        <div
          className={`text-[11px] text-right mt-1 ${
            words > 100 ? 'text-red-600' : 'text-slate-400'
          }`}
        >
          {words} / 100 words
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100">
        <div className="text-xs font-bold text-slate-500 mb-2 mt-3">Driver account</div>
        <Label>Driver name</Label>
        <Input
          value={driverName}
          onChange={(e) => setDriverName(e.target.value)}
          required
          placeholder="Full name"
        />
        <Label className="mt-2">Driver phone</Label>
        <Input
          value={driverPhone}
          onChange={(e) => setDriverPhone(e.target.value)}
          required
          placeholder="+91 …"
        />
        <Label className="mt-2">Driver username</Label>
        <Input
          value={driverUsername}
          onChange={(e) => setDriverUsername(e.target.value)}
          required
          placeholder="username"
        />
        <Label className="mt-2">
          Driver password {mode === 'edit' ? '(leave blank to keep current)' : ''}
        </Label>
        <Input
          type="password"
          value={driverPassword}
          onChange={(e) => setDriverPassword(e.target.value)}
          required={mode === 'create'}
          placeholder="••••••••"
        />
      </div>

      {error && <div className="text-xs text-red-600 text-center">{error}</div>}
      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? 'Saving…' : mode === 'create' ? 'Create bus' : 'Save changes'}
      </Button>
    </form>
  );
}
