'use client';

import { useState } from 'react';
import { useBuildStore } from '@/lib/store/buildStore';

const GEAR_SLOTS = [
  { id: 'MainHand', label: 'Main Hand', icon: '⚔️' },
  { id: 'OffHand', label: 'Off Hand', icon: '🛡️' },
  { id: 'Helmet', label: 'Helmet', icon: '⛑️' },
  { id: 'Body', label: 'Body Armour', icon: '🥋' },
  { id: 'Gloves', label: 'Gloves', icon: '🧤' },
  { id: 'Boots', label: 'Boots', icon: '👢' },
  { id: 'Amulet', label: 'Amulet', icon: '📿' },
  { id: 'Ring1', label: 'Ring 1', icon: '💍' },
  { id: 'Ring2', label: 'Ring 2', icon: '💍' },
  { id: 'Belt', label: 'Belt', icon: '🔗' },
  { id: 'Flask1', label: 'Flask', icon: '🧪' },
];

export default function GearSlots() {
  const { gearSlots, updateGearSlot } = useBuildStore();
  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [newMod, setNewMod] = useState('');

  const addMod = (slotId: string) => {
    if (!newMod.trim()) return;
    const slot = gearSlots[slotId];
    updateGearSlot(slotId, { mods: [...slot.mods, newMod.trim()] });
    setNewMod('');
  };

  const removeMod = (slotId: string, modIndex: number) => {
    const slot = gearSlots[slotId];
    updateGearSlot(slotId, { mods: slot.mods.filter((_, i) => i !== modIndex) });
  };

  const getModColor = (mod: string) => {
    const lower = mod.toLowerCase();
    if (lower.includes('fire')) return '#e05020';
    if (lower.includes('cold')) return '#4080ff';
    if (lower.includes('lightning')) return '#ffe040';
    if (lower.includes('chaos')) return '#c040c0';
    if (lower.includes('life') || lower.includes('health')) return '#e05050';
    if (lower.includes('mana')) return '#4080ff';
    if (lower.includes('damage')) return '#c8a96e';
    if (lower.includes('speed')) return '#50c878';
    if (lower.includes('resist')) return '#80c0ff';
    return '#8a8aaa';
  };

  return (
    <div className="poe-card p-6" data-testid="equipment-panel">
      <div className="section-header mb-4">Equipment</div>
      
      <div className="grid grid-cols-1 gap-3">
        {GEAR_SLOTS.map(slotDef => {
          const slot = gearSlots[slotDef.id];
          const isEditing = editingSlot === slotDef.id;
          
          return (
            <div
              key={slotDef.id}
              className="rounded p-3 transition-all"
              style={{
                background: slot?.mods.length > 0 ? '#0a1a0a' : '#0a0a12',
                border: `1px solid ${slot?.mods.length > 0 ? '#3a5a3a' : '#2a2a3a'}`,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span>{slotDef.icon}</span>
                  <span className="text-sm font-medium" style={{ color: '#e8d5b0' }}>{slotDef.label}</span>
                  {slot?.mods.length > 0 && (
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{
                      background: '#1a3a1a', color: '#50c878', border: '1px solid #50c87840'
                    }}>
                      {slot.mods.length} mods
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setEditingSlot(isEditing ? null : slotDef.id)}
                  data-testid={`edit-${slotDef.id}`}
                  className="text-xs px-2 py-1 rounded transition-all"
                  style={{
                    color: isEditing ? '#c8a96e' : '#6b6b8a',
                    border: `1px solid ${isEditing ? '#c8a96e' : '#3a3a5a'}`,
                  }}
                >
                  {isEditing ? 'Done' : 'Edit'}
                </button>
              </div>

              {/* Item name */}
              {isEditing && (
                <input
                  type="text"
                  placeholder="Item name (optional)"
                  value={slot?.itemName || ''}
                  onChange={e => updateGearSlot(slotDef.id, { itemName: e.target.value })}
                  className="poe-input mb-2 text-sm"
                />
              )}

              {/* Mods list */}
              {slot?.mods.length > 0 && (
                <div className="space-y-1 mb-2">
                  {slot.mods.map((mod, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span style={{ color: getModColor(mod) }}>{mod}</span>
                      {isEditing && (
                        <button
                          onClick={() => removeMod(slotDef.id, idx)}
                          className="ml-2 text-red-500 hover:text-red-400"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Add mod input */}
              {isEditing && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. +50 to maximum Life"
                    data-testid={`mod-input-${slotDef.id}`}
                    value={newMod}
                    onChange={e => setNewMod(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addMod(slotDef.id)}
                    className="poe-input text-xs flex-1"
                  />
                  <button
                    onClick={() => addMod(slotDef.id)}
                    data-testid={`add-mod-${slotDef.id}`}
                    className="poe-btn text-xs px-3"
                  >
                    Add
                  </button>
                </div>
              )}

              {!isEditing && slot?.mods.length === 0 && (
                <div className="text-xs" style={{ color: '#3a3a5a' }}>No modifiers — click Edit to add</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
