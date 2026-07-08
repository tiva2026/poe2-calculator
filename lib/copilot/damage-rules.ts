// Damage type rules for AI Build Copilot
// Data reference: https://poe2db.tw for damage scaling information

export type DamageRule = {
  type: string;
  gearKeywords: string[];
  supportGems: string[];
  scalingStats: string[];
  enemyWeakness: string[];
};

export const DAMAGE_RULES: DamageRule[] = [
  {
    type: 'Physical',
    gearKeywords: [
      'Added Physical Damage',
      'Increased Physical Damage',
      'Physical Damage to Attacks',
      'Intimidate on Hit',
      'Overwhelm Physical Reduction',
    ],
    supportGems: [
      'Brutality Support',
      'Maim Support',
      'Impale Support',
      'Melee Physical Damage',
      'Close Combat Support',
    ],
    scalingStats: ['Strength', 'Attack Speed', 'Critical Strike Chance'],
    enemyWeakness: ['Vulnerability', 'Maim', 'Intimidate'],
  },
  {
    type: 'Fire',
    gearKeywords: [
      'Added Fire Damage',
      'Increased Fire Damage',
      'Fire Damage to Spells',
      'Ignite Chance',
      'Burning Damage',
    ],
    supportGems: [
      'Combustion Support',
      'Immolate Support',
      'Ignite Proliferation',
      'Concentrated Effect',
      'Fire Penetration',
    ],
    scalingStats: ['Intelligence', 'Spell Damage', 'Critical Strike Chance'],
    enemyWeakness: ['Flammability', 'Scorch', 'Exposure'],
  },
  {
    type: 'Cold',
    gearKeywords: [
      'Added Cold Damage',
      'Increased Cold Damage',
      'Cold Damage to Spells',
      'Freeze Chance',
      'Chill Effect',
    ],
    supportGems: [
      'Hypothermia Support',
      'Cold Penetration',
      'Elemental Focus',
      'Ice Bite Support',
      'Inspiration Support',
    ],
    scalingStats: ['Intelligence', 'Spell Damage', 'Critical Strike Chance'],
    enemyWeakness: ['Frostbite', 'Brittle', 'Exposure'],
  },
  {
    type: 'Lightning',
    gearKeywords: [
      'Added Lightning Damage',
      'Increased Lightning Damage',
      'Lightning Damage to Spells',
      'Shock Chance',
      'Shock Effect',
    ],
    supportGems: [
      'Lightning Penetration',
      'Innervate Support',
      'Inspiration Support',
      'Elemental Focus',
      'Controlled Destruction',
    ],
    scalingStats: ['Intelligence', 'Spell Damage', 'Critical Strike Chance'],
    enemyWeakness: ['Conductivity', 'Sapped', 'Exposure'],
  },
  {
    type: 'Chaos',
    gearKeywords: [
      'Added Chaos Damage',
      'Increased Chaos Damage',
      'Chaos Damage Over Time',
      'Poison Chance',
      'Wither Effect',
    ],
    supportGems: [
      'Deadly Ailments',
      'Void Manipulation',
      'Unbound Ailments',
      'Vicious Projectiles',
      'Swift Affliction',
    ],
    scalingStats: ['Intelligence', 'Dexterity', 'Damage Over Time'],
    enemyWeakness: ['Despair', 'Wither', 'Poison'],
  },
];

export function getDamageRule(damageType: string): DamageRule | undefined {
  return DAMAGE_RULES.find(r => r.type.toLowerCase() === damageType.toLowerCase());
}

export function matchDamageByKeyword(keyword: string): DamageRule[] {
  const kw = keyword.toLowerCase();
  return DAMAGE_RULES.filter(rule =>
    rule.gearKeywords.some(k => k.toLowerCase().includes(kw)) ||
    rule.supportGems.some(s => s.toLowerCase().includes(kw))
  );
}

export function getRecommendedGear(damageType: string): string[] {
  const rule = getDamageRule(damageType);
  return rule ? rule.gearKeywords.slice(0, 5) : [];
}

export function getRecommendedSupports(damageType: string): string[] {
  const rule = getDamageRule(damageType);
  return rule ? rule.supportGems.slice(0, 4) : [];
}
