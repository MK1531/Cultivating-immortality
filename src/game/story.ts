export type StoryAlignmentKey = 'righteous' | 'demonic' | 'free';

export interface StoryAlignment {
  righteous: number;
  demonic: number;
  free: number;
}

export interface StoryReward {
  stones?: number;
  cult?: number;
  bone?: number;
  wit?: number;
  luck?: number;
  karma?: number;
  items?: { id: string; qty: number }[];
}

export interface StoryChoice {
  id: string;
  alignment: StoryAlignmentKey;
  labelZh: string;
  labelEn: string;
  outcomeZh: string;
  outcomeEn: string;
  reward: StoryReward;
}

export interface StoryChapter {
  id: string;
  order: number;
  minRealm: number;
  titleZh: string;
  titleEn: string;
  sceneZh: string;
  sceneEn: string;
  choices: StoryChoice[];
}

export interface StorySubArcChoice {
  id: string;
  alignment: StoryAlignmentKey;
  labelZh: string;
  labelEn: string;
  outcomeZh: string;
  outcomeEn: string;
  reward: StoryReward;
}

export interface StorySubArc {
  chapterId: string;
  titleZh: string;
  titleEn: string;
  promptByPath: Record<StoryAlignmentKey, { zh: string; en: string }>;
  choices: StorySubArcChoice[];
}

export interface EndingBonus {
  cultPct: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  karmaFlat: number;
  labelZh: string;
  labelEn: string;
}

