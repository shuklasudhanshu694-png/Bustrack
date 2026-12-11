import Link from 'next/link';
import Image from 'next/image';

export type PassengerRowData = {
  id: string;
  name: string;
  age: number;
  imageUrl: string | null;
  description: string | null;
};

export function PassengerRow({ p }: { p: PassengerRowData }) {
  const desc =
    p.description && p.description.split(/\s+/).slice(0, 12).join(' ') +
    (p.description.split(/\s+/).length > 12 ? '…' : '');

  return (
    <Link
      href={`/admin/passengers/${p.id}`}
      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
    >
      <div className="w-11 h-11 rounded-full bg-slate-200 overflow-hidden shrink-0 relative">
        {p.imageUrl ? (
          <Image src={p.imageUrl} alt={p.name} fill sizes="44px" className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
            {p.name.charAt(0)}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold truncate">
          {p.name} · {p.age}
        </div>
        {desc && <div className="text-[11px] text-slate-500 truncate">{desc}</div>}
      </div>
      <span className="text-slate-400 text-lg">›</span>
    </Link>
  );
}
