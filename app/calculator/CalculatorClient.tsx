'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useBuildStore } from '@/lib/store/buildStore';
import { decodeBuildCode } from '@/lib/store/buildSerialization';
import type { DPSInput } from '@/lib/calculator/dps';
import { calculateDPS } from '@/lib/calculator/dps';
import { calculateBuild } from '@/lib/calculator/buildSimulator';
import DPSDisplay from '@/components/DPSDisplay';
import SkillGems from '@/components/SkillGems';
import GearSlots from '@/components/GearSlots';
import PassiveTree from '@/components/PassiveTree';
import DefenseCalculator from '@/components/DefenseCalculator';

const CLASSES = [
  { name: 'Warrior', icon: '⚔️', color: '#e05020' },
  { name: 'Ranger', icon: '🏹', color: '#50c878' },
  { name: 'Witch', icon: '🔮', color: '#c040c0' },
  { name: 'Duelist', icon: '🗡️', color: '#c8a96e' },
  { name: 'Templar', icon: '✝️', color: '#ffe040' },
  { name: 'Shadow', icon: '🌑', color: '#8a8aaa' },
  { name: 'Marauder', icon: '🪓', color: '#e05050' },
];

function getBuildCodeFromInput(input: string): string {
  try {
    return new URL(input).searchParams.get('build') || input;
  } catch {
    return input;
  }
}