export interface StoryEnding {
  id: 'righteous_immortal' | 'demonic_sovereign' | 'free_wanderer' | 'grand_dao';
  alignment: StoryAlignmentKey | 'balanced';
  titleZh: string;
  titleEn: string;
  sealZh: string;
  sealEn: string;
  epilogueZh: string;
  epilogueEn: string;
  reward: StoryReward;
  codexBonus: EndingBonus;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch1_lantern',
    order: 1,
    minRealm: 0,
    titleZh: '第一章 · 残灯入道',
    titleEn: 'Ch.1 · The Fading Lantern',
    sceneZh:
      '山门夜雨如墨，一盏青灯摇曳在破庙石案。重伤的散修捂着染血剑匣向你伸出手，门外却传来执法长老急促的御剑呼啸。',
    sceneEn:
      'Ink-black rain sweeps the mountain gate as a jade lantern flickers inside a ruined shrine. A wounded rogue cultivator clutches a bloodied sword case, pleading for shelter while sect elders whistle overhead.',
    choices: [
      {
        id: 'ch1_r',
        alignment: 'righteous',
        labelZh: '守信护人，替其隐去行踪',
        labelEn: 'Honor the plea and conceal them',
        outcomeZh: '你以灵草掩盖血气，骗过巡山执事。散修临别留下一枚润脉灵丹与清白道心。',
        outcomeEn: 'Masking the scent with spirit herbs, you turn the patrol away. Grateful, the stranger leaves a spirit pill and calms your heart.',
        reward: { stones: 80, wit: 2, items: [{ id: 'pill_basic', qty: 2 }] },
      },
      {
        id: 'ch1_d',
        alignment: 'demonic',
        labelZh: '夺取剑匣，借雨夜远遁',
        labelEn: 'Seize the sword case and vanish',
        outcomeZh: '你趁其虚弱夺走剑匣中的灵石与寒铁，指尖虽沾冷血，却换来第一桶狠辣资粮。',
        outcomeEn: 'You take the stones and cold iron from the weakened stranger. Cold-blooded, yet rich with early resources.',
        reward: { stones: 180, bone: 2, items: [{ id: 'ore_cold_iron', qty: 2 }] },
      },
      {
        id: 'ch1_f',
        alignment: 'free',
        labelZh: '不问是非，借灯自悟剑痕',
        labelEn: 'Ignore both sides and study the blade marks',
        outcomeZh: '你熄灯静听雨声，任二人各凭造化，反从墙上剑痕中参得一缕逍遥气机。',
        outcomeEn: 'You snuff the lamp and let fate decide, tracing a serene sword intent etched along the shrine wall.',
        reward: { cult: 180, luck: 2, wit: 1 },
      },
    ],
  },
  {
    id: 'ch2_tide',
    order: 2,
    minRealm: 3,
    titleZh: '第二章 · 断潮遗碑',
    titleEn: 'Ch.2 · Broken Tide Stele',
    sceneZh:
      '东海雾散，半截上古残碑浮出碧波。碑文记载着能洗练根骨的潮汐秘法，但周围灵脉已现裂痕，若强行拓印必令海眼失衡。',
    sceneEn:
      'East Sea mists part to reveal an ancient stele promising a tide-tempered physique. Yet nearby ley lines crack—forcing a copy risks unsealing the abyssal spring.',
    choices: [
      {
        id: 'ch2_r',
        alignment: 'righteous',
        labelZh: '补阵封海，只记残篇心诀',
        labelEn: 'Mend the seal and memorize fragments',
        outcomeZh: '你耗费灵石修补海眼阵纹，天地清气回馈眉心，修为虽稳，心境却骤然澄明。',
        outcomeEn: 'Repairing the seal drains stones, yet clear heaven-qi settles in your spirit and sharpens your insight.',
        reward: { cult: 450, wit: 4, karma: 1 },
      },
      {
        id: 'ch2_d',
        alignment: 'demonic',
        labelZh: '逆引暗潮，强纳碑中煞气',
        labelEn: 'Pull the dark tide and absorb the stele',
        outcomeZh: '煞气如刀贯通经脉，剧痛之下根骨暴涨，你冷眼看着黑潮吞没半片珊瑚礁。',
        outcomeEn: 'Ruinous qi tears through your meridians and tempers your bones violently as black foam floods the reef.',
        reward: { bone: 5, stones: 320, items: [{ id: 'ore_star_silver', qty: 1 }] },
      },
      {
        id: 'ch2_f',
        alignment: 'free',
        labelZh: '踏浪听潮，随缘摘取灵果',
        labelEn: 'Ride the tide and gather drifting herbs',
        outcomeZh: '你不争石碑归属，反而顺着潮信在礁洞中拾得数株灵芝与一枚古玉。',
        outcomeEn: 'Leaving the stele to others, you ride the current to gather spirit mushrooms and quiet fortune.',
        reward: { luck: 4, stones: 240, items: [{ id: 'herb_adv', qty: 3 }] },
      },
    ],
  },
  {
    id: 'ch3_mirror',
    order: 3,
    minRealm: 6,
    titleZh: '第三章 · 问心古镜',
    titleEn: 'Ch.3 · Mirror of the Dao',
    sceneZh:
      '百宗大典之前，秘境深处悬起一面青铜古镜。镜中映出三种虚影：守山圣者、执渊魔主与云游白衣。择一破镜，方得金丹无瑕。',
    sceneEn:
      'Before the grand sect convocation, a bronze mirror floats deep inside the realm showing three reflections: a Mountain Sage, an Abyssal Sovereign, and a Wandering Hermit.',
    choices: [
      {
        id: 'ch3_r',
        alignment: 'righteous',
        labelZh: '向圣者虚影行礼，誓守苍生',
        labelEn: 'Bow to the Sage and vow to guard mortals',
        outcomeZh: '镜光化作温润金莲融入识海，灵台清明无垢，渡劫心魔骤减。',
        outcomeEn: 'Golden lotus light infuses your sea of consciousness, purging inner doubts.',
        reward: { cult: 1200, wit: 5, items: [{ id: 'pill_realm', qty: 1 }] },
      },
      {
        id: 'ch3_d',
        alignment: 'demonic',
        labelZh: '一剑碎镜，吞尽万般执念',
        labelEn: 'Shatter the mirror and devour its shadows',
        outcomeZh: '青铜碎屑化作猩红剑纹烙入臂骨，灵力暴烈难驯，却锐不可当。',
        outcomeEn: 'Bronze shards brand crimson runes across your arm—wild, fierce, and unstoppable.',
        reward: { cult: 1500, bone: 6, stones: 600 },
      },
      {
        id: 'ch3_f',
        alignment: 'free',
        labelZh: '拂袖转身，笑看镜花水月',
        labelEn: 'Laugh and walk past the illusion',
        outcomeZh: '既知是镜，何须执着？古镜竟自行化作一道星辉没入你袖中。',
        outcomeEn: 'Refusing to bind yourself to any reflection, the mirror dissolves into starlight inside your sleeve.',
        reward: { luck: 5, wit: 3, items: [{ id: 'ore_star_silver', qty: 2 }] },
      },
    ],
  },
  {
    id: 'ch4_eclipse',
    order: 4,
    minRealm: 10,
    titleZh: '第四章 · 长夜蚀月',
    titleEn: 'Ch.4 · Eclipse Over the Spire',
    sceneZh:
      '天幕骤暗，万年血月凌空。古修禁地与人间城池隔着一道脆弱界壁，献祭灵脉可独步飞升，或散尽修为镇住裂缝，又或借月影改换乾坤。',
    sceneEn:
      'A blood eclipse hangs over the spire. One fragile barrier divides an ancient forbidden domain from mortal towns.',
    choices: [
      {
        id: 'ch4_r',
        alignment: 'righteous',
        labelZh: '引正雷重铸界壁，护佑万家',
        labelEn: 'Reforge the barrier with righteous thunder',
        outcomeZh: '九霄清雷洗尽血色，众生愿力化作功德微光落于肩头。',
        outcomeEn: 'Pure thunder scrubs the sky crimson-free, bathing your shoulders in soft karma.',
        reward: { karma: 2, cult: 3200, items: [{ id: 'pill_trib', qty: 1 }] },
      },
      {
        id: 'ch4_d',
        alignment: 'demonic',
        labelZh: '截流蚀月魔气，铸无上元躯',
        labelEn: 'Siphon the eclipse to forge a dark vessel',
        outcomeZh: '黑金月华尽入丹田，你的气息冷如寒渊，众宗长老皆惊惧后退。',
        outcomeEn: 'Black-gold moonlight pours into your core, sending tremors through watching elders.',
        reward: { stones: 1800, bone: 8, items: [{ id: 'ore_flame_gold', qty: 2 }] },
      },
      {
        id: 'ch4_f',
        alignment: 'free',
        labelZh: '借蚀月移星，令两界错位共存',
        labelEn: 'Shift the stars so both worlds coexist',
        outcomeZh: '一念乾坤倒悬，裂隙化作星河廊桥，既不伤凡尘，亦不碍大道。',
        outcomeEn: 'With a single shift of the heavens, the rift becomes a star bridge harming neither side.',
        reward: { luck: 6, wit: 6, cult: 2800 },
      },
    ],
  },
  {
    id: 'ch5_gate',
    order: 5,
    minRealm: 15,
    titleZh: '终章 · 登仙古阙',
    titleEn: 'Finale · The Ascension Gate',
    sceneZh:
      '云海尽头，九重玉阙缓缓开启。万古石阶之前，你此生每一次仁慈、冷冽与洒脱都凝成道印，静待最后一次叩问天门。',
    sceneEn:
      'Above the endless clouds, the Nine-Fold Jade Gate swings open. Every mercy, ruthlessness, and act of freedom crystallizes as a seal before heaven asks its final question.',
    choices: [
      {
        id: 'ch5_r',
        alignment: 'righteous',
        labelZh: '立天律以佑后世，证太清仙尊',
        labelEn: 'Inscribe celestial law for future generations',
        outcomeZh: '万丈霞光垂落玉阶，你为红尘留下一卷永不熄灭的灯火道统。',
        outcomeEn: 'A myriad rays cascade across the jade stairs as you leave an undying lantern lineage.',
        reward: { karma: 3, cult: 8000, stones: 2500 },
      },
      {
        id: 'ch5_d',
        alignment: 'demonic',
        labelZh: '斩断宿命锁链，独尊九幽魔帝',
        labelEn: 'Sever the chains of fate and rule alone',
        outcomeZh: '天雷俯首，因果退散，你以自身意志重新书写这方天地秩序。',
        outcomeEn: 'Thunder bows and karma scatters as your lone will rewrites the laws of heaven.',
        reward: { bone: 12, stones: 4500, items: [{ id: 'ore_void_jade', qty: 1 }] },
      },
      {
        id: 'ch5_f',
        alignment: 'free',
        labelZh: '踏破仙凡界限，携风笑游太虚',
        labelEn: 'Walk past the gate into boundless space',
        outcomeZh: '你不坐神位，亦不立宗门，只留一缕清风与数段流传千年的轶事。',
        outcomeEn: 'Declining both throne and temple, you step into the void leaving only tales behind.',
        reward: { luck: 10, wit: 8, karma: 2, stones: 3000 },
      },
    ],
  },
];

