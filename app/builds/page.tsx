import type { Metadata } from 'next';
import Link from 'next/link';
import { ALL_BUILDS, BUILD_DATA_META } from '@/lib/data/builds-db';

export const metadata: Metadata = {
  title: 'Build Library | PoE2 Tools',
  description: 'Browse Path of Exile 2 builds for all classes. Filter by class, damage type, defense type, and game stage.',
};

const CLASSES = ['All', ...Array.from(new Set(ALL_BUILDS.map(build => build.class))).sort()];
const DAMAGE_TYPES = ['All', 'Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
const DEFENSE_TYPES = ['All', 'Life', 'ES', 'MoM', 'Evasion'];
const GAME_STAGES = ['All', 'Campaign', 'Mapping', 'Endgame'];

const DAMAGE_COLORS: Record<string, string> = {
  Physical: '#c8a96e',
  Fire: '#e05020',
  Cold: '#4080ff',
  Lightning: '#ffe040',
  Chaos: '#c040c0',
};

const SOURCE_LINKS = [
  { label: 'poe.ninja Builds', href: 'https://poe.ninja/poe2/builds' },
  { label: 'poe2db Skill Gems', href: 'https://poe2db.tw/us/Skill_Gems' },
  { label: 'Official Build Forum', href: 'https://www.pathofexile.com/forum/view-forum/2216' },
];

export default function BuildsPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string; damage?: string; defense?: string; stage?: string }>;
}) {
  return <BuildsBrowser searchParamsPromise={searchParams} />;
}

