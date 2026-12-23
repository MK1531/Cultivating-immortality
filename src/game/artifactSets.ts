export interface ArtifactSetDef {
  id: string;
  nameZh: string;
  nameEn: string;
  pieces: string[];
  bonus2Zh: string;
  bonus2En: string;
  atkPct: number;
  defPct: number;
  hpPct: number;
  cultPct: number;
}

export const ARTIFACT_SETS: ArtifactSetDef[] = [
  {
    id: 'cold_iron_set',
    nameZh: '玄铁守御',
    nameEn: 'Cold Iron Guard',
    pieces: ['sword_cold_iron', 'armor_iron'],
    bonus2Zh: '防御 +15% · 气血 +10%',
    bonus2En: 'DEF +15% · HP +10%',
    atkPct: 0,
    defPct: 0.15,
    hpPct: 0.10,
    cultPct: 0,
  },
  {
    id: 'star_silver_set',
    nameZh: '星辰金辉',
    nameEn: 'Starlight Dawn',
    pieces: ['sword_gold', 'armor_star_silver'],
    bonus2Zh: '攻击 +12% · 修炼 +8%',
    bonus2En: 'ATK +12% · Cult +8%',
    atkPct: 0.12,
    defPct: 0,
    hpPct: 0,
    cultPct: 0.08,
  },
  {
    id: 'flame_gold_set',
    nameZh: '赤炎焚天',
    nameEn: 'Flamegold Fury',
    pieces: ['sword_flame_gold', 'armor_flame_gold'],
    bonus2Zh: '攻击 +18% · 防御 +10%',
    bonus2En: 'ATK +18% · DEF +10%',
    atkPct: 0.18,
    defPct: 0.10,
    hpPct: 0,
    cultPct: 0,
  },
  {
    id: 'void_celestial_set',
    nameZh: '太虚造化',
    nameEn: 'Primordial Void',
    pieces: ['sword_void_jade', 'armor_void_jade', 'ring_void'],
    bonus2Zh: '全属性 +16% · 修炼 +15%',
    bonus2En: 'All Stats +16% · Cult +15%',
    atkPct: 0.16,
    defPct: 0.16,
    hpPct: 0.16,
    cultPct: 0.15,
  },
];

export interface ActiveSetStatus {
  set: ArtifactSetDef;
  equippedCount: number;
  active: boolean;
}

export function getArtifactSetStatuses(equipped: {
  weapon: string | null;
  armor: string | null;
  ring: string | null;
  accessory: string | null;
}): ActiveSetStatus[] {
  const eqIds = [equipped.weapon, equipped.armor, equipped.ring, equipped.accessory].filter(Boolean) as string[];
  return ARTIFACT_SETS.map(set => {
    const count = set.pieces.filter(pid => eqIds.includes(pid)).length;
    return { set, equippedCount: count, active: count >= 2 };
  });
}

export function calcArtifactSetBonus(equipped: {
  weapon: string | null;
  armor: string | null;
  ring: string | null;
  accessory: string | null;
}): { atkPct: number; defPct: number; hpPct: number; cultPct: number; activeNamesZh: string[]; activeNamesEn: string[] } {
  const statuses = getArtifactSetStatuses(equipped);
  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let cultPct = 0;
  const activeNamesZh: string[] = [];
  const activeNamesEn: string[] = [];
  for (const s of statuses) {
    if (!s.active) continue;
    atkPct += s.set.atkPct;
    defPct += s.set.defPct;
    hpPct += s.set.hpPct;
    cultPct += s.set.cultPct;
    activeNamesZh.push(s.set.nameZh);
    activeNamesEn.push(s.set.nameEn);
  }
  return { atkPct, defPct, hpPct, cultPct, activeNamesZh, activeNamesEn };
}

export interface HeavenlyWeaponDef {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  cultPct: number;
  stoneCost: number;
  materials: { id: string; qty: number }[];
  minArtifactLv: number;
}

export const HEAVENLY_WEAPONS: HeavenlyWeaponDef[] = [
  {
    id: 'heaven_qingping',
    nameZh: '青萍灵剑',
    nameEn: 'Qingping Spirit Blade',
    descZh: '剑气清冽通明，永久提升攻击与修炼效率。',
    descEn: 'Clear jade sword intent permanently raising ATK and cultivation.',
    atkBonus: 120,
    defBonus: 30,
    hpBonus: 120,
    cultPct: 0.08,
    stoneCost: 1800,
    materials: [{ id: 'ore_star_silver', qty: 3 }, { id: 'ore_cold_iron', qty: 4 }],
    minArtifactLv: 2,
  },
  {
    id: 'heaven_chixiao',
    nameZh: '赤霄天戟',
    nameEn: 'Chixiao Heaven Halberd',
    descZh: '融汇地火赤炎，大幅拔高攻击与护体防力。',
    descEn: 'Forged in earthfire to surge both offense and defense.',
    atkBonus: 260,
    defBonus: 110,
    hpBonus: 280,
    cultPct: 0.12,
    stoneCost: 4200,
    materials: [{ id: 'ore_flame_gold', qty: 4 }, { id: 'stone_high', qty: 3 }],
    minArtifactLv: 3,
  },
  {
    id: 'heaven_chaos_bell',
    nameZh: '混沌造化钟',
    nameEn: 'Primordial Creation Bell',
    descZh: '上古天兵绝唱，镇压万邪并显著增幅全属性。',
    descEn: 'Legendary relic silencing storms while multiplying all stats.',
    atkBonus: 420,
    defBonus: 260,
    hpBonus: 650,
    cultPct: 0.20,
    stoneCost: 9600,
    materials: [{ id: 'ore_void_jade', qty: 3 }, { id: 'ore_flame_gold', qty: 3 }],
    minArtifactLv: 5,
  },
];

export function calcHeavenlyWeaponTotals(forgedIds?: string[]) {
  const unique = new Set(forgedIds || []);
  let atkBonus = 0;
  let defBonus = 0;
  let hpBonus = 0;
  let cultPct = 0;
  for (const w of HEAVENLY_WEAPONS) {
    if (!unique.has(w.id)) continue;
    atkBonus += w.atkBonus;
    defBonus += w.defBonus;
    hpBonus += w.hpBonus;
    cultPct += w.cultPct;
  }
  return { atkBonus, defBonus, hpBonus, cultPct };
}
