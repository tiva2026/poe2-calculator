// meta-rules.ts
// Current patch/league facts are manually maintained from official sources first.
// Official sources checked 2026-07-03:
//   - https://www.pathofexile.com/forum/view-thread/3932540 (0.5.0 patch notes)
//   - https://www.pathofexile.com/forum/view-thread/3912492 (0.5.0 FAQ / Runes of Aldur start)
// Third-party reference sources:
//   - https://poe.ninja/poe2 (economy/build overviews)
//   - https://poe2db.tw (skill/item/mod reference)

export type MetaEntry = {
  buildName: string;
  metaTier: 'S' | 'A' | 'B' | 'C';
  reason: string;
  buffedInSeason: boolean;
  nerfedInSeason: boolean;
};

// Starter-template confidence, not a live ladder tier list.
export const SEASON_META: Record<string, MetaEntry> = {
  'fireball-sorcerer': {
    buildName: 'Fireball Sorcerer',
    metaTier: 'A',
    reason: 'Starter spell template retained as a safe explanation/demo build. Verify exact skill balance against current patch before treating it as meta.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'tornado-shot-deadeye': {
    buildName: 'Tornado Shot Deadeye',
    metaTier: 'C',
    reason: 'Legacy bow template kept for comparison only; not treated as a current top recommendation.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'lightning-conduit-witch': {
    buildName: 'Lightning Conduit Witch',
    metaTier: 'B',
    reason: 'Lightning spell template retained for keyword matching; current patch validation required.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'boneshatter-warrior': {
    buildName: 'Boneshatter Warrior',
    metaTier: 'B',
    reason: 'Melee starter template; current exact skill balance is not asserted.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'raise-zombie-witch': {
    buildName: 'Raise Zombie Necromancer',
    metaTier: 'B',
    reason: 'Summoner-style starter template; current exact minion balance is not asserted.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'ice-shot-ranger': {
    buildName: 'Ice Shot Ranger',
    metaTier: 'B',
    reason: 'Cold bow starter template retained for keyword matching.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'detonate-dead-witch': {
    buildName: 'Detonate Dead Witch',
    metaTier: 'B',
    reason: 'Corpse-skill template retained; not asserted as current S-tier.',
    buffedInSeason: false,
    nerfedInSeason: false,
  },
  'reave-duelist': {
    buildName: 'Reave Duelist',
    metaTier: 'B',
    reason: 'Solid melee clear. Requires good gear investment for endgame.',
    buffedInSeason: false,
    nerfedInSeason: true,
  },
};

export const CURRENT_SEASON = {
  name: 'Runes of Aldur',
  expansionName: 'Return of the Ancients',
  startDate: '2026-05-29',
  patchVersion: '0.5.0',
  metaTier: 'A' as 'S' | 'A' | 'B' | 'C',
  lastVerified: '2026-07-03',
  sourceUrls: [
    'https://www.pathofexile.com/forum/view-thread/3932540',
    'https://www.pathofexile.com/forum/view-thread/3912492',
    'https://poe.ninja/poe2',
    'https://poe2db.tw',
  ],
  majorChanges: [
    '0.5.0 added the Runes of Aldur league',
    'Endgame Atlas was overhauled',
    'Act IV and three interlude acts were added',
    'Two new Ascendancy classes were added',
  ],
};

export function getMetaBonus(buildId: string): MetaEntry | null {
  return SEASON_META[buildId] ?? null;
}

export function getTopMetaBuilds(): MetaEntry[] {
  return Object.values(SEASON_META)
    .filter(e => e.metaTier === 'S' || e.metaTier === 'A')
    .sort((a, b) => {
      const tierOrder = { S: 0, A: 1, B: 2, C: 3 };
      return tierOrder[a.metaTier] - tierOrder[b.metaTier];
    });
}