export const STORY_SUB_ARCS: Record<string, StorySubArc> = {
  ch1_lantern: {
    chapterId: 'ch1_lantern',
    titleZh: '支脉 · 余烬回声',
    titleEn: 'Sub-Arc · Echoes of the Ember',
    promptByPath: {
      righteous: { zh: '三日后，被你救下的散修托信送来一截断裂青竹简。', en: 'Three days later, the stranger sends a broken bamboo slip in gratitude.' },
      demonic: { zh: '剑匣夹层竟藏着一枚追踪血印，宗门执事已悄悄逼近坊市。', en: 'A tracking blood-seal hides inside the sword case as patrols draw near.' },
      free: { zh: '雨停后墙上剑痕渗出微光，仿佛引你探寻山后废弃石室。', en: 'When the rain stops, the etched blade marks glow faintly toward a cave.' },
    },
    choices: [
      {
        id: 'ch1_sub_a',
        alignment: 'righteous',
        labelZh: '焚毁旧怨，交还宗门信物',
        labelEn: 'Burn the feud and return the sect token',
        outcomeZh: '化解一段隐忧，获灵石与悟性滋养。',
        outcomeEn: 'A looming feud fades, rewarding stones and clarity.',
        reward: { stones: 90, wit: 2 },
      },
      {
        id: 'ch1_sub_b',
        alignment: 'free',
        labelZh: '暗拓残篇，独自参研隐匿术',
        labelEn: 'Copy the fragment and master stealth alone',
        outcomeZh: '身法灵韵愈发飘逸，气运与修为小幅精进。',
        outcomeEn: 'Your stride turns lighter, lifting both cultivation and luck.',
        reward: { cult: 220, luck: 2 },
      },
    ],
  },
  ch2_tide: {
    chapterId: 'ch2_tide',
    titleZh: '支脉 · 海眼回澜',
    titleEn: 'Sub-Arc · Returning Tide',
    promptByPath: {
      righteous: { zh: '镇海阵纹亮起微光，一尾受伤灵鱼衔着贝珠游近礁岸。', en: 'A wounded spirit fish approaches the mended ward carrying a pearl.' },
      demonic: { zh: '残碑黑潮聚成一缕精纯水煞，若强行炼化将直冲脉络。', en: 'Dark brine condenses into a fierce water shard tempting your core.' },
      free: { zh: '浪底漂来半艘古修木舟，舱内尚存微弱聚灵香炉。', en: 'An ancient skiff drifts close with a faint incense censer aboard.' },
    },
    choices: [
      {
        id: 'ch2_sub_a',
        alignment: 'righteous',
        labelZh: '放归灵鱼，留珠济世',
        labelEn: 'Release the spirit fish and keep peace',
        outcomeZh: '海灵回赠一缕柔和清气，气运与修为双增。',
        outcomeEn: 'The sea spirit blesses you with calm qi and luck.',
        reward: { cult: 520, luck: 2, stones: 150 },
      },
      {
        id: 'ch2_sub_b',
        alignment: 'demonic',
        labelZh: '吞炼水煞，淬硬周身筋骨',
        labelEn: 'Devour the shard to harden your frame',
        outcomeZh: '寒意入骨三分，体魄却骤然凌厉。',
        outcomeEn: 'Ice cuts deep, yet your physique emerges forged like iron.',
        reward: { bone: 3, stones: 240 },
      },
    ],
  },
  ch3_mirror: {
    chapterId: 'ch3_mirror',
    titleZh: '支脉 · 镜后影踪',
    titleEn: 'Sub-Arc · Shadow Behind the Glass',
    promptByPath: {
      righteous: { zh: '古镜背面浮现一行前辈遗言，问你是否愿替其守护一名凡俗孤儿。', en: 'A hidden vow behind the mirror asks you to guard an orphan.' },
      demonic: { zh: '碎镜残片映出魔道秘库方位，却需舍去一丝心境澄明。', en: 'Mirror shards point toward a dark vault at a subtle cost.' },
      free: { zh: '星辉落入袖中，化作一枚可推演因果的残缺罗盘。', en: 'Starlight cools in your sleeve into a cracked compass.' },
    },
    choices: [
      {
        id: 'ch3_sub_a',
        alignment: 'righteous',
        labelZh: '承接遗愿，种下善因',
        labelEn: 'Accept the vow and plant good karma',
        outcomeZh: '心境通透无碍，获功德 +1 与破境丹。',
        outcomeEn: 'Pure resolve earns +1 Karma and a Breakthrough Pill.',
        reward: { karma: 1, wit: 3, items: [{ id: 'pill_realm', qty: 1 }] },
      },
      {
        id: 'ch3_sub_b',
        alignment: 'demonic',
        labelZh: '独探秘库，尽数搜刮灵矿',
        labelEn: 'Raid the vault for rare spirit ores',
        outcomeZh: '满载星辰银与灵石归来，气势愈盛。',
        outcomeEn: 'You return rich with Star Silver and spirit stones.',
        reward: { stones: 750, bone: 3, items: [{ id: 'ore_star_silver', qty: 2 }] },
      },
    ],
  },
  ch4_eclipse: {
    chapterId: 'ch4_eclipse',
    titleZh: '支脉 · 血月余光',
    titleEn: 'Sub-Arc · Afterglow of the Eclipse',
    promptByPath: {
      righteous: { zh: '凡城长老率众于山脚长拜，献上世代珍藏的古炉残铁。', en: 'Town elders bow below the spire, offering ancient furnace iron.' },
      demonic: { zh: '禁地残魂愿奉上高阶锻器秘髓，换取你放开一角封印。', en: 'An ancient remnant offers flame-gold for a sliver of freedom.' },
      free: { zh: '星河廊桥凝出一滴天外露华，凡人皆仰首叹为祥瑞。', en: 'A drop of star-dew crystallizes along the sky bridge.' },
    },
    choices: [
      {
        id: 'ch4_sub_a',
        alignment: 'free',
        labelZh: '炼露入心，增进悟性与气运',
        labelEn: 'Refine the dew for insight and fortune',
        outcomeZh: '识海如星海般广阔，修为大幅攀升。',
        outcomeEn: 'Your mind widens like the night sky, surging cultivation.',
        reward: { cult: 2600, wit: 4, luck: 3 },
      },
      {
        id: 'ch4_sub_b',
        alignment: 'demonic',
        labelZh: '收取赤炎金，以力镇压残魂',
        labelEn: 'Claim the Flame Gold and bind the remnant',
        outcomeZh: '强取至宝后毫发无损，锻器底蕴暴增。',
        outcomeEn: 'You seize the treasure cleanly and leave the spirit bound.',
        reward: { stones: 1200, items: [{ id: 'ore_flame_gold', qty: 2 }] },
      },
    ],
  },
  ch5_gate: {
    chapterId: 'ch5_gate',
    titleZh: '支脉 · 回望红尘',
    titleEn: 'Sub-Arc · One Last Glance Below',
    promptByPath: {
      righteous: { zh: '登仙前夕，山下故人仰望玉阙，似在等你留下一句道言。', en: 'Below the clouds, old friends gaze upward awaiting one parting word.' },
      demonic: { zh: '旧日仇敌残魂嘶吼不止，一念便可抹除或放过。', en: 'Foes long defeated cry from the void—erase or ignore them.' },
      free: { zh: '风卷青衫，你忽记起初入山门那一盏被雨打湿的旧灯。', en: 'Wind lifts your robe as you recall the flickering shrine lantern.' },
    },
    choices: [
      {
        id: 'ch5_sub_a',
        alignment: 'righteous',
        labelZh: '垂落清音，佑后世十方修士',
        labelEn: 'Send a gentle chime for future seekers',
        outcomeZh: '万灵共鸣，因果功德再添丰厚积累。',
        outcomeEn: 'Realms echo in harmony, granting enduring Karma.',
        reward: { karma: 2, cult: 5000 },
      },
      {
        id: 'ch5_sub_b',
        alignment: 'free',
        labelZh: '解下旧玉佩，随云落回故乡',
        labelEn: 'Drop your old jade pendant back to earth',
        outcomeZh: '了却尘缘羁绊，太虚之心圆满无缺。',
        outcomeEn: 'Mortal ties gently release, leaving your spirit weightless.',
        reward: { luck: 5, wit: 5, karma: 1, items: [{ id: 'ore_void_jade', qty: 1 }] },
      },
    ],
  },
};

