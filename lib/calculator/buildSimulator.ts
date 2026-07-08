import passivesData from '../data/passives.json';
import skillsData from '../data/skills.json';
import type { DefenseInput } from './defense';
import type { DPSInput } from './dps';
import type { GearSlot, GemSocket } from '../store/buildStore';

interface PassiveNode {
  id: string;
  stats: string[];
}

interface SkillGemDefinition {
  id: string;
  name: string;
  type: 'Active' | 'Support';
  tags?: string[];
  damageEffectiveness?: number;
  levelScaling?: string;
  moreMultiplier?: number;
  moreAttackSpeed?: number;
  addedFireMin?: number;
  addedFireMax?: number;
  addedColdMin?: number;
  addedColdMax?: number;
  addedLightningMin?: number;
  addedLightningMax?: number;
}

export interface BuildBonuses {
  strength: number;
  dexterity: number;
  intelligence: number;
  flatLife: number;
  increasedLife: number;
  flatEnergyShield: number;
  increasedES: number;
  flatArmour: number;
  increasedArmour: number;
  flatEvasion: number;
  increasedEvasion: number;
  fireResist: number;
  coldResist: number;
  lightningResist: number;
  chaosResist: number;
  maxFireResist: number;
  maxColdResist: number;
  maxLightningResist: number;
  blockChance: number;
  spellBlockChance: number;
  increasedDamage: number;
  increasedPhysDamage: number;
  increasedElemDamage: number;
  increasedFireDamage: number;
  increasedColdDamage: number;
  increasedLightningDamage: number;
  increasedAttackSpeed: number;
  increasedCritChance: number;
  critDamage: number;
  addedPhysDamageMin: number;
  addedPhysDamageMax: number;
  addedFireDamageMin: number;
  addedFireDamageMax: number;
  addedColdDamageMin: number;
  addedColdDamageMax: number;
  addedLightningDamageMin: number;
  addedLightningDamageMax: number;
  moreDamage: number[];
  moreAttackSpeed: number[];
}

export interface BuildSimulationInput {
  allocatedPassives: string[];
  gearSlots: Record<string, GearSlot>;
  gemSockets: GemSocket[];
  dpsInput: DPSInput;
  defenseInput: DefenseInput;
}

export interface BuildSimulationResult {
  bonuses: BuildBonuses;
  activeSkill: SkillGemDefinition | null;
  effectiveDPSInput: DPSInput;
  effectiveDefenseInput: DefenseInput;
}

const passiveNodes = passivesData as PassiveNode[];
const skillGems = skillsData as SkillGemDefinition[];

export function calculateBuild(input: BuildSimulationInput): BuildSimulationResult {
  const bonuses = createEmptyBonuses();
  const activeSkill = applyGems(input.gemSockets, bonuses);

  for (const nodeId of input.allocatedPassives) {
    const node = passiveNodes.find((passive) => passive.id === nodeId);
    if (!node) continue;
    for (const stat of node.stats) applyStatLine(stat, bonuses);
  }

  for (const slot of Object.values(input.gearSlots)) {
    for (const mod of slot.mods) applyStatLine(mod, bonuses);
  }

  const effectiveDPSInput = applyDPSBonuses(input.dpsInput, bonuses, activeSkill);
  const effectiveDefenseInput = applyDefenseBonuses(input.defenseInput, bonuses);

  return {
    bonuses,
    activeSkill,
    effectiveDPSInput,
    effectiveDefenseInput,
  };
}

