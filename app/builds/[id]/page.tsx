import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBuildById, ALL_BUILDS } from '@/lib/data/builds-db';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  return ALL_BUILDS.map(b => ({ id: b.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const build = getBuildById(id);
  if (!build) return { title: 'Build Not Found' };
  return {
    title: `${build.name} | PoE2 Build Guide`,
    description: build.whyThisBuild,
  };
}

const DAMAGE_COLORS: Record<string, string> = {
  Physical: '#c8a96e',
  Fire: '#e05020',
  Cold: '#4080ff',
  Lightning: '#ffe040',
  Chaos: '#c040c0',
};

const DIFFICULTY_LABELS: Record<number, string> = {
  1: '★☆☆☆☆ Beginner',
  2: '★★☆☆☆ Easy',
  3: '★★★☆☆ Moderate',
  4: '★★★★☆ Advanced',
  5: '★★★★★ Hardcore',
};

export default async function BuildDetailPage({ params }: Props) {
  const { id } = await params;
  const build = getBuildById(id);

  if (!build) notFound();

  const damageColor = DAMAGE_COLORS[build.damageType] ?? '#c8a96e';

  return (
    <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
      {/* Header */}
      <div style={{
        background: '#0e0e16',
        borderBottom: '1px solid #2a2a3a',
        padding: '32px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: '1180px', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ marginBottom: '8px' }}>
            <Link href="/builds" style={{ color: '#6b6b8a', fontSize: '13px', textDecoration: 'none' }}>
                ← Back to Build Library
              </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#e8d5b0', marginBottom: '8px' }}>
                {build.name}
              </h1>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: '#8a8aaa' }}>{build.class}</span>
                {build.ascendancy && (
                  <span style={{ fontSize: '13px', color: '#6b6b8a' }}>/ {build.ascendancy}</span>
                )}
                <span style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '3px',
                  background: `${damageColor}15`,
                  border: `1px solid ${damageColor}40`,
                  color: damageColor,
                }}>
                  {build.damageType}
                </span>
                <span style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '3px',
                  background: '#1a1a2a',
                  border: '1px solid #3a3a5a',
                  color: '#8a8aaa',
                }}>
                  {build.defenseType}
                </span>
                <span style={{ fontSize: '12px', color: '#c8a96e' }}>
                  {DIFFICULTY_LABELS[build.difficulty]}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#c8a96e' }}>
                  {build.likes.toLocaleString()}
                </div>
                <div style={{ fontSize: '11px', color: '#6b6b8a' }}>Sample Estimate</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#50c878' }}>
                  {build.dpsEstimate}
                </div>
                <div style={{ fontSize: '11px', color: '#6b6b8a' }}>Source Rank</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ width: '100%', maxWidth: '1180px', margin: '0 auto', padding: '34px 32px 64px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>

          {/* Left: Core Skills */}
          <div>
            <SectionCard title="⚔️ Core Skills">
              {build.coreSkills.map(skill => (
                <div key={skill} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  background: '#0a0a12',
                  border: '1px solid #2a2a3a',
                  borderRadius: '4px',
                  marginBottom: '6px',
                }}>
                  <span style={{ fontSize: '13px', color: '#e8d5b0' }}>{skill}</span>
                  <a
                    href={`https://poe2db.tw/us/${skill.replace(/ /g, '_')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '10px', color: '#4080ff', textDecoration: 'none' }}
                  >
                    wiki ↗
                  </a>
                </div>
              ))}
            </SectionCard>

            <SectionCard title="💡 Why This Build">
              <p style={{ fontSize: '13px', color: '#8a8aaa', lineHeight: '1.7' }}>
                {build.whyThisBuild}
              </p>
            </SectionCard>

            <SectionCard title="🏷️ Tags">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {build.tags.map(tag => (
                  <span key={tag} style={{
                    fontSize: '11px',
                    padding: '3px 8px',
                    borderRadius: '3px',
                    background: '#1a1a2a',
                    border: '1px solid #3a3a5a',
                    color: '#8a8aaa',
                  }}>
                    {tag}
                  </span>
                ))}
                {build.gameStage.map(stage => (
                  <span key={stage} style={{
                    fontSize: '11px',
                    padding: '3px 8px',
                    borderRadius: '3px',
                    background: 'rgba(80,200,120,0.1)',
                    border: '1px solid rgba(80,200,120,0.3)',
                    color: '#50c878',
                  }}>
                    {stage}
                  </span>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Middle: Source context */}
          <div>
            <SectionCard title="📊 Source Context">
              <div style={{
                background: '#0a0a12',
                border: '1px solid #2a2a3a',
                borderRadius: '4px',
                padding: '12px',
                marginBottom: '12px',
                textAlign: 'center',
                color: '#6b6b8a',
                fontSize: '12px',
              }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>📈</div>
                <div>Generated from poe2db skill tags and poe.ninja class statistics.</div>
                <div style={{ fontSize: '11px', marginTop: '4px' }}>Use this as a source-ranked archetype, not a full ladder import.</div>
              </div>
              {build.keyNodes.map((node, i) => (
                <div key={node} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 10px',
                  background: '#0a0a12',
                  border: '1px solid #2a2a3a',
                  borderRadius: '4px',
                  marginBottom: '5px',
                }}>
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'rgba(200,169,110,0.15)',
                    border: '1px solid rgba(200,169,110,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    color: '#c8a96e',
                    flexShrink: 0,
                  }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: '12px', color: '#e8d5b0' }}>{node}</span>
                </div>
              ))}
            </SectionCard>
          </div>

          {/* Right: Gear + Leveling */}
          <div>
            <SectionCard title="📦 Gear Keywords">
              {build.gearKeywords.map(kw => (
                <div key={kw} style={{
                  padding: '6px 10px',
                  background: '#0a0a12',
                  border: '1px solid #2a2a3a',
                  borderRadius: '4px',
                  marginBottom: '5px',
                  fontSize: '12px',
                  color: '#8a8aaa',
                }}>
                  ✦ {kw}
                </div>
              ))}
            </SectionCard>

            <SectionCard title="📈 Leveling Path">
              {build.levelingPath.map((step, i) => (
                <div key={i} style={{
                  padding: '10px 12px',
                  background: '#0a0a12',
                  borderLeft: `3px solid ${i === 0 ? '#50c878' : i === 1 ? '#c8a96e' : i === 2 ? '#4080ff' : '#e05050'}`,
                  marginBottom: '8px',
                  borderRadius: '0 4px 4px 0',
                }}>
                  <div style={{ fontSize: '12px', color: '#8a8aaa', lineHeight: '1.6' }}>{step}</div>
                </div>
              ))}
            </SectionCard>
          </div>
        </div>

        {/* Source note */}
        <div style={{
          marginTop: '32px',
          background: '#12121a',
          border: '1px solid #2a2a3a',
          borderRadius: '8px',
          padding: '24px',
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#e8d5b0', marginBottom: '12px' }}>
            🔎 Data Notes
          </h3>
          <div style={{
            background: '#0a0a12',
            border: '1px solid #2a2a3a',
            borderRadius: '4px',
            padding: '20px',
            textAlign: 'center',
            color: '#6b6b8a',
            fontSize: '13px',
          }}>
            <div style={{ marginBottom: '8px' }}>This page is generated from cached poe.ninja and poe2db source data.</div>
            <div style={{ fontSize: '11px' }}>Exact item prices, skill values, and passive choices should be verified on the linked source pages before committing currency in-game.</div>
          </div>
        </div>

        {/* Related builds */}
        <div style={{ marginTop: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#e8d5b0', marginBottom: '16px' }}>
            🔗 Related Builds
          </h3>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {ALL_BUILDS
              .filter(b => b.id !== build.id && (b.class === build.class || b.damageType === build.damageType))
              .slice(0, 3)
              .map(related => (
                <Link
                  key={related.id}
                  href={`/builds/${related.id}`}
                  style={{
                    padding: '12px 16px',
                    background: '#12121a',
                    border: '1px solid #2a2a3a',
                    borderRadius: '4px',
                    textDecoration: 'none',
                    minWidth: '180px',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#e8d5b0', marginBottom: '4px' }}>
                    {related.name}
                  </div>
                  <div style={{ fontSize: '11px', color: '#6b6b8a' }}>
                    {related.class} · {related.damageType}
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: '#12121a',
      border: '1px solid #2a2a3a',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '16px',
    }}>
      <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#c8a96e', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {title}
      </h3>
      {children}
    </div>
  );
}
