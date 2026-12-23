import {
  REALMS,
  ITEMS,
  CAVE_LEVELS,
  PET_TYPES,
  FORMATIONS,
  FORMATION_SYNERGIES,
  DAO_HEART,
  SECT_TECHNIQUES,
  TRIBULATION_WEAPONS,
  GameState,
  SectTechnique,
  FormationSynergy,
} from '../types';
import { getRootMeta } from '../data/roots';
import type { ItemAffix } from '../data/affixes';
import { calcEndingCodexBonus } from './story';
import { calcArtifactSetBonus, calcHeavenlyWeaponTotals } from './artifactSets';

export const EVOLVED_PET_META: Record<
  string,
  { id: string; name: string; bonus: string; val: number; icon: string; baseId: string }
> = {
  nine_tail: { id: 'nine_tail', name: '九尾灵狐', bonus: 'dodge', val: 0.25, icon: '🦊', baseId: 'fox' },
  tian_gui: { id: 'tian_gui', name: '天龟', bonus: 'defPct', val: 0.4, icon: '🐢', baseId: 'turtle' },
  celestial: { id: 'celestial', name: '天鹤', bonus: 'spRegen', val: 0.3, icon: '🦢', baseId: 'crane' },
  true_dragon: { id: 'true_dragon', name: '真龙', bonus: 'atkPct', val: 0.35, icon: '🐉', baseId: 'dragon' },
  celestial_qilin: { id: 'celestial_qilin', name: '天麒', bonus: 'all', val: 0.12, icon: '🦁', baseId: 'qilin' },
  red_phoenix: { id: 'red_phoenix', name: '火凤', bonus: 'fireDmgPet', val: 0.5, icon: '🦅', baseId: 'phoenix' },
};

export const resolvePetMeta = (petId: string | null) => {
  if (!petId) return null;
  const base = PET_TYPES.find(x => x.id === petId);
  if (base) return base;
  const evo = EVOLVED_PET_META[petId];
  return evo ? { id: evo.id, name: evo.name, desc: '', bonus: evo.bonus, val: evo.val, price: 0, icon: evo.icon } : null;
};

export const getActiveSynergies = (activeFormations: string[]): FormationSynergy[] => {
  return FORMATION_SYNERGIES.filter(syn =>
    syn.requires.every(reqId => activeFormations.includes(reqId))
  );
};

export const getSectTechBonus = (state: GameState): Partial<SectTechnique> => {
  if (!state.activeSectTech) return {};
  return (SECT_TECHNIQUES.find(st => st.id === state.activeSectTech) || {}) as Partial<SectTechnique>;
};

export const getFormationBonus = (state: GameState): Record<string, number> => {
  const bonus: Record<string, number> = {};
  const sectTech = getSectTechBonus(state);
  const formMult = sectTech.effect === 'form' && sectTech.val ? 1 + sectTech.val : 1;
  state.activeFormations.forEach(fid => {
    const f = FORMATIONS.find(x => x.id === fid);
    if (f) bonus[f.effect] = (bonus[f.effect] || 0) + f.val * formMult;
  });
  getActiveSynergies(state.activeFormations).forEach(syn => {
    Object.entries(syn.effects).forEach(([effKey, effVal]) => {
      bonus[effKey] = (bonus[effKey] || 0) + effVal * formMult;
    });
  });
  return bonus;
};

export const getPetBonus = (state: GameState): Record<string, number> => {
  if (!state.activePet) return {};
  const pt = resolvePetMeta(state.activePet);
  if (!pt) return {};
  const p = state.pets.find(x => x.id === state.activePet);
  const lv = p ? p.lv : 1;
  const sectTech = getSectTechBonus(state);
  const petTechMult = sectTech.effect === 'pet' && sectTech.val ? 1 + sectTech.val : 1;
  const lvMult = (1 + (lv - 1) * 0.12) * petTechMult;
  return { [pt.bonus]: pt.val * lvMult };
};

export const getDaoHeartBonus = (state: GameState): Partial<typeof DAO_HEART[0]> => {
  if (!state.daoHeart) return {};
  return (DAO_HEART.find(d => d.id === state.daoHeart) || {}) as Partial<typeof DAO_HEART[0]>;
};

export const getEnchantBonus = (state: GameState) => {
  const b = { atk: 0, def: 0, hp: 0 };
  const equippedIds = new Set(
    Object.values(state.equipped || {}).filter((id): id is string => Boolean(id))
  );
  (Object.entries(state.enchantSlots || {}) as [string, { type: string; bonus: number } | undefined][]).forEach(
    ([itemId, e]) => {
      if (!equippedIds.has(itemId) || !e) return;
      if (e.type === '攻击') b.atk += e.bonus;
      else if (e.type === '防御') b.def += e.bonus;
      else if (e.type === '生命') b.hp += e.bonus;
    }
  );
  return b;
};

