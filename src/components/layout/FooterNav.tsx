'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type FooterNavItem = { key: string; label: string; icon: string; href: string };

export function FooterNav({ items }: { items: FooterNavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="absolute bottom-0 inset-x-0 bg-white border-t border-slate-200 flex py-2">
      {items.map((it) => {
        const active = pathname === it.href;
        return (
          <Link
            key={it.key}
            href={it.href}
            className={`flex-1 flex flex-col items-center gap-1 py-1.5 text-[11px] font-semibold ${
              active ? 'text-blue-600' : 'text-slate-500'
            }`}
          >
            <span className="text-xl">{it.icon}</span>
            <span>{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
