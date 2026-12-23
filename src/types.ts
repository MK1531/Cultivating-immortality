/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Realm {
  name: string;
  cult: number;
  hp: number;
  atk: number;
  def: number;
  sp: number;
  baseChance: number;
}

export interface Item {
  id: string;
  name: string;
  desc: string;
  price: number;
  effect: string;
  val: number;
  recipeId?: string;
  blueprintId?: string;
}

export interface ArtifactBlueprint {
  id: string;
  name: string;
  result: string;
  slot: 'weapon' | 'armor' | 'ring' | 'accessory';
  materials: { id: string; qty: number }[];
  stoneCost: number;
  desc: string;
  minLevel: number;
}

export interface Monster {
  name: string;
  hp: number;
  atk: number;
  def: number;
  stone: [number, number];
  cult: number;
  zone: number;
}

export interface Skill {
  id: string;
  name: string;
  desc: string;
  dmgMult?: number;
  spCost: number;
  minRealm: number;
  level: number;
  maxLevel: number;
  healPct?: number;
  drainPct?: number;
  trueDmg?: number;
  shield?: boolean;
}

export interface HeartMethod {
  id: string;
  name: string;
  desc: string;
  bonus: string;
  val: number;
  price: number;
}

export interface MissionType {
  id: string;
  name: string;
  desc: string;
  baseReward: number;
  stoneReward: number;
  cultReward: number;
  hpRisk: number;
  energyCost: number;
}

export interface Sect {
  id: string;
  name: string;
  desc: string;
  needRealm: number;
  bonus: string;
  bonusVal: number;
  color: string;
}

export interface Recipe {
  id: string;
  name: string;
  result: string;
  need: number;
  yield: number;
  desc: string;
}

export interface ZoneLoot {
  id: string;
  weight: number;
  name: string;
}

export interface ZoneBoss {
  name: string;
  hp: number;
  atk: number;
  def: number;
  stoneReward: number;
  cultReward: number;
  loot: string;
}

export interface Zone {
  name: string;
  desc: string;
  minRealm: number;
  color: string;
  floors: number;
  stoneRange: [number, number];
  cultRange: [number, number];
  loot: ZoneLoot[];
  boss: ZoneBoss;
  specialChance: number;
  specialEffectCode: string; // evaluated in game logic
}

export interface PillQuality {
  name: string;
  mult: number;
  color: string;
}

export interface CaveLevel {
  name: string;
  cost: number;
  cultBonus: number;
  restBonus: number;
  gatherBonus: number;
}

export interface PetType {
  id: string;
  name: string;
  desc: string;
  bonus: string;
  val: number;
  price: number;
  icon: string;
}

export interface Formation {
  id: string;
  name: string;
  desc: string;
  effect: string;
  val: number;
  cost: number;
  matCost: string;
}

export interface DaoHeart {
  id: string;
  name: string;
  desc: string;
  atkBonus?: number;
  defBonus?: number;
  hpBonus?: number;
  critChance?: number;
  dodgeBonus?: number;
  spRegenBonus?: number;
  cultBonus?: number;
  gatherBonus?: number;
  spCostBonus?: number;
}

export interface SpiritItem {
  id: string;
  name: string;
  desc: string;
  effect: string;
  val: number;
  rarity: number;
}

export interface SectTechnique {
  id: string;
  name: string;
  desc: string;
  sect: string;
  effect: string;
  val: number;
  cost: number;
}

export interface PetEvolution {
  id: string;
  next: string;
  name: string;
  desc: string;
  cost: number;
  reqLv: number;
}

export interface TribulationWeapon {
  id: string;
  name: string;
  desc: string;
  atk?: number;
  def?: number;
  hp?: number;
  price: number;
}

// Databases
export const REALMS: Realm[] = [
  { name: '炼气一层', cult: 100, hp: 0, atk: 0, def: 0, sp: 0, baseChance: 0.60 },
  { name: '炼气二层', cult: 200, hp: 15, atk: 2, def: 1, sp: 5, baseChance: 0.55 },
  { name: '炼气三层', cult: 400, hp: 30, atk: 4, def: 2, sp: 10, baseChance: 0.50 },
  { name: '炼气四层', cult: 700, hp: 50, atk: 6, def: 4, sp: 18, baseChance: 0.45 },
  { name: '炼气五层', cult: 1100, hp: 70, atk: 8, def: 6, sp: 26, baseChance: 0.40 },
  { name: '炼气六层', cult: 1600, hp: 100, atk: 12, def: 8, sp: 36, baseChance: 0.38 },
  { name: '筑基初期', cult: 2500, hp: 180, atk: 20, def: 14, sp: 60, baseChance: 0.30 },
  { name: '筑基中期', cult: 4000, hp: 280, atk: 30, def: 22, sp: 90, baseChance: 0.25 },
  { name: '筑基后期', cult: 6000, hp: 400, atk: 42, def: 32, sp: 130, baseChance: 0.20 },
  { name: '金丹初期', cult: 10000, hp: 700, atk: 70, def: 50, sp: 220, baseChance: 0.15 },
  { name: '金丹中期', cult: 18000, hp: 1200, atk: 110, def: 80, sp: 350, baseChance: 0.10 },
  { name: '金丹后期', cult: 30000, hp: 2000, atk: 170, def: 120, sp: 550, baseChance: 0.08 },
  { name: '元婴初期', cult: 60000, hp: 4000, atk: 280, def: 200, sp: 900, baseChance: 0.06 },
  { name: '元婴中期', cult: 120000, hp: 8000, atk: 450, def: 320, sp: 1500, baseChance: 0.04 },
  { name: '元婴后期', cult: 240000, hp: 16000, atk: 700, def: 500, sp: 2500, baseChance: 0.03 },
  { name: '化神初期', cult: 500000, hp: 35000, atk: 1200, def: 850, sp: 4500, baseChance: 0.02 },
  { name: '化神中期', cult: 900000, hp: 70000, atk: 2000, def: 1400, sp: 8000, baseChance: 0.015 },
  { name: '化神后期', cult: 1600000, hp: 150000, atk: 3500, def: 2500, sp: 15000, baseChance: 0.01 },
  { name: '合体期', cult: 3000000, hp: 300000, atk: 7000, def: 5000, sp: 30000, baseChance: 0.006 },
  { name: '大乘期', cult: 5000000, hp: 500000, atk: 15000, def: 10000, sp: 60000, baseChance: 0.004 },
  { name: '渡劫期', cult: 8000000, hp: 750000, atk: 55000, def: 42000, sp: 250000, baseChance: 0.002 },
  { name: '飞升境', cult: 99999999, hp: 9999999, atk: 999999, def: 999999, sp: 9999999, baseChance: 0 },
];

