// AI Build Copilot - Rule Engine
// Rule-based recommendation over the synced poe.ninja / poe2db catalog.
// The interface can later support an LLM planner without changing callers.
//
// Data sources:
//   - Build data: lib/data/builds-db.ts (generated with hand-curated fallback)
//   - Class rules: lib/copilot/class-rules.ts
//   - Damage rules: lib/copilot/damage-rules.ts
//   - Defense rules: lib/copilot/defense-rules.ts
//   - Meta rules: lib/copilot/meta-rules.ts

import { CLASS_RULES } from './class-rules';
import { DEFENSE_RULES } from './defense-rules';
import { SEASON_META, CURRENT_SEASON } from './meta-rules';
import { ALL_BUILDS, type BuildEntry } from '../data/builds-db';

// ─── Types ────────────────────────────────────────────────────────────────────

export type CopilotInput = {
  description: string;       // free-text user description
  preferredClass?: string;   // one of 6 classes
  preferredDamage?: string;  // Physical / Fire / Cold / Lightning / Chaos
  preferredDefense?: string; // Life / ES / MoM
  difficulty?: 'casual' | 'advanced' | 'hardcore';
};

export type CopilotBuildResult = {
  id: string;
  name: string;
  class: string;
  ascendancy?: string;
  whyThisBuild: string;
  coreSkills: string[];
  keyNodes: string[];
  gearKeywords: string[];
  levelingPath: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  damageType: string;
  defenseType: string;
  metaTier?: 'S' | 'A' | 'B' | 'C';
  score: number;
  tags: string[];
  likes: number;
  poe2dbLink?: string;
};

export type CopilotOutput = {
  builds: CopilotBuildResult[];
  seasonInfo: {
    name: string;
    startDate: string;
    patchVersion: string;
  };
  inputSummary: string;
};

// ─── Keyword Mappings ─────────────────────────────────────────────────────────

const CHINESE_CLASS_MAP: Record<string, string> = {
  '女巫': 'Witch',
  '巫师': 'Witch',
  '法师': 'Witch',
  '游侠': 'Ranger',
  '弓手': 'Ranger',
  '弓箭手': 'Ranger',
  '野蛮人': 'Marauder',
  '战士': 'Warrior',
  '武士': 'Warrior',
  '决斗者': 'Duelist',
  '圣堂武僧': 'Templar',
  '牧师': 'Templar',
  '暗影': 'Shadow',
  '刺客': 'Shadow',
};

const CHINESE_DAMAGE_MAP: Record<string, string> = {
  '物理': 'Physical',
  '物理伤害': 'Physical',
  '近战物理': 'Physical',
  '火': 'Fire',
  '火焰': 'Fire',
  '火伤': 'Fire',
  '冰': 'Cold',
  '冰冷': 'Cold',
  '冰霜': 'Cold',
  '冷': 'Cold',
  '雷': 'Lightning',
  '闪电': 'Lightning',
  '雷电': 'Lightning',
  '混沌': 'Chaos',
  '毒': 'Chaos',
  '毒素': 'Chaos',
  '腐蚀': 'Chaos',
};

const CHINESE_DEFENSE_MAP: Record<string, string> = {
  '血量': 'Life',
  '生命': 'Life',
  '血': 'Life',
  '能量护盾': 'ES',
  '护盾': 'ES',
  '法力护盾': 'MoM',
  '闪避': 'Evasion',
  '高防御': 'Life',
  '防御': 'Life',
  '坦克': 'Life',
};

const DIFFICULTY_KEYWORDS: Record<string, number[]> = {
  '新手': [1, 2],
  '简单': [1, 2],
  '休闲': [1, 2],
  '入门': [1, 2],
  '好上手': [1, 2],
  '容易': [1, 2],
  '进阶': [3, 4],
  '中级': [3, 4],
  '有挑战': [3, 4],
  '硬核': [4, 5],
  '高难度': [4, 5],
  '终局': [3, 4, 5],
  'endgame': [3, 4, 5],
};

