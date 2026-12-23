import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPIRITUAL_ROOTS,
  getRootTierOdds,
  rollSpiritualRoot,
  getRootMeta,
} from '../data/roots';
import {
  AFFIX_ODDS,
  getReforgeCost,
  rerollItemAffixes,
  rollItemAffixes,
} from '../data/affixes';
import { ENCOUNTER_EVENTS } from '../data/encounters';
import { INITIAL_STATE, GameState } from '../types';
import { calcEff, getAffixTotals } from './stats';

test('spiritual root tier odds sum to 1 and scale upward with reincarnations', () => {
  const baseOdds = getRootTierOdds(0);
  const baseSum = baseOdds.common + baseOdds.rare + baseOdds.epic + baseOdds.mythic;
  assert.ok(Math.abs(baseSum - 1) < 1e-9);

  const highOdds = getRootTierOdds(6);
  const highSum = highOdds.common + highOdds.rare + highOdds.epic + highOdds.mythic;
  assert.ok(Math.abs(highSum - 1) < 1e-9);
  assert.ok(highOdds.mythic > baseOdds.mythic);
  assert.ok(highOdds.epic > baseOdds.epic);
  assert.ok(highOdds.common < baseOdds.common);
});

test('rollSpiritualRoot returns deterministic tier for seeded rng', () => {
  // rng returning 0 should select mythic tier
  const mythic = rollSpiritualRoot(0, () => 0);
  assert.equal(mythic.tier, 'mythic');
  assert.equal(getRootMeta(mythic).tier, 'mythic');

  // rng returning 0.99 should select common tier
  const common = rollSpiritualRoot(0, () => 0.99);
  assert.equal(common.tier, 'common');
  assert.equal(SPIRITUAL_ROOTS.length, 10);
});

test('spiritual root multiplier affects calcEff accurately', () => {
  const sCommon: GameState = { ...INITIAL_STATE, spiritualRoot: { id: 'mixed_five', tier: 'common' } };
  const sChaos: GameState = { ...INITIAL_STATE, spiritualRoot: { id: 'mutant_chaos', tier: 'mythic' } };
  assert.ok(calcEff(sChaos) > calcEff(sCommon) * 1.5);
});

test('rerollItemAffixes preserves locked slot and avoids duplicate affix types', () => {
  const existing = [
    { type: 'crit' as const, value: 18, rarity: 'mythic' as const },
    { type: 'luck' as const, value: 2, rarity: 'common' as const },
  ];
  const rolled = rerollItemAffixes(existing, [0], 'star', 2, () => 0.1);
  assert.equal(rolled.length, 2);
  assert.deepEqual(rolled[0], existing[0]);
  assert.notEqual(rolled[1].type, 'crit');
  assert.notEqual(rolled[1].rarity, 'common'); // star tier guarantees rare+
});

test('getReforgeCost adds lock fee and star tier ore requirement', () => {
  assert.deepEqual(getReforgeCost('standard', 0), { stones: 80, ore: 0 });
  assert.deepEqual(getReforgeCost('standard', 1), { stones: 140, ore: 0 });
  assert.deepEqual(getReforgeCost('star', 0), { stones: 160, ore: 1 });
  assert.deepEqual(getReforgeCost('star', 1), { stones: 220, ore: 1 });
  assert.equal(AFFIX_ODDS.star.common, 0);
});

test('getAffixTotals sums equipped items only', () => {
  const state: GameState = {
    ...INITIAL_STATE,
    equipped: { weapon: 'sword_iron', armor: null, ring: null, accessory: null },
    itemAffixes: {
      sword_iron: rollItemAffixes(2, 'star', () => 0),
      armor_cloth: [{ type: 'crit', value: 99, rarity: 'mythic' }],
    },
  };
  const totals = getAffixTotals(state);
  assert.ok(totals.crit < 99);
});

test('branching encounters include stage-2 chains and spiritual root resonance', () => {
  const stele = ENCOUNTER_EVENTS.find(e => e.id === 'ancient_cave_scroll');
  assert.ok(stele);
  const steleOut = stele.choices[0].resolve(2, 10, 'mixed_five', () => 0.01);
  assert.ok(steleOut.nextEvent && steleOut.nextEvent.stage === 2);

  const altar = ENCOUNTER_EVENTS.find(e => e.id === 'five_element_altar');
  assert.ok(altar);
  const commonOut = altar.choices[0].resolve(2, 5, 'mixed_five', () => 0.5);
  const mythicOut = altar.choices[0].resolve(2, 5, 'mutant_chaos', () => 0.5);
  assert.ok((mythicOut.cult || 0) >= (commonOut.cult || 0) * 1.9);
  assert.ok((mythicOut.stones || 0) >= (commonOut.stones || 0) * 1.9);
});
