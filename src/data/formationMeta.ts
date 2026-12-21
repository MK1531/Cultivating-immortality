export interface FormationVisualMeta {
  icon: string;
  attrName: string;
  formattedVal: string;
  borderColor: string;
  glowColor: string;
  streamText: string;
  energyType: string;
}

export const FORMATION_META: Record<string, FormationVisualMeta> = {
  form_gather: {
    icon: '🌀',
    attrName: '修真增效',
    formattedVal: '+15%',
    borderColor: 'border-emerald-500/50',
    glowColor: 'rgba(16,185,129,0.25)',
    streamText: '周天纳气 · 修炼速率剧增',
    energyType: '乙木灵息',
  },
  form_defend: {
    icon: '🛡️',
    attrName: '九玄防御',
    formattedVal: '+25%',
    borderColor: 'border-cyan-500/50',
    glowColor: 'rgba(6,182,212,0.25)',
    streamText: '玄武金罡 · 抵御诸邪侵体',
    energyType: '厚土罡气',
  },
  form_attack: {
    icon: '⚔️',
    attrName: '太初攻击',
    formattedVal: '+20%',
    borderColor: 'border-rose-500/50',
    glowColor: 'rgba(244,63,94,0.25)',
    streamText: '白虎煞锋 · 剑气裂破长空',
    energyType: '庚金杀芒',
  },
  form_heal: {
    icon: '🌿',
    attrName: '每息生机',
    formattedVal: '+3%',
    borderColor: 'border-teal-500/50',
    glowColor: 'rgba(20,184,166,0.25)',
    streamText: '青龙甘露 · 气血回流如潮',
    energyType: '造化生气',
  },
  form_luck: {
    icon: '🍀',
    attrName: '天命气运',
    formattedVal: '+3',
    borderColor: 'border-amber-500/50',
    glowColor: 'rgba(245,158,11,0.25)',
    streamText: '鸿蒙紫气 · 诸事逢凶化吉',
    energyType: '玄黄福运',
  },
  form_ward: {
    icon: '👑',
    attrName: '全维属性',
    formattedVal: '+8%',
    borderColor: 'border-purple-500/50',
    glowColor: 'rgba(168,85,247,0.3)',
    streamText: '乾坤合一 · 万道诸曜共鸣',
    energyType: '太极元磁',
  },
  form_void: {
    icon: '🌌',
    attrName: '秘境机缘',
    formattedVal: '+20%',
    borderColor: 'border-indigo-500/50',
    glowColor: 'rgba(99,102,241,0.25)',
    streamText: '破妄视界 · 异宝感应敏锐',
    energyType: '宙宇虚空',
  },
  form_alchemy: {
    icon: '🔥',
    attrName: '丹道造诣',
    formattedVal: '+10%',
    borderColor: 'border-orange-500/50',
    glowColor: 'rgba(249,115,22,0.25)',
    streamText: '九转炉火 · 凝丹成功律动',
    energyType: '离火灵焰',
  },
  form_crit: {
    icon: '⚡',
    attrName: '神识暴击',
    formattedVal: '+8%',
    borderColor: 'border-yellow-500/50',
    glowColor: 'rgba(234,179,8,0.25)',
    streamText: '破妄雷芒 · 招招贯穿要害',
    energyType: '紫霄天雷',
  },
  form_dodge: {
    icon: '💨',
    attrName: '踏虚闪避',
    formattedVal: '+8%',
    borderColor: 'border-sky-500/50',
    glowColor: 'rgba(14,165,233,0.25)',
    streamText: '踏雪无痕 · 身化残影飘渺',
    energyType: '罡风蹑影',
  },
  form_spirit: {
    icon: '💧',
    attrName: '灵元恢复',
    formattedVal: '+10%',
    borderColor: 'border-blue-500/50',
    glowColor: 'rgba(59,130,246,0.25)',
    streamText: '灵海涌泉 · 元神回流充盈',
    energyType: '九幽玄水',
  },
  form_battle: {
    icon: '📜',
    attrName: '斗法历练',
    formattedVal: '+20%',
    borderColor: 'border-violet-500/50',
    glowColor: 'rgba(139,92,246,0.25)',
    streamText: '战魂苏醒 · 历练战果升华',
    energyType: '不灭斗意',
  },
};
