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

const RARITY_MULT: Record<AffixRarity, number> = {
  common: 1,
  rare: 1.45,
  epic: 2.0,
  mythic: 2.75,
};

export const rollItemAffixes = (count = 2): ItemAffix[] => {
  const pool = [...AFFIX_POOL];
  const result: ItemAffix[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const meta = pool.splice(idx, 1)[0];
    const r = Math.random();
    const rarity: AffixRarity = r < 0.08 ? 'mythic' : r < 0.28 ? 'epic' : r < 0.65 ? 'rare' : 'common';
    const base = meta.minBase + Math.random() * (meta.maxBase - meta.minBase);
    const val = Math.max(1, Math.round(base * RARITY_MULT[rarity]));
    result.push({ type: meta.type, value: val, rarity });
  }
  return result;
};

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
