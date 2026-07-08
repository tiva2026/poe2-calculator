'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/builds', label: '🗂️ Builds' },
  { href: '/copilot', label: '🤖 AI Copilot' },
  { href: '/journey', label: '🎯 7-Day Journey' },
  { href: '/migrate', label: '🔄 Season Migrate' },
  { href: '/calculator', label: '🧮 Calculator' },
  { href: '/guides', label: '📖 Guides' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav style={{
      background: '#0e0e16',
      borderBottom: '1px solid #2a2a3a',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div className="max-w-7xl mx-auto px-4" style={{ display: 'flex', alignItems: 'center', height: '56px', gap: '4px' }}>
        <Link href="/" style={{
          fontSize: '16px',
          fontWeight: '800',
          color: '#c8a96e',
          textDecoration: 'none',
          marginRight: '16px',
          whiteSpace: 'nowrap',
        }}>
          PoE2 Tools
        </Link>
        <div style={{ display: 'flex', gap: '2px', overflowX: 'auto', flex: 1 }}>
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                padding: '6px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: pathname === link.href ? '700' : '400',
                color: pathname === link.href ? '#c8a96e' : '#8a8aaa',
                background: pathname === link.href ? 'rgba(200,169,110,0.1)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'color 0.15s, background 0.15s',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
