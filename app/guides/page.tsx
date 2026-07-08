import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'PoE2 Guides | Path of Exile 2 Build & Mechanics Guides',
  description: 'Learn Path of Exile 2 mechanics, damage calculation, passive tree optimization, and more. Free comprehensive guides for all skill levels.',
  keywords: 'poe2 guide, path of exile 2 mechanics, poe2 damage calculation, poe2 passive tree guide',
};

const GUIDES = [
  {
    id: 'how-to-use-calculator',
    title: 'How to Use the PoE2 Calculator',
    category: 'Getting Started',
    categoryColor: '#50c878',
    icon: '🚀',
    readTime: '5 min',
    description: 'A complete walkthrough of all calculator features. Learn how to input your stats, read DPS results, and share your builds.',
    topics: ['DPS Calculator basics', 'Passive tree navigation', 'Gear slot modifiers', 'Build sharing & import'],
    featured: true,
  },
  {
    id: 'understanding-dps-calculation',
    title: 'Understanding PoE2 Damage Calculation',
    category: 'Mechanics',
    categoryColor: '#e05020',
    icon: '⚔️',
    readTime: '12 min',
    description: 'Deep dive into how damage is calculated in Path of Exile 2. Covers the difference between "increased" and "more" multipliers.',
    topics: ['Base damage formula', 'Increased vs More multipliers', 'Critical strike mechanics', 'Elemental damage types'],
    featured: true,
  },
  {
    id: 'passive-tree-optimization',
    title: 'Passive Tree Optimization Guide',
    category: 'Advanced',
    categoryColor: '#c8a96e',
    icon: '🌳',
    readTime: '15 min',
    description: 'Learn how to efficiently navigate the passive tree. Keystones, notables, and how to plan your path for maximum efficiency.',
    topics: ['Keystone passives explained', 'Notable node priorities', 'Path efficiency', 'Class starting positions'],
    featured: true,
  },
  {
    id: 'defense-layers-guide',
    title: 'Defense Layers: Armor, Evasion & ES',
    category: 'Mechanics',
    categoryColor: '#e05020',
    icon: '🛡️',
    readTime: '10 min',
    description: 'Understand the three defense layers in PoE2. How armor, evasion, and energy shield work together to keep you alive.',
    topics: ['Armor damage reduction formula', 'Evasion chance calculation', 'Energy Shield mechanics', 'Layering defenses'],
    featured: false,
  },
  {
    id: 'skill-gem-setup-guide',
    title: 'Skill Gem Setup: Support Gems Explained',
    category: 'Mechanics',
    categoryColor: '#e05020',
    icon: '💎',
    readTime: '8 min',
    description: 'Master the 6-socket skill gem system. Learn which support gems work best with each skill type and how to maximize damage.',
    topics: ['Support gem basics', 'Gem level vs quality', 'Best support combinations', 'Socket colors & linking'],
    featured: false,
  },
  {
    id: 'starter-build-guide',
    title: 'Best Starter Builds for New Players',
    category: 'Builds',
    categoryColor: '#4080ff',
    icon: '🎮',
    readTime: '7 min',
    description: 'Not sure where to start? This guide covers the best beginner-friendly builds that are cheap, effective, and fun to play.',
    topics: ['Fireball Sorcerer overview', 'Earthquake Marauder overview', 'Raise Zombie Necromancer', 'Budget gear tips'],
    featured: false,
  },
  {
    id: 'endgame-progression',
    title: 'Endgame Progression: Atlas & Pinnacle Bosses',
    category: 'Endgame',
    categoryColor: '#c040c0',
    icon: '👑',
    readTime: '20 min',
    description: 'Navigate the endgame Atlas system and prepare for pinnacle boss encounters. What DPS do you need for each boss?',
    topics: ['Atlas passive tree', 'Map modifiers', 'Boss DPS requirements', 'Gear upgrade priorities'],
    featured: false,
  },
  {
    id: 'currency-farming-guide',
    title: 'Currency Farming: Maximize Your Drops',
    category: 'Economy',
    categoryColor: '#ffe040',
    icon: '💰',
    readTime: '11 min',
    description: 'Learn the most efficient ways to farm currency in PoE2. Map strategies, league mechanics, and trading tips.',
    topics: ['Best farming strategies', 'League mechanic priorities', 'Trading basics', 'Currency exchange rates'],
    featured: false,
  },
];

