export type Lang = 'zh' | 'en';

export const tr = (lang: Lang, zh: string, en: string): string => (lang === 'en' ? en : zh);

export const SEASON_EN = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const SECT_RANK_EN = ['Outer Disciple', 'Inner Deacon', 'Sect Elder', 'Sect Master'];

export const REALM_EN: string[] = [
  'Qi Cond. I', 'Qi Cond. II', 'Qi Cond. III', 'Qi Cond. IV', 'Qi Cond. V', 'Qi Cond. VI',
  'Foundation Early', 'Foundation Mid', 'Foundation Late',
  'Golden Core Early', 'Golden Core Mid', 'Golden Core Late',
  'Nascent Soul Early', 'Nascent Soul Mid', 'Nascent Soul Late',
  'Spirit Sever Early', 'Spirit Sever Mid', 'Spirit Sever Late',
  'Body Integration', 'Mahayana', 'Tribulation', 'Ascension',
];

export const realmLabel = (lang: Lang, idx: number, zhFallback: string): string =>
  lang === 'en' ? (REALM_EN[idx] || zhFallback) : zhFallback;

export const SKILL_EN: Record<string, { name: string; desc: string }> = {
  fire: { name: 'Blaze Art', desc: 'Fire DMG ×1.5' },
  ice: { name: 'Frost Hex', desc: 'Ice DMG ×1.8' },
  thunder: { name: 'Sky Thunder', desc: 'Thunder DMG ×2.5' },
  heal: { name: 'Spring Heal', desc: 'Restore 30% HP' },
  shield: { name: 'Golden Bell', desc: '45% DMG Shield (2t)' },
  sword: { name: 'Myriad Swords', desc: 'Sword DMG ×2.0' },
  soul: { name: 'Soul Drain', desc: 'Drain 30% HP' },
  void: { name: 'Void Slash', desc: 'True DMG (ignores DEF)' },
};

export const TRIB_WEAPON_EN: Record<string, { name: string; desc: string }> = {
  tw_1: { name: 'Tribulation Blade', desc: 'ATK +200 · BT +3%' },
  tw_2: { name: 'Celestial Silk Armor', desc: 'DEF +150 · HP +500 · BT +3%' },
  tw_3: { name: 'Primordial Orb', desc: 'ATK +100 · DEF +100 · HP +300 · BT +3%' },
};