export const STORY_ENDINGS: Record<StoryEnding['id'], StoryEnding> = {
  righteous_immortal: {
    id: 'righteous_immortal',
    alignment: 'righteous',
    titleZh: '太清证道 · 护世仙尊',
    titleEn: 'Jade Sovereign · Guardian Immortal',
    sealZh: '正',
    sealEn: 'Pure',
    epilogueZh:
      '你以仁心贯通天劫，门下灯火绵延三千年。后世凡迷途修士于雨夜望见山门青灯，皆知曾有仙尊驻足相护。',
    epilogueEn:
      'Compassion tempered your tribulations, lighting a beacon that endures for three millennia across stormy mountain gates.',
    reward: { karma: 3, wit: 6 },
    codexBonus: { cultPct: 0.10, atkPct: 0, defPct: 0.08, hpPct: 0.08, karmaFlat: 1, labelZh: '修炼+10% · 防/血+8% · 转世功德+1', labelEn: 'Cult+10% · DEF/HP+8% · Karma+1' },
  },
  demonic_sovereign: {
    id: 'demonic_sovereign',
    alignment: 'demonic',
    titleZh: '玄渊独尊 · 逆命魔帝',
    titleEn: 'Abyssal Lord · Fate Breaker',
    sealZh: '霸',
    sealEn: 'Void',
    epilogueZh:
      '世人畏你冷冽，亦敬你果决。你亲手碾碎旧日枷锁，令八荒万族明白：大道从不由弱者怜悯写就。',
    epilogueEn:
      'Feared for ice-cold resolve and revered for daring, you shattered old shackles and proved the Dao bows only to will.',
    reward: { karma: 2, bone: 10, stones: 3000 },
    codexBonus: { cultPct: 0.05, atkPct: 0.15, defPct: 0, hpPct: 0.05, karmaFlat: 1, labelZh: '攻击+15% · 修炼/血+5% · 转世功德+1', labelEn: 'ATK+15% · Cult/HP+5% · Karma+1' },
  },
  free_wanderer: {
    id: 'free_wanderer',
    alignment: 'free',
    titleZh: '云游太虚 · 逍遥散仙',
    titleEn: 'Cloud Drifter · Free Immortal',
    sealZh: '遥',
    sealEn: 'Free',
    epilogueZh:
      '你弃王座如弃敝履，壶中藏月，袖里携风。千年后仍有人在东海雾中听见你的长笑与半阙古琴。',
    epilogueEn:
      'You cast aside crowns like dust, carrying moonlight in your flask. Centuries later, travelers still hear laughter in the East Sea mist.',
    reward: { karma: 3, luck: 8 },
    codexBonus: { cultPct: 0.14, atkPct: 0.05, defPct: 0.05, hpPct: 0, karmaFlat: 1, labelZh: '修炼+14% · 攻/防+5% · 转世功德+1', labelEn: 'Cult+14% · ATK/DEF+5% · Karma+1' },
  },
  grand_dao: {
    id: 'grand_dao',
    alignment: 'balanced',
    titleZh: '混元归一 · 无极道祖',
    titleEn: 'Primordial One · Grand Dao Ancestor',
    sealZh: '元',
    sealEn: 'One',
    epilogueZh:
      '正不拘泥，魔不失心，逍遥不忘苍生。你竟在三道之间踏出一条前无古人的混元之路，连天道碑上也为你留白。',
    epilogueEn:
      'Neither bound by orthodoxy nor consumed by shadow, you fused all three paths into a primordial unity that left Heaven speechless.',
    reward: { karma: 5, bone: 6, wit: 6, luck: 6 },
    codexBonus: { cultPct: 0.18, atkPct: 0.10, defPct: 0.10, hpPct: 0.10, karmaFlat: 2, labelZh: '修炼+18% · 全属性+10% · 转世功德+2', labelEn: 'Cult+18% · All+10% · Karma+2' },
  },
};

