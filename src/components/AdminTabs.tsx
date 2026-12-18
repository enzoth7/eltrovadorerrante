'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { label: 'Escritos', href: '/admin', matches: (path: string) => path === '/admin' || path.startsWith('/admin/escritos') },
  { label: 'Lugares', href: '/admin/lugares', matches: (path: string) => path.startsWith('/admin/lugares') },
  { label: 'Analytics', href: '/admin/analytics', matches: (path: string) => path.startsWith('/admin/analytics') },
];

// Pestañas tipo carpeta: la activa queda unida al contenido de abajo.
export function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Secciones del panel" className="px-6 pt-10 sm:px-8 md:pt-12">
      <ul className="mx-auto flex max-w-7xl items-end overflow-x-auto border-b border-black">
        {TABS.map((tab) => {
          const active = tab.matches(pathname);
          return (
            <li key={tab.href} className="-mb-px shrink-0">
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`block border px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.13em] transition-colors sm:px-8 ${
                  active
                    ? 'border-black border-b-white bg-white text-blue'
                    : 'border-transparent text-black/55 hover:text-blue'
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
