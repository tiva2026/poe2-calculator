import type { Metadata } from 'next';
import Link from 'next/link';
import { getTopBuilds } from '@/lib/data/builds-db';
import { CURRENT_SEASON } from '@/lib/copilot/meta-rules';

export const metadata: Metadata = {
  title: 'PoE2 Tools — Build Copilot + 7-Day Journey + League Migration',
  description: 'A lightweight Path of Exile 2 toolkit with starter build recommendations, a 7-day beginner journey, and league migration checks.',
};

const FEATURES = [
  {
    href: '/copilot',
    icon: '🤖',
    title: 'AI Build Copilot',
    desc: 'Describe your playstyle and get 3 viable builds with passive tree paths, core skills, gear keywords, and leveling guides.',
    color: '#c8a96e',
    badge: 'Core Feature',
  },
  {
    href: '/journey',
    icon: '🎯',
    title: '7-Day Beginner Journey',
    desc: 'Complete one build task and one economy task daily. By day 7, you\'ll master a full PoE2 endgame loop.',
    color: '#50c878',
    badge: 'For Beginners',
  },
  {
    href: '/migrate',
    icon: '🔄',
    title: 'Season Migration Tool',
    desc: 'Upload your old league build and get a migration report: what still works, what needs changes, and current meta recommendations.',
    color: '#4080ff',
    badge: 'League Start',
  },
];

const DAMAGE_COLORS: Record<string, string> = {
  Physical: '#c8a96e',
  Fire: '#e05020',
  Cold: '#4080ff',
  Lightning: '#ffe040',
  Chaos: '#c040c0',
};

const PAGE_SHELL = {
  width: '100%',
  maxWidth: '1180px',
  margin: '0 auto',
  padding: '0 28px',
};