export function calcEndingCodexBonus(unlockedIds?: string[]): {
  cultPct: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  karmaFlat: number;
} {
  const unique = new Set(unlockedIds || []);
  let cultPct = 0;
  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let karmaFlat = 0;
  unique.forEach(id => {
    const ending = STORY_ENDINGS[id as StoryEnding['id']];
    if (!ending) return;
    cultPct += ending.codexBonus.cultPct;
    atkPct += ending.codexBonus.atkPct;
    defPct += ending.codexBonus.defPct;
    hpPct += ending.codexBonus.hpPct;
    karmaFlat += ending.codexBonus.karmaFlat;
  });
  return { cultPct, atkPct, defPct, hpPct, karmaFlat };
}

export function normalizeAlignment(a?: Partial<StoryAlignment> | null): StoryAlignment {
  return {
    righteous: Math.max(0, a?.righteous || 0),
    demonic: Math.max(0, a?.demonic || 0),
    free: Math.max(0, a?.free || 0),
  };
}

export function applyAlignmentChoice(
  current: StoryAlignment | undefined,
  alignment: StoryAlignmentKey
): StoryAlignment {
  const next = normalizeAlignment(current);
  next[alignment] += 1;
  return next;
}

export function computeStoryEnding(alignment: StoryAlignment): StoryEnding {
  const a = normalizeAlignment(alignment);
  const maxVal = Math.max(a.righteous, a.demonic, a.free);
  const minVal = Math.min(a.righteous, a.demonic, a.free);

  // Secret balanced ending when all three paths are pursued with no dominant extreme
  if (a.righteous + a.demonic + a.free >= STORY_CHAPTERS.length && maxVal - minVal <= 1) {
    return STORY_ENDINGS.grand_dao;
  }
  if (a.righteous >= a.demonic && a.righteous >= a.free) {
    return STORY_ENDINGS.righteous_immortal;
  }
  if (a.demonic >= a.righteous && a.demonic >= a.free) {
    return STORY_ENDINGS.demonic_sovereign;
  }
  return STORY_ENDINGS.free_wanderer;
}

export function getDominantAlignment(alignment?: StoryAlignment): StoryAlignmentKey | 'balanced' {
  const a = normalizeAlignment(alignment);
  const maxVal = Math.max(a.righteous, a.demonic, a.free);
  if (maxVal === 0) return 'balanced';
  const leaders = (['righteous', 'demonic', 'free'] as StoryAlignmentKey[]).filter(k => a[k] === maxVal);
  if (leaders.length > 1) return 'balanced';
  return leaders[0];
}
