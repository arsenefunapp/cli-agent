'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const sections = [
  {
    title: 'Start',
    items: [
      { href: '/docs', label: 'Introduction' },
      { href: '/docs/quickstart', label: 'Quickstart' },
      { href: '/docs/architecture', label: 'Architecture' },
    ],
  },
  {
    title: 'Protocol',
    items: [
      { href: '/docs/masque', label: 'Masque — Identity' },
      { href: '/docs/ombre', label: 'Ombre — Privacy' },
      { href: '/docs/serrure', label: 'Serrure — Policy' },
    ],
  },
  {
    title: 'SDK',
    items: [{ href: '/docs/sdk', label: '@arsene/core' }],
  },
];

export default function DocsSidebar() {
  const path = usePathname();

  return (
    <nav className="sticky top-24 self-start text-sm space-y-7">
      {sections.map((section) => (
        <div key={section.title}>
          <div className="font-mono text-[10px] uppercase tracking-widest text-smoke mb-2">
            {section.title}
          </div>
          <ul className="space-y-1">
            {section.items.map((item) => {
              const active = path === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`block py-1.5 px-2 -mx-2 rounded transition-colors ${
                      active
                        ? 'bg-white/[0.06] text-cream'
                        : 'text-smoke hover:text-cream'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