export const ITEMS: Item[] = [
  { id: 'pill_basic', name: '聚气丹', desc: '修为 +80', price: 30, effect: 'cult', val: 80 },
  { id: 'pill_adv', name: '培元丹', desc: '修为 +300', price: 120, effect: 'cult', val: 300 },
  { id: 'pill_gold', name: '金丹玉露', desc: '修为 +1200', price: 500, effect: 'cult', val: 1200 },
  { id: 'pill_realm', name: '破境丹', desc: '突破概率 +15%', price: 800, effect: 'btBoost', val: 0.15 },
  { id: 'herb', name: '灵草', desc: '回复生命 40', price: 25, effect: 'heal', val: 40 },
  { id: 'herb_adv', name: '灵芝', desc: '回复生命 120', price: 80, effect: 'heal', val: 120 },
  { id: 'pill_spirit', name: '凝神丹', desc: '灵力 +50', price: 60, effect: 'spHeal', val: 50 },
  { id: 'pill_qi', name: '聚灵丹', desc: '灵力 +150', price: 180, effect: 'spHeal', val: 150 },
  { id: 'pill_body', name: '淬体丹', desc: '根骨临时 +2', price: 350, effect: 'bone', val: 2 },
  { id: 'stone_up', name: '玄铁精粹', desc: '装备强化材料', price: 200, effect: 'mat', val: 0 },
  { id: 'stone_high', name: '天外陨铁', desc: '高级强化材料', price: 800, effect: 'mat', val: 0 },
  { id: 'sword_iron', name: '铁剑', desc: '攻击 +12', price: 150, effect: 'atk', val: 12 },
  { id: 'sword_gold', name: '金阳剑', desc: '攻击 +40', price: 600, effect: 'atk', val: 40 },
  { id: 'sword_ancient', name: '古尘剑', desc: '攻击 +80', price: 2000, effect: 'atk', val: 80 },
  { id: 'armor_cloth', name: '灵蚕衣', desc: '防御 +20', price: 300, effect: 'def', val: 20 },
  { id: 'armor_iron', name: '玄铁甲', desc: '防御 +50', price: 800, effect: 'def', val: 50 },
  { id: 'armor_spirit', name: '天蚕甲', desc: '防御 +100', price: 2500, effect: 'def', val: 100 },
  { id: 'ring', name: '纳灵戒', desc: '修炼效率 +25%', price: 1000, effect: 'eff', val: 0.25 },
  { id: 'ring_adv', name: '聚灵戒', desc: '修炼效率 +50%', price: 3000, effect: 'eff', val: 0.50 },
  { id: 'amulet', name: '护身符', desc: '生命 +60', price: 400, effect: 'hp', val: 60 },
  { id: 'manual_basic', name: '基础心法', desc: '根骨 +1', price: 500, effect: 'bone', val: 1 },
  { id: 'manual_adv', name: '玄天心法', desc: '根骨 +3', price: 2000, effect: 'bone', val: 3 },
  { id: 'hm_basic', name: '吐纳术', desc: '修炼效率 +10%', price: 200, effect: 'hm', val: 0 },
  { id: 'hm_iron', name: '铁骨功', desc: '生命 +80', price: 400, effect: 'hm', val: 0 },
  { id: 'hm_flow', name: '流水诀', desc: '防御 +15', price: 600, effect: 'hm', val: 0 },
  { id: 'hm_blaze', name: '烈焰心法', desc: '火系伤害 +20%', price: 800, effect: 'hm', val: 0 },
  { id: 'hm_frost', name: '寒冰心法', desc: '冰系伤害 +20%', price: 800, effect: 'hm', val: 0 },
  { id: 'hm_violet', name: '紫霄诀', desc: '雷系伤害 +25%', price: 1200, effect: 'hm', val: 0 },
  { id: 'hm_life', name: '长生诀', desc: '每回合回复5%生命', price: 1500, effect: 'hm', val: 0 },
  { id: 'pet_food', name: '灵兽丹', desc: '灵宠经验 +30', price: 100, effect: 'petFood', val: 30 },
  { id: 'pet_food_adv', name: '天灵丹', desc: '灵宠经验 +100', price: 400, effect: 'petFood', val: 100 },
  { id: 'enchant_stone', name: '附魔石', desc: '初级附魔材料', price: 300, effect: 'enchant', val: 0 },
  { id: 'enchant_crystal', name: '附魔水晶', desc: '高级附魔材料', price: 1000, effect: 'enchant', val: 0 },
  { id: 'pill_big', name: '大还丹', desc: '修为 +2500', price: 1000, effect: 'cult', val: 2500 },
  { id: 'herb_spirit', name: '仙灵草', desc: '回复生命 300', price: 200, effect: 'heal', val: 300 },
  { id: 'pill_enlight', name: '悟道丹', desc: '悟道次数 +1', price: 500, effect: 'dao', val: 1 },
  { id: 'pill_trib', name: '渡劫丹', desc: '天劫成功率 +15%', price: 800, effect: 'trib', val: 15 },
  { id: 'pill_life', name: '回春丹', desc: '满血满灵力', price: 600, effect: 'fullHeal', val: 0 },
  { id: 'pill_soul', name: '养魂丹', desc: '灵力 +280', price: 420, effect: 'spBoost', val: 280 },
  { id: 'pill_energy', name: '回元丹', desc: '回复神识体力 50', price: 140, effect: 'energy', val: 50 },
  { id: 'pill_nascent', name: '元婴紫丹', desc: '修为 +12000', price: 4200, effect: 'cult', val: 12000 },
  { id: 'pill_divine', name: '化神仙露', desc: '修为 +60000', price: 18000, effect: 'cult', val: 60000 },
  { id: 'pill_fortune', name: '天运灵丹', desc: '气运永久 +1', price: 2200, effect: 'luck', val: 1 },
  { id: 'sword_celestial', name: '紫霄仙剑', desc: '攻击 +220', price: 6500, effect: 'atk', val: 220 },
  { id: 'armor_jade', name: '玄冥玉甲', desc: '防御 +260', price: 7200, effect: 'def', val: 260 },
  { id: 'ring_void', name: '混沌灵戒', desc: '修炼效率 +85%', price: 8500, effect: 'eff', val: 0.85 },
  { id: 'amulet_dragon', name: '真龙玉佩', desc: '生命 +450', price: 3200, effect: 'hp', val: 450 },
  { id: 'pet_food_myth', name: '神兽仙粮', desc: '灵宠经验 +350', price: 1200, effect: 'petFood', val: 350 },
  { id: 'scroll_pill_adv', name: '培元丹方卷', desc: '研习解锁【培元丹方】', price: 300, effect: 'recipe', val: 0, recipeId: 'rcp_pill_adv' },
  { id: 'scroll_pill_spirit', name: '凝神丹方卷', desc: '研习解锁【凝神丹方】', price: 350, effect: 'recipe', val: 0, recipeId: 'rcp_pill_spirit' },
  { id: 'scroll_pill_gold', name: '金丹玉露方卷', desc: '研习解锁【金丹玉露方】', price: 1200, effect: 'recipe', val: 0, recipeId: 'rcp_pill_gold' },
  { id: 'scroll_stone_up', name: '玄铁精粹方卷', desc: '研习解锁【玄铁精粹炼制】', price: 900, effect: 'recipe', val: 0, recipeId: 'rcp_stone_up' },
  { id: 'scroll_pill_enlight', name: '悟道丹方卷', desc: '研习解锁【悟道丹方】', price: 1500, effect: 'recipe', val: 0, recipeId: 'rcp_pill_enlight' },
  { id: 'scroll_pill_life', name: '回春丹方卷', desc: '研习解锁【回春丹方】', price: 1800, effect: 'recipe', val: 0, recipeId: 'rcp_pill_life' },
  // Rare Ores for Artifact Crafting (炼器坊)
  { id: 'ore_cold_iron', name: '寒铁矿', desc: '炼器灵矿，可锻造寒铁流霜剑、玄铁甲', price: 180, effect: 'mat', val: 0 },
  { id: 'ore_star_silver', name: '星辰银', desc: '采自星辉的罕见银矿，中阶炼器主材', price: 480, effect: 'mat', val: 0 },
  { id: 'ore_flame_gold', name: '赤炎金', desc: '地火淬炼的稀世赤金，高阶神兵熔材', price: 1200, effect: 'mat', val: 0 },
  { id: 'ore_void_jade', name: '太虚玄晶', desc: '虚空凝结的绝世晶髓，仙阶法器核心', price: 3200, effect: 'mat', val: 0 },
  // Crafted Weapons & Armor
  { id: 'sword_cold_iron', name: '寒铁流霜剑', desc: '攻击 +55', price: 950, effect: 'atk', val: 55 },
  { id: 'armor_star_silver', name: '星辰银纹甲', desc: '防御 +72', price: 1350, effect: 'def', val: 72 },
  { id: 'sword_flame_gold', name: '赤炎斩岳剑', desc: '攻击 +135', price: 3400, effect: 'atk', val: 135 },
  { id: 'armor_flame_gold', name: '赤炎玄鳞甲', desc: '防御 +155', price: 4200, effect: 'def', val: 155 },
  { id: 'sword_void_jade', name: '太虚破晓剑', desc: '攻击 +310', price: 9800, effect: 'atk', val: 310 },
  { id: 'armor_void_jade', name: '太虚混沌铠', desc: '防御 +360', price: 11200, effect: 'def', val: 360 },
  // Blueprint Scrolls
  { id: 'bp_scroll_gold_sword', name: '金阳剑图谱', desc: '研习解锁【金阳剑图谱】', price: 400, effect: 'blueprint', val: 0, blueprintId: 'bp_sword_gold' },
  { id: 'bp_scroll_star_armor', name: '星辰银纹甲图谱', desc: '研习解锁【星辰银纹甲图谱】', price: 650, effect: 'blueprint', val: 0, blueprintId: 'bp_armor_star_silver' },
  { id: 'bp_scroll_flame_sword', name: '赤炎斩岳剑图谱', desc: '研习解锁【赤炎斩岳剑图谱】', price: 1500, effect: 'blueprint', val: 0, blueprintId: 'bp_sword_flame_gold' },
  { id: 'bp_scroll_flame_armor', name: '赤炎玄鳞甲图谱', desc: '研习解锁【赤炎玄鳞甲图谱】', price: 1800, effect: 'blueprint', val: 0, blueprintId: 'bp_armor_flame_gold' },
  { id: 'bp_scroll_void_sword', name: '太虚破晓剑图谱', desc: '研习解锁【太虚破晓剑图谱】', price: 3600, effect: 'blueprint', val: 0, blueprintId: 'bp_sword_void_jade' },
  { id: 'bp_scroll_void_armor', name: '太虚混沌铠图谱', desc: '研习解锁【太虚混沌铠图谱】', price: 4200, effect: 'blueprint', val: 0, blueprintId: 'bp_armor_void_jade' },
];

