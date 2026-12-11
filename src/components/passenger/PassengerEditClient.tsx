'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';

export type PassengerEditData = {
  id: string;
  name: string;
  age: number;
  imageUrl: string | null;
  description: string | null;
  parent: {
    id: string;
    name: string;
    phone: string | null;
    username: string;
  };
};

export function PassengerEditClient({
  passenger,
  backHref,
}: {
  passenger: PassengerEditData;
  backHref: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(passenger.name);
  const [age, setAge] = useState(String(passenger.age));
  const [description, setDescription] = useState(passenger.description ?? '');
  const [parentName, setParentName] = useState(passenger.parent.name);
  const [parentPhone, setParentPhone] = useState(passenger.parent.phone ?? '');
  const [parentPassword, setParentPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const words = description.trim().split(/\s+/).filter(Boolean).length;

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const fd = new FormData();
    fd.append('name', name);
    fd.append('age', age);
    fd.append('description', description);
    fd.append('parentName', parentName);
    fd.append('parentPhone', parentPhone);
    if (parentPassword) fd.append('parentPassword', parentPassword);
    const file = fileRef.current?.files?.[0];
    if (file) fd.append('image', file);

    try {
      const res = await fetch(`/api/admin/passengers/${passenger.id}`, {
        method: 'PATCH',
        body: fd,
      });
      const data: { error?: string } = await res.json();
      if (!res.ok) {
        setError(data.error || 'Save failed');
        setSaving(false);
        return;
      }
      router.refresh();
      setSaving(false);
    } catch {
      setError('Network error');
      setSaving(false);
    }
  }

  async function onDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/passengers/${passenger.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setDeleting(false);
        return;
      }
      setConfirmDelete(false);
      router.push(backHref);
      router.refresh();
    } catch {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-3">
      <form onSubmit={onSave} className="bg-white rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden relative shrink-0">
            {passenger.imageUrl ? (
              <Image
                src={passenger.imageUrl}
                alt={passenger.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-lg">
                {passenger.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <Label>Change photo</Label>
            <Input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" />
          </div>
        </div>

        <div>
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label>Age</Label>
          <Input
            type="number"
            min={1}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
        </div>
        <div>
          <Label>Description (max 50 words)</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <div
            className={`text-[11px] text-right mt-1 ${
              words > 50 ? 'text-red-600' : 'text-slate-400'
            }`}
          >
            {words} / 50 words
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-500 mb-2 mt-3">Parent account</div>
          <Label>Parent name</Label>
          <Input value={parentName} onChange={(e) => setParentName(e.target.value)} required />
          <Label className="mt-2">Parent phone</Label>
          <Input
            value={parentPhone}
            onChange={(e) => setParentPhone(e.target.value)}
            required
          />
          <Label className="mt-2">Username (read-only)</Label>
          <Input value={passenger.parent.username} readOnly className="bg-slate-50" />
          <Label className="mt-2">New password (leave blank to keep)</Label>
          <Input
            type="password"
            value={parentPassword}
            onChange={(e) => setParentPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {error && <div className="text-xs text-red-600 text-center">{error}</div>}

        <Button type="submit" disabled={saving} className="w-full">
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </form>

      <Link
        href={`/admin/passengers/${passenger.id}/metadata`}
        className="block bg-white rounded-2xl p-4 text-center font-semibold text-sm text-blue-600 shadow-sm hover:shadow-md transition-shadow"
      >
        📊 View last-week metadata
      </Link>

      <Button
        type="button"
        variant="danger"
        className="w-full"
        onClick={() => setConfirmDelete(true)}
      >
        🗑 Delete passenger
      </Button>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={onDelete}
        title="Delete passenger?"
        message={`This will permanently remove ${passenger.name} and all their trip history. This cannot be undone.`}
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
      />
    </div>
  );
}
