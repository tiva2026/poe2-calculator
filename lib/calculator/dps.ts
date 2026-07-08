import { calcEffectiveDamage, calcAverageDamage, calcCritMultiplier } from './formulas';

export interface DPSInput {
  weaponDamageMin: number;
  weaponDamageMax: number;
  attackSpeed: number;
  increasedPhysDamage: number;
  increasedElemDamage: number;
  increasedFireDamage: number;
  increasedColdDamage: number;
  increasedLightningDamage: number;
  moreDamage: number[];
  addedPhysDamageMin: number;
  addedPhysDamageMax: number;
  addedFireDamageMin: number;
  addedFireDamageMax: number;
  addedColdDamageMin: number;
  addedColdDamageMax: number;
  addedLightningDamageMin: number;
  addedLightningDamageMax: number;
  baseCritChance: number;
  increasedCritChance: number;
  critMultiplier: number;
  increasedAttackSpeed: number;
  moreAttackSpeed: number[];
  skillDamageEffectiveness: number;
  enemyPhysResist: number;
  enemyFireResist: number;
  enemyColdResist: number;
  enemyLightningResist: number;
}

export interface DPSResult {
  totalDPS: number;
  physDPS: number;
  fireDPS: number;
  coldDPS: number;
  lightningDPS: number;
  avgHit: number;
  effectiveAttackSpeed: number;
  effectiveCritChance: number;
  critMultiplier: number;
  breakdown: {
    basePhysDamage: number;
    baseFireDamage: number;
    baseColdDamage: number;
    baseLightningDamage: number;
    totalIncreasedPhys: number;
    totalIncreasedFire: number;
    totalIncreasedCold: number;
    totalIncreasedLightning: number;
  };
}

export function calculateDPS(input: DPSInput): DPSResult {
  const moreAttackSpeed = input.moreAttackSpeed.reduce((acc, m) => acc * (1 + m / 100), 1);
  const effectiveAttackSpeed = input.attackSpeed * (1 + input.increasedAttackSpeed / 100) * moreAttackSpeed;
  const effectiveCritChance = Math.min(
    input.baseCritChance * (1 + input.increasedCritChance / 100),
    95
  );
  const critMulti = input.critMultiplier || 200;

  const basePhysMin = (input.weaponDamageMin + input.addedPhysDamageMin) * input.skillDamageEffectiveness;
  const basePhysMax = (input.weaponDamageMax + input.addedPhysDamageMax) * input.skillDamageEffectiveness;
  const avgPhys = calcAverageDamage(basePhysMin, basePhysMax);
  const totalIncreasedPhys = input.increasedPhysDamage;
  const effectivePhys = calcEffectiveDamage(avgPhys, totalIncreasedPhys, input.moreDamage);
  const physAfterResist = effectivePhys * (1 - Math.min(input.enemyPhysResist, 75) / 100);

  const avgFireAdded = calcAverageDamage(input.addedFireDamageMin, input.addedFireDamageMax);
  const totalIncreasedFire = input.increasedElemDamage + input.increasedFireDamage;
  const effectiveFire = calcEffectiveDamage(avgFireAdded, totalIncreasedFire, input.moreDamage);
  const fireAfterResist = effectiveFire * (1 - Math.min(input.enemyFireResist, 75) / 100);

  const avgColdAdded = calcAverageDamage(input.addedColdDamageMin, input.addedColdDamageMax);
  const totalIncreasedCold = input.increasedElemDamage + input.increasedColdDamage;
  const effectiveCold = calcEffectiveDamage(avgColdAdded, totalIncreasedCold, input.moreDamage);
  const coldAfterResist = effectiveCold * (1 - Math.min(input.enemyColdResist, 75) / 100);

  const avgLightningAdded = calcAverageDamage(input.addedLightningDamageMin, input.addedLightningDamageMax);
  const totalIncreasedLightning = input.increasedElemDamage + input.increasedLightningDamage;
  const effectiveLightning = calcEffectiveDamage(avgLightningAdded, totalIncreasedLightning, input.moreDamage);
  const lightningAfterResist = effectiveLightning * (1 - Math.min(input.enemyLightningResist, 75) / 100);

  const totalAvgHit = physAfterResist + fireAfterResist + coldAfterResist + lightningAfterResist;
  const critMult = calcCritMultiplier(effectiveCritChance, critMulti);

  const physDPS = physAfterResist * critMult * effectiveAttackSpeed;
  const fireDPS = fireAfterResist * critMult * effectiveAttackSpeed;
  const coldDPS = coldAfterResist * critMult * effectiveAttackSpeed;
  const lightningDPS = lightningAfterResist * critMult * effectiveAttackSpeed;
  const totalDPS = totalAvgHit * critMult * effectiveAttackSpeed;

  return {
    totalDPS: Math.round(totalDPS),
    physDPS: Math.round(physDPS),
    fireDPS: Math.round(fireDPS),
    coldDPS: Math.round(coldDPS),
    lightningDPS: Math.round(lightningDPS),
    avgHit: Math.round(totalAvgHit * critMult),
    effectiveAttackSpeed: Math.round(effectiveAttackSpeed * 100) / 100,
    effectiveCritChance: Math.round(effectiveCritChance * 10) / 10,
    critMultiplier: critMulti,
    breakdown: {
      basePhysDamage: Math.round(avgPhys),
      baseFireDamage: Math.round(avgFireAdded),
      baseColdDamage: Math.round(avgColdAdded),
      baseLightningDamage: Math.round(avgLightningAdded),
      totalIncreasedPhys,
      totalIncreasedFire,
      totalIncreasedCold,
      totalIncreasedLightning,
    }
  };
}

export function getDefaultDPSInput(): DPSInput {
  return {
    weaponDamageMin: 10,
    weaponDamageMax: 20,
    attackSpeed: 1.4,
    increasedPhysDamage: 0,
    increasedElemDamage: 0,
    increasedFireDamage: 0,
    increasedColdDamage: 0,
    increasedLightningDamage: 0,
    moreDamage: [],
    addedPhysDamageMin: 0,
    addedPhysDamageMax: 0,
    addedFireDamageMin: 0,
    addedFireDamageMax: 0,
    addedColdDamageMin: 0,
    addedColdDamageMax: 0,
    addedLightningDamageMin: 0,
    addedLightningDamageMax: 0,
    baseCritChance: 5,
    increasedCritChance: 0,
    critMultiplier: 200,
    increasedAttackSpeed: 0,
    moreAttackSpeed: [],
    skillDamageEffectiveness: 1.0,
    enemyPhysResist: 0,
    enemyFireResist: 0,
    enemyColdResist: 0,
    enemyLightningResist: 0,
  };
}
