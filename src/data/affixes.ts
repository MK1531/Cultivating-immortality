import type { Lang } from '../i18n';

export type AffixType = 'crit' | 'lifesteal' | 'pierce' | 'atkPct' | 'defPct' | 'hpPct' | 'cultEff' | 'luck';
export type AffixRarity = 'common' | 'rare' | 'epic' | 'mythic';

export interface ItemAffix {
  type: AffixType;
  value: number;
  rarity: AffixRarity;
}

export interface AffixMeta {
  type: AffixType;
  nameZh: string;
  nameEn: string;
  unit: '%' | '';
  minBase: number;
  maxBase: number;
}

export const AFFIX_POOL: AffixMeta[] = [
  { type: 'crit', nameZh: '暴击率', nameEn: 'Crit Rate', unit: '%', minBase: 3, maxBase: 7 },
  { type: 'lifesteal', nameZh: '吸血', nameEn: 'Lifesteal', unit: '%', minBase: 3, maxBase: 6 },
  { type: 'pierce', nameZh: '破甲', nameEn: 'Armor Pierce', unit: '%', minBase: 4, maxBase: 9 },
  { type: 'atkPct', nameZh: '攻击增幅', nameEn: 'ATK Bonus', unit: '%', minBase: 4, maxBase: 9 },
  { type: 'defPct', nameZh: '防御增幅', nameEn: 'DEF Bonus', unit: '%', minBase: 4, maxBase: 9 },
  { type: 'hpPct', nameZh: '气血增幅', nameEn: 'HP Bonus', unit: '%', minBase: 5, maxBase: 11 },
  { type: 'cultEff', nameZh: '悟道速度', nameEn: 'Cult Speed', unit: '%', minBase: 4, maxBase: 8 },
  { type: 'luck', nameZh: '天道气运', nameEn: 'Luck', unit: '', minBase: 1, maxBase: 4 },
];

export type ReforgeTier = 'standard' | 'star';

export const REFORGE_BASE_STONE_COST: Record<ReforgeTier, number> = {
  standard: 80,
  star: 160,
};

export const REFORGE_ORE_COST: Record<ReforgeTier, number> = {
  standard: 0,
  star: 1,
};

export const REFORGE_LOCK_STONE_COST = 60;

export const AFFIX_ODDS: Record<ReforgeTier, Record<AffixRarity, number>> = {
  standard: { common: 0.35, rare: 0.37, epic: 0.20, mythic: 0.08 },
  star: { common: 0.0, rare: 0.42, epic: 0.38, mythic: 0.20 },
};

export const getReforgeCost = (tier: ReforgeTier, lockedCount: number) => ({
  stones: REFORGE_BASE_STONE_COST[tier] + Math.max(0, lockedCount) * REFORGE_LOCK_STONE_COST,
  ore: REFORGE_ORE_COST[tier],
});

const RARITY_MULT: Record<AffixRarity, number> = {
  common: 1,
  rare: 1.45,
  epic: 2.0,
  mythic: 2.75,
};

const pickRarity = (tier: ReforgeTier, r: number): AffixRarity => {
  const odds = AFFIX_ODDS[tier];
  if (r < odds.mythic) return 'mythic';
  if (r < odds.mythic + odds.epic) return 'epic';
  if (r < odds.mythic + odds.epic + odds.rare) return 'rare';
  return 'common';
};

export const rerollItemAffixes = (
  existing: ItemAffix[] = [],
  lockedIndices: number[] = [],
  tier: ReforgeTier = 'standard',
  count = 2,
  rng: () => number = Math.random
): ItemAffix[] => {
  const lockedSet = new Set(lockedIndices.filter(i => i >= 0 && i < count && existing[i]));
  const usedTypes = new Set<AffixType>();
  const result: (ItemAffix | null)[] = Array(count).fill(null);

  lockedSet.forEach(i => {
    const keep = existing[i];
    if (keep) {
      result[i] = { ...keep };
      usedTypes.add(keep.type);
    }
  });

  const availablePool = AFFIX_POOL.filter(meta => !usedTypes.has(meta.type));
  for (let i = 0; i < count; i++) {
    if (result[i]) continue;
    const pool = availablePool.length > 0 ? availablePool : [...AFFIX_POOL];
    const idx = Math.floor(rng() * pool.length);
    const meta = pool[idx];
    if (availablePool.length > 0) availablePool.splice(idx, 1);
    const rarity = pickRarity(tier, rng());
    const base = meta.minBase + rng() * (meta.maxBase - meta.minBase);
    const val = Math.max(1, Math.round(base * RARITY_MULT[rarity]));
    result[i] = { type: meta.type, value: val, rarity };
  }

  return result.filter((a): a is ItemAffix => a !== null);
};

export const rollItemAffixes = (count = 2, tier: ReforgeTier = 'standard', rng: () => number = Math.random): ItemAffix[] =>
  rerollItemAffixes([], [], tier, count, rng);

export const formatAffix = (affix: ItemAffix, lang: Lang): string => {
  const meta = AFFIX_POOL.find(a => a.type === affix.type);
  const label = meta ? (lang === 'en' ? meta.nameEn : meta.nameZh) : affix.type;
  const unit = meta?.unit || '';
  return `${label} +${affix.value}${unit}`;
};

export const affixRarityLabel = (rarity: AffixRarity, lang: Lang): string => {
  if (lang === 'en') {
    if (rarity === 'mythic') return 'Mythic';
    if (rarity === 'epic') return 'Earth';
    if (rarity === 'rare') return 'Mystic';
    return 'Mortal';
  }
  if (rarity === 'mythic') return '仙';
  if (rarity === 'epic') return '地';
  if (rarity === 'rare') return '玄';
  return '凡';
};

export const affixRarityColor = (rarity: AffixRarity): string => {
  if (rarity === 'mythic') return 'text-[#a63a2a]';
  if (rarity === 'epic') return 'text-[#8f5d1a]';
  if (rarity === 'rare') return 'text-[#2e6f5e]';
  return 'text-[#5b5347]';
};

export const affixRarityBadgeClass = (rarity: AffixRarity): string => {
  if (rarity === 'mythic') return 'border-[#a63a2a]/40 bg-[#a63a2a]/10 text-[#962d1e]';
  if (rarity === 'epic') return 'border-[#8f6b2e]/40 bg-[#8f6b2e]/12 text-[#765319]';
  if (rarity === 'rare') return 'border-[#2e6f5e]/40 bg-[#2e6f5e]/10 text-[#225849]';
  return 'border-[#cfc0a7] bg-[#ebe2d2] text-[#574d3f]';
};
