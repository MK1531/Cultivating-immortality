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
  nextEvent?: EncounterEvent;
}

export interface EncounterChoice {
  id: string;
  labelZh: string;
  labelEn: string;
  hintZh: string;
  hintEn: string;
  tagZh?: string;
  tagEn?: string;
  costStones?: number;
  resolve: (
    realm: number,
    luck: number,
    rootId?: string,
    rng?: () => number
  ) => EncounterChoiceOutcome;
}

export interface EncounterEvent {
  id: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  seal: string;
  stage?: number;
  choices: EncounterChoice[];
}

const STELE_INNER_VISION: EncounterEvent = {
  id: 'stele_inner_vision',
  titleZh: '碑心残影',
  titleEn: 'Stele Echo Chamber',
  descZh: '石碑忽然化作虚影，一道古修残魂浮现半空：“小友既能识得碑纹，愿接我一缕心法残意，还是取走我留下的丹髓？”',
  descEn: 'The stele dissolves into an echo of an ancient cultivator: "Since you read my script, will you accept my lingering Dao intent or claim my sealed elixir?"',
  seal: '魂',
  stage: 2,
  choices: [
    {
      id: 'accept_intent',
      labelZh: '承接道韵残意',
      labelEn: 'Embrace Dao Intent',
      hintZh: '修为暴涨，悟性额外 +1',
      hintEn: 'Huge cultivation surge and Wit +1',
      tagZh: '道缘',
      tagEn: 'Dao',
      resolve: (realm) => ({
        logZh: '古修残魂欣然颔首，化作清光没入眉心！修为暴涨，悟性 +1。',
        logEn: 'The echo nods and dissolves into light within your brow! Massive cultivation and Wit +1.',
        cult: 140 + realm * 85,
        wit: 1,
        tone: 'dao',
      }),
    },
    {
      id: 'take_elixir',
      labelZh: '取走封存丹髓',
      labelEn: 'Claim Sealed Elixir',
      hintZh: '获得破境丹与灵草',
      hintEn: 'Gain a Breakthrough Pill and herbs',
      tagZh: '重宝',
      tagEn: 'Loot',
      resolve: (realm) => ({
        logZh: '你接过温润玉瓶，内藏破境丹×1、灵芝×2 与灵石。',
        logEn: 'You accept the jade vial containing a Breakthrough Pill, 2 Lingzhi, and stones.',
        stones: 60 + realm * 25,
        items: [{ id: 'pill_realm', qty: 1 }, { id: 'herb_adv', qty: 2 }],
        tone: 'gold',
      }),
    },
  ],
};

const SPRING_UNDERWATER_PALACE: EncounterEvent = {
  id: 'spring_underwater_palace',
  titleZh: '潭底古禁',
  titleEn: 'Submerged Seal',
  descZh: '入泉洗髓时你忽然察觉泉底刻有一座微光阵法，隐隐封锁着一处秘室。',
  descEn: 'While soaking, you spot a faint glowing array beneath the water sealing a hidden chamber.',
  seal: '禁',
  stage: 2,
  choices: [
    {
      id: 'break_seal',
      labelZh: '强行破阵探宝',
      labelEn: 'Break the Seal',
      hintZh: '可能受伤，但有望获星辰银与重金',
      hintEn: 'Risky HP cost for Star Silver & rich stones',
      tagZh: '险中求',
      tagEn: 'Risk',
      resolve: (realm, luck, _rootId, rng = Math.random) => {
        const win = rng() < 0.58 + luck * 0.01;
        if (win) {
          return {
            logZh: '禁制应声碎裂，秘室中竟藏着星辰银×2 与大笔灵石！',
            logEn: 'The seal shatters, revealing Star Silver×2 and a pouch of stones!',
            stones: 140 + realm * 45,
            items: [{ id: 'ore_star_silver', qty: 2 }],
            tone: 'gold',
          };
        }
        return {
          logZh: '阵纹反震令气血微损，好在捞出了一块玄铁精粹。',
          logEn: 'The backlash bruises you slightly, yet you pry loose an Upgrade Stone.',
          hpDelta: -Math.max(12, Math.floor(18 + realm * 5)),
          items: [{ id: 'stone_up', qty: 1 }],
          tone: 'danger',
        };
      },
    },
    {
      id: 'absorb_mist',
      labelZh: '借阵吸纳灵雾',
      labelEn: 'Channel Array Mist',
      hintZh: '稳妥回满气血，根骨 +1',
      hintEn: 'Safely restore HP and gain Bone +1',
      tagZh: '稳健',
      tagEn: 'Safe',
      resolve: (realm) => ({
        logZh: '你引动阵中精纯水灵之气周天运转，根骨 +1，修为精进！',
        logEn: 'You channel pure spring mist through your meridians: Bone +1 and cultivation!',
        hpDelta: 9999,
        bone: 1,
        cult: 60 + realm * 35,
        tone: 'success',
      }),
    },
  ],
};

