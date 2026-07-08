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
      <div className="site-nav-inner" style={{
        display: 'grid',
        gridTemplateColumns: '220px minmax(0, 1fr) 220px',
        alignItems: 'center',
        minHeight: '68px',
        gap: '14px',
        width: '100%',
        maxWidth: '1440px',
        margin: '0 auto',
        padding: '0 28px',
      }}>
        <Link href="/" className="site-nav-brand" style={{
          fontSize: '24px',
          fontWeight: '900',
          color: '#c8a96e',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}>
          PoE2 Tools
        </Link>
        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 0,
        }}>
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '15px',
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
        <div className="site-nav-spacer" aria-hidden="true" />
      </div>
    </nav>
  );
}