export const ITEM_EN: Record<string, { name: string; desc: string }> = {
  pill_basic: { name: 'Qi Gathering Pill', desc: 'Cultivation +80' },
  pill_adv: { name: 'Origin Pill', desc: 'Cultivation +300' },
  pill_gold: { name: 'Golden Dew', desc: 'Cultivation +1200' },
  pill_realm: { name: 'Breakthrough Pill', desc: 'Breakthrough +15%' },
  herb: { name: 'Spirit Herb', desc: 'Restore 40 HP' },
  herb_adv: { name: 'Lingzhi', desc: 'Restore 120 HP' },
  pill_spirit: { name: 'Focus Pill', desc: 'Restore 50 SP' },
  pill_qi: { name: 'Spirit Surge Pill', desc: 'Restore 150 SP' },
  pill_body: { name: 'Body Temper Pill', desc: 'Bone +2' },
  stone_up: { name: 'Black Iron Essence', desc: 'Gear upgrade material' },
  stone_high: { name: 'Sky Meteor Iron', desc: 'High-tier upgrade material' },
  sword_iron: { name: 'Iron Sword', desc: 'ATK +12' },
  sword_gold: { name: 'Sunblade', desc: 'ATK +40' },
  sword_ancient: { name: 'Ancient Dust Sword', desc: 'ATK +80' },
  armor_cloth: { name: 'Silk Vestment', desc: 'DEF +20' },
  armor_iron: { name: 'Black Iron Armor', desc: 'DEF +50' },
  armor_spirit: { name: 'Sky Silk Mail', desc: 'DEF +100' },
  ring: { name: 'Qi Ring', desc: 'Cultivation Eff +25%' },
  ring_adv: { name: 'Spirit Ring', desc: 'Cultivation Eff +50%' },
  amulet: { name: 'Ward Talisman', desc: 'HP +60' },
  manual_basic: { name: 'Basic Manual', desc: 'Bone +1' },
  manual_adv: { name: 'Mystic Heaven Manual', desc: 'Bone +3' },
  hm_basic: { name: 'Breathing Art', desc: 'Cultivation Eff +10%' },
  hm_iron: { name: 'Iron Bone Art', desc: 'HP +80' },
  hm_flow: { name: 'Flowing Water Art', desc: 'DEF +15' },
  hm_blaze: { name: 'Blaze Heart', desc: 'Fire DMG +20%' },
  hm_frost: { name: 'Frost Heart', desc: 'Ice DMG +20%' },
  hm_violet: { name: 'Violet Thunder Art', desc: 'Thunder DMG +25%' },
  hm_life: { name: 'Longevity Art', desc: 'Regen 5% HP/turn' },
  pet_food: { name: 'Beast Pill', desc: 'Pet EXP +30' },
  pet_food_adv: { name: 'Sky Beast Pill', desc: 'Pet EXP +100' },
  enchant_stone: { name: 'Enchant Stone', desc: 'Basic enchantment mat' },
  enchant_crystal: { name: 'Enchant Crystal', desc: 'High-tier enchant mat' },
  pill_big: { name: 'Grand Elixir', desc: 'Cultivation +2500' },
  herb_spirit: { name: 'Immortal Herb', desc: 'Restore 300 HP' },
  pill_enlight: { name: 'Dao Pill', desc: 'Dao Insights +1' },
  pill_trib: { name: 'Tribulation Pill', desc: 'Tribulation / BT +15%' },
  pill_life: { name: 'Rebirth Pill', desc: 'Full HP & SP' },
  pill_soul: { name: 'Soul Nourish Pill', desc: 'Restore 280 SP' },
  pill_energy: { name: 'Stamina Pill', desc: 'Restore 50 Energy' },
  pill_nascent: { name: 'Nascent Purple Pill', desc: 'Cultivation +12000' },
  pill_divine: { name: 'Divine Dew', desc: 'Cultivation +60000' },
  pill_fortune: { name: 'Fortune Pill', desc: 'Permanent Luck +1' },
  sword_celestial: { name: 'Violet Sky Sword', desc: 'ATK +220' },
  armor_jade: { name: 'Nether Jade Mail', desc: 'DEF +260' },
  ring_void: { name: 'Chaos Spirit Ring', desc: 'Cultivation Eff +85%' },
  amulet_dragon: { name: 'Dragon Jade Pendant', desc: 'HP +450' },
  pet_food_myth: { name: 'Mythic Beast Feast', desc: 'Pet EXP +350' },
  scroll_pill_adv: { name: 'Origin Pill Recipe', desc: 'Unlocks Origin Pill' },
  scroll_pill_spirit: { name: 'Focus Pill Recipe', desc: 'Unlocks Focus Pill' },
  scroll_pill_gold: { name: 'Golden Dew Recipe', desc: 'Unlocks Golden Dew' },
  scroll_stone_up: { name: 'Black Iron Recipe', desc: 'Unlocks Black Iron' },
  scroll_pill_enlight: { name: 'Dao Pill Recipe', desc: 'Unlocks Dao Pill' },
  scroll_pill_life: { name: 'Rebirth Pill Recipe', desc: 'Unlocks Rebirth Pill' },
  ore_cold_iron: { name: 'Cold Iron Ore', desc: 'Base forging ore' },
  ore_star_silver: { name: 'Star Silver', desc: 'Mid-tier forging ore' },
  ore_flame_gold: { name: 'Flame Gold', desc: 'High-tier forging ore' },
  ore_void_jade: { name: 'Void Crystal', desc: 'Celestial forging ore' },
  sword_cold_iron: { name: 'Frostbite Iron Blade', desc: 'ATK +55' },
  armor_star_silver: { name: 'Star Silver Mail', desc: 'DEF +72' },
  sword_flame_gold: { name: 'Flame Cleaver', desc: 'ATK +135' },
  armor_flame_gold: { name: 'Flame Scale Armor', desc: 'DEF +155' },
  sword_void_jade: { name: 'Void Dawn Sword', desc: 'ATK +310' },
  armor_void_jade: { name: 'Void Chaos Plate', desc: 'DEF +360' },
  bp_scroll_gold_sword: { name: 'Sunblade Blueprint', desc: 'Unlocks Sunblade' },
  bp_scroll_star_armor: { name: 'Star Mail Blueprint', desc: 'Unlocks Star Silver Mail' },
  bp_scroll_flame_sword: { name: 'Flame Cleaver BP', desc: 'Unlocks Flame Cleaver' },
  bp_scroll_flame_armor: { name: 'Flame Armor BP', desc: 'Unlocks Flame Scale Armor' },
  bp_scroll_void_sword: { name: 'Void Dawn BP', desc: 'Unlocks Void Dawn Sword' },
  bp_scroll_void_armor: { name: 'Void Chaos BP', desc: 'Unlocks Void Chaos Plate' },
};

