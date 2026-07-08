// Class-based rules for AI Build Copilot
// Data reference: https://poe2db.tw for skill/class information

export type ClassRule = {
  class: string;
  styles: string[];
  preferredDamage: string[];
  preferredDefense: string[];
  coreSkills: string[];
  keyNodes: string[];
  startingArea: string;
};

export const CLASS_RULES: ClassRule[] = [
  {
    class: 'Witch',
    styles: ['spell', 'minion', 'chaos', 'cold', 'lightning', 'fire'],
    preferredDamage: ['Fire', 'Cold', 'Lightning', 'Chaos'],
    preferredDefense: ['ES', 'MoM'],
    coreSkills: ['Fireball', 'Arc', 'Frostbolt', 'Raise Zombie', 'Summon Skeleton', 'Detonate Dead'],
    keyNodes: ['Arcane Surge', 'Elemental Overload', 'Eldritch Battery', 'Zealots Oath'],
    startingArea: 'Intelligence (top-left)',
  },
  {
    class: 'Ranger',
    styles: ['bow', 'evasion', 'physical', 'cold', 'poison'],
    preferredDamage: ['Physical', 'Cold', 'Chaos'],
    preferredDefense: ['Evasion', 'Life'],
    coreSkills: ['Tornado Shot', 'Lightning Arrow', 'Barrage', 'Rain of Arrows', 'Puncture', 'Frost Blades'],
    keyNodes: ['Point Blank', 'Acrobatics', 'Phase Acrobatics', 'Endless Munitions'],
    startingArea: 'Dexterity (bottom-right)',
  },
  {
    class: 'Marauder',
    styles: ['melee', 'physical', 'fire', 'life', 'armour'],
    preferredDamage: ['Physical', 'Fire'],
    preferredDefense: ['Life', 'Armour'],
    coreSkills: ['Cyclone', 'Ground Slam', 'Heavy Strike', 'Leap Slam', 'Molten Strike', 'Infernal Blow'],
    keyNodes: ['Iron Grip', 'Resolute Technique', 'Blood Magic', 'Unwavering Stance'],
    startingArea: 'Strength (bottom-left)',
  },
  {
    class: 'Duelist',
    styles: ['melee', 'bow', 'physical', 'life', 'evasion'],
    preferredDamage: ['Physical', 'Lightning'],
    preferredDefense: ['Life', 'Evasion'],
    coreSkills: ['Double Strike', 'Cleave', 'Sunder', 'Blade Flurry', 'Lacerate', 'Vigilant Strike'],
    keyNodes: ['Dual Wield', 'Bravery', 'Headsman', 'Gratuitous Violence'],
    startingArea: 'Strength/Dexterity (bottom-center)',
  },
  {
    class: 'Templar',
    styles: ['spell', 'melee', 'fire', 'lightning', 'life', 'ES'],
    preferredDamage: ['Fire', 'Lightning', 'Physical'],
    preferredDefense: ['Life', 'ES'],
    coreSkills: ['Lightning Tendrils', 'Righteous Fire', 'Incinerate', 'Holy Flame Totem', 'Arc', 'Storm Call'],
    keyNodes: ['Resolute Technique', 'Divine Shield', 'Elemental Equilibrium', 'The Agnostic'],
    startingArea: 'Strength/Intelligence (top-center)',
  },
  {
    class: 'Shadow',
    styles: ['trap', 'mine', 'poison', 'chaos', 'crit', 'ES'],
    preferredDamage: ['Physical', 'Chaos', 'Cold'],
    preferredDefense: ['ES', 'Evasion'],
    coreSkills: ['Ethereal Knives', 'Viper Strike', 'Blade Vortex', 'Whirling Blades', 'Siphon', 'Flicker Strike'],
    keyNodes: ['Ambush', 'Assassins Mark', 'Noxious Strike', 'Opportunistic'],
    startingArea: 'Dexterity/Intelligence (right)',
  },
];

export function getClassRule(className: string): ClassRule | undefined {
  return CLASS_RULES.find(r => r.class.toLowerCase() === className.toLowerCase());
}

export function matchClassByStyle(description: string): ClassRule[] {
  const desc = description.toLowerCase();
  return CLASS_RULES.filter(rule =>
    rule.styles.some(style => desc.includes(style)) ||
    rule.preferredDamage.some(d => desc.includes(d.toLowerCase())) ||
    rule.preferredDefense.some(d => desc.includes(d.toLowerCase()))
  );
}
