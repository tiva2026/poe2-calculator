'use client';

import { DPSResult } from '@/lib/calculator/dps';

interface DPSDisplayProps {
  result: DPSResult;
}

export default function DPSDisplay({ result }: DPSDisplayProps) {
  const formatNum = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const damageTypes = [
    { label: 'Physical', value: result.physDPS, color: '#c8c8c8' },
    { label: 'Fire', value: result.fireDPS, color: '#e05020' },
    { label: 'Cold', value: result.coldDPS, color: '#4080ff' },
    { label: 'Lightning', value: result.lightningDPS, color: '#ffe040' },
  ];

  const totalForBar = Math.max(result.totalDPS, 1);

  return (
    <div className="poe-card p-6">
      {/* Total DPS */}
      <div className="text-center mb-6 pb-6" style={{ borderBottom: '1px solid #2a2a3a' }}>
        <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#6b6b8a' }}>
          Total DPS
        </div>
        <div className="dps-total glow-animation">
          {formatNum(result.totalDPS)}
        </div>
        <div className="text-sm mt-2" style={{ color: '#6b6b8a' }}>
          Avg Hit: <span style={{ color: '#c8a96e' }}>{formatNum(result.avgHit)}</span>
        </div>
      </div>

      {/* Damage Breakdown */}
      <div className="mb-6">
        <div className="section-header">Damage Breakdown</div>
        {damageTypes.map(type => (
          <div key={type.label} className="mb-3">
            <div className="flex justify-between text-sm mb-1">
              <span style={{ color: type.color }}>{type.label}</span>
              <span style={{ color: type.color }}>{formatNum(type.value)}</span>
            </div>
            <div className="h-1.5 rounded-full" style={{ background: '#1a1a2a' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(type.value / totalForBar) * 100}%`,
                  background: type.color,
                  opacity: 0.8,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Key Stats */}
      <div>
        <div className="section-header">Key Stats</div>
        <div className="space-y-1">
          <div className="stat-row">
            <span className="stat-label">Attack Speed</span>
            <span className="stat-value">{result.effectiveAttackSpeed}/s</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Crit Chance</span>
            <span className="stat-value">{result.effectiveCritChance}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Crit Hit Damage</span>
            <span className="stat-value">{result.critMultiplier}%</span>
          </div>
        </div>
      </div>

      {/* Breakdown Details */}
      <details className="mt-4">
        <summary className="cursor-pointer text-xs uppercase tracking-widest py-2" style={{ color: '#6b6b8a' }}>
          Show Calculation Details
        </summary>
        <div className="mt-3 space-y-1 text-xs" style={{ color: '#6b6b8a' }}>
          <div className="stat-row">
            <span>Base Phys Damage</span>
            <span style={{ color: '#c8c8c8' }}>{result.breakdown.basePhysDamage}</span>
          </div>
          <div className="stat-row">
            <span>Increased Phys %</span>
            <span style={{ color: '#c8c8c8' }}>+{result.breakdown.totalIncreasedPhys}%</span>
          </div>
          <div className="stat-row">
            <span>Base Fire Damage</span>
            <span style={{ color: '#e05020' }}>{result.breakdown.baseFireDamage}</span>
          </div>
          <div className="stat-row">
            <span>Increased Fire %</span>
            <span style={{ color: '#e05020' }}>+{result.breakdown.totalIncreasedFire}%</span>
          </div>
          <div className="stat-row">
            <span>Base Cold Damage</span>
            <span style={{ color: '#4080ff' }}>{result.breakdown.baseColdDamage}</span>
          </div>
          <div className="stat-row">
            <span>Base Lightning Damage</span>
            <span style={{ color: '#ffe040' }}>{result.breakdown.baseLightningDamage}</span>
          </div>
        </div>
      </details>
    </div>
  );
}
