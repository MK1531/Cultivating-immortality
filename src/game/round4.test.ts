import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STATE, ITEMS } from '../types';
import { calcAtk, calcDef, calcEff, calcMaxHp } from './stats';
import {
  REALM_GRID_SIZE,
  generateRealmFloor,
  isAdjacent,
  stepRealmGrid,
} from './secretRealm';
import {
  ARTIFACT_SETS,
  HEAVENLY_WEAPONS,
  calcArtifactSetBonus,
  calcHeavenlyWeaponTotals,
  getArtifactSetStatuses,
} from './artifactSets';
import {
  createTournamentBracket,
  getSeasonalDecrees,
  getTournamentReward,
  resolveTournamentRound,
} from './sectSystems';

const validItemIds = new Set(ITEMS.map(i => i.id));

test('secretRealm: generates 5x5 fogged floor with boss every 3rd floor', () => {
  const f1 = generateRealmFloor(1, () => 0.35);
  assert.equal(f1.size, REALM_GRID_SIZE);
  assert.equal(f1.tiles.length, 5);
  assert.equal(f1.tiles[4][0].type, 'start');
  assert.equal(f1.tiles[4][0].revealed, true);
  assert.equal(f1.tiles[3][0].revealed, true);
  assert.equal(f1.tiles[0][4].revealed, false);
  assert.ok(f1.tiles.flat().some(t => t.type === 'stairs'));

  const f3 = generateRealmFloor(3, () => 0.5);
  assert.ok(f3.tiles.flat().some(t => t.type === 'boss'));
});

test('secretRealm: enforces adjacency and resolves chest/shrine/boss tiles with valid item IDs', () => {
  const grid = generateRealmFloor(1, () => 0.2);
  assert.equal(isAdjacent(grid, 0, 3), true);
  assert.equal(isAdjacent(grid, 0, 1), false);
  assert.equal(stepRealmGrid(grid, 2, 2, 0), null);

  // Place known chest adjacent to start
  grid.tiles[3][0].type = 'chest';
  grid.tiles[3][0].cleared = false;
  const chestRes = stepRealmGrid(grid, 0, 3, 2, () => 0.1);
  assert.ok(chestRes);
  assert.ok(chestRes.stoneDelta > 0);
  assert.equal(chestRes.items.length, 1);
  assert.ok(validItemIds.has(chestRes.items[0].id), `invalid chest drop id: ${chestRes.items[0].id}`);
  assert.equal(chestRes.nextGrid.tiles[3][0].cleared, true);
  assert.equal(chestRes.nextGrid.tiles[2][0].revealed, true);

  // Boss tile should advance floor and drop valid items
  chestRes.nextGrid.tiles[2][0].type = 'boss';
  chestRes.nextGrid.tiles[2][0].cleared = false;
  const bossRes = stepRealmGrid(chestRes.nextGrid, 0, 2, 4, () => 0.4);
  assert.ok(bossRes);
  assert.equal(bossRes.advanceFloor, true);
  assert.ok(bossRes.items.every(d => validItemIds.has(d.id)));
});

test('artifactSets: all piece & weapon material IDs exist and bonuses scale stats', () => {
  for (const s of ARTIFACT_SETS) {
    for (const pid of s.pieces) {
      assert.ok(validItemIds.has(pid), `missing set piece id: ${pid}`);
    }
  }
  for (const w of HEAVENLY_WEAPONS) {
    for (const m of w.materials) {
      assert.ok(validItemIds.has(m.id), `missing weapon mat id: ${m.id}`);
    }
  }

  const base = { ...INITIAL_STATE, bone: 20, equipped: { weapon: null, armor: null, ring: null, accessory: null }, heavenlyWeapons: [] };
  const withSet = {
    ...base,
    equipped: { weapon: 'sword_flame_gold', armor: 'armor_flame_gold', ring: null, accessory: null },
    heavenlyWeapons: [],
  };
  const statuses = getArtifactSetStatuses(withSet.equipped);
  assert.equal(statuses.find(s => s.set.id === 'flame_gold_set')?.active, true);
  const bonus = calcArtifactSetBonus(withSet.equipped);
  assert.ok(bonus.atkPct >= 0.18 && bonus.defPct >= 0.1);
  assert.ok(calcAtk(withSet) > calcAtk(base));
  assert.ok(calcDef(withSet) > calcDef(base));

  const withRelic = { ...base, heavenlyWeapons: ['heaven_qingping'] };
  const hwTotals = calcHeavenlyWeaponTotals(withRelic.heavenlyWeapons);
  assert.equal(hwTotals.atkBonus, 120);
  assert.ok(calcAtk(withRelic) > calcAtk(base));
  assert.ok(calcMaxHp(withRelic) > calcMaxHp(base));
  assert.ok(calcEff(withRelic) > calcEff(base));
});

test('sectSystems: 8-fighter bracket resolves to champion or eliminated placement', () => {
  let b = createTournamentBracket(500, '测试', 'Tester', () => 0.5);
  assert.equal(b.rounds[0].length, 4);
  assert.equal(b.round, 0);

  // Overwhelming power wins all 3 rounds
  b = createTournamentBracket(10000, '强者', 'Strong', () => 0.5);
  b.rounds[0].forEach(m => {
    if (!m.a.isPlayer) m.a.power = 1;
    if (!m.b.isPlayer) m.b.power = 1;
  });
  b = resolveTournamentRound(b, 'balanced', () => 0.5);
  assert.equal(b.round, 1);
  assert.equal(b.playerAlive, true);
  b = resolveTournamentRound(b, 'guard', () => 0.5);
  assert.equal(b.round, 2);
  b = resolveTournamentRound(b, 'fierce', () => 0.5);
  assert.equal(b.round, 3);
  assert.equal(b.placement, 'champion');

  const champR = getTournamentReward('champion', 4);
  const top8R = getTournamentReward('top8', 4);
  assert.ok(champR.stones > top8R.stones);
  assert.equal(champR.karma, 1);
});

test('sectSystems: seasonal decrees return 3 deterministic bounties per year and season', () => {
  const springA = getSeasonalDecrees(1, 0);
  const springB = getSeasonalDecrees(1, 0);
  const summer = getSeasonalDecrees(1, 1);
  assert.equal(springA.length, 3);
  assert.deepEqual(springA, springB);
  assert.notEqual(springA.map(d => d.id).join(','), summer.map(d => d.id).join(','));
  for (const d of springA) {
    if (d.itemId) assert.ok(validItemIds.has(d.itemId), `invalid decree itemId: ${d.itemId}`);
  }
});