export const itemName = (lang: Lang, id: string, fallback: string): string =>
  lang === 'en' ? (ITEM_EN[id]?.name || fallback) : fallback;

export const itemDesc = (lang: Lang, id: string, fallback: string): string =>
  lang === 'en' ? (ITEM_EN[id]?.desc || fallback) : fallback;

export const ZONE_EN: { name: string; desc: string; boss: string }[] = [
  { name: 'Greenwood Forest', desc: 'Low beasts & spirit herbs', boss: 'Greenwood Serpent King' },
  { name: 'Shadow Canyon', desc: 'Mid beasts & rich ore veins', boss: 'Canyon Stone Fiend' },
  { name: 'Ancient Ruins', desc: 'Strong beasts & lost relics', boss: 'Ruin Guardian' },
  { name: 'Thunder Domain', desc: 'Apex fiends & celestial loot', boss: 'Thunder Sovereign' },
];

export const MONSTER_EN: Record<string, string> = {
  '野狼': 'Wild Wolf',
  '石傀儡': 'Stone Golem',
  '幽魂': 'Wraith',
  '毒蛇': 'Viper',
  '妖狐': 'Spirit Fox',
  '山魈': 'Mountain Mandrill',
  '散修刺客': 'Rogue Assassin',
  '黑风寨主': 'Blackwind Bandit',
  '妖兽饕餮': 'Taotie Beast',
  '魔道长老': 'Demonic Elder',
  '血魔老祖': 'Blood Fiend',
  '上古凶兽': 'Primeval Beast',
  '天劫雷灵': 'Thunder Spirit',
  '九幽魔龙': 'Nether Dragon',
};

export const SECT_EN: Record<string, { name: string; desc: string }> = {
  sword: { name: 'Sword Sect', desc: 'Master of blades · ATK +3' },
  dan: { name: 'Pill Valley', desc: 'Alchemy haven · Yield ×2' },
  array: { name: 'Array Pavilion', desc: 'Wards & runes · DEF +4' },
  beast: { name: 'Beast Sect', desc: 'Tamers · Loot +10%' },
};

export const SECT_TECH_EN: Record<string, { name: string; desc: string }> = {
  st_sword: { name: 'Sword Aura', desc: 'ATK +30%' },
  st_alchemy: { name: 'Pill Mantra', desc: 'Alchemy Rate +15%' },
  st_array: { name: 'Grand Array', desc: 'Formation Effects +20%' },
  st_beast: { name: 'Beast Resonance', desc: 'Pet Bonus +15%' },
  st_heal: { name: 'Spring Revival', desc: 'Rest Regen +25%' },
  st_battle: { name: 'Battle Spirit', desc: 'Crit Chance +10%' },
};

export const MISSION_EN: Record<string, { name: string; desc: string }> = {
  collect: { name: 'Gather Herbs', desc: 'Deliver mountain herbs' },
  hunt: { name: 'Hunt Beasts', desc: 'Clear roaming fiends' },
  escort: { name: 'Escort Caravan', desc: 'Guard merchant stones' },
  explore: { name: 'Survey Ruins', desc: 'Scout outer sect ruins' },
  boss: { name: 'Slay Demon Lord', desc: 'Join elders vs a boss' },
};