export const MONSTERS: Monster[] = [
  { name: '野狼', hp: 30, atk: 5, def: 1, stone: [15, 35], cult: 10, zone: 0 },
  { name: '石傀儡', hp: 60, atk: 10, def: 5, stone: [25, 65], cult: 25, zone: 0 },
  { name: '幽魂', hp: 40, atk: 12, def: 2, stone: [35, 85], cult: 40, zone: 0 },
  { name: '毒蛇', hp: 25, atk: 8, def: 1, stone: [20, 45], cult: 15, zone: 0 },
  { name: '妖狐', hp: 80, atk: 18, def: 6, stone: [55, 130], cult: 70, zone: 1 },
  { name: '山魈', hp: 120, atk: 25, def: 10, stone: [75, 180], cult: 120, zone: 1 },
  { name: '散修刺客', hp: 140, atk: 35, def: 12, stone: [100, 240], cult: 180, zone: 1 },
  { name: '黑风寨主', hp: 160, atk: 40, def: 15, stone: [120, 280], cult: 200, zone: 1 },
  { name: '妖兽饕餮', hp: 280, atk: 55, def: 25, stone: [200, 460], cult: 500, zone: 2 },
  { name: '魔道长老', hp: 450, atk: 90, def: 40, stone: [360, 820], cult: 1200, zone: 2 },
  { name: '血魔老祖', hp: 600, atk: 120, def: 60, stone: [500, 1200], cult: 2000, zone: 2 },
  { name: '上古凶兽', hp: 900, atk: 180, def: 80, stone: [750, 1700], cult: 3000, zone: 3 },
  { name: '天劫雷灵', hp: 2800, atk: 450, def: 200, stone: [2200, 5600], cult: 10000, zone: 3 },
  { name: '九幽魔龙', hp: 4000, atk: 600, def: 300, stone: [4200, 9600], cult: 20000, zone: 3 },
];

export const SKILLS: Skill[] = [
  { id: 'fire', name: '烈焰诀', desc: '火系伤害', dmgMult: 1.5, spCost: 15, minRealm: 0, level: 1, maxLevel: 5 },
  { id: 'ice', name: '寒冰咒', desc: '冰系伤害', dmgMult: 1.8, spCost: 25, minRealm: 3, level: 1, maxLevel: 5 },
  { id: 'thunder', name: '天雷引', desc: '雷系伤害', dmgMult: 2.5, spCost: 45, minRealm: 6, level: 1, maxLevel: 5 },
  { id: 'heal', name: '回春术', desc: '回复生命', healPct: 0.30, spCost: 20, minRealm: 1, level: 1, maxLevel: 5 },
  { id: 'shield', name: '金钟罩', desc: '提升防御', shield: true, spCost: 15, minRealm: 2, level: 1, maxLevel: 5 },
  { id: 'sword', name: '万剑诀', desc: '群体伤害', dmgMult: 2.0, spCost: 35, minRealm: 4, level: 1, maxLevel: 5 },
  { id: 'soul', name: '噬魂咒', desc: '吸血攻击', drainPct: 0.3, spCost: 30, minRealm: 5, level: 1, maxLevel: 5 },
  { id: 'void', name: '虚空斩', desc: '无视防御', trueDmg: 200, spCost: 50, minRealm: 8, level: 1, maxLevel: 5 },
];

export const HEART_METHODS: HeartMethod[] = [
  { id: 'hm_basic', name: '吐纳术', desc: '基础修炼法门', bonus: 'cultEff', val: 0.10, price: 200 },
  { id: 'hm_iron', name: '铁骨功', desc: '炼体之术，生命+80', bonus: 'hp', val: 80, price: 400 },
  { id: 'hm_flow', name: '流水诀', desc: '身法提升，防御+15', bonus: 'def', val: 15, price: 600 },
  { id: 'hm_blaze', name: '烈焰心法', desc: '火系伤害+20%', bonus: 'fireDmg', val: 0.2, price: 800 },
  { id: 'hm_frost', name: '寒冰心法', desc: '冰系伤害+20%', bonus: 'iceDmg', val: 0.2, price: 800 },
  { id: 'hm_violet', name: '紫霄诀', desc: '雷系伤害+25%', bonus: 'thunderDmg', val: 0.25, price: 1200 },
  { id: 'hm_life', name: '长生诀', desc: '每回合回复5%生命', bonus: 'regen', val: 0.05, price: 1500 },
];

export const MISSION_TYPES: MissionType[] = [
  { id: 'collect', name: '采集灵药', desc: '采集仙山灵草进献丹房', baseReward: 25, stoneReward: 55, cultReward: 50, hpRisk: 0, energyCost: 5 },
  { id: 'hunt', name: '猎杀妖兽', desc: '清剿山门外围游荡妖兽', baseReward: 32, stoneReward: 85, cultReward: 65, hpRisk: 16, energyCost: 7 },
  { id: 'escort', name: '护送商队', desc: '护送灵石商队往返坊市', baseReward: 40, stoneReward: 135, cultReward: 45, hpRisk: 28, energyCost: 8 },
  { id: 'explore', name: '探索古迹', desc: '勘察宗门禁地外围遗迹', baseReward: 50, stoneReward: 160, cultReward: 110, hpRisk: 24, energyCost: 10 },
  { id: 'boss', name: '讨伐妖王', desc: '协同执事围剿一方妖首', baseReward: 85, stoneReward: 300, cultReward: 220, hpRisk: 45, energyCost: 14 },
];