export default function GuidesPage() {
  const featuredGuides = GUIDES.filter(g => g.featured);
  const otherGuides = GUIDES.filter(g => !g.featured);

  return (
    <div className="poe-page" style={{ background: '#07070d', minHeight: '100vh' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(180deg, #0e0e18 0%, #07070d 100%)',
        borderBottom: '1px solid #2a2a3a',
        padding: '48px 24px 40px',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '3px', color: '#c8a96e', textTransform: 'uppercase', marginBottom: '12px' }}>
            📖 Knowledge Base
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#e8d5b0', marginBottom: '12px', lineHeight: '1.2' }}>
            Path of Exile 2<br />
            <span style={{ color: '#c8a96e' }}>Guides & Tutorials</span>
          </h1>
          <p style={{ fontSize: '16px', color: '#8a8aaa', marginBottom: '24px', lineHeight: '1.6' }}>
            Master PoE2 mechanics with our comprehensive guides. From beginner basics to advanced theory-crafting.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { label: `${GUIDES.length} Guides`, color: '#c8a96e' },
              { label: 'Free Forever', color: '#50c878' },
              { label: 'Regularly Updated', color: '#4080ff' },
            ].map(badge => (
              <span key={badge.label} style={{
                padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                color: badge.color, background: badge.color + '15', border: `1px solid ${badge.color}30`,
              }}>
                {badge.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Featured Guides */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#e8d5b0' }}>⭐ Featured Guides</h2>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, #c8a96e40, transparent)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
            {featuredGuides.map(guide => (
              <div key={guide.id} style={{
                background: 'linear-gradient(135deg, #12121a 0%, #0e0e16 100%)',
                border: '1px solid #3a3a5a',
                borderRadius: '8px',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                  background: `linear-gradient(90deg, ${guide.categoryColor}, transparent)`,
                }} />
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '10px',
                    background: guide.categoryColor + '15',
                    border: `1px solid ${guide.categoryColor}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '26px', flexShrink: 0,
                  }}>
                    {guide.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{
                        fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px',
                        color: guide.categoryColor, background: guide.categoryColor + '15',
                        padding: '2px 8px', borderRadius: '3px', border: `1px solid ${guide.categoryColor}30`,
                      }}>
                        {guide.category}
                      </span>
                      <span style={{ fontSize: '11px', color: '#6b6b8a' }}>⏱ {guide.readTime} read</span>
                    </div>
                    <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#e8d5b0', lineHeight: '1.3' }}>
                      {guide.title}
                    </h3>
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: '#8a8aaa', lineHeight: '1.6', marginBottom: '16px' }}>
                  {guide.description}
                </p>
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#6b6b8a', marginBottom: '8px' }}>
                    Topics Covered
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {guide.topics.map(topic => (
                      <span key={topic} style={{
                        padding: '3px 8px', borderRadius: '3px', fontSize: '11px',
                        color: '#8a8aaa', background: '#1a1a2a', border: '1px solid #2a2a3a',
                      }}>
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
                <Link href={`/guides/${guide.id}`} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  padding: '10px', borderRadius: '4px',
                  background: 'linear-gradient(180deg, #c8a96e 0%, #9a7a4a 100%)',
                  border: '1px solid #e8c98e', color: '#0a0a0f',
                  fontSize: '13px', fontWeight: '700', textTransform: 'uppercase',
                  letterSpacing: '0.8px', textDecoration: 'none',
                }}>
                  📖 Read Guide
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* All Guides */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#e8d5b0' }}>📚 All Guides</h2>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, #2a2a3a, transparent)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {otherGuides.map(guide => (
              <div key={guide.id} style={{
                background: 'linear-gradient(135deg, #12121a 0%, #0e0e16 100%)',
                border: '1px solid #2a2a3a',
                borderRadius: '6px',
                padding: '20px',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                  background: `linear-gradient(90deg, ${guide.categoryColor}60, transparent)`,
                }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '24px' }}>{guide.icon}</span>
                  <div>
                    <span style={{
                      fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px',
                      color: guide.categoryColor,
                    }}>
                      {guide.category}
                    </span>
                    <div style={{ fontSize: '11px', color: '#6b6b8a' }}>⏱ {guide.readTime} read</div>
                  </div>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#e8d5b0', marginBottom: '8px', lineHeight: '1.3' }}>
                  {guide.title}
                </h3>
                <p style={{ fontSize: '12px', color: '#6b6b8a', lineHeight: '1.5', marginBottom: '16px' }}>
                  {guide.description}
                </p>
                <Link href={`/guides/${guide.id}`} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  padding: '8px', borderRadius: '4px',
                  background: '#1a1a2a', border: '1px solid #3a3a5a',
                  color: '#c8a96e', fontSize: '12px', fontWeight: '600',
                  textTransform: 'uppercase', letterSpacing: '0.8px', textDecoration: 'none',
                }}>
                  Read Guide →
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* SEO Content Section */}
        <div style={{
          marginTop: '64px', padding: '40px',
          background: 'linear-gradient(135deg, #12121a 0%, #0e0e16 100%)',
          border: '1px solid #2a2a3a', borderRadius: '8px',
        }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#e8d5b0', marginBottom: '16px' }}>
            About Path of Exile 2 Damage Calculation
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {[
              {
                title: 'The Damage Formula',
                content: 'PoE2 uses a multiplicative damage system. Base damage is multiplied by "increased" modifiers (additive with each other), then by "more" multipliers (multiplicative with each other). Understanding this distinction is crucial for optimization.',
              },
              {
                title: 'Critical Strike System',
                content: 'Critical strikes deal bonus damage based on your Critical Hit Damage. The default is 200% total damage. Increasing both crit chance and critical damage is key to maximizing DPS for most builds.',
              },
              {
                title: 'Elemental Damage Types',
                content: 'PoE2 has four elemental damage types: Fire, Cold, Lightning, and Chaos. Each interacts differently with enemy resistances. Most enemies have 40% elemental resistance, which can be penetrated with the right support gems.',
              },
            ].map(item => (
              <div key={item.title}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#c8a96e', marginBottom: '8px' }}>{item.title}</h3>
                <p style={{ fontSize: '13px', color: '#8a8aaa', lineHeight: '1.7' }}>{item.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
