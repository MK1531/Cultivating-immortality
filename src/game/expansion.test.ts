import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolvePlayerBasicAttack,
  resolvePlayerSkillAction,
  resolveEnemyTurn,
  type CombatPlayerStats,
} from './combat';
import {
  STORY_CHAPTERS,
  STORY_ENDINGS,
  applyAlignmentChoice,
  computeStoryEnding,
  getDominantAlignment,
} from './story';
import {
  COMPANION_GIFTS,
  DUAL_CULT_COOLDOWN,
  DUAL_CULT_ENERGY_COST,
  calcGiftFavorGain,
  generateDualCultEvent,
  getBondLabel,
  getBondTier,
} from './companions';
import { ITEMS } from '../types';

const basePlayer: CombatPlayerStats = {
  hp: 200,
  maxHp: 300,
  sp: 80,
  maxSp: 120,
  atk: 50,
  def: 20,
  critChance: 0.2,
  dodgeChance: 0.15,
  piercePct: 30,
  lifestealPct: 10,
  spCostMult: 1,
  regenPct: 0.05,
  spRegenBonus: 0.25,
  elemBonus: 0,
};

describe('combat engine', () => {
  it('basic attack applies crit, pierce, lifesteal, and restores SP', () => {
    const res = resolvePlayerBasicAttack(basePlayer, 200, 40, 0, () => 0.05);
    assert.equal(res.isCrit, true);
    assert.ok(res.damageDealt > 0);
    assert.ok(res.healed >= 1);
    assert.equal(res.spRestored, 8);
    assert.equal(res.nextEnemyHp, 200 - res.damageDealt);
  });

  it('skill action blocks casting when SP is insufficient', () => {
    const res = resolvePlayerSkillAction(
      { ...basePlayer, sp: 5 },
      { id: 'fire', spCost: 20, dmgMult: 1.8 },
      2,
      150,
      10,
      0
    );
    assert.equal(res, null);
  });

  it('shield, heal, and trueDmg skills resolve deterministically', () => {
    const shieldRes = resolvePlayerSkillAction(
      basePlayer,
      { id: 'shield', spCost: 15, shield: true },
      4,
      150,
      20,
      0
    );
    assert.ok(shieldRes);
    assert.equal(shieldRes.nextShieldTurns, 3);

    const healRes = resolvePlayerSkillAction(
      basePlayer,
      { id: 'heal', spCost: 20, healPct: 0.3 },
      1,
      150,
      20,
      1
    );
    assert.ok(healRes);
    assert.equal(healRes.healed, 90);
    assert.equal(healRes.nextPlayerHp, 290);

    const trueRes = resolvePlayerSkillAction(
      basePlayer,
      { id: 'void', spCost: 30, trueDmg: 100 },
      1,
      300,
      999,
      0,
      () => 0.99
    );
    assert.ok(trueRes);
    assert.equal(trueRes.damageDealt, 145);
  });

  it('enemy turn handles dodge, shield mitigation, and passive regen', () => {
    const dodged = resolveEnemyTurn(basePlayer, 150, 40, 40, false, 2, () => 0.01);
    assert.equal(dodged.dodged, true);
    assert.equal(dodged.damageTaken, 0);
    assert.equal(dodged.nextShieldTurns, 1);
    assert.ok(dodged.nextPlayerHp > 150);
    assert.ok(dodged.nextPlayerSp > 40);

    const shielded = resolveEnemyTurn(basePlayer, 200, 50, 60, true, 2, () => 0.9);
    const unshielded = resolveEnemyTurn(basePlayer, 200, 50, 60, true, 0, () => 0.9);
    assert.equal(shielded.shielded, true);
    assert.ok(shielded.damageTaken < unshielded.damageTaken);
  });
});

describe('story progression', () => {
  it('all story reward item IDs exist in ITEMS', () => {
    const validIds = new Set(ITEMS.map(i => i.id));
    for (const ch of STORY_CHAPTERS) {
      assert.equal(ch.choices.length, 3);
      for (const c of ch.choices) {
        c.reward.items?.forEach(it => {
          assert.ok(validIds.has(it.id), `Missing item ID ${it.id} in ${ch.id}`);
        });
      }
    }
  });

  it('computes all four distinct endings including secret grand_dao', () => {
    assert.equal(computeStoryEnding({ righteous: 4, demonic: 1, free: 0 }).id, STORY_ENDINGS.righteous_immortal.id);
    assert.equal(computeStoryEnding({ righteous: 0, demonic: 4, free: 1 }).id, STORY_ENDINGS.demonic_sovereign.id);
    assert.equal(computeStoryEnding({ righteous: 1, demonic: 0, free: 4 }).id, STORY_ENDINGS.free_wanderer.id);
    assert.equal(computeStoryEnding({ righteous: 2, demonic: 2, free: 1 }).id, STORY_ENDINGS.grand_dao.id);

    const a1 = applyAlignmentChoice(undefined, 'free');
    assert.equal(getDominantAlignment(a1), 'free');
    const a2 = applyAlignmentChoice(a1, 'righteous');
    assert.equal(getDominantAlignment(a2), 'balanced');
  });
});

describe('companions & dual cultivation', () => {
  it('uses valid inventory item IDs for non-stone gifts', () => {
    const validIds = new Set(ITEMS.map(i => i.id));
    for (const gift of COMPANION_GIFTS) {
      if (!gift.isStoneGift) {
        assert.ok(validIds.has(gift.id), `Missing gift item ${gift.id}`);
      }
    }
  });

  it('resolves bond tiers and favorite gift bonuses', () => {
    assert.equal(getBondTier(10).id, 'acquaintance');
    assert.equal(getBondTier(35).id, 'ally');
    assert.equal(getBondTier(70).id, 'sworn');
    assert.equal(getBondTier(100).id, 'soulmate');
    assert.equal(getBondLabel(95, 'en'), 'Dao Partner');

    const fav = calcGiftFavorGain('yaoyi', 'pill_adv');
    const plain = calcGiftFavorGain('feiyu', 'pill_adv');
    assert.equal(fav.isLiked, true);
    assert.equal(plain.isLiked, false);
    assert.ok(fav.gain > plain.gain);
  });

  it('scales dual cultivation events with bond tier and realm', () => {
    const low = generateDualCultEvent('yaoyi', 25, 1, () => 0.5);
    const high = generateDualCultEvent('yaoyi', 95, 10, () => 0.5);
    assert.equal(low.energyCost, DUAL_CULT_ENERGY_COST);
    assert.equal(low.cooldownTurns, DUAL_CULT_COOLDOWN);
    assert.ok(high.cultGain > low.cultGain * 3);
    assert.ok(high.stoneGain > low.stoneGain);
  });
});