const STRONG_CLASS_STYLE_MAP: Record<string, string> = {
  minion: 'Witch',
  summoner: 'Witch',
  bow: 'Ranger',
  archer: 'Ranger',
  trap: 'Shadow',
  mine: 'Shadow',
  totem: 'Templar',
};

function wantsMelee(input: CopilotInput): boolean {
  const desc = input.description.toLowerCase();
  return desc.includes('近战') || desc.includes('melee') || desc.includes('贴脸');
}

function wantsRanged(input: CopilotInput): boolean {
  const desc = input.description.toLowerCase();
  return desc.includes('远程') || desc.includes('ranged') || desc.includes('弓') || desc.includes('弓箭');
}

// ─── Input Resolution ─────────────────────────────────────────────────────────

function resolveClass(input: CopilotInput): string | null {
  if (input.preferredClass) return input.preferredClass;
  const desc = input.description.toLowerCase();

  for (const [cn, en] of Object.entries(CHINESE_CLASS_MAP)) {
    if (desc.includes(cn)) return en;
  }

  const classNames = ['Witch', 'Ranger', 'Marauder', 'Warrior', 'Duelist', 'Templar', 'Shadow'];
  for (const cls of classNames) {
    if (desc.includes(cls.toLowerCase())) return cls;
  }

  for (const [style, className] of Object.entries(STRONG_CLASS_STYLE_MAP)) {
    if (desc.includes(style)) return className;
  }

  return null;
}

function resolveDamage(input: CopilotInput): string | null {
  if (input.preferredDamage) return input.preferredDamage;
  const desc = input.description.toLowerCase();

  for (const [cn, en] of Object.entries(CHINESE_DAMAGE_MAP)) {
    if (desc.includes(cn)) return en;
  }

  const damageTypes = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
  for (const dt of damageTypes) {
    if (desc.includes(dt.toLowerCase())) return dt;
  }

  return null;
}

function resolveDefense(input: CopilotInput): string | null {
  if (input.preferredDefense) return input.preferredDefense;
  const desc = input.description.toLowerCase();

  for (const [cn, en] of Object.entries(CHINESE_DEFENSE_MAP)) {
    if (desc.includes(cn)) return en;
  }

  const defenseTypes = ['Life', 'ES', 'MoM', 'Evasion'];
  for (const dt of defenseTypes) {
    if (desc.includes(dt.toLowerCase())) return dt;
  }

  return null;
}

function resolveDifficultyRange(input: CopilotInput): number[] {
  if (input.difficulty === 'casual') return [1, 2];
  if (input.difficulty === 'advanced') return [3, 4];
  if (input.difficulty === 'hardcore') return [4, 5];

  const desc = input.description.toLowerCase();
  for (const [kw, range] of Object.entries(DIFFICULTY_KEYWORDS)) {
    if (desc.includes(kw)) return range;
  }

  return [1, 2, 3, 4, 5];
}

// ─── Scoring Logic ────────────────────────────────────────────────────────────