function createEmptyBonuses(): BuildBonuses {
  return {
    strength: 0,
    dexterity: 0,
    intelligence: 0,
    flatLife: 0,
    increasedLife: 0,
    flatEnergyShield: 0,
    increasedES: 0,
    flatArmour: 0,
    increasedArmour: 0,
    flatEvasion: 0,
    increasedEvasion: 0,
    fireResist: 0,
    coldResist: 0,
    lightningResist: 0,
    chaosResist: 0,
    maxFireResist: 0,
    maxColdResist: 0,
    maxLightningResist: 0,
    blockChance: 0,
    spellBlockChance: 0,
    increasedDamage: 0,
    increasedPhysDamage: 0,
    increasedElemDamage: 0,
    increasedFireDamage: 0,
    increasedColdDamage: 0,
    increasedLightningDamage: 0,
    increasedAttackSpeed: 0,
    increasedCritChance: 0,
    critDamage: 0,
    addedPhysDamageMin: 0,
    addedPhysDamageMax: 0,
    addedFireDamageMin: 0,
    addedFireDamageMax: 0,
    addedColdDamageMin: 0,
    addedColdDamageMax: 0,
    addedLightningDamageMin: 0,
    addedLightningDamageMax: 0,
    moreDamage: [],
    moreAttackSpeed: [],
  };
}

function applyGems(gemSockets: GemSocket[], bonuses: BuildBonuses): SkillGemDefinition | null {
  const activeSocket = gemSockets.find((socket) => socket.skillId);
  if (!activeSocket?.skillId) return null;

  const activeSkill = skillGems.find((skill) => skill.id === activeSocket.skillId) || null;
  if (activeSkill?.levelScaling) {
    applyLevelScaling(activeSkill.levelScaling, activeSocket.level, bonuses);
  }

  for (const supportId of activeSocket.supportIds) {
    if (!supportId) continue;
    const support = skillGems.find((skill) => skill.id === supportId);
    if (!support) continue;
    applySupportGem(support, bonuses);
  }

  return activeSkill;
}

function applySupportGem(support: SkillGemDefinition, bonuses: BuildBonuses): void {
  if (typeof support.moreMultiplier === 'number') {
    bonuses.moreDamage.push(Math.round((support.moreMultiplier - 1) * 100));
  }
  if (typeof support.moreAttackSpeed === 'number') {
    bonuses.moreAttackSpeed.push(Math.round((support.moreAttackSpeed - 1) * 100));
  }
  bonuses.addedFireDamageMin += support.addedFireMin || 0;
  bonuses.addedFireDamageMax += support.addedFireMax || 0;
  bonuses.addedColdDamageMin += support.addedColdMin || 0;
  bonuses.addedColdDamageMax += support.addedColdMax || 0;
  bonuses.addedLightningDamageMin += support.addedLightningMin || 0;
  bonuses.addedLightningDamageMax += support.addedLightningMax || 0;
}

function applyLevelScaling(levelScaling: string, level: number, bonuses: BuildBonuses): void {
  const value = extractNumber(levelScaling);
  if (!value || !levelScaling.toLowerCase().includes('increased damage')) return;
  bonuses.increasedDamage += value * Math.max(level - 1, 0);
}

