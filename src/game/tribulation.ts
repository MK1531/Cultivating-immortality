export type TribulationMode = 'endure' | 'shield' | 'temper' | 'pill';

export interface TribulationOmenChoice {
  id: string;
  labelZh: string;
  labelEn: string;
  tagZh: string;
  tagEn: string;
  hpDeltaPct: number; // negative = damage, positive = heal
  mitigationDelta: number;
  stones: number;
  bone: number;
  wit: number;
  karma: number;
  oreId?: string;
  outcomeZh: string;
  outcomeEn: string;
}

export interface TribulationOmen {
  id: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  choices: TribulationOmenChoice[];
}

export interface ActiveTribulationState {
  targetRealm: number;
  wave: number;
  totalWaves: number;
  mitigationTurns: number;
  waveLog: string[];
  activeOmen?: TribulationOmen | null;
  bonusBone?: number;
  bonusWit?: number;
  bonusStones?: number;
  bonusKarma?: number;
  temperedWaves?: number;
}

export const TRIBULATION_OMENS: TribulationOmen[] = [
  {
    id: 'omen_thunder_crystal',
    titleZh: '天劫异象 · 雷髓晶现',
    titleEn: 'Omen · Thunder Marrow Crystal',
    descZh: '雷云裂缝中凝出一枚赤紫雷髓晶，稍纵即逝。伸手夺取恐引来余波反噬。',
    descEn: 'A violet thunder crystal gleams inside the rift—reaching for it risks backlash.',
    choices: [
      {
        id: 'grab',
        labelZh: '冒死夺晶',
        labelEn: 'Seize the Crystal',
        tagZh: '高风险高收益',
        tagEn: 'High Risk',
        hpDeltaPct: -0.18,
        mitigationDelta: 0,
        stones: 260,
        bone: 1,
        wit: 0,
        karma: 0,
        oreId: 'ore_star_silver',
        outcomeZh: '电弧灼伤手臂，却成功握住雷髓晶！根骨 +1、星辰银 ×1、灵石 +260。',
        outcomeEn: 'Lightning sears your sleeve, yet you claim the crystal (+1 Bone, Star Silver ×1, +260 Stones).',
      },
      {
        id: 'steady',
        labelZh: '凝神守元',
        labelEn: 'Hold Steady',
        tagZh: '稳妥护体',
        tagEn: 'Safe',
        hpDeltaPct: 0.12,
        mitigationDelta: 1,
        stones: 0,
        bone: 0,
        wit: 1,
        karma: 0,
        outcomeZh: '放弃外物稳固丹田，气血微复且获 1 回合减伤，悟性 +1。',
        outcomeEn: 'You release greed, recover HP, gain 1 turn of ward, and +1 Wit.',
      },
    ],
  },
  {
    id: 'omen_inner_demon',
    titleZh: '天劫异象 · 心魔问难',
    titleEn: 'Omen · Heart Demon Mirage',
    descZh: '劫雷化作往昔执念低语，若能正面斩妄，道心与功德皆将跃升。',
    descEn: 'The storm whispers old regrets. Facing them tests body and karma alike.',
    choices: [
      {
        id: 'confront',
        labelZh: '迎雷斩妄',
        labelEn: 'Shatter the Mirage',
        tagZh: '增益功德',
        tagEn: 'Karma +1',
        hpDeltaPct: -0.12,
        mitigationDelta: 0,
        stones: 120,
        bone: 0,
        wit: 2,
        karma: 1,
        outcomeZh: '一念辟开虚妄，虽震伤气血，却获因果功德 +1、悟性 +2！',
        outcomeEn: 'Your mind splits the illusion clean (+1 Karma, +2 Wit, +120 Stones).',
      },
      {
        id: 'dissolve',
        labelZh: '吐纳化念',
        labelEn: 'Dissolve Calmly',
        tagZh: '回气稳心',
        tagEn: 'Recover',
        hpDeltaPct: 0.16,
        mitigationDelta: 1,
        stones: 60,
        bone: 0,
        wit: 0,
        karma: 0,
        outcomeZh: '你以静制动令心魔自散，气血回复并凝聚护体雷罩。',
        outcomeEn: 'Calm breath dissolves the phantom, restoring HP and reinforcing your ward.',
      },
    ],
  },
];

export function pickTribulationOmen(wave: number, rng: () => number = Math.random): TribulationOmen | null {
  if (wave < 1) return null;
  if (rng() > 0.65) return null;
  const idx = Math.floor(rng() * TRIBULATION_OMENS.length);
  return TRIBULATION_OMENS[idx] || TRIBULATION_OMENS[0];
}

export function calcTribulationWaveDamage(params: {
  maxHp: number;
  def: number;
  wave: number;
  twBonus: number;
  mode: TribulationMode;
  mitigationTurns: number;
  rng?: () => number;
}): { damage: number; waveReduction: number; nextMitigation: number; healPct: number; spCost: number; boneGain: number; witGain: number; stoneBonus: number } {
  const rng = params.rng || Math.random;
  let waveReduction = 1;
  let nextMitigation = params.mitigationTurns;
  let healPct = 0;
  let spCost = 0;
  let boneGain = 0;
  let witGain = 0;
  let stoneBonus = 0;

  if (params.mode === 'shield') {
    spCost = 20;
    nextMitigation = Math.max(nextMitigation, 1);
    waveReduction = 0.5;
  } else if (params.mode === 'pill') {
    healPct = 0.28;
    waveReduction = 0.35;
  } else if (params.mode === 'temper') {
    // High risk, high reward: absorb extra lightning to temper physique
    waveReduction = 1.25;
    boneGain = 1;
    witGain = rng() < 0.45 ? 1 : 0;
    stoneBonus = 90 + params.wave * 40;
  } else if (nextMitigation > 0) {
    waveReduction = 0.65;
    nextMitigation -= 1;
  }

  const baseBolt = params.maxHp * (0.20 + params.wave * 0.06);
  const mitigation = Math.max(0.28, 1 - Math.min(0.45, params.def / (params.def + 260)) - params.twBonus * 2);
  const damage = Math.max(8, Math.floor(baseBolt * mitigation * waveReduction * (0.9 + rng() * 0.2)));

  return { damage, waveReduction, nextMitigation, healPct, spCost, boneGain, witGain, stoneBonus };
}