function scoreBuild(build: BuildEntry, input: CopilotInput): number {
  let score = 0;
  const desc = input.description.toLowerCase();

  const resolvedClass = resolveClass(input);
  if (resolvedClass && build.class.toLowerCase() === resolvedClass.toLowerCase()) {
    score += 40;
  }

  const resolvedDamage = resolveDamage(input);
  if (resolvedDamage) {
    const damageMatches = build.damageType.toLowerCase() === resolvedDamage.toLowerCase()
      || build.tags.some(tag => tag.toLowerCase() === resolvedDamage.toLowerCase());
    score += damageMatches ? 30 : -30;
  }

  const resolvedDefense = resolveDefense(input);
  if (resolvedDefense && build.defenseType.toLowerCase() === resolvedDefense.toLowerCase()) {
    score += 20;
  }

  const difficultyRange = resolveDifficultyRange(input);
  if (difficultyRange.includes(build.difficulty)) {
    score += 15;
  }

  // Meta tier bonus
  const metaKey = build.id.replace(/-001$/, '');
  const metaEntry = SEASON_META[metaKey];
  if (metaEntry) {
    const tierBonus: Record<string, number> = { S: 12, A: 8, B: 4, C: 0 };
    score += tierBonus[metaEntry.metaTier] ?? 0;
    if (metaEntry.buffedInSeason) score += 5;
    if (metaEntry.nerfedInSeason) score -= 8;
  }

  // Keyword matching
  const classRule = CLASS_RULES.find(r => r.class.toLowerCase() === build.class.toLowerCase());
  if (classRule) {
    classRule.styles.forEach(style => {
      if (desc.includes(style.toLowerCase())) score += 5;
    });
  }

  build.tags.forEach(tag => {
    if (desc.includes(tag.toLowerCase())) score += 3;
  });

  if (wantsMelee(input)) {
    score += build.tags.includes('Melee') ? 25 : -50;
    if (build.tags.includes('Bow') || build.tags.includes('Projectile')) score -= 40;
  }

  if (wantsRanged(input)) {
    score += build.tags.includes('Bow') || build.tags.includes('Projectile') ? 20 : -10;
  }

  if (desc.includes('高防御') || desc.includes('坦克') || desc.includes('tank')) {
    score += build.tags.includes('Tank') || build.defenseType === 'Life' ? 12 : -10;
  }

  if (desc.includes('新手') || desc.includes('简单') || desc.includes('好上手') || desc.includes('beginner')) {
    score += build.tags.includes('Beginner-Friendly') ? 12 : 0;
    if (build.difficulty >= 4) score -= 35;
  }

  score += Math.min(build.likes / 200, 5);

  return score;
}

// ─── Explanation Generator ────────────────────────────────────────────────────

function generateExplanation(build: BuildEntry, input: CopilotInput): string {
  const parts: string[] = [];
  const resolvedClass = resolveClass(input);
  const resolvedDamage = resolveDamage(input);
  const resolvedDefense = resolveDefense(input);

  if (resolvedClass && build.class.toLowerCase() === resolvedClass.toLowerCase()) {
    parts.push(`Matches your preferred class: ${build.class}`);
  }

  if (resolvedDamage && build.damageType.toLowerCase() === resolvedDamage.toLowerCase()) {
    parts.push(`${resolvedDamage} damage type matches your preference`);
  }

  if (resolvedDefense && build.defenseType.toLowerCase() === resolvedDefense.toLowerCase()) {
    const defenseRule = DEFENSE_RULES.find(r => r.type.toLowerCase() === resolvedDefense.toLowerCase());
    if (defenseRule) {
      parts.push(`${defenseRule.label} defense layer fits your needs`);
    }
  }

  const metaKey = build.id.replace(/-001$/, '');
  const metaEntry = SEASON_META[metaKey];
  if (metaEntry && (metaEntry.metaTier === 'S' || metaEntry.metaTier === 'A')) {
    parts.push(`${metaEntry.metaTier}-tier template confidence`);
  }

  const explanation = parts.length > 0
    ? `Why this build: ${parts.join('; ')}. ${build.whyThisBuild}`
    : build.whyThisBuild;

  return explanation;
}

// ─── Diversity Selection ──────────────────────────────────────────────────────