export const getTribWeaponBonus = (state: GameState) => {
  const owned = state.tribulationWeapons || {};
  return TRIBULATION_WEAPONS.reduce(
    (acc, tw) => {
      if (owned[tw.id]) {
        acc.atk += tw.atk || 0;
        acc.def += tw.def || 0;
        acc.hp += tw.hp || 0;
        acc.btBonus += 0.03;
        acc.count += 1;
      }
      return acc;
    },
    { atk: 0, def: 0, hp: 0, btBonus: 0, count: 0 }
  );
};

export const getKarmaBonus = (state: GameState) => {
  const p = state.karmaPerks || {};
  return {
    cultMult: 1 + (p.karma_cult || 0) * 0.25,
    statMult: 1 + (p.karma_stats || 0) * 0.15,
    stoneMult: 1 + (p.karma_stones || 0) * 0.2,
    startLv: p.karma_start || 0,
    btBonus: (p.karma_bt || 0) * 0.03,
  };
};

export const getRootBonus = (state: GameState) => getRootMeta(state.spiritualRoot);

export const getAffixTotals = (state: GameState) => {
  const totals = {
    crit: 0,
    lifesteal: 0,
    pierce: 0,
    atkPct: 0,
    defPct: 0,
    hpPct: 0,
    cultEff: 0,
    luck: 0,
  };
  const affixesMap = state.itemAffixes || {};
  Object.values(state.equipped || {}).forEach(id => {
    if (!id) return;
    const list: ItemAffix[] = affixesMap[id] || [];
    list.forEach(a => {
      if (a.type in totals) {
        totals[a.type] += a.value;
      }
    });
  });
  return totals;
};

export const calcLuck = (state: GameState): number => {
  const formBonus = getFormationBonus(state);
  const affix = getAffixTotals(state);
  let base = state.luck + (formBonus.luck || 0) + affix.luck;
  if (state.activeCompanion === 'hanli') {
    base += 3;
  }
  return Math.floor(base);
};

export const calcMaxHp = (state: GameState): number => {
  const formBonus = getFormationBonus(state);
  const petBonus = getPetBonus(state);
  const ench = getEnchantBonus(state);
  const dh = getDaoHeartBonus(state);
  const tw = getTribWeaponBonus(state);
  const karma = getKarmaBonus(state);
  const root = getRootBonus(state);
  const affix = getAffixTotals(state);
  const codex = calcEndingCodexBonus(state.unlockedEndings);
  const setBonus = calcArtifactSetBonus(state.equipped);
  const hw = calcHeavenlyWeaponTotals(state.heavenlyWeapons);
  const r = REALMS[state.realm] || REALMS[0];
  let base = 80 + state.bone * 8 + r.hp + state.eqHp + ench.hp + tw.hp + hw.hpBonus + (dh.hpBonus || 0);
  if (formBonus.hp) base = Math.floor(base * (1 + formBonus.hp));
  if (formBonus.all) base = Math.floor(base * (1 + formBonus.all));
  if (petBonus.all) base = Math.floor(base * (1 + petBonus.all));
  if (root.hpPct) base = Math.floor(base * (1 + root.hpPct));
  if (codex.hpPct) base = Math.floor(base * (1 + codex.hpPct));
  if (setBonus.hpPct) base = Math.floor(base * (1 + setBonus.hpPct));
  if (affix.hpPct) base = Math.floor(base * (1 + affix.hpPct / 100));
  base = Math.floor(base * karma.statMult);
  return base;
};

export const calcMaxSp = (state: GameState): number => {
  const r = REALMS[state.realm] || REALMS[0];
  return 30 + state.bone * 4 + r.sp;
};

export const calcAtk = (state: GameState): number => {
  const formBonus = getFormationBonus(state);
  const petBonus = getPetBonus(state);
  const dh = getDaoHeartBonus(state);
  const sectTech = getSectTechBonus(state);
  const tw = getTribWeaponBonus(state);
  const karma = getKarmaBonus(state);
  const root = getRootBonus(state);
  const affix = getAffixTotals(state);
  const codex = calcEndingCodexBonus(state.unlockedEndings);
  const setBonus = calcArtifactSetBonus(state.equipped);
  const hw = calcHeavenlyWeaponTotals(state.heavenlyWeapons);
  const r = REALMS[state.realm] || REALMS[0];
  let base = 5 + state.bone * 1.5 + r.atk + state.eqAtk + tw.atk + hw.atkBonus + (dh.atkBonus || 0);
  if (formBonus.atkPct) base = Math.floor(base * (1 + formBonus.atkPct));
  if (formBonus.all) base = Math.floor(base * (1 + formBonus.all));
  if (petBonus.atkPct) base = Math.floor(base * (1 + petBonus.atkPct));
  if (petBonus.all) base = Math.floor(base * (1 + petBonus.all));
  if (sectTech.effect === 'atk' && sectTech.val) base = Math.floor(base * (1 + sectTech.val));
  if (root.atkPct) base = Math.floor(base * (1 + root.atkPct));
  if (codex.atkPct) base = Math.floor(base * (1 + codex.atkPct));
  if (setBonus.atkPct) base = Math.floor(base * (1 + setBonus.atkPct));
  if (affix.atkPct) base = Math.floor(base * (1 + affix.atkPct / 100));
  if (state.activeCompanion === 'feiyu') base = Math.floor(base * 1.03);
  base = Math.floor(base * karma.statMult);
  return Math.floor(base + (getEnchantBonus(state).atk || 0));
};