export const RECIPE_EN: Record<string, { name: string; desc: string }> = {
  rcp_pill_basic: { name: 'Qi Pill Recipe', desc: 'Herb×2 → Qi Pill×3' },
  rcp_pill_adv: { name: 'Origin Pill Recipe', desc: 'Herb×3 → Origin Pill×2' },
  rcp_herb_adv: { name: 'Lingzhi Culture', desc: 'Herb×2 → Lingzhi×2' },
  rcp_pill_spirit: { name: 'Focus Pill Recipe', desc: 'Herb×2 → Focus Pill×3' },
  rcp_pill_qi: { name: 'Spirit Surge Recipe', desc: 'Lingzhi×2 + Herb×2 → Surge' },
  rcp_pill_body: { name: 'Body Temper Recipe', desc: 'Lingzhi×3 → Body Pill' },
  rcp_pill_gold: { name: 'Golden Dew Recipe', desc: 'Lingzhi×4 → Golden Dew' },
  rcp_stone_up: { name: 'Iron Refine', desc: 'Herb×3 → Black Iron' },
  rcp_pill_enlight: { name: 'Dao Pill Recipe', desc: 'Lingzhi×2 + Herb×1 → Dao Pill' },
  rcp_pill_trib: { name: 'Tribulation Pill', desc: 'Lingzhi×3 + Herb×2 → Trib Pill' },
  rcp_pill_life: { name: 'Rebirth Pill Recipe', desc: 'Lingzhi×4 → Rebirth Pill' },
  rcp_pill_soul: { name: 'Soul Nourish Recipe', desc: 'Lingzhi×3 + Herb×2 → Soul Pill' },
};

export const CAVE_EN = [
  'Humble Cave', 'Modest Cave', 'Refined Cave', 'Grand Cave', 'Spirit Grotto', 'Immortal Abode',
];

export const PET_EN: Record<string, { name: string; desc: string }> = {
  fox: { name: 'Spirit Fox', desc: 'Dodge +10%' },
  turtle: { name: 'Black Tortoise', desc: 'DEF +20%' },
  crane: { name: 'Spirit Crane', desc: 'SP Regen +15%' },
  dragon: { name: 'Young Dragon', desc: 'ATK +15%' },
  qilin: { name: 'Qilin', desc: 'All Stats +5%' },
  phoenix: { name: 'Fire Phoenix', desc: 'Fire DMG +30%' },
  nine_tail: { name: 'Nine-Tail Fox', desc: 'Dodge +25%' },
  tian_gui: { name: 'Heaven Tortoise', desc: 'DEF +40%' },
  celestial: { name: 'Celestial Crane', desc: 'SP Regen +30%' },
  true_dragon: { name: 'True Dragon', desc: 'ATK +35%' },
  celestial_qilin: { name: 'Sky Qilin', desc: 'All Stats +12%' },
  red_phoenix: { name: 'Ember Phoenix', desc: 'Fire DMG +50%' },
};

export const DAO_HEART_EN: Record<string, { name: string; desc: string }> = {
  dh_iron: { name: 'Iron Heart', desc: 'ATK +5 · DEF +3' },
  dh_flow: { name: 'Flowing Heart', desc: 'Dodge +5% · SP Regen +3%' },
  dh_fire: { name: 'Blazing Heart', desc: 'ATK +8 · Crit +3%' },
  dh_void: { name: 'Void Heart', desc: 'DEF +6 · HP +50' },
  dh_nature: { name: 'Nature Heart', desc: 'Cult +10% · Gather +8%' },
  dh_thunder: { name: 'Thunder Heart', desc: 'ATK +12 · SP Cost -10%' },
};

export const SPIRIT_ITEM_EN: Record<string, { name: string; desc: string }> = {
  spirit_dew: { name: 'Celestial Dew', desc: 'Cultivation +300' },
  spirit_flower: { name: 'Nether Bloom', desc: 'Bone +1' },
  spirit_stone: { name: 'Starlight Stone', desc: 'Rare forging essence' },
  spirit_essence: { name: 'All-Essence', desc: 'All stats +1' },
  spirit_thunder: { name: 'Tribulation Spark', desc: 'Wit +1' },
  spirit_dragon: { name: 'Dragon Ambergris', desc: 'Max HP +200' },
};

