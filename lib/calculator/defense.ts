import { calcArmourReduction, calcResistance, calcEvasionChance } from './formulas';

export interface DefenseInput {
  baseLife: number;
  increasedLife: number;
  flatLife: number;
  baseEnergyShield: number;
  increasedES: number;
  ward: number;
  baseArmour: number;
  increasedArmour: number;
  baseEvasion: number;
  increasedEvasion: number;
  fireResist: number;
  coldResist: number;
  lightningResist: number;
  chaosResist: number;
  blockChance: number;
  spellBlockChance: number;
  maxFireResist: number;
  maxColdResist: number;
  maxLightningResist: number;
  strength: number;
  dexterity: number;
  intelligence: number;
}

export interface DefenseResult {
  totalLife: number;
  totalEnergyShield: number;
  totalWard: number;
  totalArmour: number;
  totalEvasion: number;
  evasionChance: number;
  effectiveFireResist: number;
  effectiveColdResist: number;
  effectiveLightningResist: number;
  effectiveChaosResist: number;
  blockChance: number;
  spellBlockChance: number;
  physReductionVs1000: number;
  ehpVsPhys: number;
  ehpVsFire: number;
  ehpVsCold: number;
  ehpVsLightning: number;
}

export function calculateDefense(input: DefenseInput): DefenseResult {
  // PoE2: Strength grants +2 maximum Life per point.
  const strBonus = input.strength * 2;
  const totalLife = Math.round(
    (input.baseLife + input.flatLife + strBonus) * (1 + input.increasedLife / 100)
  );

  // Intelligence grants Mana in PoE2; it does not directly grant Energy Shield.
  const totalEnergyShield = Math.round(
    input.baseEnergyShield * (1 + input.increasedES / 100)
  );

  // Armour comes from gear and modifiers, not from Strength directly.
  const totalArmour = Math.round(
    input.baseArmour * (1 + input.increasedArmour / 100)
  );

  // Dexterity grants Accuracy in PoE2; it does not directly grant Evasion.
  const totalEvasion = Math.round(
    input.baseEvasion * (1 + input.increasedEvasion / 100)
  );

  // Evasion chance vs 1000 accuracy
  const evasionChance = Math.round(calcEvasionChance(totalEvasion, 1000) * 100);

  // Resistances (capped)
  const effectiveFireResist = calcResistance(input.fireResist, input.maxFireResist || 75);
  const effectiveColdResist = calcResistance(input.coldResist, input.maxColdResist || 75);
  const effectiveLightningResist = calcResistance(input.lightningResist, input.maxLightningResist || 75);
  const effectiveChaosResist = calcResistance(input.chaosResist, 75);

  // Block chance (capped at 75%)
  const effectiveBlock = Math.min(input.blockChance, 75);
  const effectiveSpellBlock = Math.min(input.spellBlockChance, 75);

  // Physical damage reduction vs 1000 damage hit
  const physReductionVs1000 = Math.round(calcArmourReduction(totalArmour, 1000) * 100);

  // EHP calculations
  const totalHP = totalLife + totalEnergyShield + input.ward;
  const physMitigation = physReductionVs1000 / 100;
  const ehpVsPhys = Math.round(totalHP / (1 - physMitigation));
  const ehpVsFire = Math.round(totalHP / (1 - effectiveFireResist / 100));
  const ehpVsCold = Math.round(totalHP / (1 - effectiveColdResist / 100));
  const ehpVsLightning = Math.round(totalHP / (1 - effectiveLightningResist / 100));

  return {
    totalLife,
    totalEnergyShield,
    totalWard: input.ward,
    totalArmour,
    totalEvasion,
    evasionChance,
    effectiveFireResist,
    effectiveColdResist,
    effectiveLightningResist,
    effectiveChaosResist,
    blockChance: effectiveBlock,
    spellBlockChance: effectiveSpellBlock,
    physReductionVs1000,
    ehpVsPhys,
    ehpVsFire,
    ehpVsCold,
    ehpVsLightning,
  };
}

export function getDefaultDefenseInput(): DefenseInput {
  return {
    baseLife: 50,
    increasedLife: 0,
    flatLife: 0,
    baseEnergyShield: 0,
    increasedES: 0,
    ward: 0,
    baseArmour: 0,
    increasedArmour: 0,
    baseEvasion: 0,
    increasedEvasion: 0,
    fireResist: 0,
    coldResist: 0,
    lightningResist: 0,
    chaosResist: -60,
    blockChance: 0,
    spellBlockChance: 0,
    maxFireResist: 75,
    maxColdResist: 75,
    maxLightningResist: 75,
    strength: 0,
    dexterity: 0,
    intelligence: 0,
  };
}