const STAG_SECRET_GROTTO: EncounterEvent = {
  id: 'stag_secret_grotto',
  titleZh: '灵鹿引路',
  titleEn: 'Stag’s Secret Grotto',
  descZh: '获救的白鹿回头望你，轻啼一声跃入雾中秘径。追随它竟来到一处从未有人踏足的幽谷灵田。',
  descEn: 'The healed stag looks back and leaps into a misty trail leading to an untouched spirit valley.',
  seal: '谷',
  stage: 2,
  choices: [
    {
      id: 'harvest_herbs',
      labelZh: '采摘百年灵药',
      labelEn: 'Harvest Rare Herbs',
      hintZh: '获得大量灵草、灵芝与仙灵草',
      hintEn: 'Gather abundant herbs and rare Lingzhi',
      tagZh: '丰收',
      tagEn: 'Loot',
      resolve: () => ({
        logZh: '灵鹿在旁安静守护，你采得灵草×5、灵芝×2、仙灵草×1！',
        logEn: 'While the stag stands watch, you gather Herbs×5, Lingzhi×2, and Spirit Herb×1!',
        items: [{ id: 'herb', qty: 5 }, { id: 'herb_adv', qty: 2 }, { id: 'herb_spirit', qty: 1 }],
        tone: 'gold',
      }),
    },
    {
      id: 'meditate_with_stag',
      labelZh: '与灵鹿共鸣悟道',
      labelEn: 'Commune in Silence',
      hintZh: '气运额外 +1，修为大幅提升',
      hintEn: 'Extra Luck +1 and strong cultivation gain',
      tagZh: '善缘',
      tagEn: 'Karma',
      resolve: (realm) => ({
        logZh: '鹿鸣空谷，灵光环身，你顿感天道亲和：气运 +1，修为大涨！',
        logEn: 'A serene chime echoes through the valley: Luck +1 and strong cultivation!',
        luck: 1,
        cult: 110 + realm * 55,
        tone: 'dao',
      }),
    },
  ],
};

