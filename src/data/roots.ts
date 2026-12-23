import type { Lang } from '../i18n';

export type RootTier = 'common' | 'rare' | 'epic' | 'mythic';

export interface SpiritualRootState {
  id: string;
  tier: RootTier;
}

export interface SpiritualRootMeta {
  id: string;
  nameZh: string;
  nameEn: string;
  elementZh: string;
  elementEn: string;
  tier: RootTier;
  descZh: string;
  descEn: string;
  cultMult: number; // multiplier on cultivation efficiency (e.g. 1.25 = +25%)
  atkPct: number;
  defPct: number;
  hpPct: number;
  btBonus: number; // flat breakthrough chance bonus (e.g. 0.04 = +4%)
  alchemyBonus: number; // flat bonus to alchemy pill quality/exp
  colorClass: string;
  sealChar: string;
}

export const SPIRITUAL_ROOTS: SpiritualRootMeta[] = [
  {
    id: 'mixed_five',
    nameZh: '五行杂灵根',
    nameEn: 'Mixed Five-Element Root',
    elementZh: '杂',
    elementEn: 'Mixed',
    tier: 'common',
    descZh: '五行俱全却驳杂不纯，基础均衡，修炼速度平稳。',
    descEn: 'All five elements present in modest balance. Steady progress.',
    cultMult: 1.0,
    atkPct: 0.02,
    defPct: 0.02,
    hpPct: 0.03,
    btBonus: 0,
    alchemyBonus: 0,
    colorClass: 'text-stone-600',
    sealChar: '杂',
  },
  {
    id: 'dual_metal_earth',
    nameZh: '金土双灵根',
    nameEn: 'Gold-Earth Dual Root',
    elementZh: '金土',
    elementEn: 'Gold/Earth',
    tier: 'rare',
    descZh: '厚土生锐金，根基稳固，防御与攻伐兼修。',
    descEn: 'Earth tempers gold: fortified defense and steady attack.',
    cultMult: 1.15,
    atkPct: 0.06,
    defPct: 0.08,
    hpPct: 0.05,
    btBonus: 0.02,
    alchemyBonus: 0,
    colorClass: 'text-amber-800',
    sealChar: '厚',
  },
  {
    id: 'dual_wood_water',
    nameZh: '木水双灵根',
    nameEn: 'Wood-Water Dual Root',
    elementZh: '木水',
    elementEn: 'Wood/Water',
    tier: 'rare',
    descZh: '水润生木，生生不息，气血与炼丹收益出众。',
    descEn: 'Water nourishes wood: high vitality and stronger alchemy.',
    cultMult: 1.15,
    atkPct: 0.02,
    defPct: 0.04,
    hpPct: 0.12,
    btBonus: 0.02,
    alchemyBonus: 0.15,
    colorClass: 'text-emerald-800',
    sealChar: '生',
  },
  {
    id: 'dual_fire_wood',
    nameZh: '木火双灵根',
    nameEn: 'Wood-Fire Dual Root',
    elementZh: '木火',
    elementEn: 'Wood/Fire',
    tier: 'rare',
    descZh: '木生烈焰，焚天煮海，攻势与丹火威力倍增。',
    descEn: 'Wood feeds flame: potent offensive fire and pill refining.',
    cultMult: 1.18,
    atkPct: 0.10,
    defPct: 0.0,
    hpPct: 0.04,
    btBonus: 0.01,
    alchemyBonus: 0.12,
    colorClass: 'text-red-800',
    sealChar: '炎',
  },
  {
    id: 'single_metal',
    nameZh: '庚金天灵根',
    nameEn: 'Heavenly Metal Root',
    elementZh: '金',
    elementEn: 'Metal',
    tier: 'epic',
    descZh: '锐金无匹，一剑破万法，修炼效率与攻击大幅提升。',
    descEn: 'Peerless golden sharpness: surging attack and cultivation speed.',
    cultMult: 1.30,
    atkPct: 0.16,
    defPct: 0.04,
    hpPct: 0.04,
    btBonus: 0.04,
    alchemyBonus: 0,
    colorClass: 'text-amber-700',
    sealChar: '金',
  },
  {
    id: 'single_wood',
    nameZh: '乙木天灵根',
    nameEn: 'Heavenly Wood Root',
    elementZh: '木',
    elementEn: 'Wood',
    tier: 'epic',
    descZh: '万木长青，生机盎然，气血充沛且炼丹契合极佳。',
    descEn: 'Eternal vitality: massive HP and master alchemy affinity.',
    cultMult: 1.30,
    atkPct: 0.04,
    defPct: 0.06,
    hpPct: 0.20,
    btBonus: 0.05,
    alchemyBonus: 0.25,
    colorClass: 'text-emerald-700',
    sealChar: '木',
  },
  {
    id: 'single_water',
    nameZh: '癸水天灵根',
    nameEn: 'Heavenly Water Root',
    elementZh: '水',
    elementEn: 'Water',
    tier: 'epic',
    descZh: '上善若水，道韵绵长，修炼速度与破境悟性卓绝。',
    descEn: 'Flowing Dao resonance: swift cultivation and smoother breakthroughs.',
    cultMult: 1.35,
    atkPct: 0.05,
    defPct: 0.10,
    hpPct: 0.08,
    btBonus: 0.06,
    alchemyBonus: 0.05,
    colorClass: 'text-sky-800',
    sealChar: '水',
  },
  {
    id: 'single_fire',
    nameZh: '离火天灵根',
    nameEn: 'Heavenly Fire Root',
    elementZh: '火',
    elementEn: 'Fire',
    tier: 'epic',
    descZh: '纯阳离火，焚邪荡魔，战力与炼丹炉火兼备巅峰。',
    descEn: 'Pure Yang flame: fierce damage and refined cauldron mastery.',
    cultMult: 1.32,
    atkPct: 0.18,
    defPct: 0.02,
    hpPct: 0.05,
    btBonus: 0.04,
    alchemyBonus: 0.20,
    colorClass: 'text-rose-800',
    sealChar: '火',
  },
  {
    id: 'mutant_lightning',
    nameZh: '九霄雷灵根',
    nameEn: 'Mutant Thunder Root',
    elementZh: '雷',
    elementEn: 'Thunder',
    tier: 'mythic',
    descZh: '万中无一的变异灵根，天劫难伤，攻击与修炼双绝。',
    descEn: 'Rare mutant root favored by tribulation: immense speed and might.',
    cultMult: 1.48,
    atkPct: 0.22,
    defPct: 0.08,
    hpPct: 0.10,
    btBonus: 0.08,
    alchemyBonus: 0.1,
    colorClass: 'text-indigo-800',
    sealChar: '雷',
  },
  {
    id: 'mutant_chaos',
    nameZh: '太初混沌灵根',
    nameEn: 'Primordial Chaos Root',
    elementZh: '混沌',
    elementEn: 'Chaos',
    tier: 'mythic',
    descZh: '传说中的先天道体，容纳万物，修炼、战力与破境全面逆天。',
    descEn: 'Legendary primordial body: transcendent speed, stats, and breakthroughs.',
    cultMult: 1.60,
    atkPct: 0.24,
    defPct: 0.18,
    hpPct: 0.22,
    btBonus: 0.10,
    alchemyBonus: 0.25,
    colorClass: 'text-[#a63a2a]',
    sealChar: '道',
  },
];

