import assert from 'node:assert/strict';
import test from 'node:test';
import {
  decodeBuildCode,
  encodeBuildState,
  sanitizeImportedBuild,
} from '../lib/store/buildSerialization.ts';
import { calculateBuild } from '../lib/calculator/buildSimulator.ts';
import { getDefaultDPSInput } from '../lib/calculator/dps.ts';
import { getDefaultDefenseInput } from '../lib/calculator/defense.ts';
import { useBuildStore } from '../lib/store/buildStore.ts';

test('encodes unicode build names into URL-safe share codes', () => {
  const code = encodeBuildState({
    buildName: '火焰 Witch + crit',
    characterClass: 'Witch',
    level: 42,
    allocatedPassives: ['fire-damage'],
    gemSockets: [],
    gearSlots: {},
    dpsInput: getDefaultDPSInput(),
    defenseInput: getDefaultDefenseInput(),
  });

  assert.doesNotMatch(code, /[+/=]/);
  assert.equal(decodeBuildCode(code)?.buildName, '火焰 Witch + crit');
});

test('sanitizes partial imports with defaults and bounded scalar values', () => {
  const sanitized = sanitizeImportedBuild({
    buildName: 123,
    characterClass: 'Witch',
    level: 999,
    allocatedPassives: ['a', 1, 'b'],
    dpsInput: { weaponDamageMin: 99 },
    defenseInput: { chaosResist: -30 },
  });

  assert.equal(sanitized.buildName, undefined);
  assert.equal(sanitized.characterClass, 'Witch');
  assert.equal(sanitized.level, 100);
  assert.deepEqual(sanitized.allocatedPassives, ['a', 'b']);
  assert.equal(sanitized.dpsInput?.weaponDamageMin, 99);
  assert.equal(sanitized.dpsInput?.weaponDamageMax, getDefaultDPSInput().weaponDamageMax);
  assert.equal(sanitized.defenseInput?.chaosResist, -30);
  assert.equal(sanitized.defenseInput?.baseLife, getDefaultDefenseInput().baseLife);
});

test('rejects malformed share codes', () => {
  assert.equal(decodeBuildCode('not a valid share code'), null);
});

test('restores full simulator state from a serialized share code', () => {
  const store = useBuildStore.getState();
  store.resetBuild();

  useBuildStore.getState().setBuildName('Round Trip Fire Build');
  useBuildStore.getState().setCharacterClass('Witch');
  useBuildStore.getState().setLevel(72);
  useBuildStore.getState().togglePassive('str_start');
  useBuildStore.getState().togglePassive('int7');
  useBuildStore.getState().updateGemSocket(0, {
    skillId: 'fireball',
    supportIds: ['added_fire_damage', 'controlled_destruction', null, null, null],
    level: 5,
    quality: 10,
  });
  useBuildStore.getState().updateGearSlot('MainHand', {
    itemName: 'Round Trip Wand',
    mods: ['Adds 4 to 9 Fire Damage', '+50 to maximum Life', '+20% to Fire Resistance'],
  });
  useBuildStore.getState().updateDPSInput({ weaponDamageMin: 12, weaponDamageMax: 24 });
  useBuildStore.getState().updateDefenseInput({ baseLife: 80 });

  const shareCode = useBuildStore.getState().serializeBuild();
  const decoded = decodeBuildCode(shareCode);
  assert.ok(decoded);

  useBuildStore.getState().resetBuild();
  useBuildStore.getState().loadBuild(decoded);

  const restored = useBuildStore.getState();
  assert.equal(restored.buildName, 'Round Trip Fire Build');
  assert.equal(restored.characterClass, 'Witch');
  assert.equal(restored.level, 72);
  assert.deepEqual(restored.allocatedPassives, ['str_start', 'int7']);
  assert.equal(restored.gemSockets[0].skillId, 'fireball');
  assert.equal(restored.gemSockets[0].supportIds[0], 'added_fire_damage');
  assert.equal(restored.gearSlots.MainHand.itemName, 'Round Trip Wand');
  assert.deepEqual(restored.gearSlots.MainHand.mods, [
    'Adds 4 to 9 Fire Damage',
    '+50 to maximum Life',
    '+20% to Fire Resistance',
  ]);

  const simulation = calculateBuild({
    allocatedPassives: restored.allocatedPassives,
    gearSlots: restored.gearSlots,
    gemSockets: restored.gemSockets,
    dpsInput: restored.dpsInput,
    defenseInput: restored.defenseInput,
  });

  assert.equal(simulation.activeSkill?.id, 'fireball');
  assert.equal(simulation.effectiveDPSInput.weaponDamageMin, 12);
  assert.equal(simulation.effectiveDPSInput.addedFireDamageMin, 19);
  assert.equal(simulation.effectiveDPSInput.increasedFireDamage, 5);
  assert.equal(simulation.effectiveDPSInput.moreDamage.length, 1);
  assert.equal(simulation.effectiveDefenseInput.baseLife, 80);
  assert.equal(simulation.effectiveDefenseInput.strength, 10);
  assert.equal(simulation.effectiveDefenseInput.flatLife, 50);
  assert.equal(simulation.effectiveDefenseInput.fireResist, 20);

  useBuildStore.getState().resetBuild();
});
