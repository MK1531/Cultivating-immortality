import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STATE, ITEMS } from '../types';
import {
  FURNACE_TIERS,
  getFurnaceTier,
  getNextFurnaceTier,
  rollElixirMutation,
} from './furnace';
import {
  TRIBULATION_OMENS,
  calcTribulationWaveDamage,
  pickTribulationOmen,
} from './tribulation';
import {
  STORY_CHAPTERS,
  STORY_ENDINGS,
  STORY_SUB_ARCS,
  calcEndingCodexBonus,
} from './story';
import {
  calcAtk,
  calcDef,
  calcEff,
  calcMaxHp,
  calcReincarnationKarma,
} from './stats';

const validItemIds = new Set(ITEMS.map(i => i.id));

test('furnace tiers progress monotonically and reference valid ores', () => {
  assert.equal(FURNACE_TIERS.length, 5);
  for (let i = 0; i < FURNACE_TIERS.length; i++) {
    const t = getFurnaceTier(i);
    assert.equal(t.lv, i);
    if (t.oreCost) {
      assert.ok(validItemIds.has(t.oreCost.id), `Missing ore ID: ${t.oreCost.id}`);
    }
    if (i < FURNACE_TIERS.length - 1) {
      const next = getNextFurnaceTier(i);
      assert.ok(next && next.lv === i + 1);
      assert.ok(next.mutationChance > t.mutationChance);
      assert.ok(next.herbSaveChance > t.herbSaveChance);
      assert.ok(next.qualityBonus > t.qualityBonus);
    } else {
      assert.equal(getNextFurnaceTier(i), null);
    }
  }
});

test('rollElixirMutation behaves deterministically with seeded rng', () => {
  const guaranteed = rollElixirMutation(4, 10, 5, () => 0.01);
  assert.equal(guaranteed.mutated, true);
  assert.ok(guaranteed.bonusItemId && validItemIds.has(guaranteed.bonusItemId));
  assert.equal(guaranteed.bonusQty, 1);

  const missed = rollElixirMutation(0, 0, 1, () => 0.99);
  assert.equal(missed.mutated, false);
  assert.equal(missed.bonusItemId, undefined);
});

test('tribulation modes scale risk and reward properly', () => {
  const fixedRng = () => 0.2;
  const endure = calcTribulationWaveDamage({
    maxHp: 500,
    def: 100,
    wave: 2,
    twBonus: 0,
    mode: 'endure',
    mitigationTurns: 0,
    rng: fixedRng,
  });
  const shield = calcTribulationWaveDamage({
    maxHp: 500,
    def: 100,
    wave: 2,
    twBonus: 0,
    mode: 'shield',
    mitigationTurns: 0,
    rng: fixedRng,
  });
  const temper = calcTribulationWaveDamage({
    maxHp: 500,
    def: 100,
    wave: 2,
    twBonus: 0,
    mode: 'temper',
    mitigationTurns: 0,
    rng: fixedRng,
  });
  const pill = calcTribulationWaveDamage({
    maxHp: 500,
    def: 100,
    wave: 2,
    twBonus: 0,
    mode: 'pill',
    mitigationTurns: 0,
    rng: fixedRng,
  });

  assert.ok(shield.damage < endure.damage);
  assert.equal(shield.spCost, 20);
  assert.equal(shield.nextMitigation, 1);

  assert.ok(pill.damage < shield.damage);
  assert.ok(pill.healPct > 0);

  assert.ok(temper.damage > endure.damage);
  assert.equal(temper.boneGain, 1);
  assert.equal(temper.witGain, 1);
  assert.ok(temper.stoneBonus > 0);
});

test('tribulation omens trigger valid choices and item ids', () => {
  assert.equal(pickTribulationOmen(0, () => 0.1), null);
  assert.equal(pickTribulationOmen(1, () => 0.9), null);
  const omen = pickTribulationOmen(2, () => 0.2);
  assert.ok(omen);
  for (const o of TRIBULATION_OMENS) {
    assert.ok(o.choices.length >= 2);
    for (const c of o.choices) {
      if (c.oreId) assert.ok(validItemIds.has(c.oreId), `Missing omen ore: ${c.oreId}`);
    }
  }
});

test('every story chapter has a matching sub-arc with valid rewards', () => {
  for (const ch of STORY_CHAPTERS) {
    const sub = STORY_SUB_ARCS[ch.id];
    assert.ok(sub, `Missing sub-arc for ${ch.id}`);
    assert.ok(sub.choices.length >= 2);
    assert.ok(sub.promptByPath.righteous.zh && sub.promptByPath.demonic.zh && sub.promptByPath.free.zh);
    for (const c of sub.choices) {
      c.reward.items?.forEach(it => {
        assert.ok(validItemIds.has(it.id), `Missing sub-arc item: ${it.id}`);
      });
    }
  }
});

test('ending codex bonus deduplicates IDs and buffs stats & karma', () => {
  const none = calcEndingCodexBonus([]);
  assert.equal(none.cultPct, 0);
  assert.equal(none.karmaFlat, 0);

  const dup = calcEndingCodexBonus(['righteous_immortal', 'righteous_immortal']);
  const single = calcEndingCodexBonus(['righteous_immortal']);
  assert.deepEqual(dup, single);

  const allIds = Object.keys(STORY_ENDINGS);
  const all = calcEndingCodexBonus(allIds);
  assert.ok(all.cultPct > single.cultPct);
  assert.equal(all.karmaFlat, 5);

  const baseState = { ...INITIAL_STATE, realm: 18, unlockedEndings: [] };
  const buffedState = { ...INITIAL_STATE, realm: 18, unlockedEndings: allIds };

  assert.ok(calcEff(buffedState) > calcEff(baseState));
  assert.ok(calcAtk(buffedState) > calcAtk(baseState));
  assert.ok(calcDef(buffedState) > calcDef(baseState));
  assert.ok(calcMaxHp(buffedState) > calcMaxHp(baseState));
  assert.equal(calcReincarnationKarma(buffedState), calcReincarnationKarma(baseState) + 5);
});