function applyStatLine(stat: string, bonuses: BuildBonuses): void {
  const lower = stat.toLowerCase();
  const value = extractNumber(stat);
  if (!value) return;

  if (lower.includes('all attributes')) {
    bonuses.strength += value;
    bonuses.dexterity += value;
    bonuses.intelligence += value;
  } else if (lower.includes('strength') && lower.includes('dexterity')) {
    bonuses.strength += value;
    bonuses.dexterity += value;
  } else if (lower.includes('strength') && lower.includes('intelligence')) {
    bonuses.strength += value;
    bonuses.intelligence += value;
  } else if (lower.includes('dexterity') && lower.includes('intelligence')) {
    bonuses.dexterity += value;
    bonuses.intelligence += value;
  } else if (lower.includes('strength')) bonuses.strength += value;
  else if (lower.includes('dexterity')) bonuses.dexterity += value;
  else if (lower.includes('intelligence')) bonuses.intelligence += value;
  else if (lower.includes('maximum life') && lower.includes('increased')) bonuses.increasedLife += value;
  else if (lower.includes('maximum life') || lower.includes('to life')) bonuses.flatLife += value;
  else if (lower.includes('energy shield') && lower.includes('increased')) bonuses.increasedES += value;
  else if (lower.includes('energy shield')) bonuses.flatEnergyShield += value;
  else if (lower.includes('armour') && lower.includes('evasion') && lower.includes('increased')) {
    bonuses.increasedArmour += value;
    bonuses.increasedEvasion += value;
  } else if (lower.includes('armour') && lower.includes('evasion')) {
    bonuses.flatArmour += value;
    bonuses.flatEvasion += value;
  } else if (lower.includes('armour') && lower.includes('increased')) bonuses.increasedArmour += value;
  else if (lower.includes('armour')) bonuses.flatArmour += value;
  else if (lower.includes('evasion') && lower.includes('increased')) bonuses.increasedEvasion += value;
  else if (lower.includes('evasion')) bonuses.flatEvasion += value;
  else if (lower.includes('maximum elemental resistances')) {
    bonuses.maxFireResist += value;
    bonuses.maxColdResist += value;
    bonuses.maxLightningResist += value;
  } else if (lower.includes('all elemental resistances')) {
    bonuses.fireResist += value;
    bonuses.coldResist += value;
    bonuses.lightningResist += value;
  } else if (lower.includes('fire resistance')) bonuses.fireResist += value;
  else if (lower.includes('cold resistance')) bonuses.coldResist += value;
  else if (lower.includes('lightning resistance')) bonuses.lightningResist += value;
  else if (lower.includes('chaos resistance')) bonuses.chaosResist += value;
  else if (lower.includes('spell') && lower.includes('block')) bonuses.spellBlockChance += value;
  else if (lower.includes('block chance') || lower.includes('chance to block')) bonuses.blockChance += value;
  else if (lower.includes('critical strike chance') || lower.includes('critical hit chance')) bonuses.increasedCritChance += value;
  else if (lower.includes('critical strike multiplier') || lower.includes('critical damage') || lower.includes('critical hit damage')) bonuses.critDamage += value;
  else if (lower.includes('more') && lower.includes('attack speed')) bonuses.moreAttackSpeed.push(value);
  else if (lower.includes('attack and cast speed')) bonuses.increasedAttackSpeed += value;
  else if (lower.includes('attack speed')) bonuses.increasedAttackSpeed += value;
  else if (isAddedDamageLine(lower, 'physical')) applyAddedDamage(stat, bonuses, 'physical');
  else if (isAddedDamageLine(lower, 'fire')) applyAddedDamage(stat, bonuses, 'fire');
  else if (isAddedDamageLine(lower, 'cold')) applyAddedDamage(stat, bonuses, 'cold');
  else if (isAddedDamageLine(lower, 'lightning')) applyAddedDamage(stat, bonuses, 'lightning');
  else if (lower.includes('physical damage') && lower.includes('increased')) bonuses.increasedPhysDamage += value;
  else if (lower.includes('elemental damage') && lower.includes('increased')) bonuses.increasedElemDamage += value;
  else if (lower.includes('fire damage') && lower.includes('increased')) bonuses.increasedFireDamage += value;
  else if (lower.includes('cold damage') && lower.includes('increased')) bonuses.increasedColdDamage += value;
  else if (lower.includes('lightning damage') && lower.includes('increased')) bonuses.increasedLightningDamage += value;
  else if (lower.includes('damage') && lower.includes('increased')) bonuses.increasedDamage += value;
  else if (lower.includes('more') && lower.includes('damage')) bonuses.moreDamage.push(value);
}