export const getRootMeta = (root?: SpiritualRootState | null): SpiritualRootMeta => {
  if (!root) return SPIRITUAL_ROOTS[0];
  return SPIRITUAL_ROOTS.find(r => r.id === root.id) || SPIRITUAL_ROOTS[0];
};

export const ROOT_REROLL_KARMA_COST = 2;

export const getRootTierOdds = (reincarnations = 0): Record<RootTier, number> => {
  const luckShift = Math.min(0.18, Math.max(0, reincarnations) * 0.03);
  const mythic = Math.min(1, 0.05 + luckShift * 0.45);
  const epicEnd = Math.min(1, 0.26 + luckShift * 0.8);
  const rareEnd = Math.min(1, 0.68 + luckShift * 0.5);
  return {
    mythic,
    epic: Math.max(0, epicEnd - mythic),
    rare: Math.max(0, rareEnd - epicEnd),
    common: Math.max(0, 1 - rareEnd),
  };
};

export const rollSpiritualRoot = (reincarnations = 0, rng: () => number = Math.random): SpiritualRootState => {
  const odds = getRootTierOdds(reincarnations);
  const r = rng();
  let pool: SpiritualRootMeta[];
  if (r < odds.mythic) {
    pool = SPIRITUAL_ROOTS.filter(x => x.tier === 'mythic');
  } else if (r < odds.mythic + odds.epic) {
    pool = SPIRITUAL_ROOTS.filter(x => x.tier === 'epic');
  } else if (r < odds.mythic + odds.epic + odds.rare) {
    pool = SPIRITUAL_ROOTS.filter(x => x.tier === 'rare');
  } else {
    pool = SPIRITUAL_ROOTS.filter(x => x.tier === 'common');
  }
  const chosen = pool[Math.floor(rng() * pool.length)] || SPIRITUAL_ROOTS[0];
  return { id: chosen.id, tier: chosen.tier };
};

export const rootTierLabel = (lang: Lang, tier: RootTier): string => {
  if (lang === 'en') {
    if (tier === 'mythic') return 'Mythic';
    if (tier === 'epic') return 'Heavenly';
    if (tier === 'rare') return 'Dual';
    return 'Mortal';
  }
  if (tier === 'mythic') return '变异仙品';
  if (tier === 'epic') return '天灵极品';
  if (tier === 'rare') return '双灵上品';
  return '杂灵凡品';
};

export const rootTierBadgeClass = (tier: RootTier): string => {
  if (tier === 'mythic') return 'border-[#a63a2a]/45 bg-[#a63a2a]/12 text-[#8e281a]';
  if (tier === 'epic') return 'border-[#8f6b2e]/45 bg-[#8f6b2e]/14 text-[#6e4f19]';
  if (tier === 'rare') return 'border-[#2e6f5e]/45 bg-[#2e6f5e]/12 text-[#215446]';
  return 'border-[#cfc0a7] bg-[#e9dfd0] text-[#574d3f]';
};