function InputField({ label, field, min = 0, max = 10000, step = 1, suffix = '' }: {
  label: string;
  field: keyof DPSInput;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  const { dpsInput, updateDPSInput } = useBuildStore();

  return (
    <div className="flex items-center justify-between gap-3 py-2" style={{ borderBottom: '1px solid #1a1a2a' }}>
      <label className="text-sm flex-1" style={{ color: '#8a8aaa' }}>{label}</label>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={dpsInput[field] as number}
          onChange={e => updateDPSInput({ [field]: parseFloat(e.target.value) || 0 })}
          className="poe-input text-right"
          style={{ width: '104px', padding: '8px 10px', fontSize: '15px' }}
        />
        {suffix && <span className="text-xs w-6" style={{ color: '#6b6b8a' }}>{suffix}</span>}
      </div>
    </div>
  );
}

export default function CalculatorClient() {
  const searchParams = useSearchParams();
  const {
    buildName, setBuildName,
    characterClass, setCharacterClass,
    level, setLevel,
    dpsInput, updateDPSInput,
    defenseInput,
    allocatedPassives,
    gemSockets,
    gearSlots,
    serializeBuild, loadBuild,
    resetBuild,
  } = useBuildStore();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'dps');
  const [copied, setCopied] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [showImport, setShowImport] = useState(false);

  const buildSimulation = useMemo(() => calculateBuild({
    allocatedPassives,
    gearSlots,
    gemSockets,
    dpsInput,
    defenseInput,
  }), [allocatedPassives, defenseInput, dpsInput, gearSlots, gemSockets]);
  const dpsResult = useMemo(() => calculateDPS(buildSimulation.effectiveDPSInput), [buildSimulation.effectiveDPSInput]);

  const handleShare = () => {
    const code = serializeBuild();
    const url = `${window.location.origin}/calculator?build=${code}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleImport = () => {
    const data = decodeBuildCode(getBuildCodeFromInput(importCode));
    if (data) {
      loadBuild(data);
      setImportCode('');
      setShowImport(false);
    } else {
      alert('Invalid build code');
    }
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    const buildCode = searchParams.get('build');
    if (buildCode) {
      const data = decodeBuildCode(buildCode);
      if (data) {
        loadBuild(data);
      }
    }
  }, [loadBuild, searchParams]);

  const tabs = [
    { id: 'dps', label: 'DPS', icon: '⚔️' },
    { id: 'passives', label: 'Passives', icon: '🌳' },
    { id: 'gems', label: 'Gems', icon: '💎' },
    { id: 'gear', label: 'Gear', icon: '🛡️' },
    { id: 'defense', label: 'Defense', icon: '🔰' },
  ];

  const selectedClass = CLASSES.find(c => c.name === characterClass) || CLASSES[0];

  return (
    <div className="calculator-page poe-page" style={{ background: '#07070d', minHeight: '100vh' }}>
      {/* Top Bar */}
      <div style={{
        background: 'linear-gradient(180deg, #0e0e18 0%, #0a0a12 100%)',
        borderBottom: '1px solid #2a2a3a',
        padding: '12px 24px',
      }}>
        <div className="max-w-screen-2xl mx-auto flex flex-wrap items-center gap-3">
          {/* Build Name */}
          <input
            type="text"
            value={buildName}
            onChange={e => setBuildName(e.target.value)}
            className="poe-input font-semibold"
            style={{ width: '220px', color: '#c8a96e', fontSize: '16px' }}
            placeholder="Build Name"
          />

          {/* Class Selector */}
          <div className="flex items-center gap-2">
            <span style={{ fontSize: '18px' }}>{selectedClass.icon}</span>
            <select
              value={characterClass}
              onChange={e => setCharacterClass(e.target.value)}
              className="poe-input"
              style={{ width: '150px', fontSize: '15px' }}
            >
              {CLASSES.map(cls => (
                <option key={cls.name} value={cls.name}>{cls.name}</option>
              ))}
            </select>
          </div>

          {/* Level */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#6b6b8a' }}>Level</span>
            <input
              type="number"
              min={1}
              max={100}
              value={level}
              onChange={e => setLevel(parseInt(e.target.value) || 1)}
              className="poe-input text-center font-bold"
              style={{ width: '56px', color: '#c8a96e' }}
            />
          </div>

          <div className="flex-1" />

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowImport(!showImport)}
              className="poe-btn text-xs"
              style={{ padding: '9px 14px' }}
            >
              📥 Import
            </button>
            <button
              onClick={handleShare}
              className="poe-btn text-xs"
              style={{ padding: '9px 14px', color: copied ? '#50c878' : '#c8a96e' }}
            >
              {copied ? '✅ Copied!' : '🔗 Share'}
            </button>
            <button
              onClick={resetBuild}
              className="poe-btn text-xs"
              style={{ padding: '9px 14px', color: '#e05050', borderColor: '#3a2a2a' }}
            >
              🗑️ Reset
            </button>
          </div>
        </div>

        {/* Import Bar */}
        {showImport && (
          <div className="max-w-screen-2xl mx-auto mt-3 flex gap-2">
            <input
              type="text"
              placeholder="Paste build code here..."
              value={importCode}
              onChange={e => setImportCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleImport()}
              className="poe-input flex-1 text-sm"
            />
            <button onClick={handleImport} className="poe-btn poe-btn-primary text-sm" style={{ padding: '9px 18px' }}>
              Import
            </button>
            <button onClick={() => setShowImport(false)} className="poe-btn text-sm" style={{ padding: '9px 14px' }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div style={{
        background: '#0a0a12',
        borderBottom: '1px solid #2a2a3a',
        padding: '0 24px',
      }}>
        <div className="max-w-screen-2xl mx-auto flex overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              style={{
                padding: '14px 22px',
                fontSize: '15px',
                fontWeight: '600',
                textTransform: 'uppercase' as const,
                letterSpacing: '0.8px',
                cursor: 'pointer',
                color: activeTab === tab.id ? '#c8a96e' : '#6b6b8a',
                background: 'none',
                border: 'none',
                borderBottom: `2px solid ${activeTab === tab.id ? '#c8a96e' : 'transparent'}`,
                transition: 'all 0.2s',
                whiteSpace: 'nowrap' as const,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div
        className="calculator-content max-w-screen-2xl mx-auto"
        style={{ width: '100%', maxWidth: '1320px', margin: '0 auto', padding: '28px' }}
      >

        {/* DPS Tab - Two Column Layout */}
        {activeTab === 'dps' && (
          <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
            {/* Left: Input Panels */}
            <div className="flex-1 space-y-4 min-w-0">
              {/* Weapon Stats */}
              <div className="poe-card p-5">
                <div className="section-header">⚔️ Weapon Stats</div>
                <InputField label="Min Physical Damage" field="weaponDamageMin" max={5000} />
                <InputField label="Max Physical Damage" field="weaponDamageMax" max={5000} />
                <InputField label="Attack Speed" field="attackSpeed" min={0.1} max={10} step={0.01} suffix="/s" />
                <InputField label="Base Critical Strike Chance" field="baseCritChance" max={100} step={0.1} suffix="%" />
              </div>

              {/* Damage Modifiers */}
              <div className="poe-card p-5">
                <div className="section-header">📈 Damage Modifiers</div>
                <InputField label="% Increased Physical Damage" field="increasedPhysDamage" max={500} suffix="%" />
                <InputField label="% Increased Elemental Damage" field="increasedElemDamage" max={500} suffix="%" />
                <InputField label="% Increased Fire Damage" field="increasedFireDamage" max={500} suffix="%" />
                <InputField label="% Increased Cold Damage" field="increasedColdDamage" max={500} suffix="%" />
                <InputField label="% Increased Lightning Damage" field="increasedLightningDamage" max={500} suffix="%" />
                <InputField label="% Increased Attack Speed" field="increasedAttackSpeed" max={200} suffix="%" />
                <InputField label="% Increased Critical Strike Chance" field="increasedCritChance" max={500} suffix="%" />
                <InputField label="Critical Hit Damage" field="critMultiplier" min={100} max={1000} suffix="%" />
              </div>

              {/* Added Damage */}
              <div className="poe-card p-5">
                <div className="section-header">➕ Added Damage (Flat)</div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  <div>
                    <div className="text-xs font-bold mb-2 mt-1" style={{ color: '#c8c8c8' }}>⬜ Physical</div>
                    <InputField label="Min" field="addedPhysDamageMin" max={1000} />
                    <InputField label="Max" field="addedPhysDamageMax" max={1000} />
                  </div>
                  <div>
                    <div className="text-xs font-bold mb-2 mt-1" style={{ color: '#e05020' }}>🔥 Fire</div>
                    <InputField label="Min" field="addedFireDamageMin" max={1000} />
                    <InputField label="Max" field="addedFireDamageMax" max={1000} />
                  </div>
                  <div>
                    <div className="text-xs font-bold mb-2 mt-1" style={{ color: '#4080ff' }}>❄️ Cold</div>
                    <InputField label="Min" field="addedColdDamageMin" max={1000} />
                    <InputField label="Max" field="addedColdDamageMax" max={1000} />
                  </div>
                  <div>
                    <div className="text-xs font-bold mb-2 mt-1" style={{ color: '#ffe040' }}>⚡ Lightning</div>
                    <InputField label="Min" field="addedLightningDamageMin" max={1000} />
                    <InputField label="Max" field="addedLightningDamageMax" max={1000} />
                  </div>
                </div>
              </div>

              {/* Enemy Configuration */}
              <div className="poe-card p-5">
                <div className="section-header">💀 Enemy Configuration</div>
                <InputField label="Enemy Physical Resistance" field="enemyPhysResist" max={100} suffix="%" />
                <InputField label="Enemy Fire Resistance" field="enemyFireResist" max={100} suffix="%" />
                <InputField label="Enemy Cold Resistance" field="enemyColdResist" max={100} suffix="%" />
                <InputField label="Enemy Lightning Resistance" field="enemyLightningResist" max={100} suffix="%" />
                <InputField label="Skill Damage Effectiveness" field="skillDamageEffectiveness" min={0.1} max={5} step={0.01} />
              </div>
            </div>

            {/* Right: DPS Results (Sticky) */}
            <div style={{ width: '320px', flexShrink: 0, position: 'sticky', top: '80px' }}>
              <DPSDisplay result={dpsResult} />

              <div className="poe-card p-4 mt-4">
                <div className="section-header mb-3">🧮 Build Simulation</div>
                <div className="space-y-1 text-xs" style={{ color: '#6b6b8a' }}>
                  <div className="stat-row">
                    <span className="stat-label">Active Skill</span>
                    <span className="stat-value">{buildSimulation.activeSkill?.name || 'None'}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Passive Nodes</span>
                    <span className="stat-value">{allocatedPassives.length}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Gear Mods</span>
                    <span className="stat-value">{Object.values(gearSlots).reduce((total, slot) => total + slot.mods.length, 0)}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">More Multipliers</span>
                    <span className="stat-value">{buildSimulation.effectiveDPSInput.moreDamage.length}</span>
                  </div>
                </div>
              </div>

              {/* Tips Card */}
              <div className="poe-card p-4 mt-4">
                <div className="section-header mb-3">💡 Calculation Tips</div>
                <ul className="space-y-2">
                  {[
                    'Default Critical Hit Damage is 200% total damage',
                    'Max resistance cap is 75% (can be raised)',
                    'Skill Effectiveness multiplies weapon damage',
                    '"More" multipliers stack multiplicatively',
                    'Check Passives tab for additional stat bonuses',
                  ].map((tip, i) => (
                    <li key={i} className="flex gap-2 text-xs" style={{ color: '#6b6b8a' }}>
                      <span style={{ color: '#c8a96e', flexShrink: 0 }}>•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quick Presets */}
              <div className="poe-card p-4 mt-4">
                <div className="section-header mb-3">⚡ Quick Presets</div>
                <div className="space-y-2">
                  {[
                    { name: 'Starter Weapon', min: 15, max: 30, speed: 1.4, crit: 5 },
                    { name: 'Mid-Game Weapon', min: 80, max: 150, speed: 1.6, crit: 7 },
                    { name: 'End-Game Weapon', min: 200, max: 380, speed: 1.8, crit: 9 },
                  ].map(preset => (
                    <button
                      key={preset.name}
                      onClick={() => updateDPSInput({
                        weaponDamageMin: preset.min,
                        weaponDamageMax: preset.max,
                        attackSpeed: preset.speed,
                        baseCritChance: preset.crit,
                      })}
                      className="w-full text-left text-xs px-3 py-2 rounded transition-all"
                      style={{
                        background: '#0a0a12',
                        border: '1px solid #2a2a3a',
                        color: '#8a8aaa',
                      }}
                      onMouseEnter={e => {
                        (e.target as HTMLElement).style.borderColor = '#c8a96e';
                        (e.target as HTMLElement).style.color = '#c8a96e';
                      }}
                      onMouseLeave={e => {
                        (e.target as HTMLElement).style.borderColor = '#2a2a3a';
                        (e.target as HTMLElement).style.color = '#8a8aaa';
                      }}
                    >
                      {preset.name} ({preset.min}-{preset.max} dmg)
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Passives Tab */}
        {activeTab === 'passives' && (
          <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
            <div className="flex-1 min-w-0">
              <PassiveTree />
            </div>
            <div style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '80px' }}>
              <div className="poe-card p-4">
                <div className="section-header mb-3">📊 Passive Stats Summary</div>
                <p className="text-xs" style={{ color: '#6b6b8a' }}>
                  Allocate passive nodes on the tree to see your total stat bonuses here.
                </p>
                <div className="mt-3 space-y-1">
                  <div className="stat-row">
                    <span className="stat-label">Total Nodes</span>
                    <span className="stat-value">120 max</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Node Types</span>
                    <span className="stat-value">Normal / Notable / Keystone</span>
                  </div>
                </div>
              </div>
              <div className="poe-card p-4 mt-4">
                <div className="section-header mb-3">🗺️ Navigation</div>
                <ul className="space-y-1 text-xs" style={{ color: '#6b6b8a' }}>
                  <li>• <span style={{ color: '#c8a96e' }}>Scroll</span> to zoom in/out</li>
                  <li>• <span style={{ color: '#c8a96e' }}>Drag</span> to pan the tree</li>
                  <li>• <span style={{ color: '#c8a96e' }}>Click</span> nodes to allocate</li>
                  <li>• Gold nodes = allocated</li>
                  <li>• Large nodes = Notables</li>
                  <li>• Largest nodes = Keystones</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Gems Tab */}
        {activeTab === 'gems' && (
          <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
            <div className="flex-1 min-w-0">
              <SkillGems />
            </div>
            <div style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '80px' }}>
              <div className="poe-card p-4">
                <div className="section-header mb-3">💎 Gem System Guide</div>
                <ul className="space-y-2 text-xs" style={{ color: '#6b6b8a' }}>
                  <li>• Each skill has <span style={{ color: '#c8a96e' }}>6 sockets</span> for support gems</li>
                  <li>• Higher gem level = more damage/effect</li>
                  <li>• Quality % adds bonus effects</li>
                  <li>• Support gems modify the active skill</li>
                  <li>• Some supports require specific tags</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Gear Tab */}
        {activeTab === 'gear' && (
          <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
            <div className="flex-1 min-w-0">
              <GearSlots />
            </div>
            <div style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '80px' }}>
              <div className="poe-card p-4">
                <div className="section-header mb-3">🛡️ Gear Guide</div>
                <ul className="space-y-2 text-xs" style={{ color: '#6b6b8a' }}>
                  <li>• Click <span style={{ color: '#c8a96e' }}>Edit</span> on any slot to add modifiers</li>
                  <li>• Type modifiers exactly as they appear in-game</li>
                  <li>• Examples: &quot;+50 to maximum Life&quot;</li>
                  <li>• &quot;30% increased Fire Damage&quot;</li>
                  <li>• &quot;+15% to Fire Resistance&quot;</li>
                </ul>
              </div>
              <div className="poe-card p-4 mt-4">
                <div className="section-header mb-3">🎨 Modifier Colors</div>
                <div className="space-y-1 text-xs">
                  {[
                    { color: '#e05020', label: 'Fire damage/resistance' },
                    { color: '#4080ff', label: 'Cold damage/resistance' },
                    { color: '#ffe040', label: 'Lightning damage/resistance' },
                    { color: '#c040c0', label: 'Chaos damage/resistance' },
                    { color: '#e05050', label: 'Life/Health modifiers' },
                    { color: '#c8a96e', label: 'Damage modifiers' },
                    { color: '#50c878', label: 'Speed modifiers' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                      <span style={{ color: '#6b6b8a' }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Defense Tab */}
        {activeTab === 'defense' && (
          <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
            <div className="flex-1 min-w-0">
              <DefenseCalculator defenseInput={buildSimulation.effectiveDefenseInput} />
            </div>
            <div style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '80px' }}>
              <div className="poe-card p-4">
                <div className="section-header mb-3">🔰 Defense Guide</div>
                <ul className="space-y-2 text-xs" style={{ color: '#6b6b8a' }}>
                  <li>• <span style={{ color: '#c8a96e' }}>Effective HP</span> = Life + ES + Ward</li>
                  <li>• Armor reduces physical damage taken</li>
                  <li>• Evasion gives chance to dodge attacks</li>
                  <li>• Max resistance cap is 75%</li>
                  <li>• Block chance caps at 75%</li>
                  <li>• Dodge chance caps at 75%</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
