import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateBuild } from '../lib/calculator/buildSimulator.ts';
import { calculateDPS } from '../lib/calculator/dps.ts';
import { getDefaultDefenseInput } from '../lib/calculator/defense.ts';
import { getDefaultDPSInput } from '../lib/calculator/dps.ts';

test('applies passive nodes and gear modifiers to DPS and defense inputs', () => {
  const result = calculateBuild({
    allocatedPassives: ['str_start', 'str2', 'str4', 'dex1', 'crit1', 'mid3'],
    gearSlots: {
      Ring1: {
        slot: 'Ring1',
        itemName: 'Ruby Band',
        mods: ['+50 to maximum Life', '+15% to Fire Resistance', '20% increased Fire Damage'],
      },
    },
    gemSockets: [],
    dpsInput: getDefaultDPSInput(),
    defenseInput: getDefaultDefenseInput(),
  });

  assert.equal(result.bonuses.strength, 10);
  assert.equal(result.effectiveDefenseInput.flatLife, 65);
  assert.equal(result.effectiveDefenseInput.fireResist, 23);
  assert.equal(result.effectiveDPSInput.increasedPhysDamage, 4);
  assert.equal(result.effectiveDPSInput.increasedFireDamage, 20);
  assert.equal(result.effectiveDPSInput.increasedAttackSpeed, 3);
  assert.equal(result.effectiveDPSInput.increasedCritChance, 10);
});

test('applies active skill and support gem scaling to DPS inputs', () => {
  const result = calculateBuild({
    allocatedPassives: [],
    gearSlots: {},
    gemSockets: [
      {
        skillId: 'fireball',
        supportIds: ['controlled_destruction', 'added_fire_damage', null, null, null],
        level: 3,
        quality: 0,
      },
    ],
    dpsInput: getDefaultDPSInput(),
    defenseInput: getDefaultDefenseInput(),
  });

  assert.equal(result.activeSkill?.name, 'Fireball');
  assert.equal(result.effectiveDPSInput.skillDamageEffectiveness, 1.4);
  assert.deepEqual(result.effectiveDPSInput.moreDamage, [44]);
  assert.equal(result.effectiveDPSInput.addedFireDamageMin, 15);
  assert.equal(result.effectiveDPSInput.addedFireDamageMax, 35);
  assert.equal(result.effectiveDPSInput.increasedElemDamage, 10);
});

test('parses common PoE2 gear modifier variants into simulator bonuses', () => {
  const result = calculateBuild({
    allocatedPassives: [],
    gearSlots: {
      MainHand: {
        slot: 'MainHand',
        itemName: 'Elemental Staff',
        mods: [
          'Adds 4 to 9 Fire Damage',
          'Adds 2 to 6 Cold Damage',
          'Adds 1 to 14 Lightning Damage',
          'Adds 3 to 7 Physical Damage',
          '18% increased Global Critical Hit Chance',
          '+22% to Critical Hit Damage Bonus',
          '12% more Attack Speed',
        ],
      },
      Body: {
        slot: 'Body',
        itemName: 'Hybrid Vestment',
        mods: [
          '+25 to Strength and Dexterity',
          '40% increased Armour and Evasion',
          '+120 to Armour and Evasion',
          '+32% to all Elemental Resistances',
          '+1% to all maximum Elemental Resistances',
          '-10% to Chaos Resistance',
          '+8% chance to Block',
          '+5% chance to Block Spell Damage',
        ],
      },
    },
    gemSockets: [],
    dpsInput: getDefaultDPSInput(),
    defenseInput: getDefaultDefenseInput(),
  });

  assert.equal(result.bonuses.strength, 25);
  assert.equal(result.bonuses.dexterity, 25);
  assert.equal(result.bonuses.intelligence, 0);
  assert.equal(result.effectiveDefenseInput.baseArmour, 120);
  assert.equal(result.effectiveDefenseInput.baseEvasion, 120);
  assert.equal(result.effectiveDefenseInput.increasedArmour, 40);
  assert.equal(result.effectiveDefenseInput.increasedEvasion, 40);
  assert.equal(result.effectiveDefenseInput.fireResist, 32);
  assert.equal(result.effectiveDefenseInput.coldResist, 32);
  assert.equal(result.effectiveDefenseInput.lightningResist, 32);
  assert.equal(result.effectiveDefenseInput.maxFireResist, 76);
  assert.equal(result.effectiveDefenseInput.chaosResist, -70);
  assert.equal(result.effectiveDefenseInput.blockChance, 8);
  assert.equal(result.effectiveDefenseInput.spellBlockChance, 5);
  assert.equal(result.effectiveDPSInput.addedPhysDamageMin, 3);
  assert.equal(result.effectiveDPSInput.addedPhysDamageMax, 7);
  assert.equal(result.effectiveDPSInput.addedFireDamageMin, 4);
  assert.equal(result.effectiveDPSInput.addedFireDamageMax, 9);
  assert.equal(result.effectiveDPSInput.addedColdDamageMin, 2);
  assert.equal(result.effectiveDPSInput.addedColdDamageMax, 6);
  assert.equal(result.effectiveDPSInput.addedLightningDamageMin, 1);
  assert.equal(result.effectiveDPSInput.addedLightningDamageMax, 14);
  assert.equal(result.effectiveDPSInput.increasedCritChance, 18);
  assert.equal(result.effectiveDPSInput.critMultiplier, 222);
  assert.deepEqual(result.effectiveDPSInput.moreAttackSpeed, [12]);
  assert.equal(calculateDPS(result.effectiveDPSInput).effectiveAttackSpeed, 1.57);
});
