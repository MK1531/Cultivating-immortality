export interface EncounterChoiceOutcome {
  logZh: string;
  logEn: string;
  stones?: number;
  cult?: number;
  hpDelta?: number; // negative = damage, positive = heal
  bone?: number;
  wit?: number;
  luck?: number;
  items?: { id: string; qty: number }[];
  tone: 'gold' | 'success' | 'danger' | 'dao';
}

export interface EncounterChoice {
  id: string;
  labelZh: string;
  labelEn: string;
  hintZh: string;
  hintEn: string;
  costStones?: number;
  resolve: (realm: number, luck: number) => EncounterChoiceOutcome;
}

export interface EncounterEvent {
  id: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  seal: string;
  choices: EncounterChoice[];
}

export const ENCOUNTER_EVENTS: EncounterEvent[] = [
  {
    id: 'ancient_cave_scroll',
    titleZh: '残破石碑',
    titleEn: 'Cracked Dao Stele',
    descZh: '你在秘境幽谷中发现一座布满苔藓的古碑，碑纹隐现大道玄机，却也带着一丝威压。',
    descEn: 'An ancient moss-covered stele stands in the ravine, humming with faint Dao script and old pressure.',
    seal: '碑',
    choices: [
      {
        id: 'comprehend',
        labelZh: '静心参悟',
        labelEn: 'Meditate on Script',
        hintZh: '有概率提升悟性与大量修为',
        hintEn: 'Chance for Wit +1 and large cultivation gain',
        resolve: (realm, luck) => {
          const ok = Math.random() < 0.62 + luck * 0.01;
          if (ok) {
            return {
              logZh: '碑文入心，顿悟玄机！修为大涨，悟性 +1。',
              logEn: 'The script clicks into clarity! Large cultivation gain and Wit +1.',
              cult: 80 + realm * 55,
              wit: 1,
              tone: 'dao',
            };
          }
          return {
            logZh: '碑上威压反噬神识，略受轻伤，却也记下几句法门。',
            logEn: 'The stele pushes back against your mind, dealing minor damage but leaving scraps of wisdom.',
            cult: 25 + realm * 20,
            hpDelta: -Math.max(12, Math.floor(20 + realm * 6)),
            tone: 'danger',
          };
        },
      },
      {
        id: 'excavate',
        labelZh: '寻觅石碑暗格',
        labelEn: 'Search Hidden Niche',
        hintZh: '稳妥搜刮灵石与强化材料',
        hintEn: 'Safe search for spirit stones and materials',
        resolve: (realm) => ({
          logZh: '于碑座暗格中起获一袋陈年灵石与强化石。',
          logEn: 'Inside a niche beneath the stele, you recover stones and an upgrade stone.',
          stones: 90 + realm * 35,
          items: [{ id: 'stone_up', qty: 1 }],
          tone: 'gold',
        }),
      },
    ],
  },
  {
    id: 'wandering_merchant',
    titleZh: '云游散商',
    titleEn: 'Wandering Peddler',
    descZh: '一名蓑衣老者拦住去路，压低嗓音道：“道友可要看看我刚从古冢摸出的物件？”',
    descEn: 'A straw-cloaked traveler leans close: "Care to inspect a relic fresh from an ancient tomb?"',
    seal: '商',
    choices: [
      {
        id: 'buy_mystery',
        labelZh: '出资买下',
        labelEn: 'Buy Mystery Box',
        hintZh: '耗 100 灵石赌稀罕珍宝',
        hintEn: 'Spend 100 stones for a chance at rare loot',
        costStones: 100,
        resolve: (realm, luck) => {
          const r = Math.random() + luck * 0.008;
          if (r > 0.72) {
            return {
              logZh: '居然是枚上古破境丹与灵草！血赚！',
              logEn: 'A pristine Breakthrough Pill and rare herbs! Huge bargain!',
              stones: -100,
              items: [{ id: 'pill_realm', qty: 1 }, { id: 'herb', qty: 3 }],
              tone: 'gold',
            };
          }
          if (r > 0.35) {
            return {
              logZh: '盒中装有数枚炼器星辰矿，不亏不赚。',
              logEn: 'Several Star Ores lie inside — a fair trade.',
              stones: -100,
              items: [{ id: 'ore_star_silver', qty: 2 }],
              tone: 'success',
            };
          }
          return {
            logZh: '打开却是块寻常碎石与少量旧币，好在摸出了点窍门。',
            logEn: 'Mostly ordinary rubble and old coins, though you spot a minor trick.',
            stones: -60,
            luck: 1,
            tone: 'danger',
          };
        },
      },
      {
        id: 'decline',
        labelZh: '抱拳婉拒',
        labelEn: 'Politely Decline',
        hintZh: '无损离开，顺手采集路旁灵草',
        hintEn: 'Leave safely and gather nearby herbs',
        resolve: () => ({
          logZh: '你未曾贪心，转身离去时在石缝采得两株灵草。',
          logEn: 'You politely walk away and spot two herbs growing beside the path.',
          items: [{ id: 'herb', qty: 2 }],
          tone: 'success',
        }),
      },
    ],
  },
  {
    id: 'spirit_spring',
    titleZh: '幽潭灵泉',
    titleEn: 'Hidden Spirit Spring',
    descZh: '薄雾缭绕间一泓碧泉汩汩涌出，灵气扑面而来，喝上一口想必神清气爽。',
    descEn: 'Through parting mist, a jade spring bubbles with dense spiritual qi.',
    seal: '泉',
    choices: [
      {
        id: 'soak',
        labelZh: '入泉洗髓',
        labelEn: 'Soak & Temper Body',
        hintZh: '恢复气血，有机会根骨 +1',
        hintEn: 'Restore HP with a chance for Bone +1',
        resolve: (realm) => {
          const bonusBone = Math.random() < 0.45 ? 1 : 0;
          return {
            logZh: bonusBone
              ? '灵泉涤荡周身经脉，气血恢复，根骨 +1！'
              : '温润灵泉抚平伤势，修为亦略有精进。',
            logEn: bonusBone
              ? 'The spring tempers your meridians! HP restored and Bone +1!'
              : 'The soothing spring restores vitality and adds cultivation.',
            hpDelta: 9999,
            cult: 45 + realm * 25,
            bone: bonusBone,
            tone: 'success',
          };
        },
      },
      {
        id: 'bottle',
        labelZh: '采撷泉边灵植',
        labelEn: 'Harvest Spring Herbs',
        hintZh: '获得更多灵草与灵石',
        hintEn: 'Gather extra herbs and stones',
        resolve: (realm) => ({
          logZh: '泉边灵植长势极佳，收获满满而归。',
          logEn: 'The herbs around the spring flourish; you gather a rich bundle.',
          stones: 65 + realm * 25,
          items: [{ id: 'herb', qty: 4 }],
          tone: 'gold',
        }),
      },
    ],
  },
  {
    id: 'injured_beast',
    titleZh: '受伤灵鹿',
    titleEn: 'Wounded Spirit Stag',
    descZh: '一只通体雪白的小鹿蜷缩在古树下，角上萦绕微光，似遭妖兽所伤。',
    descEn: 'A snow-white stag curls beneath an ancient tree, antlers glowing faintly through its wounds.',
    seal: '鹿',
    choices: [
      {
        id: 'help',
        labelZh: '赠药相救',
        labelEn: 'Treat Its Wounds',
        hintZh: '结下善缘，气运 +1 并获赠灵石',
        hintEn: 'Earn karma: Luck +1 and a thankful gift',
        resolve: (realm) => ({
          logZh: '灵鹿轻蹭你的袖袍，衔来一囊灵石后踏雾而去，气运 +1！',
          logEn: 'The stag bows, leaves a pouch of stones, and vanishes in mist. Luck +1!',
          luck: 1,
          stones: 80 + realm * 30,
          tone: 'dao',
        }),
      },
      {
        id: 'ignore',
        labelZh: '不愿涉险，搜寻周边',
        labelEn: 'Search Nearby Instead',
        hintZh: '捡取附近遗落的矿石',
        hintEn: 'Collect fallen ores nearby',
        resolve: () => ({
          logZh: '你在林间拾得几块玄铁原矿。',
          logEn: 'You gather a few pieces of cold iron ore along the ridge.',
          items: [{ id: 'ore_cold_iron', qty: 3 }],
          tone: 'success',
        }),
      },
    ],
  },
  {
    id: 'sword_remnant',
    titleZh: '断剑冢',
    titleEn: 'Broken Sword Mound',
    descZh: '乱石间插着一柄锈迹斑斑的古剑，剑身仍鸣响清越剑意。',
    descEn: 'A rusted blade juts from shattered boulders, still humming with razor-sharp sword intent.',
    seal: '剑',
    choices: [
      {
        id: 'pull',
        labelZh: '强行拔剑',
        labelEn: 'Draw the Blade',
        hintZh: '高风险高回报，获修为与星辰矿',
        hintEn: 'Risky: HP cost for big cultivation & ore',
        resolve: (realm, luck) => {
          const clean = Math.random() < 0.55 + luck * 0.01;
          if (clean) {
            return {
              logZh: '你以灵力镇住剑意，古剑化作星辰铁髓与浩荡修为！',
              logEn: 'You tame the sword intent, claiming Star Ore and rich cultivation!',
              cult: 100 + realm * 65,
              items: [{ id: 'ore_star_silver', qty: 2 }],
              tone: 'gold',
            };
          }
          return {
            logZh: '剑气割伤衣袖，幸好及时抽身，得些许砺练收获。',
            logEn: 'Sword qi grazes you, yet tempering yourself grants solid cultivation.',
            hpDelta: -Math.max(15, Math.floor(24 + realm * 7)),
            cult: 55 + realm * 35,
            tone: 'danger',
          };
        },
      },
      {
        id: 'pay_respect',
        labelZh: '行礼参拜',
        labelEn: 'Pay Respects',
        hintZh: '稳健获得修为与灵石',
        hintEn: 'Steady cultivation and spirit stones',
        resolve: (realm) => ({
          logZh: '剑意轻抚眉心，默许你取走一旁遗物。',
          logEn: 'The lingering intent acknowledges you and parts to reveal a quiet offering.',
          cult: 50 + realm * 30,
          stones: 85 + realm * 30,
          tone: 'dao',
        }),
      },
    ],
  },
];

export const pickRandomEncounter = (): EncounterEvent =>
  ENCOUNTER_EVENTS[Math.floor(Math.random() * ENCOUNTER_EVENTS.length)];
