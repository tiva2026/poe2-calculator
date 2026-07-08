// PoE2 Core Math Formulas

/**
 * Calculate effective damage with increased/more multipliers
 * PoE2 uses additive "increased" and multiplicative "more"
 */
export function calcEffectiveDamage(
  baseDamage: number,
  increasedDamage: number, // sum of all % increased damage (additive)
  moreDamage: number[]     // array of "more" multipliers (multiplicative)
): number {
  const increased = 1 + increasedDamage / 100;
  const more = moreDamage.reduce((acc, m) => acc * (1 + m / 100), 1);
  return baseDamage * increased * more;
}

/**
 * Calculate average damage from min/max range
 */
export function calcAverageDamage(min: number, max: number): number {
  return (min + max) / 2;
}

/**
 * Calculate critical strike average damage multiplier
 * Formula: (1 - critChance) * 1 + critChance * critMulti
 */
export function calcCritMultiplier(
  critChance: number,  // 0-100
  critMulti: number    // e.g. 200 = 200% total damage
): number {
  const chance = Math.min(critChance, 95) / 100;
  const multi = critMulti / 100;
  return (1 - chance) * 1 + chance * multi;
}

/**
 * Calculate DPS
 * DPS = Average Hit Damage * Crit Multiplier * Attack/Cast Speed
 */
export function calcDPS(
  avgDamage: number,
  critChance: number,
  critMulti: number,
  speed: number // attacks or casts per second
): number {
  const critMult = calcCritMultiplier(critChance, critMulti);
  return avgDamage * critMult * speed;
}

/**
 * Calculate physical damage reduction from armour
 * PoE2 formula: Reduction = Armour / (Armour + 10 * Damage)
 */
export function calcArmourReduction(armour: number, incomingDamage: number): number {
  if (incomingDamage <= 0) return 0;
  return armour / (armour + 10 * incomingDamage);
}

/**
 * Calculate effective HP (EHP) considering mitigation
 */
export function calcEHP(
  life: number,
  energyShield: number,
  ward: number,
  physReduction: number,  // 0-1
  elemReduction: number   // 0-1
): number {
  const totalHP = life + energyShield + ward;
  const avgMitigation = (physReduction + elemReduction) / 2;
  return totalHP / (1 - avgMitigation);
}

/**
 * Calculate elemental resistance cap
 * Max resistance is 75% by default (can be increased)
 */
export function calcResistance(
  baseResist: number,
  maxResist: number = 75
): number {
  return Math.min(baseResist, maxResist);
}

/**
 * Calculate damage after resistance
 */
export function calcDamageAfterResist(damage: number, resistance: number): number {
  const effectiveResist = calcResistance(resistance);
  return damage * (1 - effectiveResist / 100);
}

/**
 * Calculate evasion chance
 * PoE2 hit chance model: chance to hit = accuracy * 1.25 / (accuracy + evasion * 0.3)
 */
export function calcEvasionChance(evasion: number, accuracy: number): number {
  if (accuracy <= 0) return 0.95; // 95% max evasion
  const hitChance = (accuracy * 1.25) / (accuracy + evasion * 0.3);
  const clampedHitChance = Math.max(0.05, Math.min(hitChance, 1));
  return 1 - clampedHitChance;
}

/**
 * Calculate total stats from passive nodes
 */
export function calcPassiveStats(allocatedNodes: string[], passiveData: PassiveNode[]): PassiveStats {
  const stats: PassiveStats = {
    strength: 0,
    dexterity: 0,
    intelligence: 0,
    life: 0,
    mana: 0,
    increasedPhysDamage: 0,
    increasedElemDamage: 0,
    increasedFireDamage: 0,
    increasedColdDamage: 0,
    increasedLightningDamage: 0,
    increasedAttackSpeed: 0,
    increasedCastSpeed: 0,
    critChance: 0,
    critMulti: 0,
    armour: 0,
    evasion: 0,
    energyShield: 0,
    fireResist: 0,
    coldResist: 0,
    lightningResist: 0,
    chaosResist: 0,
  };

  for (const nodeId of allocatedNodes) {
    const node = passiveData.find(n => n.id === nodeId);
    if (!node) continue;

    for (const stat of node.stats) {
      parseStatString(stat, stats);
    }
  }

  return stats;
}

function parseStatString(stat: string, stats: PassiveStats): void {
  const lower = stat.toLowerCase();
  const numMatch = stat.match(/[+-]?\d+/);
  const num = numMatch ? parseInt(numMatch[0]) : 0;

  if (lower.includes('strength')) stats.strength += num;
  else if (lower.includes('dexterity')) stats.dexterity += num;
  else if (lower.includes('intelligence')) stats.intelligence += num;
  else if (lower.includes('maximum life')) stats.life += num;
  else if (lower.includes('maximum mana')) stats.mana += num;
  else if (lower.includes('physical damage') && lower.includes('increased')) stats.increasedPhysDamage += num;
  else if (lower.includes('elemental damage') && lower.includes('increased')) stats.increasedElemDamage += num;
  else if (lower.includes('fire damage') && lower.includes('increased')) stats.increasedFireDamage += num;
  else if (lower.includes('cold damage') && lower.includes('increased')) stats.increasedColdDamage += num;
  else if (lower.includes('lightning damage') && lower.includes('increased')) stats.increasedLightningDamage += num;
  else if (lower.includes('attack speed') && lower.includes('increased')) stats.increasedAttackSpeed += num;
  else if (lower.includes('cast speed') && lower.includes('increased')) stats.increasedCastSpeed += num;
  else if (lower.includes('critical strike chance') && lower.includes('increased')) stats.critChance += num;
  else if (lower.includes('critical strike multiplier') || lower.includes('critical multiplier')) stats.critMulti += num;
  else if (lower.includes('armour') && lower.includes('increased')) stats.armour += num;
  else if (lower.includes('evasion') && lower.includes('increased')) stats.evasion += num;
  else if (lower.includes('energy shield') && lower.includes('increased')) stats.energyShield += num;
  else if (lower.includes('fire resistance')) stats.fireResist += num;
  else if (lower.includes('cold resistance')) stats.coldResist += num;
  else if (lower.includes('lightning resistance')) stats.lightningResist += num;
  else if (lower.includes('chaos resistance')) stats.chaosResist += num;
}

export interface PassiveNode {
  id: string;
  name: string;
  type: string;
  stats: string[];
  x: number;
  y: number;
  connections: string[];
}

export interface PassiveStats {
  strength: number;
  dexterity: number;
  intelligence: number;
  life: number;
  mana: number;
  increasedPhysDamage: number;
  increasedElemDamage: number;
  increasedFireDamage: number;
  increasedColdDamage: number;
  increasedLightningDamage: number;
  increasedAttackSpeed: number;
  increasedCastSpeed: number;
  critChance: number;
  critMulti: number;
  armour: number;
  evasion: number;
  energyShield: number;
  fireResist: number;
  coldResist: number;
  lightningResist: number;
  chaosResist: number;
}