export const ACHIEVEMENT_EN: Record<string, { name: string; desc: string }> = {
  first_break: { name: 'First Step', desc: 'Break through once' },
  foundation: { name: 'Foundation Built', desc: 'Reach Foundation' },
  golden: { name: 'Golden Core', desc: 'Reach Golden Core' },
  battle_10: { name: 'Rising Fighter', desc: 'Win 10 battles' },
  battle_50: { name: 'Battle Hardened', desc: 'Win 50 battles' },
  rich: { name: 'Wealthy', desc: 'Hold 3000 stones' },
  sect_join: { name: 'Sect Initiate', desc: 'Join a sect' },
  sect_rank: { name: 'Sect Elder', desc: 'Reach Elder rank' },
  alchemy_10: { name: 'Novice Alchemist', desc: 'Brew 10 pills' },
  alchemy_50: { name: 'Master Alchemist', desc: 'Brew 50 pills' },
  explorer: { name: 'Realm Explorer', desc: 'Clear any zone' },
  zone_master: { name: 'Realm Conqueror', desc: 'Clear all zones' },
  pet_master: { name: 'Beast Master', desc: 'Evolve a spirit pet' },
  treasure_hunter: { name: 'Relic Hunter', desc: 'Find top gear' },
  dao_init: { name: 'Dao Seeker', desc: 'Comprehend Dao 3 times' },
  seclude_10: { name: 'Hermit Sage', desc: 'Complete 10 seclusions' },
  form_master: { name: 'Array Master', desc: 'Activate 4+ arrays' },
  elixir: { name: 'Supreme Elixir', desc: 'Brew an extreme pill' },
  legendary: { name: 'Legend', desc: 'Reach Spirit Sever Late' },
  immortal: { name: 'Ascended', desc: 'Reach Ascension' },
  artifact_5: { name: 'Apprentice Smith', desc: 'Forge 5 artifacts' },
  artifact_20: { name: 'Master Forger', desc: 'Forge 20 artifacts' },
};

export const RELATION_EN: Record<string, { name: string; type: string; likes: string }> = {
  feiyu: { name: 'Li Feiyu', type: 'Sworn Brother', likes: 'Weapons/Herbs' },
  yaoyi: { name: 'Bai Yaoyi', type: 'Healer Ally', likes: 'Pills/Herbs' },
  hanli: { name: 'Han Li', type: 'Dao Friend', likes: 'Pills/Recipes' },
  ziling: { name: 'Ziling', type: 'Merchant Beauty', likes: 'Enchant/Ores' },
};

export const FORMATION_EN: Record<string, { name: string; desc: string }> = {
  form_gather: { name: 'Spirit Gather', desc: 'Cult Eff +15%' },
  form_defend: { name: 'Guardian Ward', desc: 'DEF +25%' },
  form_attack: { name: 'Slaughter Array', desc: 'ATK +20%' },
  form_heal: { name: 'Spring Renewal', desc: 'HP Regen +3%/turn' },
  form_luck: { name: 'Auspicious Array', desc: 'Luck +3' },
  form_ward: { name: 'Grand Sect Ward', desc: 'All Stats +8%' },
  form_void: { name: 'Void Array', desc: 'Loot +20%' },
  form_alchemy: { name: 'Alchemy Array', desc: 'Alchemy +10%' },
  form_crit: { name: 'Critical Array', desc: 'Crit +8%' },
  form_dodge: { name: 'Mirage Array', desc: 'Dodge +8%' },
  form_spirit: { name: 'Focus Array', desc: 'SP Regen +10%' },
  form_battle: { name: 'War Soul Array', desc: 'Battle EXP +20%' },
};

export const KARMA_PERK_EN: Record<string, { name: string; desc: string }> = {
  karma_cult: { name: 'Dao Affinity', desc: 'Cultivation Eff +25% / rank' },
  karma_stats: { name: 'Immortal Body', desc: 'HP / ATK / DEF +15% / rank' },
  karma_stones: { name: 'Spirit Fortune', desc: 'Stones & Tower loot +20% / rank' },
  karma_start: { name: 'Ancestral Wealth', desc: '+500 starting stones & +5 herbs / rank' },
  karma_bt: { name: 'Heavenly Favor', desc: 'Breakthrough chance +3% / rank' },
};

export const FORMATION_SYNERGY_EN: Record<string, { name: string; desc: string }> = {
  syn_life_gather: { name: 'Genesis Spiral', desc: 'Cult Eff +10% · HP Regen +2%' },
  syn_battle_god: { name: 'Asura Slaughter', desc: 'ATK +15% · Crit +6%' },
  syn_iron_wall: { name: 'Bastion Domain', desc: 'DEF +15% · HP +10%' },
  syn_void_luck: { name: 'Chaos Fortune', desc: 'Loot +15% · Luck +4' },
  syn_alchemy_dao: { name: 'Grand Pill Dao', desc: 'Alchemy +12% · SP Regen +8%' },
  syn_heaven_unity: { name: 'Heavenly Unity', desc: 'All Stats +10% · Battle EXP +15%' },
};

