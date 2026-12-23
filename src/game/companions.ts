import type { Lang } from '../i18n';

export interface BondTier {
  id: 'acquaintance' | 'ally' | 'sworn' | 'soulmate';
  labelZh: string;
  labelEn: string;
  minFavor: number;
  nextFavor: number | null;
  colorClass: string;
  cultMult: number;
}

export interface CompanionGiftOption {
  id: string;
  labelZh: string;
  labelEn: string;
  likedBy: string[];
  baseFavor: number;
  likedFavor: number;
  isStoneGift?: boolean;
  stoneCost?: number;
}

export interface DualCultEvent {
  titleZh: string;
  titleEn: string;
  narrativeZh: string;
  narrativeEn: string;
  cultGain: number;
  stoneGain: number;
  favorGain: number;
  luckGain: number;
  witGain: number;
  energyCost: number;
  cooldownTurns: number;
}

export const BOND_TIERS: BondTier[] = [
  { id: 'acquaintance', labelZh: '初识', labelEn: 'Acquaintance', minFavor: 0, nextFavor: 30, colorClass: 'text-[#6b5f4f]', cultMult: 1.0 },
  { id: 'ally', labelZh: '知交', labelEn: 'Confidant', minFavor: 30, nextFavor: 60, colorClass: 'text-[#24614f]', cultMult: 1.2 },
  { id: 'sworn', labelZh: '生死', labelEn: 'Sworn', minFavor: 60, nextFavor: 90, colorClass: 'text-[#7f5b1d]', cultMult: 1.45 },
  { id: 'soulmate', labelZh: '道侣', labelEn: 'Dao Partner', minFavor: 90, nextFavor: null, colorClass: 'text-[#8c2d20]', cultMult: 1.75 },
];

export const COMPANION_GIFTS: CompanionGiftOption[] = [
  { id: 'stones_80', labelZh: '灵石锦囊 (80石)', labelEn: 'Spirit Pouch (80)', likedBy: ['ziling', 'feiyu'], baseFavor: 6, likedFavor: 12, isStoneGift: true, stoneCost: 80 },
  { id: 'herb', labelZh: '灵草', labelEn: 'Spirit Herb', likedBy: ['yaoyi', 'feiyu'], baseFavor: 5, likedFavor: 11 },
  { id: 'pill_basic', labelZh: '聚气丹', labelEn: 'Qi Pill', likedBy: ['yaoyi', 'hanli'], baseFavor: 6, likedFavor: 14 },
  { id: 'herb_adv', labelZh: '灵芝', labelEn: 'Spirit Lingzhi', likedBy: ['yaoyi', 'feiyu'], baseFavor: 8, likedFavor: 16 },
  { id: 'pill_adv', labelZh: '培元丹', labelEn: 'Foundation Pill', likedBy: ['hanli', 'yaoyi'], baseFavor: 10, likedFavor: 20 },
  { id: 'ore_cold_iron', labelZh: '寒铁矿', labelEn: 'Cold Iron', likedBy: ['feiyu', 'ziling'], baseFavor: 7, likedFavor: 15 },
  { id: 'stone_up', labelZh: '玄铁精粹', labelEn: 'Refined Iron', likedBy: ['feiyu', 'ziling'], baseFavor: 9, likedFavor: 18 },
  { id: 'ore_star_silver', labelZh: '星辰银', labelEn: 'Star Silver', likedBy: ['ziling', 'feiyu'], baseFavor: 12, likedFavor: 24 },
  { id: 'enchant_stone', labelZh: '附魔石', labelEn: 'Enchant Stone', likedBy: ['ziling', 'hanli'], baseFavor: 10, likedFavor: 22 },
];

export function getBondTier(favor: number): BondTier {
  const f = Math.max(0, favor);
  for (let i = BOND_TIERS.length - 1; i >= 0; i--) {
    if (f >= BOND_TIERS[i].minFavor) return BOND_TIERS[i];
  }
  return BOND_TIERS[0];
}

export function getBondLabel(favor: number, lang: Lang): string {
  const tier = getBondTier(favor);
  return lang === 'en' ? tier.labelEn : tier.labelZh;
}

export function calcGiftFavorGain(companionId: string, giftId: string): { gain: number; isLiked: boolean } {
  const gift = COMPANION_GIFTS.find(g => g.id === giftId);
  if (!gift) return { gain: 6, isLiked: false };
  const isLiked = gift.likedBy.includes(companionId);
  return {
    gain: isLiked ? gift.likedFavor : gift.baseFavor,
    isLiked,
  };
}