export const ENCOUNTER_EVENTS: EncounterEvent[] = [
  {
    id: 'ancient_cave_scroll',
    titleZh: '残破石碑',
    titleEn: 'Cracked Dao Stele',
    descZh: '你在秘境幽谷中发现一座布满苔藓的古碑，碑纹隐现大道玄机，却也带着一丝威压。',
    descEn: 'An ancient moss-covered stele stands in the ravine, humming with faint Dao script and old pressure.',
    seal: '碑',
    stage: 1,
    choices: [
      {
        id: 'comprehend',
        labelZh: '静心参悟',
        labelEn: 'Meditate on Script',
        hintZh: '成功可触发二段【碑心残影】分支',
        hintEn: 'Success unlocks Stage 2 [Stele Echo Chamber]',
        tagZh: '分支',
        tagEn: 'Chain',
        resolve: (realm, luck, _rootId, rng = Math.random) => {
          const ok = rng() < 0.65 + luck * 0.01;
          if (ok) {
            return {
              logZh: '碑文入心，石碑骤然震动，显露隐藏其中的古修残魂！',
              logEn: 'The script clicks into place — the stele trembles and reveals an ancient echo!',
              cult: 70 + realm * 40,
              tone: 'dao',
              nextEvent: STELE_INNER_VISION,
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
        tagZh: '稳健',
        tagEn: 'Safe',
        resolve: (realm) => ({
          logZh: '于碑座暗格中起获一袋陈年灵石与玄铁精粹。',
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
    stage: 1,
    choices: [
      {
        id: 'buy_mystery',
        labelZh: '出资买下',
        labelEn: 'Buy Mystery Box',
        hintZh: '耗 100 灵石赌稀罕珍宝',
        hintEn: 'Spend 100 stones for a chance at rare loot',
        tagZh: '搏运',
        tagEn: 'Bet',
        costStones: 100,
        resolve: (_realm, luck, _rootId, rng = Math.random) => {
          const r = rng() + luck * 0.008;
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
              logZh: '盒中装有数枚炼器星辰银，不亏不赚。',
              logEn: 'Several Star Silver ores lie inside — a fair trade.',
              stones: -100,
              items: [{ id: 'ore_star_silver', qty: 2 }],
              tone: 'success',
            };
          }
          return {
            logZh: '打开却是块寻常碎石与旧币，好在摸出了点窍门。',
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
        tagZh: '稳健',
        tagEn: 'Safe',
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
    stage: 1,
    choices: [
      {
        id: 'soak',
        labelZh: '入泉洗髓',
        labelEn: 'Soak & Temper Body',
        hintZh: '恢复气血，有机会发现二段【潭底古禁】',
        hintEn: 'Restore HP; chance to uncover Stage 2 [Submerged Seal]',
        tagZh: '分支',
        tagEn: 'Chain',
        resolve: (realm, _luck, _rootId, rng = Math.random) => {
          const findSeal = rng() < 0.65;
          if (findSeal) {
            return {
              logZh: '你潜入泉中洗髓，忽然在池底发现一道微光古禁！',
              logEn: 'While soaking, a hidden glowing seal catches your eye beneath the water!',
              hpDelta: 9999,
              cult: 40 + realm * 20,
              tone: 'dao',
              nextEvent: SPRING_UNDERWATER_PALACE,
            };
          }
          const bonusBone = rng() < 0.5 ? 1 : 0;
          return {
            logZh: bonusBone
              ? '灵泉涤荡周身经脉，气血恢复，根骨 +1！'
              : '温润灵泉抚平伤势，修为亦略有精进。',
            logEn: bonusBone
              ? 'The spring tempers your meridians! HP restored and Bone +1!'
              : 'The soothing spring restores vitality and adds cultivation.',
            hpDelta: 9999,
            cult: 55 + realm * 28,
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
        tagZh: '丰收',
        tagEn: 'Loot',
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
    stage: 1,
    choices: [
      {
        id: 'help',
        labelZh: '赠药相救',
        labelEn: 'Treat Its Wounds',
        hintZh: '结下善缘，触发二段【灵鹿引路】',
        hintEn: 'Earn karma and enter Stage 2 [Secret Grotto]',
        tagZh: '分支',
        tagEn: 'Chain',
        resolve: () => ({
          logZh: '灵鹿轻蹭你的袖袍，示意你跟随它踏入雾谷！',
          logEn: 'The stag nuzzles your sleeve and beckons you into a misty path!',
          luck: 1,
          tone: 'dao',
          nextEvent: STAG_SECRET_GROTTO,
        }),
      },
      {
        id: 'ignore',
        labelZh: '不愿涉险，搜寻周边',
        labelEn: 'Search Nearby Instead',
        hintZh: '捡取附近遗落的矿石',
        hintEn: 'Collect fallen ores nearby',
        tagZh: '稳健',
        tagEn: 'Safe',
        resolve: () => ({
          logZh: '你在林间拾得几块寒铁矿。',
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
    stage: 1,
    choices: [
      {
        id: 'pull',
        labelZh: '强行拔剑',
        labelEn: 'Draw the Blade',
        hintZh: '高风险高回报，获修为与星辰银',
        hintEn: 'Risky: HP cost for big cultivation & ore',
        tagZh: '险中求',
        tagEn: 'Risk',
        resolve: (realm, luck, _rootId, rng = Math.random) => {
          const clean = rng() < 0.55 + luck * 0.01;
          if (clean) {
            return {
              logZh: '你以灵力镇住剑意，古剑化作星辰银髓与浩荡修为！',
              logEn: 'You tame the sword intent, claiming Star Silver and rich cultivation!',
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
        tagZh: '道缘',
        tagEn: 'Dao',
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
  {
    id: 'five_element_altar',
    titleZh: '五行古祭坛',
    titleEn: 'Five-Element Altar',
    descZh: '秘境深处矗立一座刻满五行阵纹的圆坛，正等待与修士灵根产生共鸣。',
    descEn: 'A circular altar carved with five-element sigils awaits resonance with a cultivator’s spiritual root.',
    seal: '坛',
    stage: 1,
    choices: [
      {
        id: 'resonate',
        labelZh: '注入灵根气息',
        labelEn: 'Resonate Spiritual Root',
        hintZh: '天灵/变异灵根可获翻倍共鸣收益！',
        hintEn: 'Heavenly/Mythic roots earn bonus resonance!',
        tagZh: '灵根',
        tagEn: 'Root',
        resolve: (realm, _luck, rootId = 'mixed_five') => {
          const isHighRoot = rootId.startsWith('single_') || rootId.startsWith('mutant_');
          const isDual = rootId.startsWith('dual_');
          const mult = isHighRoot ? 2.0 : isDual ? 1.4 : 1.0;
          return {
            logZh: isHighRoot
              ? '你的绝品灵根引发天地共鸣，祭坛降下金色灌顶灵光！'
              : isDual
              ? '双灵根引动阵纹流转，收获颇丰。'
              : '五行杂气虽微弱，却也唤醒了祭坛残余灵力。',
            logEn: isHighRoot
              ? 'Your exalted root triggers full resonance — golden light pours from the altar!'
              : isDual
              ? 'Your dual root awakens the sigils for a solid blessing.'
              : 'Modest harmony stirs the altar’s lingering qi.',
            cult: Math.floor((85 + realm * 50) * mult),
            stones: Math.floor((70 + realm * 25) * mult),
            tone: isHighRoot ? 'gold' : 'dao',
          };
        },
      },
      {
        id: 'pry_sigil',
        labelZh: '剥离祭坛灵材',
        labelEn: 'Collect Altar Materials',
        hintZh: '获得玄铁精粹与寒铁矿',
        hintEn: 'Gather Upgrade Stone and Cold Iron',
        tagZh: '稳健',
        tagEn: 'Safe',
        resolve: () => ({
          logZh: '你小心地取下祭坛角落几块未失效的灵矿。',
          logEn: 'You carefully collect intact forging materials from the altar edge.',
          items: [{ id: 'stone_up', qty: 1 }, { id: 'ore_cold_iron', qty: 2 }],
          tone: 'success',
        }),
      },
    ],
  },
  {
    id: 'fallen_cultivator_bag',
    titleZh: '坐化遗囊',
    titleEn: 'Fallen Cultivator’s Pouch',
    descZh: '松下静坐着一具不知年岁的枯骨，腰间乾坤袋虽已褪色，却仍泛着微弱灵光。',
    descEn: 'Beneath a gnarled pine rests an ancient skeleton with a faded spirit pouch humming beside its waist.',
    seal: '囊',
    stage: 1,
    choices: [
      {
        id: 'bury_first',
        labelZh: '先行礼安葬，再收遗物',
        labelEn: 'Bury Respectfully First',
        hintZh: '气运 +1 并获赠遗留灵石与丹药',
        hintEn: 'Gain Luck +1, stones, and a pill',
        tagZh: '善缘',
        tagEn: 'Karma',
        resolve: (realm) => ({
          logZh: '你以礼安葬前辈遗骸，袋中禁制自行消散：气运 +1，获培元丹×1！',
          logEn: 'You lay the cultivator to rest; the seal opens peacefully: Luck +1 and a pill!',
          luck: 1,
          stones: 90 + realm * 30,
          items: [{ id: 'pill_adv', qty: 1 }],
          tone: 'dao',
        }),
      },
      {
        id: 'grab_direct',
        labelZh: '急切扯开乾坤袋',
        labelEn: 'Force Open Pouch',
        hintZh: '可能触动残阵扣血，但灵石更多',
        hintEn: 'Risk trap damage for extra stones',
        tagZh: '险中求',
        tagEn: 'Risk',
        resolve: (realm, _luck, _rootId, rng = Math.random) => {
          const hit = rng() < 0.55;
          return {
            logZh: hit
              ? '袋口残阵炸开震伤手腕，好在仍捞到丰厚灵石！'
              : '禁制早已耗尽灵力，你顺畅收走所有灵石与矿石。',
            logEn: hit
              ? 'A remnant ward snaps at your hand, though you still grab plenty of stones!'
              : 'The ward has faded; you claim the stones and ore cleanly.',
            hpDelta: hit ? -Math.max(10, Math.floor(16 + realm * 5)) : 0,
            stones: 150 + realm * 50,
            items: [{ id: 'ore_cold_iron', qty: 2 }],
            tone: hit ? 'danger' : 'gold',
          };
        },
      },
    ],
  },
];

export const pickRandomEncounter = (rng: () => number = Math.random): EncounterEvent =>
  ENCOUNTER_EVENTS[Math.floor(rng() * ENCOUNTER_EVENTS.length)];

export const pickEncounterById = (id: string): EncounterEvent | undefined =>
  ENCOUNTER_EVENTS.find(e => e.id === id);