export const calcDef = (state: GameState): number => {
  const formBonus = getFormationBonus(state);
  const petBonus = getPetBonus(state);
  const dh = getDaoHeartBonus(state);
  const tw = getTribWeaponBonus(state);
  const karma = getKarmaBonus(state);
  const root = getRootBonus(state);
  const affix = getAffixTotals(state);
  const codex = calcEndingCodexBonus(state.unlockedEndings);
  const setBonus = calcArtifactSetBonus(state.equipped);
  const hw = calcHeavenlyWeaponTotals(state.heavenlyWeapons);
  const r = REALMS[state.realm] || REALMS[0];
  let base = 3 + state.bone * 1.0 + r.def + state.eqDef + tw.def + hw.defBonus + (dh.defBonus || 0);
  if (formBonus.defPct) base = Math.floor(base * (1 + formBonus.defPct));
  if (formBonus.all) base = Math.floor(base * (1 + formBonus.all));
  if (petBonus.defPct) base = Math.floor(base * (1 + petBonus.defPct));
  if (petBonus.all) base = Math.floor(base * (1 + petBonus.all));
  if (root.defPct) base = Math.floor(base * (1 + root.defPct));
  if (codex.defPct) base = Math.floor(base * (1 + codex.defPct));
  if (setBonus.defPct) base = Math.floor(base * (1 + setBonus.defPct));
  if (affix.defPct) base = Math.floor(base * (1 + affix.defPct / 100));
  if (state.activeCompanion === 'feiyu') base = Math.floor(base * 1.05);
  base = Math.floor(base * karma.statMult);
  return Math.floor(base + (getEnchantBonus(state).def || 0));
};

export const calcEff = (state: GameState): number => {
  const formBonus = getFormationBonus(state);
  const dh = getDaoHeartBonus(state);
  const karma = getKarmaBonus(state);
  const root = getRootBonus(state);
  const affix = getAffixTotals(state);
  const codex = calcEndingCodexBonus(state.unlockedEndings);
  const setBonus = calcArtifactSetBonus(state.equipped);
  const hw = calcHeavenlyWeaponTotals(state.heavenlyWeapons);
  return (1 + state.wit * 0.06 + state.eqEff + (formBonus.cultEff || 0) + (dh.cultBonus || 0) + affix.cultEff / 100 + codex.cultPct + setBonus.cultPct + hw.cultPct) * karma.cultMult * root.cultMult;
};

export const updateEquipmentBonuses = (equipped: GameState['equipped'], equipLv: Record<string, number>) => {
  let eqAtk = 0;
  let eqDef = 0;
  let eqHp = 0;
  let eqEff = 0;
  if (equipped) {
    if (equipped.weapon) {
      const d = ITEMS.find(x => x.id === equipped.weapon);
      if (d) {
        const lv = equipLv[equipped.weapon] || 0;
        eqAtk = Math.floor(d.val * (1 + lv * 0.3));
      }
    }
    if (equipped.armor) {
      const d = ITEMS.find(x => x.id === equipped.armor);
      if (d) {
        const lv = equipLv[equipped.armor] || 0;
        eqDef = Math.floor(d.val * (1 + lv * 0.3));
      }
    }
    if (equipped.accessory) {
      const d = ITEMS.find(x => x.id === equipped.accessory);
      if (d) {
        const lv = equipLv[equipped.accessory] || 0;
        eqHp = Math.floor(d.val * (1 + lv * 0.3));
      }
    }
    if (equipped.ring) {
      const d = ITEMS.find(x => x.id === equipped.ring);
      if (d) {
        const lv = equipLv[equipped.ring] || 0;
        eqEff = d.val * (1 + lv * 0.2);
      }
    }
  }
  return { eqAtk, eqDef, eqHp, eqEff };
};

