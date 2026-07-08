import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateDefense, getDefaultDefenseInput } from '../lib/calculator/defense.ts';
import { calculateDPS, getDefaultDPSInput } from '../lib/calculator/dps.ts';
import {
  calcArmourReduction,
  calcCritMultiplier,
  calcEffectiveDamage,
  calcEvasionChance,
} from '../lib/calculator/formulas.ts';

const approx = (actual: number, expected: number, epsilon = 0.0001) => {
  assert.ok(Math.abs(actual - expected) < epsilon, `${actual} should be close to ${expected}`);
};

test('stacks increased additively and more multiplicatively', () => {
  assert.equal(calcEffectiveDamage(100, 50, [20, 30]), 234);
});

test('uses total critical damage multiplier and caps crit chance at 95%', () => {
  approx(calcCritMultiplier(25, 200), 1.25);
  approx(calcCritMultiplier(100, 200), 1.95);
});

test('uses the PoE2 accuracy/evasion relationship', () => {
  approx(calcEvasionChance(1000, 1000), 1 - 1250 / 1300);
  assert.equal(calcEvasionChance(1000, 0), 0.95);
});

test('uses the armour mitigation formula against hit size', () => {
  approx(calcArmourReduction(1000, 1000), 1 / 11);
});

test('calculates default DPS with PoE2 default critical damage', () => {
  const result = calculateDPS(getDefaultDPSInput());

  assert.equal(result.totalDPS, 22);
  assert.equal(result.avgHit, 16);
  assert.equal(result.critMultiplier, 200);
});

test('applies PoE2 attribute bonuses without inventing ES, armour, or evasion bonuses', () => {
  const result = calculateDefense({
    ...getDefaultDefenseInput(),
    baseLife: 100,
    flatLife: 20,
    increasedLife: 10,
    baseEnergyShield: 100,
    increasedES: 50,
    baseArmour: 1000,
    increasedArmour: 50,
    baseEvasion: 1000,
    increasedEvasion: 50,
    strength: 50,
    dexterity: 100,
    intelligence: 100,
  });

  assert.equal(result.totalLife, 242);
  assert.equal(result.totalEnergyShield, 150);
  assert.equal(result.totalArmour, 1500);
  assert.equal(result.totalEvasion, 1500);
  assert.equal(result.evasionChance, 14);
});