export const SECTS: Sect[] = [
  { id: 'sword', name: '剑宗', desc: '以剑入道，攻击出众', needRealm: 0, bonus: 'atk', bonusVal: 3, color: '#f08850' },
  { id: 'dan', name: '丹谷', desc: '丹道圣地，炼丹收益翻倍', needRealm: 1, bonus: 'alchemy', bonusVal: 1, color: '#40c4a0' },
  { id: 'array', name: '阵阁', desc: '阵法大家，防御突出', needRealm: 2, bonus: 'def', bonusVal: 4, color: '#7b6ff0' },
  { id: 'beast', name: '御兽宗', desc: '驯兽之术，战斗掉落提升', needRealm: 3, bonus: 'loot', bonusVal: 0.1, color: '#f0a050' },
];

export const RECIPES: Recipe[] = [
  { id: 'rcp_pill_basic', name: '聚气丹方', result: 'pill_basic', need: 2, yield: 3, desc: '灵草×2 → 聚气丹×3' },
  { id: 'rcp_pill_adv', name: '培元丹方', result: 'pill_adv', need: 3, yield: 2, desc: '灵草×3 → 培元丹×2' },
  { id: 'rcp_herb_adv', name: '灵芝培植', result: 'herb_adv', need: 2, yield: 2, desc: '灵草×2 → 灵芝×2' },
  { id: 'rcp_pill_spirit', name: '凝神丹方', result: 'pill_spirit', need: 2, yield: 3, desc: '灵草×2 → 凝神丹×3' },
  { id: 'rcp_pill_qi', name: '聚灵丹方', result: 'pill_qi', need: 4, yield: 1, desc: '灵芝×2 + 灵草×2 → 聚灵丹' },
  { id: 'rcp_pill_body', name: '淬体丹方', result: 'pill_body', need: 3, yield: 1, desc: '灵芝×3 → 淬体丹' },
  { id: 'rcp_pill_gold', name: '金丹玉露方', result: 'pill_gold', need: 4, yield: 1, desc: '灵芝×4 → 金丹玉露' },
  { id: 'rcp_stone_up', name: '玄铁精粹炼制', result: 'stone_up', need: 3, yield: 1, desc: '灵草×3 → 玄铁精粹' },
  { id: 'rcp_pill_enlight', name: '悟道丹方', result: 'pill_enlight', need: 3, yield: 1, desc: '灵芝×2 + 灵草×1 → 悟道丹' },
  { id: 'rcp_pill_trib', name: '渡劫丹方', result: 'pill_trib', need: 5, yield: 1, desc: '灵芝×3 + 灵草×2 → 渡劫丹' },
  { id: 'rcp_pill_life', name: '回春丹方', result: 'pill_life', need: 4, yield: 1, desc: '灵芝×4 → 回春丹' },
  { id: 'rcp_pill_soul', name: '养魂丹方', result: 'pill_soul', need: 5, yield: 1, desc: '灵芝×3 + 灵草×2 → 养魂丹' },
];

export const ARTIFACT_BLUEPRINTS: ArtifactBlueprint[] = [
  {
    id: 'bp_sword_cold_iron',
    name: '寒铁流霜剑图谱',
    result: 'sword_cold_iron',
    slot: 'weapon',
    materials: [{ id: 'ore_cold_iron', qty: 2 }, { id: 'stone_up', qty: 1 }],
    stoneCost: 200,
    desc: '寒铁矿×2 + 玄铁精粹×1 → 寒铁流霜剑',
    minLevel: 1,
  },
  {
    id: 'bp_armor_iron',
    name: '玄铁甲图谱',
    result: 'armor_iron',
    slot: 'armor',
    materials: [{ id: 'stone_up', qty: 2 }, { id: 'ore_cold_iron', qty: 1 }],
    stoneCost: 180,
    desc: '玄铁精粹×2 + 寒铁矿×1 → 玄铁甲',
    minLevel: 1,
  },
  {
    id: 'bp_sword_gold',
    name: '金阳剑图谱',
    result: 'sword_gold',
    slot: 'weapon',
    materials: [{ id: 'stone_up', qty: 2 }, { id: 'ore_star_silver', qty: 1 }],
    stoneCost: 260,
    desc: '玄铁精粹×2 + 星辰银×1 → 金阳剑',
    minLevel: 1,
  },
  {
    id: 'bp_armor_star_silver',
    name: '星辰银纹甲图谱',
    result: 'armor_star_silver',
    slot: 'armor',
    materials: [{ id: 'ore_star_silver', qty: 2 }, { id: 'stone_up', qty: 2 }],
    stoneCost: 420,
    desc: '星辰银×2 + 玄铁精粹×2 → 星辰银纹甲',
    minLevel: 2,
  },
  {
    id: 'bp_sword_flame_gold',
    name: '赤炎斩岳剑图谱',
    result: 'sword_flame_gold',
    slot: 'weapon',
    materials: [{ id: 'ore_flame_gold', qty: 2 }, { id: 'stone_high', qty: 2 }],
    stoneCost: 950,
    desc: '赤炎金×2 + 天外陨铁×2 → 赤炎斩岳剑',
    minLevel: 3,
  },
  {
    id: 'bp_armor_flame_gold',
    name: '赤炎玄鳞甲图谱',
    result: 'armor_flame_gold',
    slot: 'armor',
    materials: [{ id: 'ore_flame_gold', qty: 2 }, { id: 'ore_star_silver', qty: 2 }, { id: 'stone_high', qty: 1 }],
    stoneCost: 1100,
    desc: '赤炎金×2 + 星辰银×2 + 天外陨铁×1 → 赤炎玄鳞甲',
    minLevel: 3,
  },
  {
    id: 'bp_sword_void_jade',
    name: '太虚破晓剑图谱',
    result: 'sword_void_jade',
    slot: 'weapon',
    materials: [{ id: 'ore_void_jade', qty: 2 }, { id: 'ore_flame_gold', qty: 2 }, { id: 'stone_high', qty: 2 }],
    stoneCost: 2400,
    desc: '太虚玄晶×2 + 赤炎金×2 + 天外陨铁×2 → 太虚破晓剑',
    minLevel: 5,
  },
  {
    id: 'bp_armor_void_jade',
    name: '太虚混沌铠图谱',
    result: 'armor_void_jade',
    slot: 'armor',
    materials: [{ id: 'ore_void_jade', qty: 2 }, { id: 'ore_flame_gold', qty: 2 }, { id: 'stone_high', qty: 3 }],
    stoneCost: 2800,
    desc: '太虚玄晶×2 + 赤炎金×2 + 天外陨铁×3 → 太虚混沌铠',
    minLevel: 5,
  },
];

