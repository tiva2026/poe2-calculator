// Defense type rules for AI Build Copilot
// Data reference: https://poe2db.tw for defense mechanics

export type DefenseRule = {
  type: string;
  label: string;
  description: string;
  passiveNodes: string[];
  gearPriority: string[];
  flasks: string[];
  synergiesWithClass: string[];
  difficulty: 'easy' | 'medium' | 'hard';
};

export const DEFENSE_RULES: DefenseRule[] = [
  {
    type: 'Life',
    label: 'Life',
    description: 'The most straightforward defense layer — survive by stacking maximum life and life regeneration. Beginner-friendly with high margin for error.',
    passiveNodes: [
      'Thick Skin',
      'Juggernaut',
      'Scion of the Vaal',
      'Barbarism',
      'Constitution',
      'Sanctity',
      'Vitality Void',
    ],
    gearPriority: [
      '% increased maximum Life',
      '+# to maximum Life',
      'Life Regeneration',
      'Life Leech',
      'Life on Hit',
    ],
    flasks: ['Divine Life Flask', 'Seething Divine Life Flask', 'Bubbling Divine Life Flask'],
    synergiesWithClass: ['Marauder', 'Duelist', 'Ranger'],
    difficulty: 'easy',
  },
  {
    type: 'ES',
    label: 'Energy Shield',
    description: 'High-ceiling defense that relies on gear affixes to stack total ES. Has a brief recharge delay after taking damage. Suitable for intermediate to advanced players.',
    passiveNodes: [
      'Ghost Reaver',
      'Vaal Pact',
      'Eldritch Battery',
      'Zealots Oath',
      'Arcane Guarding',
      'Discipline and Training',
      'Arcane Capacitor',
    ],
    gearPriority: [
      '+# to maximum Energy Shield',
      '% increased Energy Shield',
      'Energy Shield Recharge Rate',
      'Faster Energy Shield Start',
      'Chaos Resistance',
    ],
    flasks: ['Quicksilver Flask', 'Granite Flask', 'Jade Flask'],
    synergiesWithClass: ['Witch', 'Shadow', 'Templar'],
    difficulty: 'medium',
  },
  {
    type: 'MoM',
    label: 'Mind over Matter',
    description: 'Redirects a portion of damage to mana, requiring both high life and high mana. High skill ceiling, suited for advanced players.',
    passiveNodes: [
      'Mind Over Matter',
      'Arcane Guarding',
      'Mana Flows',
      'Sovereignty',
      'Arcane Capacitor',
      'Eldritch Battery',
    ],
    gearPriority: [
      '+# to maximum Mana',
      '% increased Mana',
      'Mana Regeneration Rate',
      'Reduced Mana Cost',
      '+# to maximum Life',
    ],
    flasks: ['Sapphire Flask', 'Topaz Flask', 'Ruby Flask'],
    synergiesWithClass: ['Witch', 'Templar', 'Shadow'],
    difficulty: 'hard',
  },
  {
    type: 'Evasion',
    label: 'Evasion',
    description: 'Completely avoids attack damage via evasion chance. Combined with Acrobatics it can dodge spells, but cannot reduce damage from hits that land.',
    passiveNodes: [
      'Acrobatics',
      'Phase Acrobatics',
      'Evasion Mastery',
      'Blur',
      'Quartz Infusion',
      'Reflexes',
    ],
    gearPriority: [
      '% increased Evasion Rating',
      '+# to Evasion Rating',
      'Dodge Chance',
      'Spell Dodge Chance',
      'Blind on Hit',
    ],
    flasks: ['Jade Flask', 'Quicksilver Flask', 'Quartz Flask'],
    synergiesWithClass: ['Ranger', 'Shadow', 'Duelist'],
    difficulty: 'medium',
  },
  {
    type: 'Hybrid',
    label: 'Hybrid Defense',
    description: 'Combines Life + Energy Shield or Evasion + Armour for broader defensive coverage. Requires more gear investment.',
    passiveNodes: [
      'Chaos Inoculation',
      'Iron Reflexes',
      'Unwavering Stance',
      'Armour Mastery',
      'Fortify',
    ],
    gearPriority: [
      '% increased Life and Energy Shield',
      'Hybrid Life/ES',
      'Armour and Evasion',
      'Resistances',
      'Fortify Effect',
    ],
    flasks: ['Granite Flask', 'Jade Flask', 'Divine Life Flask'],
    synergiesWithClass: ['Duelist', 'Templar', 'Shadow'],
    difficulty: 'hard',
  },
];

export function getDefenseRule(defenseType: string): DefenseRule | undefined {
  return DEFENSE_RULES.find(r => r.type.toLowerCase() === defenseType.toLowerCase());
}

export function matchDefenseByKeyword(keyword: string): DefenseRule[] {
  const kw = keyword.toLowerCase();
  return DEFENSE_RULES.filter(rule =>
    rule.passiveNodes.some(n => n.toLowerCase().includes(kw)) ||
    rule.gearPriority.some(g => g.toLowerCase().includes(kw)) ||
    rule.label.toLowerCase().includes(kw) ||
    rule.description.toLowerCase().includes(kw)
  );
}

export function getDefenseForClass(className: string): DefenseRule[] {
  return DEFENSE_RULES.filter(rule =>
    rule.synergiesWithClass.some(c => c.toLowerCase() === className.toLowerCase())
  );
}
