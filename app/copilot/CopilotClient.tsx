'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CopilotOutput, CopilotBuildResult } from '@/lib/copilot/rule-engine';

const CLASSES = [
  'Martial Artist',
  'Spirit Walker',
  'Gemling Legionnaire',
  'Deadeye',
  'Oracle',
  'Stormweaver',
  'Blood Mage',
  'Infernalist',
  'Disciple of Varashta',
  'Titan',
];
const DAMAGE_TYPES = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
const DEFENSE_TYPES = ['Life', 'ES', 'MoM', 'Evasion'];
const DIFFICULTIES = [
  { value: 'casual', label: 'Casual (Beginner-friendly)' },
  { value: 'advanced', label: 'Advanced (Challenging)' },
  { value: 'hardcore', label: 'Hardcore (High difficulty)' },
];

const EXAMPLE_QUERIES = [
  'Melee physical with high defense',
  'Witch build for endgame content',
  'Easy beginner summoner build',
  'High burst bow ranger for fast mapping',
  'Cold spell caster that freezes enemies',
];

const DIFFICULTY_STARS: Record<number, string> = {
  1: '★☆☆☆☆',
  2: '★★☆☆☆',
  3: '★★★☆☆',
  4: '★★★★☆',
  5: '★★★★★',
};

const DAMAGE_COLORS: Record<string, string> = {
  Physical: '#c8a96e',
  Fire: '#e05020',
  Cold: '#4080ff',
  Lightning: '#ffe040',
  Chaos: '#c040c0',
};

const META_TIER_COLORS: Record<string, string> = {
  S: '#ffe040',
  A: '#50c878',
  B: '#4080ff',
  C: '#8a8aaa',
};