export const ZONES: Zone[] = [
  {
    name: '青木森林', desc: '低阶妖兽出没，盛产灵药', minRealm: 0, color: '#2a5a2a', floors: 3,
    stoneRange: [30, 75], cultRange: [15, 35],
    loot: [
      { id: 'herb', weight: 40, name: '灵草' }, { id: 'pill_basic', weight: 25, name: '聚气丹' },
      { id: 'herb_adv', weight: 10, name: '灵芝' }, { id: 'stone_up', weight: 5, name: '玄铁精粹' },
      { id: 'ore_cold_iron', weight: 15, name: '寒铁矿' },
    ],
    boss: { name: '青木蛇王', hp: 200, atk: 20, def: 8, stoneReward: 220, cultReward: 100, loot: 'herb_adv' },
    specialChance: 0.06,
    specialEffectCode: 'wood_forest',
  },
  {
    name: '幽暗峡谷', desc: '中阶妖兽出没，灵石矿脉丰富', minRealm: 3, color: '#5a3a5a', floors: 4,
    stoneRange: [85, 190], cultRange: [35, 80],
    loot: [
      { id: 'herb_adv', weight: 30, name: '灵芝' }, { id: 'pill_adv', weight: 25, name: '培元丹' },
      { id: 'pill_spirit', weight: 20, name: '凝神丹' }, { id: 'stone_up', weight: 15, name: '玄铁精粹' },
      { id: 'sword_iron', weight: 5, name: '铁剑' }, { id: 'ore_cold_iron', weight: 18, name: '寒铁矿' },
      { id: 'ore_star_silver', weight: 10, name: '星辰银' }, { id: 'bp_scroll_gold_sword', weight: 4, name: '金阳剑图谱' },
    ],
    boss: { name: '峡谷石魔', hp: 500, atk: 45, def: 25, stoneReward: 650, cultReward: 320, loot: 'pill_adv' },
    specialChance: 0.08,
    specialEffectCode: 'dark_canyon',
  },
  {
    name: '荒古遗迹', desc: '高阶妖兽盘踞，上古遗宝散落', minRealm: 6, color: '#5a4a2a', floors: 5,
    stoneRange: [200, 440], cultRange: [85, 200],
    loot: [
      { id: 'pill_adv', weight: 25, name: '培元丹' }, { id: 'pill_gold', weight: 15, name: '金丹玉露' },
      { id: 'pill_realm', weight: 8, name: '破境丹' }, { id: 'stone_high', weight: 12, name: '天外陨铁' },
      { id: 'armor_cloth', weight: 10, name: '灵蚕衣' }, { id: 'ring', weight: 3, name: '纳灵戒' },
      { id: 'ore_star_silver', weight: 16, name: '星辰银' }, { id: 'ore_flame_gold', weight: 10, name: '赤炎金' },
      { id: 'bp_scroll_star_armor', weight: 4, name: '星辰银纹甲图谱' }, { id: 'bp_scroll_flame_sword', weight: 3, name: '赤炎斩岳剑图谱' },
    ],
    boss: { name: '遗迹守卫', hp: 1500, atk: 120, def: 60, stoneReward: 1800, cultReward: 1000, loot: 'sword_gold' },
    specialChance: 0.12,
    specialEffectCode: 'ancient_ruins',
  },
  {
    name: '天劫雷域', desc: '上古凶兽领域，天材地宝无数', minRealm: 10, color: '#5a2a2a', floors: 6,
    stoneRange: [500, 1100], cultRange: [220, 520],
    loot: [
      { id: 'pill_gold', weight: 25, name: '金丹玉露' }, { id: 'pill_realm', weight: 15, name: '破境丹' },
      { id: 'stone_high', weight: 18, name: '天外陨铁' }, { id: 'sword_gold', weight: 10, name: '金阳剑' },
      { id: 'armor_iron', weight: 8, name: '玄铁甲' }, { id: 'manual_basic', weight: 8, name: '基础心法' },
      { id: 'manual_adv', weight: 3, name: '玄天心法' }, { id: 'ore_flame_gold', weight: 16, name: '赤炎金' },
      { id: 'ore_void_jade', weight: 8, name: '太虚玄晶' }, { id: 'bp_scroll_void_sword', weight: 3, name: '太虚破晓剑图谱' },
    ],
    boss: { name: '雷域之主', hp: 5000, atk: 400, def: 200, stoneReward: 6000, cultReward: 6000, loot: 'sword_ancient' },
    specialChance: 0.18,
    specialEffectCode: 'thunder_realm',
  },
];

export const PILL_QUALITIES: PillQuality[] = [
  { name: '下品', mult: 0.8, color: '#94a3b8' },
  { name: '中品', mult: 1.0, color: '#10b981' },
  { name: '上品', mult: 1.3, color: '#06b6d4' },
  { name: '极品', mult: 1.8, color: '#fbbf24' },
];

export const CAVE_LEVELS: CaveLevel[] = [
  { name: '简陋洞府', cost: 0, cultBonus: 0, restBonus: 0, gatherBonus: 0 },
  { name: '普通洞府', cost: 500, cultBonus: 0.05, restBonus: 0.1, gatherBonus: 0.05 },
  { name: '精致洞府', cost: 2000, cultBonus: 0.10, restBonus: 0.2, gatherBonus: 0.10 },
  { name: '豪华洞府', cost: 8000, cultBonus: 0.18, restBonus: 0.35, gatherBonus: 0.18 },
  { name: '灵气洞府', cost: 20000, cultBonus: 0.30, restBonus: 0.5, gatherBonus: 0.30 },
  { name: '仙境洞府', cost: 50000, cultBonus: 0.50, restBonus: 0.8, gatherBonus: 0.50 },
];

export const PET_TYPES: PetType[] = [
  { id: 'fox', name: '灵狐', desc: '敏捷型，闪避+10%', bonus: 'dodge', val: 0.10, price: 800, icon: '🦊' },
  { id: 'turtle', name: '玄龟', desc: '防御型，防御+20%', bonus: 'defPct', val: 0.20, price: 1000, icon: '🐢' },
  { id: 'crane', name: '仙鹤', desc: '辅助型，灵力恢复+15%', bonus: 'spRegen', val: 0.15, price: 900, icon: '🦢' },
  { id: 'dragon', name: '幼龙', desc: '攻击型，攻击+15%', bonus: 'atkPct', val: 0.15, price: 2000, icon: '🐉' },
  { id: 'qilin', name: '麒麟', desc: '全能型，全属性+5%', bonus: 'all', val: 0.05, price: 3000, icon: '🦁' },
  { id: 'phoenix', name: '火凤', desc: '火系型，火系伤害+30%', bonus: 'fireDmgPet', val: 0.30, price: 2500, icon: '🦅' },
];

export const FORMATIONS: Formation[] = [
  { id: 'form_gather', name: '聚灵阵', desc: '修炼效率+15%', effect: 'cultEff', val: 0.15, cost: 500, matCost: 'stone_up:2' },
  { id: 'form_defend', name: '守护阵', desc: '防御+25%', effect: 'defPct', val: 0.25, cost: 800, matCost: 'stone_up:3' },
  { id: 'form_attack', name: '杀伐阵', desc: '攻击+20%', effect: 'atkPct', val: 0.20, cost: 1000, matCost: 'stone_up:3' },
  { id: 'form_heal', name: '回春阵', desc: '每回合回复3%生命', effect: 'regen', val: 0.03, cost: 1200, matCost: 'stone_high:1' },
  { id: 'form_luck', name: '祥瑞阵', desc: '气运+3', effect: 'luck', val: 3, cost: 1500, matCost: 'stone_high:2' },
  { id: 'form_ward', name: '护宗大阵', desc: '全属性+8%', effect: 'all', val: 0.08, cost: 3000, matCost: 'stone_high:3' },
  { id: 'form_void', name: '虚空阵', desc: '探索掉落+20%', effect: 'loot', val: 0.20, cost: 2000, matCost: 'stone_high:2' },
  { id: 'form_alchemy', name: '炼丹阵', desc: '炼丹成功率+10%', effect: 'alchemy', val: 0.10, cost: 1800, matCost: 'stone_up:4' },
  { id: 'form_crit', name: '暴击阵', desc: '暴击率+8%', effect: 'crit', val: 8, cost: 2500, matCost: 'stone_high:3' },
  { id: 'form_dodge', name: '迷踪阵', desc: '闪避率+8%', effect: 'dodge', val: 8, cost: 2200, matCost: 'stone_high:2' },
  { id: 'form_spirit', name: '凝神阵', desc: '灵力恢复+10%', effect: 'spRegen', val: 0.10, cost: 1600, matCost: 'stone_up:3' },
  { id: 'form_battle', name: '战魂阵', desc: '战斗经验+20%', effect: 'battleExp', val: 0.20, cost: 2800, matCost: 'stone_high:4' },
];