export const FORMATION_META_EN: Record<string, { attrName: string; streamText: string; energyType: string }> = {
  form_gather: { attrName: 'Cult. Boost', streamText: 'Qi swirls rapidly · Gains surged', energyType: 'Wood Qi' },
  form_defend: { attrName: 'Mystic Ward', streamText: 'Tortoise shield blocks dark qi', energyType: 'Earth Aura' },
  form_attack: { attrName: 'Prime Attack', streamText: 'White Tiger edge cleaves sky', energyType: 'Metal Edge' },
  form_heal: { attrName: 'Vital Regen', streamText: 'Azure dew restores HP waves', energyType: 'Life Force' },
  form_luck: { attrName: 'Destiny Luck', streamText: 'Violet aura attracts fortune', energyType: 'Karma Glow' },
  form_ward: { attrName: 'All Attributes', streamText: 'Yin-Yang unites myriad stars', energyType: 'Taiji Pull' },
  form_void: { attrName: 'Secret Loot', streamText: 'Void sight reveals rare relics', energyType: 'Void Space' },
  form_alchemy: { attrName: 'Pill Mastery', streamText: 'Furnace flames pulse in rhythm', energyType: 'Spirit Fire' },
  form_crit: { attrName: 'Soul Crit', streamText: 'Thunder arcs pierce weak points', energyType: 'Sky Thunder' },
  form_dodge: { attrName: 'Mirage Dodge', streamText: 'Leave afterimages in the wind', energyType: 'Gale Step' },
  form_spirit: { attrName: 'SP Regen', streamText: 'Spirit sea refills without end', energyType: 'Abyss Water' },
  form_battle: { attrName: 'Battle EXP', streamText: 'War soul magnifies every fight', energyType: 'Battle Will' },
};

export const COMPANION_DESC_EN: Record<string, { desc: string; bonusDesc: string }> = {
  feiyu: {
    desc: 'Loyal childhood sworn brother who chose the mortal blade. Values honor above all.',
    bonusDesc: 'Sword Bond: ATK +3% and DEF +5% while traveling together.',
  },
  yaoyi: {
    desc: 'Cool yet gentle healer of the Myriad Music Sect, master of elixirs and herbs.',
    bonusDesc: 'Gentle Touch: Healing and spirit pills restore +15% more.',
  },
  hanli: {
    desc: 'Extremely cautious rogue cultivator famed for alchemy and miraculous escapes.',
    bonusDesc: 'Cautious Path: Luck +3 and +10% chance for lucky finds in zones.',
  },
  ziling: {
    desc: 'Peerless beauty of the Chaotic Star Sea, well versed in merchant guilds.',
    bonusDesc: 'Merchant Favor: 10% discount on all purchases in the Spirit Market.',
  },
};

export const HEART_METHOD_EN: Record<string, { name: string; desc: string }> = {
  hm_basic: { name: 'Breathing Art', desc: 'Cultivation Eff +10%' },
  hm_iron: { name: 'Iron Bone Art', desc: 'Max HP +80' },
  hm_flow: { name: 'Flowing Water Art', desc: 'DEF +15' },
  hm_blaze: { name: 'Blaze Heart', desc: 'Fire Skill DMG +20%' },
  hm_frost: { name: 'Frost Heart', desc: 'Ice Skill DMG +20%' },
  hm_violet: { name: 'Violet Thunder Art', desc: 'Thunder Skill DMG +25%' },
  hm_life: { name: 'Longevity Art', desc: 'Regen 5% HP per turn' },
};

export const encodeSaveCode = (state: unknown): string => {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach(b => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
};

export const decodeSaveCode = (code: string): Record<string, unknown> => {
  const trimmed = code.trim();
  if (!trimmed) throw new Error('EMPTY');
  const binary = atob(trimmed);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json);
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    typeof parsed.realm !== 'number' ||
    typeof parsed.stones !== 'number' ||
    !Array.isArray(parsed.inv)
  ) {
    throw new Error('INVALID');
  }
  return parsed as Record<string, unknown>;
};