function selectDiverseTop3(sortedBuilds: BuildEntry[], input: CopilotInput): BuildEntry[] {
  const resolvedClass = resolveClass(input);
  const resolvedDamage = resolveDamage(input);
  const resolvedDefense = resolveDefense(input);
  const difficultyRange = resolveDifficultyRange(input);
  let constrainedBuilds = sortedBuilds;

  if (wantsMelee(input)) {
    constrainedBuilds = constrainedBuilds.filter(build => build.tags.includes('Melee'));
  } else if (wantsRanged(input)) {
    constrainedBuilds = constrainedBuilds.filter(build => build.tags.includes('Bow') || build.tags.includes('Projectile'));
  }

  if (difficultyRange.length < 5) {
    constrainedBuilds = constrainedBuilds.filter(build => difficultyRange.includes(build.difficulty));
  }

  if (resolvedDamage) {
    const damageBuilds = constrainedBuilds.filter(build =>
      build.damageType.toLowerCase() === resolvedDamage.toLowerCase()
      || build.tags.some(tag => tag.toLowerCase() === resolvedDamage.toLowerCase())
    );
    if (damageBuilds.length >= 3) constrainedBuilds = damageBuilds;
  }

  if (resolvedDefense) {
    const strictDefenseBuilds = constrainedBuilds.filter(build =>
      build.defenseType.toLowerCase() === resolvedDefense.toLowerCase()
    );
    const defenseBuilds = strictDefenseBuilds.length >= 3
      ? strictDefenseBuilds
      : constrainedBuilds.filter(build =>
        build.defenseType.toLowerCase() === resolvedDefense.toLowerCase()
        || (resolvedDefense === 'Life' && build.defenseType === 'Hybrid')
      );
    if (defenseBuilds.length >= 3) constrainedBuilds = defenseBuilds;
  }

  if (constrainedBuilds.length >= 3) {
    sortedBuilds = constrainedBuilds;
  }

  if (resolvedClass) {
    const classBuilds = sortedBuilds.filter(
      b => b.class.toLowerCase() === resolvedClass.toLowerCase()
    );
    const otherBuilds = sortedBuilds.filter(
      b => b.class.toLowerCase() !== resolvedClass.toLowerCase()
    );

    const result = [...classBuilds.slice(0, 3)];
    let i = 0;
    while (result.length < 3 && i < otherBuilds.length) {
      result.push(otherBuilds[i]);
      i++;
    }
    return result.slice(0, 3);
  }

  const result: BuildEntry[] = [];
  const usedClasses = new Set<string>();

  for (const build of sortedBuilds) {
    if (result.length >= 3) break;
    if (!usedClasses.has(build.class)) {
      result.push(build);
      usedClasses.add(build.class);
    }
  }

  if (result.length < 3) {
    for (const build of sortedBuilds) {
      if (result.length >= 3) break;
      if (!result.includes(build)) {
        result.push(build);
      }
    }
  }

  return result;
}

// ─── Main Engine ──────────────────────────────────────────────────────────────

export function runCopilotEngine(input: CopilotInput): CopilotOutput {
  const scored = ALL_BUILDS.map(build => ({
    build,
    score: scoreBuild(build, input),
  }));

  scored.sort((a, b) => b.score - a.score);

  const top3 = selectDiverseTop3(scored.map(s => s.build), input);

  const results: CopilotBuildResult[] = top3.map(build => {
    const metaKey = build.id.replace(/-001$/, '');
    const metaEntry = SEASON_META[metaKey];

    return {
      id: build.id,
      name: build.name,
      class: build.class,
      ascendancy: build.ascendancy,
      whyThisBuild: generateExplanation(build, input),
      coreSkills: build.coreSkills,
      keyNodes: build.keyNodes,
      gearKeywords: build.gearKeywords,
      levelingPath: build.levelingPath,
      difficulty: build.difficulty,
      damageType: build.damageType,
      defenseType: build.defenseType,
      metaTier: metaEntry?.metaTier,
      score: scoreBuild(build, input),
      tags: build.tags,
      likes: build.likes,
      poe2dbLink: build.poe2dbLink,
    };
  });

  const resolvedClass = resolveClass(input);
  const resolvedDamage = resolveDamage(input);
  const resolvedDefense = resolveDefense(input);
  const summaryParts: string[] = [];
  if (resolvedClass) summaryParts.push(`Class: ${resolvedClass}`);
  if (resolvedDamage) summaryParts.push(`Damage: ${resolvedDamage}`);
  if (resolvedDefense) summaryParts.push(`Defense: ${resolvedDefense}`);
  if (input.difficulty) summaryParts.push(`Difficulty: ${input.difficulty}`);

  const inputSummary = summaryParts.length > 0
    ? `Based on your description, I detected: ${summaryParts.join(', ')}`
    : 'Based on your description, here are 3 recommended build templates';

  return {
    builds: results,
    seasonInfo: {
      name: CURRENT_SEASON.name,
      startDate: CURRENT_SEASON.startDate,
      patchVersion: CURRENT_SEASON.patchVersion,
    },
    inputSummary,
  };
}
