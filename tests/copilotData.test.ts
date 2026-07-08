import assert from 'node:assert/strict';
import test from 'node:test';
import { runCopilotEngine } from '../lib/copilot/rule-engine.ts';
import { CURRENT_SEASON } from '../lib/copilot/meta-rules.ts';
import { ALL_BUILDS, BUILD_DATA_META } from '../lib/data/builds-db.ts';

test('uses verified current league metadata instead of stale Season 2 placeholders', () => {
  assert.equal(CURRENT_SEASON.name, 'Runes of Aldur');
  assert.equal(CURRENT_SEASON.expansionName, 'Return of the Ancients');
  assert.equal(CURRENT_SEASON.patchVersion, '0.5.0');
  assert.equal(CURRENT_SEASON.startDate, '2026-05-29');
  assert.ok(CURRENT_SEASON.sourceUrls.some((url) => url.includes('pathofexile.com/forum')));
});

test('copilot respects explicit melee beginner intent before filling diverse recommendations', () => {
  const result = runCopilotEngine({
    description: '我想玩近战物理 + 高防御，新手，简单好上手',
  });

  assert.equal(result.builds.length, 3);
  for (const build of result.builds) {
    assert.equal(build.damageType, 'Physical');
    assert.equal(build.defenseType, 'Life');
    assert.ok(build.tags.includes('Melee'), `${build.name} should be a melee template`);
    assert.ok(build.difficulty <= 2, `${build.name} should not be an advanced template`);
    assert.ok(!build.tags.includes('Bow'), `${build.name} should not be a bow template`);
  }
});

test('copilot does not infer Ranger from generic physical damage wording', () => {
  const result = runCopilotEngine({
    description: 'Melee physical with high defense, beginner friendly',
  });

  assert.ok(!result.inputSummary.includes('Class: Ranger'));
  assert.equal(result.inputSummary, 'Based on your description, I detected: Damage: Physical');
});

test('build catalog is generated from synced poe.ninja and poe2db data', () => {
  assert.equal(BUILD_DATA_META.league.name, 'Runes of Aldur');
  assert.ok(BUILD_DATA_META.league.totalCharacters > 1000);
  assert.ok(BUILD_DATA_META.sourceStatus.poe2dbSkillCount > 100);
  assert.ok(BUILD_DATA_META.sourceStatus.poeNinjaClassCount > 0);
  assert.ok((BUILD_DATA_META.sourceStatus.poeNinjaSkillUsageCount ?? 0) >= 10);
  assert.ok((BUILD_DATA_META.sourceStatus.officialForumGuideCount ?? 0) >= 1);
  assert.ok(ALL_BUILDS.length >= 10);
  assert.ok(ALL_BUILDS.every((build) => build.author === 'poe.ninja + poe2db sync'));
  assert.ok(ALL_BUILDS.every((build) => build.poe2dbLink?.startsWith('https://poe2db.tw/us/')));
  assert.ok(ALL_BUILDS.some((build) => (build.observedSkillUsage?.count ?? 0) > 0));
  assert.ok(ALL_BUILDS.some((build) => build.sources?.poeNinjaSearch?.includes('/search?overview=')));
});