export const DUAL_CULT_MIN_FAVOR = 25;
export const DUAL_CULT_ENERGY_COST = 15;
export const DUAL_CULT_COOLDOWN = 4;

export function generateDualCultEvent(
  companionId: string,
  favor: number,
  realm: number,
  rng: () => number = Math.random
): DualCultEvent {
  const tier = getBondTier(favor);
  const realmScale = 1 + realm * 0.42;
  const roll = rng();
  const baseCult = Math.floor((140 + realm * 55) * tier.cultMult * (0.9 + roll * 0.25));
  const bonusStones = Math.floor((45 + realm * 25) * tier.cultMult);

  if (companionId === 'feiyu') {
    return {
      titleZh: '双剑合璧 · 晨露演锋',
      titleEn: 'Twin Blades · Dawn Sparring',
      narrativeZh: '山风掠过竹林，你与厉飞雨气息交融，以剑意互相砥砺，经脉竟如溪水归海般骤然贯通。',
      narrativeEn: 'Bamboo whispers in the dawn wind as your blade intent locks with Li Feiyu’s, opening your meridians like twin streams joining the sea.',
      cultGain: baseCult,
      stoneGain: Math.floor(bonusStones * 0.7),
      favorGain: 6 + (roll > 0.65 ? 3 : 0),
      luckGain: 0,
      witGain: roll > 0.6 ? 2 : 1,
      energyCost: DUAL_CULT_ENERGY_COST,
      cooldownTurns: DUAL_CULT_COOLDOWN,
    };
  }

  if (companionId === 'yaoyi') {
    return {
      titleZh: '清音共鸣 · 冰心引灵',
      titleEn: 'Jade Resonance · Twin Breathing',
      narrativeZh: '琴音徐徐，白瑶怡以妙音心法引你入定。二人神识轻触，丹田灵雾如雪莲绽放，绵长而温润。',
      narrativeEn: 'Guided by Bai Yaoyi’s calm zither melody, your spirit senses synchronize and bloom inside your core like snow lotuses.',
      cultGain: Math.floor(baseCult * 1.12),
      stoneGain: Math.floor(bonusStones * 0.5),
      favorGain: 7 + (roll > 0.6 ? 3 : 0),
      luckGain: roll > 0.75 ? 1 : 0,
      witGain: 1,
      energyCost: DUAL_CULT_ENERGY_COST,
      cooldownTurns: DUAL_CULT_COOLDOWN,
    };
  }

  if (companionId === 'hanli') {
    return {
      titleZh: '静室参丹 · 吐纳同契',
      titleEn: 'Quiet Study · Shared Circulation',
      narrativeZh: '你与韩立布下隔音小阵，轮流护法吐纳。一缕精纯青木灵韵在阵内回旋三周，助二人稳步精进。',
      narrativeEn: 'Behind a hushed ward, you and Han Li trade guard duty and circulate pure verdant qi three full cycles.',
      cultGain: Math.floor(baseCult * 1.05 * (1 + Math.min(0.18, realmScale * 0.01))),
      stoneGain: bonusStones,
      favorGain: 6,
      luckGain: roll > 0.55 ? 2 : 1,
      witGain: 1,
      energyCost: DUAL_CULT_ENERGY_COST,
      cooldownTurns: DUAL_CULT_COOLDOWN,
    };
  }

  return {
    titleZh: '星海同灯 · 灵犀共修',
    titleEn: 'Starlight Lantern · Dual Cultivation',
    narrativeZh: '楼台夜色微凉，紫灵仙子燃起一盏安神沉香。灵气随呼吸在彼此掌心流转，既增道行，亦暖凡心。',
    narrativeEn: 'By lantern-lit balcony, Lady Ziling lights calming incense. Spiritual qi loops gently from palm to palm, warming both Dao and heart.',
    cultGain: Math.floor(baseCult * 1.08),
    stoneGain: Math.floor(bonusStones * 1.25),
    favorGain: 8,
    luckGain: roll > 0.65 ? 1 : 0,
    witGain: roll > 0.7 ? 2 : 1,
    energyCost: DUAL_CULT_ENERGY_COST,
    cooldownTurns: DUAL_CULT_COOLDOWN,
  };
}
