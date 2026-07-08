'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useBuildStore } from '@/lib/store/buildStore';
import skillsData from '@/lib/data/skills.json';

interface SkillGemDefinition {
  id: string;
  name: string;
  type: 'Active' | 'Support';
  tags?: string[];
  description?: string;
  effect?: string;
}

const skills = skillsData as SkillGemDefinition[];
const activeSkills = skills.filter((skill) => skill.type === 'Active');
const supportSkills = skills.filter((skill) => skill.type === 'Support');

const getSkillById = (id: string | null) => {
  if (!id) return null;
  return skills.find((skill) => skill.id === id) || null;
};

const getTagColor = (tag: string) => {
  const colors: Record<string, string> = {
    Fire: '#e05020', Cold: '#4080ff', Lightning: '#ffe040',
    Chaos: '#c040c0', Physical: '#c8c8c8', Spell: '#8080ff',
    Attack: '#c8a96e', Minion: '#50c878', AoE: '#ff8040',
  };
  return colors[tag] || '#6b6b8a';
};

const getSkillSummary = (skill: SkillGemDefinition, selectingType: 'skill' | 'support') => {
  if (selectingType === 'support') return skill.effect || '';

  const description = skill.description || '';
  return description.length > 90 ? `${description.slice(0, 90)}...` : description;
};

export default function SkillGems() {
  const { gemSockets, updateGemSocket } = useBuildStore();
  const [selectedSocket, setSelectedSocket] = useState<number | null>(null);
  const [selectingType, setSelectingType] = useState<'skill' | 'support' | null>(null);
  const [supportIndex, setSupportIndex] = useState<number>(0);

  const openSkillSelect = (socketIndex: number) => {
    setSelectedSocket(socketIndex);
    setSelectingType('skill');
  };

  const openSupportSelect = (socketIndex: number, supIndex: number) => {
    setSelectedSocket(socketIndex);
    setSupportIndex(supIndex);
    setSelectingType('support');
  };

  const selectSkill = (skillId: string) => {
    if (selectedSocket === null) return;
    updateGemSocket(selectedSocket, { skillId });
    setSelectingType(null);
  };

  const selectSupport = (skillId: string) => {
    if (selectedSocket === null) return;
    const socket = gemSockets[selectedSocket];
    const newSupports = [...socket.supportIds];
    newSupports[supportIndex] = skillId;
    updateGemSocket(selectedSocket, { supportIds: newSupports });
    setSelectingType(null);
  };

  return (
    <div className="poe-card p-6">
      <div className="section-header mb-4">Skill Gem Setup</div>
      
      <div className="space-y-4">
        {gemSockets.map((socket, socketIdx) => {
          const skill = getSkillById(socket.skillId);
          return (
            <div key={socketIdx} className="p-4 rounded" style={{ background: '#0a0a12', border: '1px solid #2a2a3a' }}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs" style={{ color: '#6b6b8a' }}>Socket {socketIdx + 1}</span>
                {/* Gem level */}
                <div className="flex items-center gap-1">
                  <span className="text-xs" style={{ color: '#6b6b8a' }}>Lv</span>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={socket.level}
                    onChange={e => updateGemSocket(socketIdx, { level: parseInt(e.target.value) || 1 })}
                    className="poe-input text-center"
                    style={{ width: '48px', padding: '2px 4px', fontSize: '12px' }}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs" style={{ color: '#6b6b8a' }}>Q</span>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={socket.quality}
                    onChange={e => updateGemSocket(socketIdx, { quality: parseInt(e.target.value) || 0 })}
                    className="poe-input text-center"
                    style={{ width: '48px', padding: '2px 4px', fontSize: '12px' }}
                  />
                  <span className="text-xs" style={{ color: '#6b6b8a' }}>%</span>
                </div>
              </div>

              {/* Main skill slot */}
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={() => openSkillSelect(socketIdx)}
                  data-testid={`socket-${socketIdx}-active`}
                  className="flex-1 p-3 rounded text-left transition-all"
                  style={{
                    background: skill ? '#1a1a0a' : '#0a0a12',
                    border: `2px solid ${skill ? '#c8a96e' : '#3a3a5a'}`,
                    color: skill ? '#e8d5b0' : '#4a4a6a',
                  }}
                >
                  {skill ? (
                    <div>
                      <div className="font-medium text-sm">{skill.name}</div>
                      <div className="flex gap-1 mt-1">
                        {skill.tags?.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs px-1.5 py-0.5 rounded" style={{
                            background: '#1a1a2a', color: getTagColor(tag), border: `1px solid ${getTagColor(tag)}40`
                          }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm">+ Add Active Skill</span>
                  )}
                </button>
              </div>

              {/* Support gem slots */}
              <div className="grid grid-cols-5 gap-2">
                {socket.supportIds.map((supId, supIdx) => {
                  const sup = getSkillById(supId);
                  return (
                    <button
                      key={supIdx}
                      onClick={() => openSupportSelect(socketIdx, supIdx)}
                      data-testid={`socket-${socketIdx}-support-${supIdx}`}
                      className="p-2 rounded text-center transition-all"
                      style={{
                        background: sup ? '#0a1a0a' : '#0a0a12',
                        border: `1px solid ${sup ? '#50c878' : '#2a2a3a'}`,
                        minHeight: '52px',
                      }}
                    >
                      {sup ? (
                        <div className="text-xs" style={{ color: '#50c878' }}>
                          {sup.name.split(' ').slice(0, 2).join(' ')}
                        </div>
                      ) : (
                        <div className="text-xs" style={{ color: '#3a3a5a' }}>+</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Skill Selection Modal - rendered via Portal to avoid overflow issues */}
      {selectingType && typeof document !== 'undefined' && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setSelectingType(null); }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div style={{
            background: 'linear-gradient(135deg, #12121a 0%, #0e0e16 100%)',
            border: '1px solid #2a2a3a',
            borderRadius: '4px',
            padding: '24px',
            width: '100%',
            maxWidth: '520px',
            maxHeight: '80vh',
            overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontWeight: 'bold', color: '#c8a96e', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {selectingType === 'skill' ? '⚔️ Select Active Skill' : '💎 Select Support Gem'}
              </h3>
              <button
                onClick={() => setSelectingType(null)}
                style={{ color: '#6b6b8a', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', lineHeight: 1 }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(selectingType === 'skill' ? activeSkills : supportSkills).map((skill) => (
                <button
                  key={skill.id}
                  onClick={() => selectingType === 'skill' ? selectSkill(skill.id) : selectSupport(skill.id)}
                  data-testid={`${selectingType}-option-${skill.id}`}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '4px',
                    textAlign: 'left',
                    background: '#0a0a12',
                    border: '1px solid #2a2a3a',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#c8a96e')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#2a2a3a')}
                >
                  <div style={{ fontWeight: '600', fontSize: '13px', color: '#e8d5b0' }}>{skill.name}</div>
                  <div style={{ fontSize: '11px', marginTop: '4px', color: '#6b6b8a' }}>
                    {getSkillSummary(skill, selectingType)}
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '6px', flexWrap: 'wrap' }}>
                    {skill.tags?.slice(0, 4).map((tag) => (
                      <span key={tag} style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '3px',
                        background: '#1a1a2a',
                        color: getTagColor(tag),
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
