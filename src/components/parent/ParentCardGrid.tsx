import Link from 'next/link';
import Image from 'next/image';
import { truncateToWords } from '@/lib/wordLimit';

export type ParentCard = {
  id: string;
  name: string;
  age: number;
  imageUrl: string | null;
  description: string | null;
  isOnBus: boolean;
  busLabel: string;
};

export function ParentCardGrid({ passengers }: { passengers: ParentCard[] }) {
  if (passengers.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
        No passengers linked to your account yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {passengers.map((p) => (
        <Link
          key={p.id}
          href={`/parent/passengers/${p.id}`}
          className="block bg-white rounded-2xl p-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl bg-slate-200 overflow-hidden relative shrink-0">
              {p.imageUrl ? (
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  {p.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-bold truncate">{p.name}</div>
              <div className="text-[11px] text-slate-500 mb-1">
                Age {p.age} · {p.busLabel}
              </div>
              {p.description && (
                <div className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {truncateToWords(p.description, 10)}
                </div>
              )}
              <span
                className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  p.isOnBus
                    ? 'bg-green-100 text-green-800'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {p.isOnBus ? '● On bus' : '○ Not on bus'}
              </span>
            </div>

            <span className="text-slate-300 text-2xl">›</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
