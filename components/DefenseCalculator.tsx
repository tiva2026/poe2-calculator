'use client';

import { useMemo } from 'react';
import { useBuildStore } from '@/lib/store/buildStore';
import type { DefenseInput } from '@/lib/calculator/defense';
import { calculateDefense } from '@/lib/calculator/defense';

function InputRow({ label, field, min = 0, max = 10000, step = 1 }: {
  label: string;
  field: keyof DefenseInput;
  min?: number;
  max?: number;
  step?: number;
}) {
  const { defenseInput, updateDefenseInput } = useBuildStore();

  return (
    <div className="flex items-center justify-between gap-3 py-1.5" style={{ borderBottom: '1px solid #1a1a2a' }}>
      <label className="text-sm flex-1" style={{ color: '#8a8aaa' }}>{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={defenseInput[field] as number}
        onChange={e => updateDefenseInput({ [field]: parseFloat(e.target.value) || 0 })}
        className="poe-input text-right"
        style={{ width: '80px', padding: '3px 8px', fontSize: '13px' }}
      />
    </div>
  );
}

function ResistBar({ label, value, max = 75, color }: {
  label: string;
  value: number;
  max?: number;
  color: string;
}) {
  return (
    <div className="mb-3">
    <div className="flex justify-between text-sm mb-1">
      <span style={{ color }}>{label}</span>
      <span style={{ color: value >= 75 ? '#50c878' : value >= 50 ? '#c8a96e' : '#e05050' }}>
        {value}% / {max}%
      </span>
    </div>
    <div className="h-2 rounded-full" style={{ background: '#1a1a2a' }}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${Math.min((value / max) * 100, 100)}%`,
          background: color,
          opacity: 0.7,
        }}
      />
    </div>
  </div>
  );
}

interface DefenseCalculatorProps {
  defenseInput?: DefenseInput;
}

export default function DefenseCalculator({ defenseInput: simulatedDefenseInput }: DefenseCalculatorProps) {
  const { defenseInput } = useBuildStore();
  const resultInput = simulatedDefenseInput || defenseInput;
  const result = useMemo(() => calculateDefense(resultInput), [resultInput]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Inputs */}
      <div className="poe-card p-6">
        <div className="section-header mb-4">Defense Configuration</div>
        
        <div className="mb-4">
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#c8a96e' }}>Attributes</div>
          <InputRow label="Strength (+2 Life each)" field="strength" max={1000} />
          <InputRow label="Dexterity (Accuracy only)" field="dexterity" max={1000} />
          <InputRow label="Intelligence (Mana only)" field="intelligence" max={1000} />
        </div>

        <div className="mb-4">
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#c8a96e' }}>Life & Energy Shield</div>
          <InputRow label="Base Life" field="baseLife" max={5000} />
          <InputRow label="Flat Life (from gear)" field="flatLife" max={2000} />
          <InputRow label="% Increased Life" field="increasedLife" max={300} />
          <InputRow label="Base Energy Shield" field="baseEnergyShield" max={5000} />
          <InputRow label="% Increased ES" field="increasedES" max={300} />
          <InputRow label="Ward" field="ward" max={2000} />
        </div>

        <div className="mb-4">
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#c8a96e' }}>Armour & Evasion</div>
          <InputRow label="Base Armour" field="baseArmour" max={50000} />
          <InputRow label="% Increased Armour" field="increasedArmour" max={500} />
          <InputRow label="Base Evasion" field="baseEvasion" max={50000} />
          <InputRow label="% Increased Evasion" field="increasedEvasion" max={500} />
        </div>

        <div className="mb-4">
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#c8a96e' }}>Resistances</div>
          <InputRow label="Fire Resistance %" field="fireResist" min={-60} max={90} />
          <InputRow label="Cold Resistance %" field="coldResist" min={-60} max={90} />
          <InputRow label="Lightning Resistance %" field="lightningResist" min={-60} max={90} />
          <InputRow label="Chaos Resistance %" field="chaosResist" min={-60} max={90} />
        </div>

        <div>
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#c8a96e' }}>Block</div>
          <InputRow label="Block Chance %" field="blockChance" max={75} />
          <InputRow label="Spell Block %" field="spellBlockChance" max={75} />
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {/* HP Pool */}
        <div className="poe-card p-6">
          <div className="section-header mb-4">HP Pool</div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold" style={{ color: '#e05050' }}>{result.totalLife.toLocaleString()}</div>
              <div className="text-xs mt-1" style={{ color: '#6b6b8a' }}>Life</div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: '#4080ff' }}>{result.totalEnergyShield.toLocaleString()}</div>
              <div className="text-xs mt-1" style={{ color: '#6b6b8a' }}>Energy Shield</div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: '#8080ff' }}>{result.totalWard.toLocaleString()}</div>
              <div className="text-xs mt-1" style={{ color: '#6b6b8a' }}>Ward</div>
            </div>
          </div>
        </div>

        {/* Resistances */}
        <div className="poe-card p-6">
          <div className="section-header mb-4">Resistances</div>
          <ResistBar label="🔥 Fire" value={result.effectiveFireResist} color="#e05020" />
          <ResistBar label="❄️ Cold" value={result.effectiveColdResist} color="#4080ff" />
          <ResistBar label="⚡ Lightning" value={result.effectiveLightningResist} color="#ffe040" />
          <ResistBar label="☠️ Chaos" value={result.effectiveChaosResist} color="#c040c0" />
        </div>

        {/* Physical Defense */}
        <div className="poe-card p-6">
          <div className="section-header mb-4">Physical Defense</div>
          <div className="space-y-1">
            <div className="stat-row">
              <span className="stat-label">Total Armour</span>
              <span className="stat-value">{result.totalArmour.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Phys Reduction (vs 1000 dmg)</span>
              <span className="stat-value">{result.physReductionVs1000}%</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Total Evasion</span>
              <span className="stat-value">{result.totalEvasion.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Evasion Chance (vs 1000 acc)</span>
              <span className="stat-value">{result.evasionChance}%</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Block Chance</span>
              <span className="stat-value">{result.blockChance}%</span>
            </div>
          </div>
        </div>

        {/* EHP */}
        <div className="poe-card p-6">
          <div className="section-header mb-4">Effective HP (EHP)</div>
          <div className="space-y-1">
            <div className="stat-row">
              <span className="stat-label">vs Physical</span>
              <span className="stat-value">{result.ehpVsPhys.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label" style={{ color: '#e05020' }}>vs Fire</span>
              <span className="stat-value">{result.ehpVsFire.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label" style={{ color: '#4080ff' }}>vs Cold</span>
              <span className="stat-value">{result.ehpVsCold.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label" style={{ color: '#ffe040' }}>vs Lightning</span>
              <span className="stat-value">{result.ehpVsLightning.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
