// POE2 Build Database - generated from cached poe.ninja / poe2db sync data.
// Data sources:
//   - Official patch/league facts: https://www.pathofexile.com/forum/view-thread/3932540
//   - Skill/gear reference: https://poe2db.tw
//   - Economy/build overview reference: https://poe.ninja/poe2
// NOTE:
//   - Run `npm run sync:poe-data -- --force` to refresh lib/data/generated/poe2-builds.json.
//   - likes means approximate poe.ninja indexed sample count, not social likes.
//   - dpsEstimate is source ranking context, not simulated DPS.

import syncedBuildCatalog from './generated/poe2-builds.json';

export type BuildEntry = {
  id: string;
  name: string;
  class: string;
  ascendancy?: string;
  version: string;
  season: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  gameStage: ('Campaign' | 'Mapping' | 'Endgame')[];
  damageType: 'Physical' | 'Fire' | 'Cold' | 'Lightning' | 'Chaos';
  defenseType: 'Life' | 'ES' | 'MoM' | 'Evasion' | 'Hybrid';
  dpsEstimate: string;
  likes: number;
  author: string;
  lastUpdated: string;
  whyThisBuild: string;
  coreSkills: string[];
  keyNodes: string[];
  gearKeywords: string[];
  levelingPath: string[];
  poe2dbLink?: string;
  observedSkillUsage?: {
    count: number;
    percentage: number;
  };
  communityGuide?: {
    title: string;
    url: string;
    author?: string;
    postedAt?: string;
    replies: number;
    views: number;
    matchedSkills: string[];
    matchedClasses: string[];
  };
  sources?: {
    poe2db: string;
    poeNinja: string;
    poeNinjaSnapshot?: string;
    poeNinjaSearch?: string;
    officialForum?: string;
  };
};

// ─── WITCH BUILDS ────────────────────────────────────────────────────────────

