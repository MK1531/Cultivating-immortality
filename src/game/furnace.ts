export interface FurnaceTier {
  lv: number;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  qualityBonus: number;
  mutationChance: number;
  herbSaveChance: number;
  stoneCost: number;
  oreCost?: { id: string; qty: number };
}

export const FURNACE_TIERS: FurnaceTier[] = [
  {
    lv: 0,
    nameZh: '粗陶药釜',
    nameEn: 'Clay Cauldron',
    descZh: '凡间陶釜，火候微弱。',
    descEn: 'Humble clay vessel with unsteady flame.',
    qualityBonus: 0,
    mutationChance: 0.04,
    herbSaveChance: 0.0,
    stoneCost: 0,
  },
  {
    lv: 1,
    nameZh: '青铜丹炉',
    nameEn: 'Bronze Furnace',
    descZh: '铭刻聚火纹，成丹更稳，微增异变率。',
    descEn: 'Etched with ember runes for steadier brews.',
    qualityBonus: 0.08,
    mutationChance: 0.09,
    herbSaveChance: 0.08,
    stoneCost: 300,
    oreCost: { id: 'ore_cold_iron', qty: 3 },
  },
  {
    lv: 2,
    nameZh: '紫金八卦炉',
    nameEn: 'Eight-Trigram Furnace',
    descZh: '八卦引灵，偶能凝结悟道异变灵丹。',
    descEn: 'Channeling trigrams sparks rare elixir mutations.',
    qualityBonus: 0.16,
    mutationChance: 0.15,
    herbSaveChance: 0.15,
    stoneCost: 950,
    oreCost: { id: 'ore_star_silver', qty: 3 },
  },
  {
    lv: 3,
    nameZh: '赤霄星火炉',
    nameEn: 'Starfire Kiln',
    descZh: '地火合星辉，大幅节省灵草并催生仙丹异变。',
    descEn: 'Fuses starlight and earthfire to save herbs and mutate pills.',
    qualityBonus: 0.25,
    mutationChance: 0.22,
    herbSaveChance: 0.22,
    stoneCost: 2600,
    oreCost: { id: 'ore_flame_gold', qty: 3 },
  },
  {
    lv: 4,
    nameZh: '混沌造化鼎',
    nameEn: 'Primordial Creation Tripod',
    descZh: '传说神鼎，丹成常伴紫霞天劫异变。',
    descEn: 'Legendary tripod where brews awaken celestial mutations.',
    qualityBonus: 0.35,
    mutationChance: 0.30,
    herbSaveChance: 0.30,
    stoneCost: 6500,
    oreCost: { id: 'ore_void_jade', qty: 2 },
  },
];

export interface MutationResult {
  mutated: boolean;
  bonusItemId?: string;
  bonusQty?: number;
  labelZh?: string;
  labelEn?: string;
}

const MUTATION_POOL: { id: string; weight: number; labelZh: string; labelEn: string }[] = [
  { id: 'pill_adv', weight: 40, labelZh: '灵韵凝萃·培元异变', labelEn: 'Qi-Dense Mutation' },
  { id: 'pill_enlight', weight: 25, labelZh: '紫气东来·悟道异变', labelEn: 'Enlightenment Mutation' },
  { id: 'pill_realm', weight: 20, labelZh: '丹纹生霞·破境异变', labelEn: 'Breakthrough Mutation' },
  { id: 'pill_fortune', weight: 15, labelZh: '瑞云衔丹·天运异变', labelEn: 'Celestial Luck Mutation' },
];

export function getFurnaceTier(lv?: number): FurnaceTier {
  const safe = Math.max(0, Math.min(FURNACE_TIERS.length - 1, Math.floor(lv || 0)));
  return FURNACE_TIERS[safe];
}

export function getNextFurnaceTier(lv?: number): FurnaceTier | null {
  const cur = getFurnaceTier(lv);
  return cur.lv + 1 < FURNACE_TIERS.length ? FURNACE_TIERS[cur.lv + 1] : null;
}

export function rollElixirMutation(
  furnaceLv: number,
  luck: number,
  alchemyLv: number,
  rng: () => number = Math.random
): MutationResult {
  const tier = getFurnaceTier(furnaceLv);
  const chance = Math.min(0.5, tier.mutationChance + luck * 0.002 + Math.max(0, alchemyLv - 1) * 0.01);
  if (rng() >= chance) return { mutated: false };

  const totalWeight = MUTATION_POOL.reduce((s, p) => s + p.weight, 0);
  let pick = rng() * totalWeight;
  let chosen = MUTATION_POOL[0];
  for (const entry of MUTATION_POOL) {
    pick -= entry.weight;
    if (pick <= 0) {
      chosen = entry;
      break;
    }
  }
  return {
    mutated: true,
    bonusItemId: chosen.id,
    bonusQty: 1,
    labelZh: chosen.labelZh,
    labelEn: chosen.labelEn,
  };
}