export interface FormationSynergy {
  id: string;
  name: string;
  desc: string;
  requires: [string, string];
  effects: Record<string, number>;
  bonusLabels: string[];
  icon: string;
}

export const FORMATION_SYNERGIES: FormationSynergy[] = [
  {
    id: 'syn_spirit_blade',
    name: '灵煞聚锋阵',
    desc: '聚灵引脉，杀伐淬锋，攻修兼备。',
    requires: ['form_gather', 'form_attack'],
    effects: { cultEff: 0.10, atkPct: 0.12 },
    bonusLabels: ['修炼效率 +10%', '太初攻击 +12%'],
    icon: '⚔️'
  },
  {
    id: 'syn_xuanwu_life',
    name: '玄武长生阵',
    desc: '金罡护体，造化生息，屹立不倒。',
    requires: ['form_defend', 'form_heal'],
    effects: { defPct: 0.15, hp: 0.10 },
    bonusLabels: ['九玄防御 +15%', '气血上限 +10%'],
    icon: '🛡️'
  },
  {
    id: 'syn_fortune_void',
    name: '鸿运天开阵',
    desc: '福泽感应虚空，奇珍异宝自来投。',
    requires: ['form_luck', 'form_void'],
    effects: { luck: 5, loot: 0.15 },
    bonusLabels: ['天命气运 +5', '秘境掉落 +15%'],
    icon: '🌌'
  },
  {
    id: 'syn_thunder_soul',
    name: '破妄雷魂阵',
    desc: '神识凝雷，战意沸腾，破灭万邪。',
    requires: ['form_crit', 'form_battle'],
    effects: { crit: 6, battleExp: 0.15 },
    bonusLabels: ['神识暴击 +6%', '斗法历练 +15%'],
    icon: '⚡'
  },
  {
    id: 'syn_primordial_ward',
    name: '混元紫府阵',
    desc: '乾坤共鸣，元神归元，万法生辉。',
    requires: ['form_ward', 'form_spirit'],
    effects: { all: 0.08, cultEff: 0.10 },
    bonusLabels: ['全维属性 +8%', '修炼效率 +10%'],
    icon: '👑'
  }
];

export const TRIBULATION_REALMS = [6, 9, 12, 15, 18];

export const DAO_HEART: DaoHeart[] = [
  { id: 'dh_iron', name: '铁心', desc: '坚如铁石', atkBonus: 5, defBonus: 3 },
  { id: 'dh_flow', name: '流水心', desc: '柔能克刚', dodgeBonus: 0.05, spRegenBonus: 0.03 },
  { id: 'dh_fire', name: '烈火心', desc: '一往无前', atkBonus: 8, critChance: 0.03 },
  { id: 'dh_void', name: '虚空心', desc: '心如止水', defBonus: 6, hpBonus: 50 },
  { id: 'dh_nature', name: '自然心', desc: '天人合一', cultBonus: 0.10, gatherBonus: 0.08 },
  { id: 'dh_thunder', name: '雷霆心', desc: '刚猛无匹', atkBonus: 12, spCostBonus: -0.10 },
];

export const SPIRIT_ITEMS: SpiritItem[] = [
  { id: 'spirit_dew', name: '天地灵露', desc: '蕴含天地灵气', effect: 'cult', val: 300, rarity: 0.6 },
  { id: 'spirit_flower', name: '九幽花', desc: '幽冥之物', effect: 'bone', val: 1, rarity: 0.4 },
  { id: 'spirit_stone', name: '天星石', desc: '天外坠星之精', effect: 'equip_mat', val: 0, rarity: 0.5 },
  { id: 'spirit_essence', name: '万物精华', desc: '萃取万物之精', effect: 'all', val: 1, rarity: 0.2 },
  { id: 'spirit_thunder', name: '雷劫精', desc: '天雷劫火之精', effect: 'wit', val: 1, rarity: 0.15 },
  { id: 'spirit_dragon', name: '龙涎', desc: '真龙之涎', effect: 'hp', val: 200, rarity: 0.08 },
];

export interface SectShopItem {
  id: string;
  quantity: number;
  cost: number;
  name: string;
  minRank?: number;
}

export const SECT_SHOP_ITEMS: SectShopItem[] = [
  { id: 'pill_basic', quantity: 3, cost: 60, name: '聚气丹' },
  { id: 'pill_energy', quantity: 2, cost: 90, name: '回元丹' },
  { id: 'pill_adv', quantity: 2, cost: 180, name: '培元丹' },
  { id: 'pet_food', quantity: 3, cost: 120, name: '灵兽丹' },
  { id: 'stone_up', quantity: 2, cost: 120, name: '玄铁精粹' },
  { id: 'pill_enlight', quantity: 1, cost: 280, name: '悟道丹' },
  { id: 'pill_big', quantity: 1, cost: 360, name: '大还丹', minRank: 1 },
  { id: 'pet_food_adv', quantity: 2, cost: 320, name: '天灵丹', minRank: 1 },
  { id: 'pill_realm', quantity: 1, cost: 450, name: '破境丹', minRank: 1 },
  { id: 'stone_high', quantity: 2, cost: 420, name: '天外陨铁', minRank: 1 },
  { id: 'enchant_crystal', quantity: 1, cost: 500, name: '附魔水晶', minRank: 2 },
  { id: 'ring', quantity: 1, cost: 650, name: '纳灵戒', minRank: 2 },
  { id: 'manual_adv', quantity: 1, cost: 950, name: '玄天心法', minRank: 2 },
  { id: 'pill_fortune', quantity: 1, cost: 1100, name: '天运灵丹', minRank: 3 },
  { id: 'ore_cold_iron', quantity: 2, cost: 110, name: '寒铁矿' },
  { id: 'ore_star_silver', quantity: 2, cost: 260, name: '星辰银', minRank: 1 },
  { id: 'ore_flame_gold', quantity: 1, cost: 420, name: '赤炎金', minRank: 2 },
  { id: 'ore_void_jade', quantity: 1, cost: 880, name: '太虚玄晶', minRank: 3 },
  { id: 'bp_scroll_flame_armor', quantity: 1, cost: 580, name: '赤炎玄鳞甲图谱', minRank: 2 },
];

export const SECT_TECHNIQUES: SectTechnique[] = [
  { id: 'st_sword', name: '剑气纵横', desc: '剑宗秘术，攻击+30%', sect: 'sword', effect: 'atk', val: 0.30, cost: 600 },
  { id: 'st_alchemy', name: '丹道真言', desc: '丹谷秘术，炼丹成功率+15%', sect: 'dan', effect: 'alchemy', val: 0.15, cost: 600 },
  { id: 'st_array', name: '万阵归一', desc: '阵阁秘术，所有阵法效果+20%', sect: 'array', effect: 'form', val: 0.20, cost: 600 },
  { id: 'st_beast', name: '兽灵共鸣', desc: '御兽宗秘术，灵宠加成+15%', sect: 'beast', effect: 'pet', val: 0.15, cost: 600 },
  { id: 'st_heal', name: '回春秘法', desc: '宗门通用秘术，休息回复+25%', sect: 'heal', effect: 'rest', val: 0.25, cost: 500 },
  { id: 'st_battle', name: '战意冲霄', desc: '宗门通用秘术，暴击率+10%', sect: 'battle', effect: 'crit', val: 0.10, cost: 750 },
];

