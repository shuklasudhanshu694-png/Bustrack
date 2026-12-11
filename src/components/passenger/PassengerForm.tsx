'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export function PassengerForm({
  busId,
  onSuccess,
}: {
  busId: string;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [description, setDescription] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentUsername, setParentUsername] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const words = description.trim().split(/\s+/).filter(Boolean).length;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const fd = new FormData();
    fd.append('name', name);
    fd.append('age', age);
    fd.append('description', description);
    fd.append('parentName', parentName);
    fd.append('parentPhone', parentPhone);
    fd.append('parentUsername', parentUsername);
    fd.append('parentPassword', parentPassword);

    const file = fileRef.current?.files?.[0];
    if (file) fd.append('image', file);

    try {
      const res = await fetch(`/api/admin/buses/${busId}/passengers`, {
        method: 'POST',
        body: fd,
      });
      const data: { id?: string; error?: string } = await res.json();
      if (!res.ok) {
        setError(data.error || 'Save failed');
        setSubmitting(false);
        return;
      }
      onSuccess?.();
      router.refresh();
    } catch {
      setError('Network error');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <Label>Photo (optional, max 2 MB)</Label>
        <Input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" />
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
        <Input
          value={parentName}
          onChange={(e) => setParentName(e.target.value)}
          required
        />
        <Label className="mt-2">Parent phone</Label>
        <Input
          value={parentPhone}
          onChange={(e) => setParentPhone(e.target.value)}
          required
        />
        <Label className="mt-2">Parent username</Label>
        <Input
          value={parentUsername}
          onChange={(e) => setParentUsername(e.target.value)}
          required
        />
        <Label className="mt-2">Parent password</Label>
        <Input
          type="password"
          value={parentPassword}
          onChange={(e) => setParentPassword(e.target.value)}
          required
        />
      </div>

      {error && <div className="text-xs text-red-600 text-center">{error}</div>}
      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? 'Adding…' : 'Add passenger'}
      </Button>
    </form>
  );
}
