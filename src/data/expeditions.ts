export interface ExpeditionRoute {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  durationMs: number;
  minLv: number;
  stonesMin: number;
  stonesMax: number;
  rewards: { id: string; min: number; max: number; chance: number }[];
  seal: string;
}

export interface ActivePetExpedition {
  petId: string;
  routeId: string;
  startTime: number;
  endTime: number;
}

export const EXPEDITION_ROUTES: ExpeditionRoute[] = [
  {
    id: 'herb_valley',
    nameZh: '百草灵谷',
    nameEn: 'Hundred-Herb Valley',
    descZh: '灵气温和，适合灵宠采集灵草与基础灵丹材料。',
    descEn: 'Gentle qi valley rich in medicinal herbs and basic alchemical reagents.',
    durationMs: 10 * 60 * 1000, // 10 min
    minLv: 1,
    stonesMin: 60,
    stonesMax: 130,
    rewards: [
      { id: 'herb', min: 2, max: 5, chance: 1 },
      { id: 'stone_up', min: 1, max: 2, chance: 0.45 },
    ],
    seal: '草',
  },
  {
    id: 'iron_mine',
    nameZh: '玄铁废矿',
    nameEn: 'Cold Iron Ruins',
    descZh: '上古矿脉残留，可寻得玄铁与各类炼器珍矿。',
    descEn: 'Ancient quarry yielding cold iron and forging ores.',
    durationMs: 25 * 60 * 1000, // 25 min
    minLv: 2,
    stonesMin: 150,
    stonesMax: 280,
    rewards: [
      { id: 'ore_cold_iron', min: 2, max: 4, chance: 1 },
      { id: 'ore_star_silver', min: 1, max: 2, chance: 0.45 },
      { id: 'stone_up', min: 1, max: 2, chance: 0.55 },
    ],
    seal: '矿',
  },
  {
    id: 'ancient_ruin',
    nameZh: '古修遗府',
    nameEn: 'Ancient Manor',
    descZh: '机缘与风险并存，有机会带回突破丹药与稀有矿石。',
    descEn: 'A forgotten cultivator manor holding breakthrough pills and rare ores.',
    durationMs: 60 * 60 * 1000, // 60 min
    minLv: 4,
    stonesMin: 360,
    stonesMax: 650,
    rewards: [
      { id: 'pill_realm', min: 1, max: 1, chance: 0.55 },
      { id: 'ore_star_silver', min: 1, max: 3, chance: 0.7 },
      { id: 'herb', min: 3, max: 7, chance: 0.85 },
    ],
    seal: '遗',
  },
  {
    id: 'dragon_sanctum',
    nameZh: '真龙秘冢',
    nameEn: 'True Dragon Sanctum',
    descZh: '极品灵宠方能涉足的太古秘境，丰厚灵石与高阶奇珍。',
    descEn: 'Primordial sanctum accessible only to veteran spirit beasts.',
    durationMs: 2 * 60 * 60 * 1000, // 2 hours
    minLv: 6,
    stonesMin: 800,
    stonesMax: 1500,
    rewards: [
      { id: 'pill_realm', min: 1, max: 2, chance: 0.75 },
      { id: 'pill_trib', min: 1, max: 1, chance: 0.45 },
      { id: 'ore_star_silver', min: 2, max: 4, chance: 0.9 },
    ],
    seal: '龙',
  },
];