export const PET_EVOLUTIONS: PetEvolution[] = [
  { id: 'fox', next: 'nine_tail', name: '九尾灵狐', desc: '九尾狐仙，闪避+25%', cost: 5000, reqLv: 5 },
  { id: 'turtle', next: 'tian_gui', name: '天龟', desc: '通天灵龟，防御+40%', cost: 6000, reqLv: 5 },
  { id: 'crane', next: 'celestial', name: '天鹤', desc: '天外仙鹤，灵力恢复+30%', cost: 5500, reqLv: 5 },
  { id: 'dragon', next: 'true_dragon', name: '真龙', desc: '真龙降世，攻击+35%', cost: 8000, reqLv: 7 },
  { id: 'qilin', next: 'celestial_qilin', name: '天麒', desc: '天降祥瑞，全属性+12%', cost: 10000, reqLv: 8 },
  { id: 'phoenix', next: 'red_phoenix', name: '火凤', desc: '浴火重生，火系伤害+50%', cost: 7000, reqLv: 6 },
];

export const TRIBULATION_WEAPONS: TribulationWeapon[] = [
  { id: 'tw_1', name: '雷劫剑', desc: '渡劫期本命剑', atk: 200, price: 50000 },
  { id: 'tw_2', name: '天蚕丝甲', desc: '天蚕神丝编织', def: 150, hp: 500, price: 40000 },
  { id: 'tw_3', name: '混元珠', desc: '蕴含天地法则', atk: 100, def: 100, hp: 300, price: 60000 },
];

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  reward: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_break', name: '初入仙途', desc: '首次突破境界', icon: '🌱', reward: 100 },
  { id: 'foundation', name: '筑基成功', desc: '踏入筑基期', icon: '🏛', reward: 300 },
  { id: 'golden', name: '结成金丹', desc: '金丹大道', icon: '🟡', reward: 500 },
  { id: 'battle_10', name: '小有名气', desc: '战斗胜利10次', icon: '⚔', reward: 150 },
  { id: 'battle_50', name: '百战不殆', desc: '战斗胜利50次', icon: '🗡', reward: 300 },
  { id: 'rich', name: '腰缠万贯', desc: '拥有3000灵石', icon: '💰', reward: 200 },
  { id: 'sect_join', name: '拜入宗门', desc: '加入一个宗门', icon: '🏛', reward: 200 },
  { id: 'sect_rank', name: '宗门长老', desc: '晋升为长老', icon: '🎖', reward: 400 },
  { id: 'alchemy_10', name: '炼丹入门', desc: '炼制丹药10次', icon: '⚗', reward: 150 },
  { id: 'alchemy_50', name: '炼丹大师', desc: '炼制丹药50次', icon: '🧪', reward: 400 },
  { id: 'explorer', name: '秘境探索者', desc: '通关任意秘境', icon: '🗺', reward: 200 },
  { id: 'zone_master', name: '秘境霸主', desc: '通关所有秘境', icon: '👑', reward: 600 },
  { id: 'pet_master', name: '御兽宗师', desc: '拥有并进阶灵宠', icon: '🐉', reward: 300 },
  { id: 'treasure_hunter', name: '寻宝猎人', desc: '在秘境获得极品装备', icon: '💎', reward: 250 },
  { id: 'dao_init', name: '初窥道法', desc: '悟道次数达到3次', icon: '✨', reward: 300 },
  { id: 'seclude_10', name: '闭关修炼', desc: '闭关总回合达到10', icon: '🧘', reward: 200 },
  { id: 'form_master', name: '阵法大师', desc: '激活4群以上阵法', icon: '📐', reward: 350 },
  { id: 'elixir', name: '炼制极品', desc: '炼制出极品丹药', icon: '🌟', reward: 300 },
  { id: 'legendary', name: '传奇修士', desc: '境界达到化神后期', icon: '🌌', reward: 800 },
  { id: 'immortal', name: '飞升成仙', desc: '飞升飞升境', icon: '🚀', reward: 1000 },
  { id: 'artifact_5', name: '初窥器道', desc: '在炼器坊铸造5件法器或护甲', icon: '⚒', reward: 250 },
  { id: 'artifact_20', name: '神兵天匠', desc: '在炼器坊铸造20件法器或护甲', icon: '🔱', reward: 600 },
];

export interface Relation {
  id: string;
  name: string;
  avatar: string;
  type: string;
  favor: number;
  desc: string;
  bonusDesc: string;
  likes: string;
}

export const DEFAULT_RELATIONS: Relation[] = [
  {
    id: 'feiyu',
    name: '厉飞雨',
    avatar: '⚔️',
    type: '生死挚友',
    favor: 15,
    desc: '本尊在凡世时的生死挚友，分形剑法传人。为人坚毅豪迈，义薄云天。最喜高阶兵刃与灵药。',
    bonusDesc: '生死与共：打坐修炼获得额外3%攻击力，并在秘境战斗中防御提升5% 。',
    likes: '武器/药草'
  },
  {
    id: 'yaoyi',
    name: '白瑶怡',
    avatar: '❄️',
    type: '妙音仙友',
    favor: 20,
    desc: '妙音门高阶女修，冰肌玉骨，神色清冷但内心温驯。精通奇药药理与灵液淬炼。最喜极品丹药与灵草。',
    bonusDesc: '素手调理：使用任何药品或灵草进行生命/灵力回复时，回复成效额外提升15% 。',
    likes: '丹药/灵草'
  },
  {
    id: 'hanli',
    name: '韩立',
    avatar: '🧉',
    type: '至交跑道友',
    favor: 10,
    desc: '行事缜密异常、极度谨慎。外号“韩跑跑”，擅长炼丹，身怀混沌造化至宝。最喜奇特炼丹配方。',
    bonusDesc: '跑路真诀：天玄气运+3，且通关秘境探索时遭遇奇遇的概率大幅提升10% 。',
    likes: '丹药/配方'
  },
  {
    id: 'ziling',
    name: '紫灵仙子',
    avatar: '🪷',
    type: '绝代红颜',
    favor: 25,
    desc: '乱星海第一绝色仙姝，长于商会交际。通晓诸天万宝楼市的奇秘规则。最喜精美饰品与灵石。',
    bonusDesc: '万宝奇缘：前往万宝坊市交易时，所有法货购买所需灵石折扣10% 。',
    likes: '附魔/玄铁'
  }
];

export interface SeclusionState {
  active: boolean;
  startTime: number;
  endTime: number;
  durationHours: number;
  totalTicks: number;
  completedTicks: number;
  gainedCult: number;
  gainedStones: number;
  gainedHerbs: number;
}

export interface KarmaPerk {
  id: string;
  name: string;
  desc: string;
  maxLv: number;
  baseCost: number;
  costStep: number;
  icon: string;
}