export default function CopilotClient() {
  const [description, setDescription] = useState('');
  const [preferredClass, setPreferredClass] = useState('');
  const [preferredDamage, setPreferredDamage] = useState('');
  const [preferredDefense, setPreferredDefense] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CopilotOutput | null>(null);
  const [error, setError] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please describe the build style you want to play');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/copilot/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          preferredClass: preferredClass || undefined,
          preferredDamage: preferredDamage || undefined,
          preferredDefense: preferredDefense || undefined,
          difficulty: difficulty || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Request failed');
      }

      const data = await res.json() as CopilotOutput;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recommendation engine error, please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
      {/* Header */}
      <div className="px-4 py-12 text-center" style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(200,169,110,0.1) 0%, transparent 70%)',
        borderBottom: '1px solid #2a2a3a',
      }}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-4" style={{
          background: 'rgba(200,169,110,0.1)',
          border: '1px solid rgba(200,169,110,0.3)',
          color: '#c8a96e',
        }}>
          🤖 AI Build Copilot — Rule Engine Powered
        </div>
        <h1 className="text-4xl font-bold mb-3" style={{ color: '#e8d5b0' }}>
          AI Build <span style={{ color: '#c8a96e' }}>Copilot</span>
        </h1>
        <p style={{ color: '#8a8aaa', fontSize: '16px', maxWidth: '560px', margin: '0 auto' }}>
          Describe your playstyle and the rule engine will match 3 starter build templates with key passive nodes, core skills, gear keywords, and leveling paths.
        </p>
      </div>

      <div style={{ width: '100%', maxWidth: '1180px', margin: '0 auto', padding: '48px 32px 72px' }}>
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="mb-10">
          <div style={{
            background: '#12121a',
            border: '1px solid #2a2a3a',
            borderRadius: '14px',
            padding: '32px',
            boxShadow: '0 18px 42px rgba(0,0,0,0.22)',
          }}>
            {/* Main input */}
            <label style={{ display: 'block', color: '#c8a96e', fontSize: '16px', fontWeight: '800', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Describe Your Build Style
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. Melee physical with high defense, or: Witch build for endgame content"
              rows={3}
              style={{
                width: '100%',
                background: '#0a0a12',
                border: '1px solid #3a3a5a',
                borderRadius: '8px',
                color: '#e8d5b0',
                padding: '16px',
                fontSize: '18px',
                lineHeight: 1.55,
                resize: 'vertical',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />

            {/* Example queries */}
            <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {EXAMPLE_QUERIES.map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setDescription(q)}
                  style={{
                    fontSize: '14px',
                    padding: '7px 12px',
                    borderRadius: '6px',
                    background: '#1a1a2a',
                    border: '1px solid #3a3a5a',
                    color: '#8a8aaa',
                    cursor: 'pointer',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Advanced filters toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              style={{
                marginTop: '16px',
                fontSize: '15px',
                color: '#c8a96e',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {showAdvanced ? '▲ Hide Advanced Filters' : '▼ Show Advanced Filters (optional)'}
            </button>

            {showAdvanced && (
              <div style={{
                marginTop: '16px',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '16px',
              }}>
                {/* Class */}
                <div>
                  <label style={{ display: 'block', color: '#8a8aaa', fontSize: '14px', marginBottom: '8px' }}>Preferred Class</label>
                  <select
                    value={preferredClass}
                    onChange={e => setPreferredClass(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0a0a12',
                      border: '1px solid #3a3a5a',
                      borderRadius: '7px',
                      color: '#e8d5b0',
                      padding: '10px',
                      fontSize: '15px',
                    }}
                  >
                    <option value="">Any class</option>
                    {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Damage */}
                <div>
                  <label style={{ display: 'block', color: '#8a8aaa', fontSize: '14px', marginBottom: '8px' }}>Preferred Damage Type</label>
                  <select
                    value={preferredDamage}
                    onChange={e => setPreferredDamage(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0a0a12',
                      border: '1px solid #3a3a5a',
                      borderRadius: '7px',
                      color: '#e8d5b0',
                      padding: '10px',
                      fontSize: '15px',
                    }}
                  >
                    <option value="">Any damage type</option>
                    {DAMAGE_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* Defense */}
                <div>
                  <label style={{ display: 'block', color: '#8a8aaa', fontSize: '14px', marginBottom: '8px' }}>Preferred Defense Type</label>
                  <select
                    value={preferredDefense}
                    onChange={e => setPreferredDefense(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0a0a12',
                      border: '1px solid #3a3a5a',
                      borderRadius: '7px',
                      color: '#e8d5b0',
                      padding: '10px',
                      fontSize: '15px',
                    }}
                  >
                    <option value="">Any defense type</option>
                    {DEFENSE_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* Difficulty */}
                <div>
                  <label style={{ display: 'block', color: '#8a8aaa', fontSize: '14px', marginBottom: '8px' }}>Difficulty Preference</label>
                  <select
                    value={difficulty}
                    onChange={e => setDifficulty(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#0a0a12',
                      border: '1px solid #3a3a5a',
                      borderRadius: '7px',
                      color: '#e8d5b0',
                      padding: '10px',
                      fontSize: '15px',
                    }}
                  >
                    <option value="">Any difficulty</option>
                    {DIFFICULTIES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
              </div>
            )}

            {error && (
              <div style={{ marginTop: '12px', color: '#e05050', fontSize: '13px' }}>
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '20px',
                width: '100%',
                padding: '14px',
                background: loading ? '#3a3a5a' : 'linear-gradient(180deg, #c8a96e 0%, #9a7a4a 100%)',
                border: '1px solid #e8c98e',
                borderRadius: '4px',
                color: '#0a0a0f',
                fontWeight: '700',
                fontSize: '18px',
                cursor: loading ? 'not-allowed' : 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              {loading ? '🤖 Analyzing...' : '🚀 Get Build Recommendations'}
            </button>
          </div>
        </form>

        {/* Results */}
        {result && (
          <div>
            {/* Season info + input summary */}
            <div style={{
              background: '#12121a',
              border: '1px solid #2a2a3a',
              borderRadius: '6px',
              padding: '16px',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
            }}>
              <div style={{ color: '#8a8aaa', fontSize: '13px' }}>
                🤖 {result.inputSummary}
              </div>
              <div style={{ fontSize: '12px', color: '#6b6b8a' }}>
                📅 {result.seasonInfo.name} · v{result.seasonInfo.patchVersion}
              </div>
            </div>

            {/* Build cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
              {result.builds.map((build, idx) => (
                <BuildCard key={build.id} build={build} rank={idx + 1} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BuildCard({ build, rank }: { build: CopilotBuildResult; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const damageColor = DAMAGE_COLORS[build.damageType] ?? '#c8a96e';

  return (
    <div style={{
      background: '#12121a',
      border: `1px solid ${rank === 1 ? '#c8a96e40' : '#2a2a3a'}`,
      borderRadius: '8px',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Top accent */}
      <div style={{
        height: '3px',
        background: `linear-gradient(90deg, ${damageColor}80, ${damageColor}20)`,
      }} />

      {/* Rank badge */}
      {rank === 1 && (
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          fontSize: '10px',
          padding: '2px 8px',
          borderRadius: '3px',
          background: 'rgba(200,169,110,0.15)',
          border: '1px solid rgba(200,169,110,0.4)',
          color: '#c8a96e',
          fontWeight: '700',
        }}>
          ⭐ Best Match
        </div>
      )}

      <div style={{ padding: '16px' }}>
        {/* Header */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#e8d5b0', marginBottom: '4px' }}>
            {build.name}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#8a8aaa' }}>{build.class}</span>
            {build.ascendancy && (
              <span style={{ fontSize: '11px', color: '#6b6b8a' }}>/ {build.ascendancy}</span>
            )}
            {build.metaTier && (
              <span style={{
                fontSize: '10px',
                padding: '1px 6px',
                borderRadius: '3px',
                background: `${META_TIER_COLORS[build.metaTier]}20`,
                border: `1px solid ${META_TIER_COLORS[build.metaTier]}50`,
                color: META_TIER_COLORS[build.metaTier],
                fontWeight: '700',
              }}>
                {build.metaTier} Confidence
              </span>
            )}
          </div>
        </div>

        {/* Tags */}
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span style={{
            fontSize: '10px',
            padding: '2px 7px',
            borderRadius: '3px',
            background: `${damageColor}15`,
            border: `1px solid ${damageColor}40`,
            color: damageColor,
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
          <span style={{
            fontSize: '10px',
            padding: '2px 7px',
            borderRadius: '3px',
            background: '#1a1a2a',
            border: '1px solid #3a3a5a',
            color: '#8a8aaa',
          }}>
            {DIFFICULTY_STARS[build.difficulty]}
          </span>
        </div>

        {/* Why this build */}
        <div style={{
          background: '#0a0a12',
          border: '1px solid #2a2a3a',
          borderRadius: '4px',
          padding: '10px',
          marginBottom: '12px',
          fontSize: '12px',
          color: '#8a8aaa',
          lineHeight: '1.6',
        }}>
          💡 {build.whyThisBuild}
        </div>

        {/* Core Skills */}
        <div style={{ marginBottom: '10px' }}>
          <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Core Skills</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {build.coreSkills.slice(0, 4).map(skill => (
              <span key={skill} style={{
                fontSize: '11px',
                padding: '2px 7px',
                borderRadius: '3px',
                background: '#1a1a2a',
                border: '1px solid #3a3a5a',
                color: '#c8a96e',
              }}>
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Expandable details */}
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            width: '100%',
            padding: '8px',
            background: '#1a1a2a',
            border: '1px solid #3a3a5a',
            borderRadius: '4px',
            color: '#8a8aaa',
            fontSize: '12px',
            cursor: 'pointer',
            marginBottom: expanded ? '12px' : '0',
          }}
        >
          {expanded ? '▲ Hide Details' : '▼ View Passive Nodes / Gear / Leveling Path'}
        </button>

        {expanded && (
          <div>
            {/* Key Nodes */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Key Passive Nodes</div>
              <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
                {build.keyNodes.map(node => (
                  <li key={node} style={{ fontSize: '12px', color: '#8a8aaa', marginBottom: '2px' }}>{node}</li>
                ))}
              </ul>
            </div>

            {/* Gear Keywords */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Gear Keywords</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {build.gearKeywords.map(kw => (
                  <span key={kw} style={{
                    fontSize: '10px',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    background: '#1a1a2a',
                    border: '1px solid #3a3a5a',
                    color: '#8a8aaa',
                  }}>
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Leveling Path */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#6b6b8a', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Leveling Path</div>
              {build.levelingPath.map((step, i) => (
                <div key={i} style={{
                  fontSize: '11px',
                  color: '#8a8aaa',
                  padding: '6px 8px',
                  background: '#0a0a12',
                  borderLeft: '2px solid #c8a96e40',
                  marginBottom: '4px',
                  lineHeight: '1.5',
                }}>
                  {step}
                </div>
              ))}
            </div>

            {/* poe2db link */}
            {build.poe2dbLink && (
              <a
                href={build.poe2dbLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  color: '#4080ff',
                  textDecoration: 'none',
                }}
              >
                🔗 poe2db.tw Skill Details ↗
              </a>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <Link
            href={`/builds/${build.id}`}
            style={{
              flex: 1,
              display: 'block',
              textAlign: 'center',
              padding: '8px',
              background: 'linear-gradient(180deg, #c8a96e 0%, #9a7a4a 100%)',
              border: '1px solid #e8c98e',
              borderRadius: '4px',
              color: '#0a0a0f',
              fontSize: '12px',
              fontWeight: '700',
              textDecoration: 'none',
            }}
          >
            View Build Details
          </Link>
        </div>
      </div>
    </div>
  );
}
