'use client';

import { useState } from 'react';
import { ALL_BUILDS } from '@/lib/data/builds-db';
import { CURRENT_SEASON } from '@/lib/copilot/meta-rules';

type MigrateReport = {
  keepItems: string[];
  adjustItems: string[];
  replaceItems: string[];
  metaRecommendation: string;
  recommendedBuilds: string[];
};

const SEASON_CHANGES = [
  { text: '0.5.0 added the Runes of Aldur league mechanic' },
  { text: 'Endgame Atlas overhauled — review your map progression route' },
  { text: 'Act IV and three interlude acts added — leveling routes need updating' },
  { text: 'Two new Ascendancies added — old class choices should not be copied directly' },
];

export default function MigratePage() {
  const [buildName, setBuildName] = useState('');
  const [buildClass, setBuildClass] = useState('');
  const [damageType, setDamageType] = useState('');
  const [defenseType, setDefenseType] = useState('');
  const [coreSkills, setCoreSkills] = useState('');
  const [gearNotes, setGearNotes] = useState('');
  const [report, setReport] = useState<MigrateReport | null>(null);
  const [loading, setLoading] = useState(false);

  function analyzeBuild() {
    setLoading(true);
    setTimeout(() => {
      const report = generateMigrateReport();
      setReport(report);
      setLoading(false);
    }, 800);
  }

  function generateMigrateReport(): MigrateReport {
    const keepItems: string[] = [];
    const adjustItems: string[] = [];
    const replaceItems: string[] = [];

    // Analyze from verified patch-level changes only; avoid pretending unverified skill buffs.
    if (damageType === 'Fire') {
      keepItems.push('Generic fire damage and spell damage gear can serve as a migration starting point');
      adjustItems.push('Re-verify Fireball or ignite configuration against current 0.5.0 skill/support gem data');
    } else if (damageType === 'Chaos') {
      adjustItems.push('Chaos/DoT builds need to re-verify current affixes and skill data — do not copy old league values directly');
    } else if (damageType === 'Lightning') {
      keepItems.push('Generic lightning damage and cast speed gear can serve as a migration starting point');
      adjustItems.push('Re-verify lightning skills and shock/chain-related support gems');
    } else if (damageType === 'Physical') {
      keepItems.push('Generic physical damage, attack speed, and life gear can serve as a migration starting point');
      adjustItems.push('Re-verify weapon base, skill damage coefficients, and melee support gems');
    } else {
      keepItems.push('Most gear can be migrated directly');
      adjustItems.push('Check the official 0.5.0 patch notes for changes relevant to your build');
    }

    // Defense type analysis
    if (defenseType === 'ES') {
      keepItems.push('Energy Shield gear can be kept as a baseline, but re-check resistance and affix priorities');
    } else if (defenseType === 'Life') {
      keepItems.push('Life and resistance gear can be kept as a baseline');
    }

    // Generic recommendations
    adjustItems.push('Re-check elemental resistances, chaos resistance, and defense layers against current endgame requirements');
    adjustItems.push('Re-plan map progression and boss preparation based on 0.5.0 Atlas/endgame changes');
    replaceItems.push('Outdated league-specific items (if any)');

    // Find recommended builds
    const recommended = ALL_BUILDS
      .filter(b => !buildClass || b.class === buildClass)
      .slice(0, 3)
      .map(b => b.name);

    return {
      keepItems: Array.from(new Set(keepItems)),
      adjustItems: Array.from(new Set(adjustItems)),
      replaceItems: Array.from(new Set(replaceItems)),
      metaRecommendation: `${CURRENT_SEASON.name} (${CURRENT_SEASON.expansionName} / Patch ${CURRENT_SEASON.patchVersion}) has verified official changes at the league, Atlas, and story/ascendancy level. This report is a migration checklist only — it does not claim that ${damageType || 'this'} damage type received specific numeric buffs.`,
      recommendedBuilds: Array.from(new Set(recommended)),
    };
  }

  return (
    <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
      {/* Header */}
      <div style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(64,128,255,0.08) 0%, transparent 70%)',
        borderBottom: '1px solid #2a2a3a',
        padding: '48px 24px',
        textAlign: 'center',
      }}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-4" style={{
          background: 'rgba(64,128,255,0.1)',
          border: '1px solid rgba(64,128,255,0.3)',
          color: '#4080ff',
        }}>
          🔄 Cross-Season Build Migration Tool
        </div>
        <h1 className="text-4xl font-bold mb-3" style={{ color: '#e8d5b0' }}>
          Season <span style={{ color: '#4080ff' }}>Migration</span>
        </h1>
        <p style={{ color: '#8a8aaa', fontSize: '16px', maxWidth: '560px', margin: '0 auto' }}>
          Enter your previous league build details and get a migration report: what still works, what needs adjusting, and current meta recommendations.
        </p>
      </div>

      <div style={{ width: '100%', maxWidth: '1180px', margin: '0 auto', padding: '48px 32px 72px' }}>
        {/* Season info */}
        <div style={{
          background: '#12121a',
          border: '1px solid #2a2a3a',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#c8a96e', marginBottom: '12px' }}>
            📅 Current League: {CURRENT_SEASON.name}
          </h3>
          <div style={{ fontSize: '12px', color: '#8a8aaa', marginBottom: '12px' }}>
            {CURRENT_SEASON.expansionName} · Patch {CURRENT_SEASON.patchVersion} · Verified {CURRENT_SEASON.lastVerified}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {SEASON_CHANGES.map((change, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                color: '#8a8aaa',
              }}>
                <span>•</span>
                {change.text}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Input form */}
          <div style={{
            background: '#12121a',
            border: '1px solid #2a2a3a',
            borderRadius: '8px',
            padding: '24px',
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e8d5b0', marginBottom: '16px' }}>
              📋 Previous League Build Info
            </h3>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>Build Name</label>
              <input
                value={buildName}
                onChange={e => setBuildName(e.target.value)}
                placeholder="e.g. Fireball Ignite Witch"
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '8px',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>Class</label>
              <select
                value={buildClass}
                onChange={e => setBuildClass(e.target.value)}
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="">Select class</option>
                {['Witch', 'Ranger', 'Warrior', 'Duelist', 'Templar', 'Shadow'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>Damage Type</label>
              <select
                value={damageType}
                onChange={e => setDamageType(e.target.value)}
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="">Select damage type</option>
                {['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>Defense Type</label>
              <select
                value={defenseType}
                onChange={e => setDefenseType(e.target.value)}
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="">Select defense type</option>
                {['Life', 'ES', 'MoM', 'Evasion'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>Core Skills (comma-separated)</label>
              <input
                value={coreSkills}
                onChange={e => setCoreSkills(e.target.value)}
                placeholder="e.g. Fireball, Combustion Support"
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '8px',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>Gear Notes (optional)</label>
              <textarea
                value={gearNotes}
                onChange={e => setGearNotes(e.target.value)}
                placeholder="Describe your main gear or key affixes..."
                rows={3}
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '8px',
                  fontSize: '13px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              onClick={analyzeBuild}
              disabled={loading || !buildClass || !damageType}
              style={{
                width: '100%',
                padding: '12px',
                background: loading || !buildClass || !damageType ? '#2a2a3a' : 'linear-gradient(180deg, #4080ff 0%, #2060cc 100%)',
                border: 'none',
                borderRadius: '4px',
                color: loading || !buildClass || !damageType ? '#6b6b8a' : '#fff',
                fontWeight: '700',
                fontSize: '14px',
                cursor: loading || !buildClass || !damageType ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? '🔄 Analyzing...' : '🔍 Generate Migration Report'}
            </button>
          </div>

          {/* Report */}
          <div>
            {report ? (
              <div>
                <div style={{
                  background: '#12121a',
                  border: '1px solid #2a2a3a',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '16px',
                }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e8d5b0', marginBottom: '12px' }}>
                    📊 Migration Report
                  </h3>
                  <p style={{ fontSize: '13px', color: '#8a8aaa', lineHeight: '1.6', marginBottom: '16px' }}>
                    {report.metaRecommendation}
                  </p>

                  <ReportSection title="✅ Keep As-Is" color="#50c878" items={report.keepItems} />
                  <ReportSection title="⚠️ Needs Adjustment" color="#c8a96e" items={report.adjustItems} />
                  <ReportSection title="❌ Recommended Replacement" color="#e05050" items={report.replaceItems} />
                </div>

                {report.recommendedBuilds.length > 0 && (
                  <div style={{
                    background: '#12121a',
                    border: '1px solid #2a2a3a',
                    borderRadius: '8px',
                    padding: '20px',
                  }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#c8a96e', marginBottom: '12px' }}>
                      🔥 Recommended Builds This Season
                    </h3>
                    {report.recommendedBuilds.map(name => (
                      <div key={name} style={{
                        padding: '8px 12px',
                        background: '#0a0a12',
                        border: '1px solid #2a2a3a',
                        borderRadius: '4px',
                        marginBottom: '6px',
                        fontSize: '13px',
                        color: '#e8d5b0',
                      }}>
                        {name}
                      </div>
                    ))}
                    <a href="/copilot" style={{
                      display: 'block',
                      marginTop: '12px',
                      padding: '10px',
                      background: 'linear-gradient(180deg, #c8a96e 0%, #9a7a4a 100%)',
                      border: '1px solid #e8c98e',
                      borderRadius: '4px',
                      color: '#0a0a0f',
                      fontWeight: '700',
                      fontSize: '13px',
                      textAlign: 'center',
                      textDecoration: 'none',
                    }}>
                      🤖 Get More Recommendations with AI Copilot
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div style={{
                background: '#12121a',
                border: '1px solid #2a2a3a',
                borderRadius: '8px',
                padding: '40px',
                textAlign: 'center',
                color: '#6b6b8a',
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔄</div>
                <div style={{ fontSize: '14px' }}>Fill in the form on the left and click Generate Migration Report</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportSection({ title, color, items }: { title: string; color: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ fontSize: '12px', fontWeight: '700', color, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {title}
      </div>
      {items.map((item, i) => (
        <div key={i} style={{
          padding: '6px 10px',
          background: '#0a0a12',
          borderLeft: `2px solid ${color}40`,
          marginBottom: '4px',
          fontSize: '12px',
          color: '#8a8aaa',
        }}>
          {item}
        </div>
      ))}
    </div>
  );
}