export const KARMA_PERKS: KarmaPerk[] = [
  { id: 'karma_cult', name: '道韵亲和', desc: '修炼效率 +25% / 级', maxLv: 5, baseCost: 1, costStep: 1, icon: '✦' },
  { id: 'karma_stats', name: '不灭仙躯', desc: '生命 / 攻击 / 防御 +15% / 级', maxLv: 5, baseCost: 1, costStep: 1, icon: '🛡️' },
  { id: 'karma_stones', name: '灵运亨通', desc: '灵石与妖塔收益 +20% / 级', maxLv: 5, baseCost: 1, costStep: 1, icon: '💎' },
  { id: 'karma_start', name: '前世遗泽', desc: '初始灵石 +500、灵草 +5 / 级', maxLv: 3, baseCost: 2, costStep: 1, icon: '🎁' },
  { id: 'karma_bt', name: '天道垂青', desc: '突破与渡劫成功率 +3% / 级', maxLv: 5, baseCost: 2, costStep: 1, icon: '⚡' },
];


export interface GameState {
  realm: number;
  cult: number;
  hp: number;
  sp: number;
  bone: number;
  wit: number;
  luck: number;
  eqAtk: number;
  eqDef: number;
  eqHp: number;
  eqEff: number;
  stones: number;
  turn: number;
  year: number;
  season: number;
  inv: { id: string; qty: number }[];
  skills: string[];
  btBoost: number;
  sect: string | null;
  sectContribute: number;
  sectRank: number;
  sectMissions: number;
  recipes: string[];
  totalAlchemy: number;
  curZone: number;
  zoneFloor: number;
  achieved: string[];
  claimedAchievements?: string[];
  totalStones: number;
  battleWins: number;
  totalBattles: number;
  gardenPlot: number; // 0 = not unlocked, 1 = idle, 2 = growing
  gardenTurnsLeft?: number;
  skillLv: Record<string, number>;
  heartMethods: HeartMethod[];
  equipLv: Record<string, number>;
  caveLv: number;
  alchemyLv: number;
  alchemyExp: number;
  artifactLv: number;
  artifactExp: number;
  blueprints: string[];
  totalForged: number;
  pets: { id: string; lv: number; exp?: number; affinity: number }[];
  activePet: string | null;
  activeFormations: string[];
  daoComprehend: number;
  totalSeclude: number;
  secludeTurns: number;
  isSecluding: boolean;
  extremePills: number;
  zonesCleared: number;
  tournamentWins: number;
  title: string;
  tribulationActive: boolean;
  exploreEnergy: number;
  maxExploreEnergy: number;
  sectCompetitionCd: number;
  masterTeachCd: number;
  sectStipendCd?: number;
  sectDonateTotal?: number;
  learnedSectTechs?: string[];
  daoHeart: string | null;
  spiritItems: { id: string; qty: number }[];
  activeSectTech: string | null;
  tribulationWeapons: Record<string, boolean>;
  enchantSlots: Record<string, { type: string; bonus: number }>;
  autoAlchemy: boolean;
  equipped: {
    weapon: string | null;
    armor: string | null;
    ring: string | null;
    accessory: string | null;
  };
  relations: Relation[];
  activeCompanion: string | null;
  seclusion?: SeclusionState;
  autoMeditate?: boolean;
  reincarnations?: number;
  karma?: number;
  karmaPerks?: Record<string, number>;
  lastActiveAt?: number;
  towerFloor?: number;
  towerBestFloor?: number;
  spiritualRoot?: { id: string; tier: 'common' | 'rare' | 'epic' | 'mythic' };
  itemAffixes?: Record<string, { type: 'crit' | 'lifesteal' | 'pierce' | 'atkPct' | 'defPct' | 'hpPct' | 'cultEff' | 'luck'; value: number; rarity: 'common' | 'rare' | 'epic' | 'mythic' }[]>;
  petExpeditions?: { petId: string; routeId: string; startTime: number; endTime: number }[];
  auctionBoughtIds?: string[];
  auctionManualSeedOffset?: number;
  autoSellWeakGear?: boolean;
  storyChoices?: Record<string, string>;
  storySubChoices?: Record<string, string>;
  storyAlignment?: { righteous: number; demonic: number; free: number };
  storyEndingId?: string | null;
  unlockedEndings?: string[];
  dualCultCd?: Record<string, number>;
  furnaceLv?: number;
  mutatedPills?: number;
  lastBackupTurn?: number;
  lastBackupAt?: number;
  backupReminderDismissedTurn?: number;
  heavenlyWeapons?: string[];
  roguelikeBestFloor?: number;
  decreeSeasonKey?: string;
  decreeProgress?: Record<string, number>;
  decreeClaimed?: string[];
}

export const INITIAL_STATE: GameState = {
  realm: 0,
  cult: 0,
  hp: 100,
  sp: 50,
  bone: 5,
  wit: 5,
  luck: 5,
  eqAtk: 0,
  eqDef: 0,
  eqHp: 0,
  eqEff: 0,
  stones: 120,
  turn: 1,
  year: 1,
  season: 0,
  inv: [
    { id: 'pill_basic', qty: 2 },
    { id: 'herb', qty: 3 },
    { id: 'ore_cold_iron', qty: 2 },
    { id: 'stone_up', qty: 1 },
  ],
  skills: ['fire'],
  btBoost: 0,
  sect: null,
  sectContribute: 0,
  sectRank: 0,
  sectMissions: 0,
  recipes: ['rcp_pill_basic'],
  totalAlchemy: 0,
  curZone: -1,
  zoneFloor: 0,
  achieved: [],
  claimedAchievements: [],
  totalStones: 120,
  battleWins: 0,
  totalBattles: 0,
  gardenPlot: 0,
  skillLv: { fire: 1 },
  heartMethods: [],
  equipLv: {},
  caveLv: 0,
  alchemyLv: 1,
  alchemyExp: 0,
  artifactLv: 1,
  artifactExp: 0,
  blueprints: ['bp_sword_cold_iron', 'bp_armor_iron'],
  totalForged: 0,
  pets: [],
  activePet: null,
  activeFormations: [],
  daoComprehend: 0,
  totalSeclude: 0,
  secludeTurns: 0,
  isSecluding: false,
  extremePills: 0,
  zonesCleared: 0,
  tournamentWins: 0,
  title: 't_none',
  tribulationActive: false,
  exploreEnergy: 100,
  maxExploreEnergy: 100,
  sectCompetitionCd: 0,
  masterTeachCd: 0,
  sectStipendCd: 0,
  sectDonateTotal: 0,
  learnedSectTechs: [],
  daoHeart: null,
  spiritItems: [],
  activeSectTech: null,
  tribulationWeapons: {},
  enchantSlots: {},
  autoAlchemy: false,
  equipped: {
    weapon: null,
    armor: null,
    ring: null,
    accessory: null,
  },
  relations: DEFAULT_RELATIONS,
  activeCompanion: null,
  seclusion: {
    active: false,
    startTime: 0,
    endTime: 0,
    durationHours: 1,
    totalTicks: 0,
    completedTicks: 0,
    gainedCult: 0,
    gainedStones: 0,
    gainedHerbs: 0,
  },
  autoMeditate: false,
  reincarnations: 0,
  karma: 0,
  karmaPerks: {},
  lastActiveAt: Date.now(),
  towerFloor: 1,
  towerBestFloor: 0,
  itemAffixes: {},
  petExpeditions: [],
  auctionBoughtIds: [],
  auctionManualSeedOffset: 0,
  autoSellWeakGear: false,
  storyChoices: {},
  storySubChoices: {},
  storyAlignment: { righteous: 0, demonic: 0, free: 0 },
  storyEndingId: null,
  unlockedEndings: [],
  dualCultCd: {},
  furnaceLv: 0,
  mutatedPills: 0,
  lastBackupTurn: 0,
  lastBackupAt: 0,
  backupReminderDismissedTurn: 0,
  heavenlyWeapons: [],
  roguelikeBestFloor: 0,
  decreeSeasonKey: '',
  decreeProgress: {},
  decreeClaimed: [],
};