export const findBestGearForSlots = (state: GameState): {
  nextEquipped: GameState['equipped'];
  changedCount: number;
} => {
  const candidates = new Set<string>();
  state.inv.forEach(entry => {
    if (entry.qty > 0) candidates.add(entry.id);
  });
  Object.values(state.equipped).forEach(id => {
    if (id) candidates.add(id);
  });

  const scoreItem = (id: string, slot: keyof GameState['equipped']): number => {
    const def = ITEMS.find(x => x.id === id);
    if (!def) return -1;
    const lv = state.equipLv[id] || 0;
    const ench = state.enchantSlots?.[id];
    const enchBonus = ench
      ? (ench.type === '攻击' && slot === 'weapon' ? ench.bonus : 0) +
        (ench.type === '防御' && slot === 'armor' ? ench.bonus : 0) +
        (ench.type === '生命' && slot === 'accessory' ? ench.bonus : 0)
      : 0;
    if (slot === 'weapon' && def.effect === 'atk') return Math.floor(def.val * (1 + lv * 0.3)) + enchBonus;
    if (slot === 'armor' && def.effect === 'def') return Math.floor(def.val * (1 + lv * 0.3)) + enchBonus;
    if (slot === 'accessory' && def.effect === 'hp') return Math.floor(def.val * (1 + lv * 0.3)) + enchBonus;
    if (slot === 'ring' && def.effect === 'eff') return def.val * (1 + lv * 0.2);
    return -1;
  };

  const nextEquipped: GameState['equipped'] = { ...state.equipped };
  let changedCount = 0;

  (['weapon', 'armor', 'ring', 'accessory'] as (keyof GameState['equipped'])[]).forEach(slot => {
    let bestId: string | null = nextEquipped[slot];
    let bestScore = bestId ? scoreItem(bestId, slot) : -1;
    candidates.forEach(id => {
      const s = scoreItem(id, slot);
      if (s > bestScore) {
        bestScore = s;
        bestId = id;
      }
    });
    if (bestId !== state.equipped[slot]) {
      nextEquipped[slot] = bestId;
      changedCount += 1;
    }
  });

  return { nextEquipped, changedCount };
};

export const isGearWeakerThanEquipped = (state: GameState, itemId: string): boolean => {
  const def = ITEMS.find(x => x.id === itemId);
  if (!def) return false;
  let slot: keyof GameState['equipped'] | null = null;
  if (def.effect === 'atk') slot = 'weapon';
  else if (def.effect === 'def') slot = 'armor';
  else if (def.effect === 'hp') slot = 'accessory';
  else if (def.effect === 'eff') slot = 'ring';
  if (!slot) return false;
  const eqId = state.equipped?.[slot];
  if (!eqId || eqId === itemId) return false;
  const eqDef = ITEMS.find(x => x.id === eqId);
  if (!eqDef) return false;
  const curLv = state.equipLv?.[eqId] || 0;
  const candLv = state.equipLv?.[itemId] || 0;
  const mult = slot === 'ring' ? 0.2 : 0.3;
  const curVal = eqDef.val * (1 + curLv * mult);
  const candVal = def.val * (1 + candLv * mult);
  return candVal < curVal;
};

export const calcReincarnationKarma = (state: GameState): number => {
  if (state.realm < 18) return 0;
  const realmKarma = 3 + (state.realm - 18) * 2;
  const towerKarma = Math.floor((state.towerBestFloor || 0) / 10);
  const achieveKarma = Math.floor((state.achieved?.length || 0) / 5);
  const codexKarma = calcEndingCodexBonus(state.unlockedEndings).karmaFlat;
  return Math.max(3, realmKarma + towerKarma + achieveKarma + codexKarma);
};

export interface OfflineGainsResult {
  elapsedMs: number;
  cappedMs: number;
  cult: number;
  stones: number;
  herbs: number;
}

export const OFFLINE_MIN_MS = 60 * 1000; // 1 minute
export const OFFLINE_MAX_MS = 12 * 60 * 60 * 1000; // 12 hours

export const calcOfflineGains = (state: GameState, elapsedMs: number): OfflineGainsResult | null => {
  if (elapsedMs < OFFLINE_MIN_MS) return null;
  const cappedMs = Math.min(elapsedMs, OFFLINE_MAX_MS);
  const minutes = cappedMs / 60000;
  const cave = CAVE_LEVELS[state.caveLv] || CAVE_LEVELS[0];
  const eff = calcEff(state);
  const karma = getKarmaBonus(state);

  const cultPerMin = (10 + state.realm * 4) * eff * (1 + cave.cultBonus * 0.8);
  const stonesPerMin = (4 + state.realm * 2.5) * (1 + cave.gatherBonus * 0.6) * karma.stoneMult;
  const cult = Math.max(10, Math.floor(cultPerMin * minutes * 0.65));
  const stones = Math.max(5, Math.floor(stonesPerMin * minutes * 0.6));
  const herbs = Math.floor((minutes / 20) * (1 + cave.gatherBonus));

  return { elapsedMs, cappedMs, cult, stones, herbs };
};