async function BuildsBrowser({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ class?: string; damage?: string; defense?: string; stage?: string }>;
}) {
  const params = await searchParamsPromise;
  const selectedClass = params.class ?? 'All';
  const selectedDamage = params.damage ?? 'All';
  const selectedDefense = params.defense ?? 'All';
  const selectedStage = params.stage ?? 'All';

  const filtered = ALL_BUILDS.filter(b => {
    if (selectedClass !== 'All' && b.class !== selectedClass) return false;
    if (selectedDamage !== 'All' && b.damageType !== selectedDamage) return false;
    if (selectedDefense !== 'All' && b.defenseType !== selectedDefense) return false;
    if (selectedStage !== 'All' && !b.gameStage.includes(selectedStage as 'Campaign' | 'Mapping' | 'Endgame')) return false;
    return true;
  });

  function filterUrl(key: string, value: string) {
    const p = new URLSearchParams({
      class: selectedClass,
      damage: selectedDamage,
      defense: selectedDefense,
      stage: selectedStage,
      [key]: value,
    });
    return `/builds?${p.toString()}`;
  }

  return (
    <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
      <div style={{
        background: '#0e0e16',
        borderBottom: '1px solid #2a2a3a',
        padding: '32px 24px',
      }}>
        <div className="max-w-7xl mx-auto">
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(280px, 420px)', gap: '24px', alignItems: 'start' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#e8d5b0', marginBottom: '4px' }}>
                Build Library
              </h1>
              <p style={{ color: '#8a8aaa', fontSize: '14px' }}>
                {filtered.length} synced archetypes · Filter by class, damage type, and defense type
              </p>
              <p style={{ color: '#6b6b8a', fontSize: '12px', marginTop: '8px', maxWidth: '760px', lineHeight: 1.6 }}>
                Generated from poe2db skill tags, poe.ninja {BUILD_DATA_META.league.name} character search dimensions,
                and official forum community build guides. Last sync: {new Date(BUILD_DATA_META.generatedAt).toISOString().slice(0, 10)}.
              </p>
            </div>

            <DataSourcesPanel />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8" style={{ display: 'flex', gap: '24px' }}>
        {/* Sidebar filters */}
        <aside style={{ width: '200px', flexShrink: 0 }}>
          <FilterGroup
            title="Class"
            options={CLASSES}
            selected={selectedClass}
            getUrl={v => filterUrl('class', v)}
          />
          <FilterGroup
            title="Damage Type"
            options={DAMAGE_TYPES}
            selected={selectedDamage}
            getUrl={v => filterUrl('damage', v)}
          />
          <FilterGroup
            title="Defense Type"
            options={DEFENSE_TYPES}
            selected={selectedDefense}
            getUrl={v => filterUrl('defense', v)}
          />
          <FilterGroup
            title="Game Stage"
            options={GAME_STAGES}
            selected={selectedStage}
            getUrl={v => filterUrl('stage', v)}
          />
        </aside>

        {/* Build grid */}
        <main style={{ flex: 1 }}>
          {filtered.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '64px',
              color: '#6b6b8a',
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
              <div>No builds match your filters</div>
              <Link href="/builds" style={{ color: '#c8a96e', fontSize: '13px', marginTop: '8px', display: 'block' }}>
                Clear all filters
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {filtered.map(build => {
                const dmgColor = DAMAGE_COLORS[build.damageType] ?? '#c8a96e';
                return (
                  <Link key={build.id} href={`/builds/${build.id}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      background: '#12121a',
                      border: '1px solid #2a2a3a',
                      borderRadius: '8px',
                      padding: '16px',
                      height: '100%',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <div>
                          <div style={{ fontSize: '15px', fontWeight: '700', color: '#e8d5b0', marginBottom: '2px' }}>
                            {build.name}
                          </div>
                          <div style={{ fontSize: '11px', color: '#6b6b8a' }}>
                            {build.class}{build.ascendancy ? ` · ${build.ascendancy}` : ''}
                          </div>
                        </div>
                        <div style={{ fontSize: '13px', color: '#c8a96e', fontWeight: '600' }}>
                          {build.likes.toLocaleString()}
                        </div>
                        <div style={{ fontSize: '10px', color: '#6b6b8a' }}>sample est.</div>
                      </div>

                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <span style={{
                          fontSize: '10px',
                          padding: '2px 7px',
                          borderRadius: '3px',
                          background: `${dmgColor}15`,
                          border: `1px solid ${dmgColor}40`,
                          color: dmgColor,
                        }}>
                          {build.damageType}
                        </span>
                        <span style={{
                          fontSize: '10px',
                          padding: '2px 7px',
                          borderRadius: '3px',
                          background: '#1a1a2a',
                          border: '1px solid #3a3a5a',
                          color: '#8a8aaa',
                        }}>
                          {build.defenseType}
                        </span>
                        {build.gameStage.slice(0, 2).map(s => (
                          <span key={s} style={{
                            fontSize: '10px',
                            padding: '2px 7px',
                            borderRadius: '3px',
                            background: 'rgba(80,200,120,0.08)',
                            border: '1px solid rgba(80,200,120,0.25)',
                            color: '#50c878',
                          }}>
                            {s}
                          </span>
                        ))}
                      </div>

                      <div style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '10px', color: '#6b6b8a', marginBottom: '4px' }}>Core Skills</div>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {build.coreSkills.slice(0, 3).map(skill => (
                            <span key={skill} style={{
                              fontSize: '10px',
                              padding: '2px 6px',
                              background: '#0a0a12',
                              border: '1px solid #2a2a3a',
                              borderRadius: '3px',
                              color: '#8a8aaa',
                            }}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#c8a96e' }}>
                          {'★'.repeat(build.difficulty)}{'☆'.repeat(5 - build.difficulty)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#50c878' }}>
                          {build.dpsEstimate}
                        </div>
                        <div style={{ fontSize: '10px', color: '#6b6b8a' }}>source rank</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function DataSourcesPanel() {
  const sourceStatus = BUILD_DATA_META.sourceStatus;
  const stats = [
    { label: 'Indexed characters', value: BUILD_DATA_META.league.totalCharacters.toLocaleString() },
    { label: 'poe.ninja classes', value: sourceStatus.poeNinjaClassCount.toLocaleString() },
    { label: 'poe.ninja skill rows', value: (sourceStatus.poeNinjaSkillUsageCount ?? 0).toLocaleString() },
    { label: 'poe2db skill gems', value: sourceStatus.poe2dbSkillCount.toLocaleString() },
    { label: 'Forum guides', value: (sourceStatus.officialForumGuideCount ?? 0).toLocaleString() },
  ];

  return (
    <section
      aria-label="Data sources and last sync"
      style={{
        background: 'linear-gradient(135deg, rgba(200,169,110,0.12), rgba(80,200,120,0.05))',
        border: '1px solid rgba(200,169,110,0.28)',
        borderRadius: '12px',
        padding: '16px',
        boxShadow: '0 18px 42px rgba(0,0,0,0.22)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
        <div>
          <div style={{ fontSize: '11px', color: '#c8a96e', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Data Sources / Last Sync
          </div>
          <div style={{ fontSize: '12px', color: '#8a8aaa', marginTop: '4px' }}>
            {BUILD_DATA_META.league.name} · {BUILD_DATA_META.league.snapshotVersion ?? 'live snapshot'}
          </div>
        </div>
        <div style={{ color: '#e8d5b0', fontSize: '12px', fontWeight: 700 }}>
          {new Date(BUILD_DATA_META.generatedAt).toISOString().slice(0, 10)}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', marginBottom: '12px' }}>
        {stats.map((stat) => (
          <div key={stat.label} style={{ background: 'rgba(10,10,18,0.55)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '8px' }}>
            <div style={{ color: '#e8d5b0', fontSize: '14px', fontWeight: 800 }}>{stat.value}</div>
            <div style={{ color: '#6b6b8a', fontSize: '10px', marginTop: '2px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {SOURCE_LINKS.map((source) => (
          <a
            key={source.href}
            href={source.href}
            target="_blank"
            rel="noreferrer"
            style={{
              color: '#c8a96e',
              border: '1px solid rgba(200,169,110,0.28)',
              background: 'rgba(10,10,18,0.5)',
              borderRadius: '999px',
              padding: '4px 8px',
              fontSize: '10px',
              textDecoration: 'none',
            }}
          >
            {source.label}
          </a>
        ))}
      </div>
    </section>
  );
}

function FilterGroup({
  title,
  options,
  selected,
  getUrl,
}: {
  title: string;
  options: string[];
  selected: string;
  getUrl: (v: string) => string;
}) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ fontSize: '11px', fontWeight: '700', color: '#c8a96e', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
        {title}
      </div>
      {options.map(opt => (
        <Link
          key={opt}
          href={getUrl(opt)}
          style={{
            display: 'block',
            padding: '5px 8px',
            borderRadius: '3px',
            fontSize: '12px',
            color: selected === opt ? '#e8d5b0' : '#6b6b8a',
            background: selected === opt ? 'rgba(200,169,110,0.1)' : 'transparent',
            textDecoration: 'none',
            marginBottom: '2px',
          }}
        >
          {selected === opt ? '▶ ' : ''}{opt}
        </Link>
      ))}
    </div>
  );
}