export default function HomePage() {
  const topBuilds = getTopBuilds(6);

  // Calculate days since season start
  const seasonStart = new Date(CURRENT_SEASON.startDate);
  const now = new Date();
  const daysSinceStart = Math.floor((now.getTime() - seasonStart.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
      {/* Hero */}
      <section style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(200,169,110,0.12) 0%, transparent 70%)',
        borderBottom: '1px solid #2a2a3a',
        padding: '96px 0 76px',
      }}>
        <div style={PAGE_SHELL}>
          <div style={{ maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs mb-8" style={{
              background: 'rgba(200,169,110,0.08)',
              border: '1px solid rgba(200,169,110,0.25)',
              color: '#c8a96e',
              fontWeight: '500',
            }}>
              ⚡ Path of Exile 2 · Lightweight Build Toolkit
            </div>
            <h1 style={{
              fontSize: '56px',
              fontWeight: '800',
              color: '#e8d5b0',
              lineHeight: '1.1',
              marginBottom: '20px',
              letterSpacing: '-0.02em',
            }}>
              Build smarter.<br />
              Progress faster.
            </h1>
            <p style={{
              color: '#8a8aaa',
              fontSize: '18px',
              maxWidth: '620px',
              margin: '0 auto 40px',
              lineHeight: '1.6',
            }}>
              Compare starter build templates, learn PoE2 through a 7-day progression path, and sanity-check league migration changes.
            </p>
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/copilot" style={{
                minWidth: '320px',
                padding: '16px 30px',
                background: 'linear-gradient(180deg, #c8a96e 0%, #9a7a4a 100%)',
                border: '1px solid #e8c98e',
                borderRadius: '8px',
                color: '#0a0a0f',
                fontWeight: '700',
                fontSize: '15px',
                textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(200,169,110,0.3)',
              }}>
                Get AI Build Recommendations
              </Link>
              <Link href="/journey" style={{
                minWidth: '260px',
                padding: '16px 30px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#e8d5b0',
                fontWeight: '600',
                fontSize: '15px',
                textDecoration: 'none',
              }}>
                Start 7-Day Journey
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Season info card */}
      <section style={{ padding: '40px 0 0' }}>
        <div style={PAGE_SHELL}>
          <div style={{
            background: '#12121a',
            border: '1px solid #2a2a3a',
            borderRadius: '8px',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}>
            <div>
              <div style={{ fontSize: '11px', color: '#6b6b8a', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                Current League
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#c8a96e' }}>
                {CURRENT_SEASON.name}
              </div>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginTop: '4px' }}>
                {CURRENT_SEASON.expansionName} · Patch {CURRENT_SEASON.patchVersion}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '4px' }}>Start Date</div>
              <div style={{ fontSize: '14px', color: '#e8d5b0' }}>{CURRENT_SEASON.startDate}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '4px' }}>Days In</div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#50c878' }}>{daysSinceStart}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '4px' }}>Template Confidence</div>
              <div style={{ fontSize: '14px', color: '#c8a96e' }}>
                {CURRENT_SEASON.metaTier === 'S' ? '🔥 S Tier' : CURRENT_SEASON.metaTier === 'A' ? '⭐ A Tier' : 'B Tier'}
              </div>
              <div style={{ fontSize: '10px', color: '#6b6b8a', marginTop: '4px' }}>
                Verified {CURRENT_SEASON.lastVerified}
              </div>
            </div>
            <Link href="/migrate" style={{
              padding: '10px 20px',
              background: 'rgba(64,128,255,0.1)',
              border: '1px solid rgba(64,128,255,0.3)',
              borderRadius: '4px',
              color: '#4080ff',
              fontSize: '13px',
              fontWeight: '600',
              textDecoration: 'none',
            }}>
              🔄 View League Guide
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Core Features */}
      <section style={{ padding: '56px 0' }}>
        <div style={PAGE_SHELL}>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#e8d5b0', textAlign: 'center', marginBottom: '36px', letterSpacing: '-0.02em' }}>
            Three Core Tools
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {FEATURES.map(f => (
              <Link key={f.href} href={f.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: '#12121a',
                  border: `1px solid ${f.color}30`,
                  borderRadius: '8px',
                  padding: '30px',
                  height: '100%',
                  transition: 'border-color 0.2s',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
                    <span style={{ fontSize: '36px' }}>{f.icon}</span>
                    <span style={{
                      fontSize: '13px',
                      padding: '5px 10px',
                      borderRadius: '6px',
                      background: `${f.color}15`,
                      border: `1px solid ${f.color}40`,
                      color: f.color,
                    }}>
                      {f.badge}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '24px', fontWeight: '800', color: '#e8d5b0', marginBottom: '12px', letterSpacing: '-0.01em' }}>
                    {f.title}
                  </h3>
                  <p style={{ fontSize: '17px', color: '#8a8aaa', lineHeight: '1.65' }}>
                    {f.desc}
                  </p>
                  <div style={{ marginTop: '22px', fontSize: '16px', color: f.color, fontWeight: '700' }}>
                    Explore →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top Builds */}
      <section style={{ padding: '0 0 72px' }}>
        <div style={PAGE_SHELL}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '30px', fontWeight: '800', color: '#e8d5b0', letterSpacing: '-0.02em' }}>
              🧭 Starter Build Templates
            </h2>
            <Link href="/builds" style={{ fontSize: '16px', color: '#c8a96e', textDecoration: 'none', fontWeight: 700 }}>
              View All →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {topBuilds.map(build => {
              const dmgColor = DAMAGE_COLORS[build.damageType] ?? '#c8a96e';
              return (
                <Link key={build.id} href={`/builds/${build.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: '#12121a',
                    border: '1px solid #2a2a3a',
                    borderRadius: '8px',
                    padding: '24px',
                    transition: 'border-color 0.2s',
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '14px', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '20px', fontWeight: '800', color: '#e8d5b0', marginBottom: '6px', lineHeight: 1.3 }}>
                          {build.name}
                        </div>
                        <div style={{ fontSize: '14px', color: '#6b6b8a' }}>{build.class}</div>
                      </div>
                      <div style={{ fontSize: '14px', color: '#c8a96e', fontWeight: 700, textAlign: 'right' }}>{build.likes.toLocaleString()} samples</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      <span style={{
                        fontSize: '13px',
                        padding: '5px 9px',
                        borderRadius: '6px',
                        background: `${dmgColor}15`,
                        border: `1px solid ${dmgColor}40`,
                        color: dmgColor,
                      }}>
                        {build.damageType}
                      </span>
                      <span style={{
                        fontSize: '13px',
                        padding: '5px 9px',
                        borderRadius: '6px',
                        background: '#1a1a2a',
                        border: '1px solid #3a3a5a',
                        color: '#8a8aaa',
                      }}>
                        {build.defenseType}
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b6b8a' }}>
                      {'★'.repeat(build.difficulty)}{'☆'.repeat(5 - build.difficulty)} Difficulty
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: '#0e0e16',
        borderTop: '1px solid #2a2a3a',
        padding: '32px 24px',
        textAlign: 'center',
      }}>
        <div style={PAGE_SHELL}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '16px' }}>
            {[
              { href: '/builds', label: 'Build Library' },
              { href: '/copilot', label: 'AI Copilot' },
              { href: '/journey', label: '7-Day Journey' },
              { href: '/migrate', label: 'Season Migration' },
              { href: '/calculator', label: 'Calculator' },
              { href: '/guides', label: 'Guides' },
            ].map(link => (
              <Link key={link.href} href={link.href} style={{ fontSize: '13px', color: '#6b6b8a', textDecoration: 'none' }}>
                {link.label}
              </Link>
            ))}
          </div>
          <div style={{ fontSize: '11px', color: '#4a4a6a' }}>
            Sources: official patch notes · poe2db.tw · poe.ninja/poe2 · pathofexile.com/api/trade
          </div>
          <div style={{ fontSize: '11px', color: '#4a4a6a', marginTop: '4px' }}>
            Not affiliated with Grinding Gear Games · Path of Exile 2 © GGG
          </div>
        </div>
      </footer>
    </div>
  );
}