const witchFireball: BuildEntry = {
  id: 'witch-fireball-001',
  name: 'Fireball Ignite Witch',
  class: 'Witch',
  ascendancy: 'Sorceress',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 2,
  tags: ['Fire', 'Spell', 'Ignite', 'AoE'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Fire',
  defenseType: 'ES',
  dpsEstimate: '2.4M',
  likes: 342,
  author: 'PoE2Guide',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Fireball Ignite leverages the burn DoT mechanic so you deal sustained high damage without standing in danger. Energy Shield provides strong survivability, suitable for beginners through veterans.',
  coreSkills: ['Fireball', 'Flame Wall', 'Combustion Support', 'Ignite Proliferation'],
  keyNodes: [
    'Elemental Overload',
    'Fire Penetration cluster',
    'Elemental Aegis',
    'Witch starting area ES nodes',
    'Infernal Mantle',
  ],
  gearKeywords: [
    '+% Fire Damage',
    'Spell Critical Strike Chance',
    'Energy Shield',
    'Fire Penetration',
    'Ignite Chance',
    'Cast Speed',
  ],
  levelingPath: [
    'Lv1-30: Use Fireball as main skill, add Flame Wall to boost ignite rate, path through ES nodes',
    'Lv30-60: Unlock Combustion Support, focus on ignite build, acquire first ES gear pieces',
    'Lv60-80: Cap all four elemental resistances, find Fire Penetration affix gear',
    'Lv80+: Maximize total ES, push Spell Crit cap, tackle map modifiers',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Fireball',
};

const witchArc: BuildEntry = {
  id: 'witch-arc-001',
  name: 'Arc Chain Witch',
  class: 'Witch',
  ascendancy: 'Sorceress',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 2,
  tags: ['Lightning', 'Spell', 'Chain', 'AoE'],
  gameStage: ['Campaign', 'Mapping'],
  damageType: 'Lightning',
  defenseType: 'ES',
  dpsEstimate: '1.6M',
  likes: 312,
  author: 'LightningMage',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Arc chains between enemies for extremely high clear efficiency. Energy Shield combined with Witch\'s natural ES nodes provides strong defense and smooth leveling.',
  coreSkills: [
    'Arc',
    'Lightning Penetration Support',
    'Chain Support',
    'Controlled Destruction',
    'Added Lightning Damage',
    'Energy Leech Support',
  ],
  keyNodes: [
    'Arcane Guarding',
    'Static Electricity',
    'Amplify',
    'Light Eater',
    'Ghost Reaver',
    'Vaal Pact',
  ],
  gearKeywords: [
    '+% Lightning Damage',
    'Spell Damage',
    'Cast Speed',
    'Energy Shield',
    '+# to Maximum Energy Shield',
    'Lightning Penetration',
  ],
  levelingPath: [
    'Lv1-30: Start Arc from Act 1, rush Quickening Covenant node for cast speed',
    'Lv30-60: Add Chain Support, grab Lightning Penetration nodes, cap lightning resistance',
    'Lv60-80: Transition to Energy Shield, pick up Ghost Reaver + Vaal Pact cluster',
    'Lv80+: Target 8k+ total ES, add Watcher\'s Eye with Lightning Penetration',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Arc',
};

const witchZombie: BuildEntry = {
  id: 'witch-zombie-001',
  name: 'Raise Zombie Necromancer',
  class: 'Witch',
  ascendancy: 'Necromancer',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 1,
  tags: ['Minion', 'Chaos', 'Safe', 'Beginner-Friendly'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Chaos',
  defenseType: 'ES',
  dpsEstimate: '1.2M',
  likes: 289,
  author: 'NecroMaster',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Summoner builds let your minions fight for you. You stand safely at range while zombies tank and deal damage. Extremely beginner-friendly and capable of endgame maps.',
  coreSkills: ['Raise Zombie', 'Summon Skeleton', 'Bone Offering', 'Convocation', 'Desecrate'],
  keyNodes: [
    'Minion Damage',
    'Mistress of Sacrifice',
    'Commander of Darkness',
    'Grave Intentions',
    'Death Attunement',
  ],
  gearKeywords: [
    '+1 to Level of all Minion Skills',
    'Minion Damage',
    'Minion Life',
    'Energy Shield',
    'Chaos Resistance',
  ],
  levelingPath: [
    'Lv1-30: Use Summon Raging Spirits as transition, focus on +minion skill level gear',
    'Lv30-60: Transition to full zombie/skeleton army, get Bone Offering for defense, cap resistances',
    'Lv60-80: Find +1 minion skill prefix gear, add Animate Guardian for buffs',
    'Lv80+: Optimize minion level, minion life and resistances, progressively tackle endgame bosses',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Raise_Zombie',
};

const witchColdSnap: BuildEntry = {
  id: 'witch-cold-snap-001',
  name: 'Cold Snap Vortex Witch',
  class: 'Witch',
  ascendancy: 'Sorceress',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Cold', 'Spell', 'DoT', 'Chill'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Cold',
  defenseType: 'ES',
  dpsEstimate: '2.1M',
  likes: 198,
  author: 'FrostWitch',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Cold Snap + Vortex combo delivers sustained cold DoT. The freeze mechanic lets you eliminate elites and bosses from a safe distance. Energy Shield provides a high survivability ceiling.',
  coreSkills: ['Cold Snap', 'Vortex', 'Frostbolt', 'Hypothermia Support', 'Swift Affliction'],
  keyNodes: [
    'Elemental Overload',
    'Cold Penetration cluster',
    'Snowforged',
    'Breath of Rime',
    'Ghost Reaver',
  ],
  gearKeywords: [
    '+% Cold Damage',
    'Cold DoT Multiplier',
    'Energy Shield',
    'Cold Penetration',
    'Freeze Chance',
    'Cast Speed',
  ],
  levelingPath: [
    'Lv1-30: Frostbolt as main skill, path through ES nodes, cap cold resistance',
    'Lv30-60: Unlock Cold Snap, add Vortex combo, start stacking Cold DoT multiplier',
    'Lv60-80: Optimize total ES, find Cold Penetration gear, enter maps',
    'Lv80+: Push Cold DoT Multi cap, challenge endgame bosses',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Cold_Snap',
};

// ─── RANGER BUILDS ───────────────────────────────────────────────────────────

const rangerTornado: BuildEntry = {
  id: 'ranger-tornado-001',
  name: 'Tornado Shot Ranger',
  class: 'Ranger',
  ascendancy: 'Deadeye',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 4,
  tags: ['Physical', 'Bow', 'Attack', 'Projectile'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Physical',
  defenseType: 'Evasion',
  dpsEstimate: '3.1M',
  likes: 456,
  author: 'PoE2Scout',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Tornado Shot fires multiple forking projectiles, creating a screen-clearing machine. Physical damage scales steadily with gear upgrades, and high evasion ensures survival.',
  coreSkills: ['Tornado Shot', 'Barrage', 'Splitting Steel'],
  keyNodes: [
    'Point Blank',
    'Acrobatics',
    'Phase Acrobatics',
    'Frenzy Charges',
    'Ballistic Mastery',
    'Projectile Damage nodes',
  ],
  gearKeywords: [
    'High Physical DPS Bow',
    'Added Physical Damage',
    'Attack Speed',
    'Critical Strike Chance',
    'Evasion Rating',
    'Frenzy Charge on Hit',
  ],
  levelingPath: [
    'Lv1-30: Split Arrow + Lesser Multiple Projectiles, focus on evasion gear, grab Acrobatics early',
    'Lv30-60: Switch to Tornado Shot, add Pierce Support, take Phase Acrobatics',
    'Lv60-80: Complete bow setup, add Frenzy generation, farm mid-tier maps to upgrade bow',
    'Lv80+: Min-max bow DPS, projectile count and survival affixes, push high-tier maps',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Tornado_Shot',
};

const rangerPoison: BuildEntry = {
  id: 'ranger-poison-001',
  name: 'Poison Arrow Ranger',
  class: 'Ranger',
  ascendancy: 'Pathfinder',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Chaos', 'Bow', 'DoT', 'Poison'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Chaos',
  defenseType: 'Life',
  dpsEstimate: '2.2M',
  likes: 187,
  author: 'ToxicShot',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Poison Arrow stacks multiple poison DoT layers for extremely high single-target boss damage. Chaos damage scales linearly with investment, and Pathfinder flask mechanics provide strong survivability.',
  coreSkills: ['Poison Arrow', 'Withering Step', 'Grace', 'Despair'],
  keyNodes: ['Entropy', 'Heartseeker', 'Toxic Strikes', 'Vile Toxins', 'Pathfinder Ascendancy'],
  gearKeywords: [
    'Chaos Damage over Time Multiplier',
    '+1 to Level of Chaos Skills',
    'Increased Poison Duration',
    'Malevolence Effect',
    'Flask Effect',
  ],
  levelingPath: [
    'Lv1-30: Caustic Arrow + Pierce for clearing, cap base resistances',
    'Lv30-60: Switch to Poison Arrow + Vicious Projectiles, start stacking Chaos DoT multiplier',
    'Lv60-80: Enter maps, add Empower to main skill, use Despair curse',
    'Lv80+: Full investment into DoT multiplier gear, use Wither totem on bosses',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Poison_Arrow',
};

const rangerIceShot: BuildEntry = {
  id: 'ranger-ice-shot-001',
  name: 'Ice Shot Deadeye',
  class: 'Ranger',
  ascendancy: 'Deadeye',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 2,
  tags: ['Cold', 'Bow', 'Attack', 'Freeze'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Cold',
  defenseType: 'Evasion',
  dpsEstimate: '2.0M',
  likes: 234,
  author: 'IceArcher',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Ice Shot freeze + chill mechanics are very powerful for map clearing. Deadeye ascendancy provides extra projectiles. Casual-player friendly while remaining competitive in endgame.',
  coreSkills: ['Ice Shot', 'Barrage', 'Herald of Ice', 'Frostbite'],
  keyNodes: [
    'Acrobatics',
    'Phase Acrobatics',
    'Endless Munitions',
    'Rupture',
    'Cold Penetration cluster',
  ],
  gearKeywords: [
    'Added Cold Damage',
    '+% Cold Damage',
    'Freeze Chance',
    'Chill Effect',
    'Evasion Rating',
    'Attack Speed',
  ],
  levelingPath: [
    'Lv1-30: Split Arrow as transition, grab Acrobatics early, cap cold resistance',
    'Lv30-60: Switch to Ice Shot, add Herald of Ice, take Endless Munitions',
    'Lv60-80: Complete cold setup, add Frostbite curse, enter maps',
    'Lv80+: Optimize freeze chance, push Cold Penetration cap',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Ice_Shot',
};

// ─── MARAUDER / WARRIOR BUILDS ───────────────────────────────────────────────

const marauderCyclone: BuildEntry = {
  id: 'marauder-cyclone-001',
  name: 'Cyclone Berserker',
  class: 'Warrior',
  ascendancy: 'Berserker',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 2,
  tags: ['Melee', 'Physical', 'AoE', 'Beginner-Friendly'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Physical',
  defenseType: 'Life',
  dpsEstimate: '2.1M',
  likes: 1456,
  author: 'PhysGod',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Cyclone provides non-stop spinning clear that is nearly unstoppable. Berserker\'s rage mechanic greatly boosts physical damage. Tanky + reliable melee output, suitable for all content.',
  coreSkills: ['Cyclone', 'Fortify', 'Blood Rage', 'Ancestral Warchief', 'Leap Slam', 'Enduring Cry'],
  keyNodes: [
    'Iron Grip',
    'Bloodless',
    'Resolute Technique',
    'Berserking',
    'Master of Metal',
    'Blood in the Eyes',
  ],
  gearKeywords: [
    '% increased Physical Damage',
    'Attack Speed',
    'Life Leech',
    'Two-Handed Axe / Mace',
    '% increased maximum Life',
    'Endurance Charges',
    'Armour',
  ],
  levelingPath: [
    'Lv1-30: Ground Slam → Sunder, maintain life on gear, rush Resolute Technique node',
    'Lv30-60: Switch to Cyclone + Melee Physical Damage + Fortify, add Blood Rage for leech',
    'Lv60-80: Prioritize weapon and life/resistance gear upgrades, shore up defense layers',
    'Lv80+: Optimize life, resistance and physical damage affixes, progressively tackle endgame',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Cyclone',
};

const marauderGroundSlam: BuildEntry = {
  id: 'marauder-ground-slam-001',
  name: 'Ground Slam Juggernaut',
  class: 'Warrior',
  ascendancy: 'Juggernaut',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 1,
  tags: ['Melee', 'Physical', 'AoE', 'Tank', 'Beginner-Friendly'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Physical',
  defenseType: 'Life',
  dpsEstimate: '1.5M',
  likes: 876,
  author: 'TankMaster',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Ground Slam + Juggernaut ascendancy provides extremely high tankiness. Nearly unkillable, ideal for first-time POE2 players. Stable damage output and smooth leveling.',
  coreSkills: ['Ground Slam', 'Enduring Cry', 'Immortal Call', 'Leap Slam', 'Warchief Totem'],
  keyNodes: [
    'Juggernaut Ascendancy',
    'Unwavering Stance',
    'Iron Reflexes',
    'Resolute Technique',
    'Constitution',
    'Barbarism',
  ],
  gearKeywords: [
    'Armour',
    '% increased maximum Life',
    'Endurance Charges',
    'Physical Damage Reduction',
    'Stun Threshold',
    'Two-Handed Mace',
  ],
  levelingPath: [
    'Lv1-30: Ground Slam all the way, focus on armour and life gear, grab Resolute Technique early',
    'Lv30-60: Add Enduring Cry + Immortal Call defense loop, take Unwavering Stance',
    'Lv60-80: Complete Juggernaut ascendancy, optimize total armour, enter maps',
    'Lv80+: Target 10k+ life, max armour, challenge endgame bosses',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Ground_Slam',
};

const marauderBleed: BuildEntry = {
  id: 'marauder-bleed-001',
  name: 'Bleed Gladiator',
  class: 'Warrior',
  ascendancy: 'Gladiator',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Physical', 'Bleed', 'DoT', 'Melee'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Physical',
  defenseType: 'Life',
  dpsEstimate: '2.8M',
  likes: 345,
  author: 'BleedBuild',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Bleed DoT mechanics excel in boss fights, and Gladiator ascendancy provides bleed explosion clear. Physical damage + bleed multiplier scale together for extremely high endgame DPS.',
  coreSkills: ['Lacerate', 'Bladestorm', 'Blood Rage', 'Vulnerability', 'Haemophilia'],
  keyNodes: [
    'Gratuitous Violence',
    'Bloodlust',
    'Crimson Dance',
    'Wound Aggravation',
    'Vitality Void',
  ],
  gearKeywords: [
    'Bleed Damage',
    'Physical Damage over Time Multiplier',
    'Attack Speed',
    '% increased maximum Life',
    'Bleed Duration',
    'Sword / Axe',
  ],
  levelingPath: [
    'Lv1-30: Sunder for clearing, find bleed affix gear, path through life nodes',
    'Lv30-60: Switch to Lacerate, take Gratuitous Violence for bleed explosions, add Blood Rage',
    'Lv60-80: Complete bleed setup, add Vulnerability curse, enter maps',
    'Lv80+: Optimize bleed DoT multiplier, target Haemophilia gloves',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Lacerate',
};

// ─── SHADOW / HUNTER BUILDS ──────────────────────────────────────────────────

const shadowTrap: BuildEntry = {
  id: 'shadow-trap-001',
  name: 'Lightning Trap Saboteur',
  class: 'Shadow',
  ascendancy: 'Saboteur',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Lightning', 'Trap', 'AoE', 'Safe'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Lightning',
  defenseType: 'ES',
  dpsEstimate: '2.5M',
  likes: 267,
  author: 'TrapGod',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Trap builds let you place traps from a safe distance, dealing massive damage when enemies trigger them. Saboteur ascendancy provides trap throwing speed and damage bonuses, excelling at endgame bosses.',
  coreSkills: ['Lightning Trap', 'Cluster Trap Support', 'Trap and Mine Damage', 'Charged Traps'],
  keyNodes: [
    'Ambush and Assassinate',
    'Born in the Shadows',
    'Pyromaniac',
    'Trap Mastery',
    'Acrobatics',
  ],
  gearKeywords: [
    'Trap Damage',
    'Trap Throwing Speed',
    'Lightning Damage',
    'Energy Shield',
    'Critical Strike Chance',
    'Shock Chance',
  ],
  levelingPath: [
    'Lv1-30: Fire Trap as transition, path through ES nodes, take Acrobatics',
    'Lv30-60: Switch to Lightning Trap, add Cluster Trap, take Saboteur ascendancy',
    'Lv60-80: Complete trap setup, optimize ES, enter maps',
    'Lv80+: Push trap throwing speed cap, optimize lightning damage',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Lightning_Trap',
};

const shadowPoison: BuildEntry = {
  id: 'shadow-poison-001',
  name: 'Poison Blade Vortex Assassin',
  class: 'Shadow',
  ascendancy: 'Assassin',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 4,
  tags: ['Chaos', 'Poison', 'Spell', 'Crit'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Chaos',
  defenseType: 'ES',
  dpsEstimate: '3.5M',
  likes: 389,
  author: 'PoisonMaster',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Blade Vortex + poison combo delivers extremely high single-target boss DPS. Assassin ascendancy provides crit and poison bonuses, making it an endgame boss killer. Requires some mechanical skill.',
  coreSkills: ['Blade Vortex', 'Void Manipulation', 'Deadly Ailments', 'Unbound Ailments', 'Despair'],
  keyNodes: [
    'Noxious Strike',
    'Toxic Delivery',
    'Ambush and Assassinate',
    'Opportunistic',
    'Vile Toxins',
  ],
  gearKeywords: [
    'Chaos Damage over Time Multiplier',
    'Poison Chance',
    'Critical Strike Chance',
    'Energy Shield',
    '+1 to Level of Chaos Skills',
    'Wither Effect',
  ],
  levelingPath: [
    'Lv1-30: Ethereal Knives as transition, path through ES nodes, cap chaos resistance',
    'Lv30-60: Switch to Blade Vortex, add poison supports, take Assassin ascendancy',
    'Lv60-80: Complete poison setup, add Despair curse, enter maps',
    'Lv80+: Push Chaos DoT Multi cap, optimize critical strike chance',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Blade_Vortex',
};

// ─── TEMPLAR / DUELIST BUILDS ────────────────────────────────────────────────

const templarRF: BuildEntry = {
  id: 'templar-rf-001',
  name: 'Righteous Fire Inquisitor',
  class: 'Templar',
  ascendancy: 'Inquisitor',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Fire', 'Spell', 'DoT', 'AoE', 'Unique'],
  gameStage: ['Mapping', 'Endgame'],
  damageType: 'Fire',
  defenseType: 'Life',
  dpsEstimate: '1.8M',
  likes: 423,
  author: 'RFGod',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Righteous Fire continuously burns all nearby enemies — you just walk and clear. Inquisitor ascendancy provides sacred damage bonuses, making it one of the most relaxed endgame map builds.',
  coreSkills: ['Righteous Fire', 'Scorching Ray', 'Purity of Fire', 'Vitality', 'Enduring Cry'],
  keyNodes: [
    'Zealots Oath',
    'Divine Shield',
    'Elemental Equilibrium',
    'Inquisitor Ascendancy',
    'Constitution',
    'Barbarism',
  ],
  gearKeywords: [
    'Life Regeneration',
    '% increased maximum Life',
    'Fire Resistance',
    'Burning Damage',
    'Spell Damage',
    'Armour',
  ],
  levelingPath: [
    'Lv1-30: Generic skill transition, focus on life and fire resistance gear',
    'Lv30-60: Light up Zealots Oath, start using RF, add Purity of Fire',
    'Lv60-80: Complete RF setup, optimize life regeneration, enter maps',
    'Lv80+: Push high life regen, challenge high-tier maps',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Righteous_Fire',
};

const templarLightning: BuildEntry = {
  id: 'templar-lightning-001',
  name: 'Storm Call Hierophant',
  class: 'Templar',
  ascendancy: 'Hierophant',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Lightning', 'Spell', 'AoE', 'Totem'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Lightning',
  defenseType: 'ES',
  dpsEstimate: '2.3M',
  likes: 312,
  author: 'StormCaller',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Storm Call + totem mechanics let you deal damage from a safe distance. Hierophant ascendancy provides extra totems and mana efficiency, ideal for players who enjoy strategic gameplay.',
  coreSkills: ['Storm Call', 'Ancestral Warchief', 'Conductivity', 'Wrath', 'Arcane Surge'],
  keyNodes: [
    'Ancestral Bond',
    'Elemental Equilibrium',
    'Hierophant Ascendancy',
    'Arcane Guarding',
    'Static Electricity',
  ],
  gearKeywords: [
    '+% Lightning Damage',
    'Spell Damage',
    'Energy Shield',
    'Totem Damage',
    'Cast Speed',
    'Lightning Penetration',
  ],
  levelingPath: [
    'Lv1-30: Holy Flame Totem as transition, path through ES nodes',
    'Lv30-60: Switch to Storm Call, add totem supports, take Hierophant ascendancy',
    'Lv60-80: Complete totem setup, add Conductivity curse, enter maps',
    'Lv80+: Optimize totem damage, push lightning penetration cap',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Storm_Call',
};

const duelistReave: BuildEntry = {
  id: 'duelist-reave-001',
  name: 'Reave Slayer',
  class: 'Duelist',
  ascendancy: 'Slayer',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 2,
  tags: ['Physical', 'Melee', 'AoE', 'Leech'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Physical',
  defenseType: 'Life',
  dpsEstimate: '2.0M',
  likes: 234,
  author: 'SlayerBuild',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Reave AoE expands with each kill, and Slayer ascendancy provides excess leech and kill bonuses. Smooth clear, survival through leech, ideal for players who enjoy melee.',
  coreSkills: ['Reave', 'Blood Rage', 'Berserk', 'Ancestral Warchief', 'Leap Slam'],
  keyNodes: [
    'Headsman',
    'Bane of Legends',
    'Brutal Fervour',
    'Slayer Ascendancy',
    'Gratuitous Violence',
  ],
  gearKeywords: [
    '% increased Physical Damage',
    'Attack Speed',
    'Life Leech',
    'Sword / Axe',
    '% increased maximum Life',
    'Frenzy Charges',
  ],
  levelingPath: [
    'Lv1-30: Double Strike as transition, path through life nodes, find leech gear',
    'Lv30-60: Switch to Reave, add Blood Rage, take Slayer ascendancy',
    'Lv60-80: Complete Reave setup, add Berserk, enter maps',
    'Lv80+: Optimize leech rate, push Frenzy charge cap',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Reave',
};

const rangerLightningArrow: BuildEntry = {
  id: 'ranger-lightning-arrow-001',
  name: 'Lightning Arrow Deadeye',
  class: 'Ranger',
  ascendancy: 'Deadeye',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 2,
  tags: ['Lightning', 'Bow', 'Attack', 'AoE'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Lightning',
  defenseType: 'Evasion',
  dpsEstimate: '2.4M',
  likes: 567,
  author: 'BowMaster',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Lightning Arrow chains between enemies for extremely high clear efficiency. Deadeye ascendancy provides extra projectiles and pierce, making it one of the most popular bow builds.',
  coreSkills: ['Lightning Arrow', 'Barrage', 'Herald of Thunder', 'Conductivity', 'Grace'],
  keyNodes: [
    'Acrobatics',
    'Phase Acrobatics',
    'Endless Munitions',
    'Deadeye Ascendancy',
    'Ballistic Mastery',
  ],
  gearKeywords: [
    'Added Lightning Damage',
    '+% Lightning Damage',
    'Attack Speed',
    'Evasion Rating',
    'Critical Strike Chance',
    'Shock Chance',
  ],
  levelingPath: [
    'Lv1-30: Split Arrow as transition, path through evasion nodes, grab Acrobatics early',
    'Lv30-60: Switch to Lightning Arrow, add Herald of Thunder, take Deadeye ascendancy',
    'Lv60-80: Complete lightning bow setup, add Conductivity curse, enter maps',
    'Lv80+: Optimize projectile count, push lightning penetration cap',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Lightning_Arrow',
};

const witchDetonate: BuildEntry = {
  id: 'witch-detonate-001',
  name: 'Detonate Dead Witch',
  class: 'Witch',
  ascendancy: 'Necromancer',
  version: '0.5.x',
  season: 'Runes of Aldur',
  difficulty: 3,
  tags: ['Fire', 'Spell', 'AoE', 'Corpse'],
  gameStage: ['Campaign', 'Mapping', 'Endgame'],
  damageType: 'Fire',
  defenseType: 'ES',
  dpsEstimate: '3.2M',
  likes: 445,
  author: 'CorpseExploder',
  lastUpdated: '2026-07-03',
  whyThisBuild:
    'Detonate Dead uses enemy life as a damage source, excelling against high-life bosses. Necromancer ascendancy provides corpse generation, performing well in both clearing and boss fights.',
  coreSkills: ['Detonate Dead', 'Desecrate', 'Volatile Dead', 'Combustion Support', 'Spell Cascade'],
  keyNodes: [
    'Elemental Overload',
    'Mistress of Sacrifice',
    'Corpse Pact',
    'Fire Penetration cluster',
    'Ghost Reaver',
  ],
  gearKeywords: [
    '+% Fire Damage',
    'Spell Damage',
    'Energy Shield',
    'Fire Penetration',
    'Cast Speed',
    'Corpse Life',
  ],
  levelingPath: [
    'Lv1-30: Fireball as transition, path through ES nodes, cap fire resistance',
    'Lv30-60: Switch to Detonate Dead + Desecrate, take Necromancer ascendancy',
    'Lv60-80: Complete corpse explosion setup, add Volatile Dead, enter maps',
    'Lv80+: Maximize total ES, push fire penetration cap',
  ],
  poe2dbLink: 'https://poe2db.tw/us/Detonate_Dead',
};

// ─── EXPORT ──────────────────────────────────────────────────────────────────

const FALLBACK_BUILDS: BuildEntry[] = [
  witchFireball,
  witchArc,
  witchZombie,
  witchColdSnap,
  witchDetonate,
  rangerTornado,
  rangerPoison,
  rangerIceShot,
  rangerLightningArrow,
  marauderCyclone,
  marauderGroundSlam,
  marauderBleed,
  shadowTrap,
  shadowPoison,
  templarRF,
  templarLightning,
  duelistReave,
];

const syncedBuilds = (syncedBuildCatalog as { builds?: BuildEntry[] }).builds ?? [];

export const BUILD_DATA_META = {
  generatedAt: syncedBuildCatalog.generatedAt,
  league: syncedBuildCatalog.league,
  sourceStatus: syncedBuildCatalog.sourceStatus,
};

export const ALL_BUILDS: BuildEntry[] = syncedBuilds.length > 0 ? syncedBuilds : FALLBACK_BUILDS;

export function getBuildById(id: string): BuildEntry | undefined {
  return ALL_BUILDS.find(b => b.id === id);
}

export function getBuildsByClass(className: string): BuildEntry[] {
  return ALL_BUILDS.filter(b => b.class.toLowerCase() === className.toLowerCase());
}

export function getBuildsByDamageType(damageType: string): BuildEntry[] {
  return ALL_BUILDS.filter(b => b.damageType.toLowerCase() === damageType.toLowerCase());
}

export function getBuildsByDefenseType(defenseType: string): BuildEntry[] {
  return ALL_BUILDS.filter(b => b.defenseType.toLowerCase() === defenseType.toLowerCase());
}

export function getTopBuilds(limit = 6): BuildEntry[] {
  return [...ALL_BUILDS].sort((a, b) => b.likes - a.likes).slice(0, limit);
}
