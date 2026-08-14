'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { label: 'The Problem', href: '/' },
  { label: "What's a Token?", href: '/token' },
  { label: 'Scopes & Claims', href: '/scopes-claims' },
  { label: 'Auth Servers', href: '/auth-servers' },
  { label: 'How It Fits', href: '/how-it-fits' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#E5E7EB]">
      <div className="max-w-5xl mx-auto px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-[#0078D4] font-semibold text-[15px] shrink-0">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="9" width="14" height="10" rx="2" fill="#0078D4" />
            <path d="M6 9V6a4 4 0 0 1 8 0v3" stroke="#0078D4" strokeWidth="2" strokeLinecap="round" />
            <circle cx="10" cy="14" r="1.5" fill="white" />
          </svg>
          <span>Okta API AM</span>
        </Link>

        <ul className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'text-[#0078D4] bg-[#EBF4FF]'
                      : 'text-[#6B7280] hover:text-[#1A1A2E] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