function applyDPSBonuses(input: DPSInput, bonuses: BuildBonuses, activeSkill: SkillGemDefinition | null): DPSInput {
  return {
    ...input,
    increasedPhysDamage: input.increasedPhysDamage + bonuses.increasedDamage + bonuses.increasedPhysDamage,
    increasedElemDamage: input.increasedElemDamage + bonuses.increasedDamage + bonuses.increasedElemDamage,
    increasedFireDamage: input.increasedFireDamage + bonuses.increasedFireDamage,
    increasedColdDamage: input.increasedColdDamage + bonuses.increasedColdDamage,
    increasedLightningDamage: input.increasedLightningDamage + bonuses.increasedLightningDamage,
    increasedAttackSpeed: input.increasedAttackSpeed + bonuses.increasedAttackSpeed,
    increasedCritChance: input.increasedCritChance + bonuses.increasedCritChance,
    critMultiplier: input.critMultiplier + bonuses.critDamage,
    addedPhysDamageMin: input.addedPhysDamageMin + bonuses.addedPhysDamageMin,
    addedPhysDamageMax: input.addedPhysDamageMax + bonuses.addedPhysDamageMax,
    addedFireDamageMin: input.addedFireDamageMin + bonuses.addedFireDamageMin,
    addedFireDamageMax: input.addedFireDamageMax + bonuses.addedFireDamageMax,
    addedColdDamageMin: input.addedColdDamageMin + bonuses.addedColdDamageMin,
    addedColdDamageMax: input.addedColdDamageMax + bonuses.addedColdDamageMax,
    addedLightningDamageMin: input.addedLightningDamageMin + bonuses.addedLightningDamageMin,
    addedLightningDamageMax: input.addedLightningDamageMax + bonuses.addedLightningDamageMax,
    skillDamageEffectiveness: activeSkill?.damageEffectiveness || input.skillDamageEffectiveness,
    moreDamage: [...input.moreDamage, ...bonuses.moreDamage],
    moreAttackSpeed: [...(input.moreAttackSpeed || []), ...bonuses.moreAttackSpeed],
  };
}

function applyDefenseBonuses(input: DefenseInput, bonuses: BuildBonuses): DefenseInput {
  return {
    ...input,
    strength: input.strength + bonuses.strength,
    dexterity: input.dexterity + bonuses.dexterity,
    intelligence: input.intelligence + bonuses.intelligence,
    flatLife: input.flatLife + bonuses.flatLife,
    increasedLife: input.increasedLife + bonuses.increasedLife,
    baseEnergyShield: input.baseEnergyShield + bonuses.flatEnergyShield,
    increasedES: input.increasedES + bonuses.increasedES,
    baseArmour: input.baseArmour + bonuses.flatArmour,
    increasedArmour: input.increasedArmour + bonuses.increasedArmour,
    baseEvasion: input.baseEvasion + bonuses.flatEvasion,
    increasedEvasion: input.increasedEvasion + bonuses.increasedEvasion,
    fireResist: input.fireResist + bonuses.fireResist,
    coldResist: input.coldResist + bonuses.coldResist,
    lightningResist: input.lightningResist + bonuses.lightningResist,
    chaosResist: input.chaosResist + bonuses.chaosResist,
    maxFireResist: input.maxFireResist + bonuses.maxFireResist,
    maxColdResist: input.maxColdResist + bonuses.maxColdResist,
    maxLightningResist: input.maxLightningResist + bonuses.maxLightningResist,
    blockChance: input.blockChance + bonuses.blockChance,
    spellBlockChance: input.spellBlockChance + bonuses.spellBlockChance,
  };
}

function extractNumber(value: string): number {
  const match = value.match(/[+-]?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

function extractNumbers(value: string): number[] {
  return Array.from(value.matchAll(/[+-]?\d+(?:\.\d+)?/g), (match) => Number(match[0]));
}

function isAddedDamageLine(lower: string, damageType: 'physical' | 'fire' | 'cold' | 'lightning'): boolean {
  return (lower.includes('adds') || lower.includes('added') || lower.includes('additional'))
    && lower.includes(damageType)
    && lower.includes('damage');
}

function applyAddedDamage(
  stat: string,
  bonuses: BuildBonuses,
  damageType: 'physical' | 'fire' | 'cold' | 'lightning'
): void {
  const [min, max = min] = extractNumbers(stat);

  if (damageType === 'physical') {
    bonuses.addedPhysDamageMin += min;
    bonuses.addedPhysDamageMax += max;
  } else if (damageType === 'fire') {
    bonuses.addedFireDamageMin += min;
    bonuses.addedFireDamageMax += max;
  } else if (damageType === 'cold') {
    bonuses.addedColdDamageMin += min;
    bonuses.addedColdDamageMax += max;
  } else {
    bonuses.addedLightningDamageMin += min;
    bonuses.addedLightningDamageMax += max;
  }
}
