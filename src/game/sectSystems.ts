export type TournamentStance = 'guard' | 'balanced' | 'fierce';

export interface TournamentFighter {
  id: string;
  nameZh: string;
  nameEn: string;
  power: number;
  isPlayer?: boolean;
}

export interface TournamentMatch {
  a: TournamentFighter;
  b: TournamentFighter;
  winnerId?: string;
}

export interface TournamentBracket {
  round: number; // 0 = QF, 1 = SF, 2 = Final, 3 = Finished
  rounds: TournamentMatch[][];
  playerAlive: boolean;
  placement?: 'champion' | 'runner_up' | 'top4' | 'top8';
  lastLogZh?: string;
  lastLogEn?: string;
}

const RIVAL_POOL: { zh: string; en: string }[] = [
  { zh: '林清羽', en: 'Lin Qingyu' },
  { zh: '顾沉渊', en: 'Gu Chenyuan' },
  { zh: '苏映雪', en: 'Su Yingxue' },
  { zh: '沈孤舟', en: 'Shen Guzhou' },
  { zh: '陆鸣霄', en: 'Lu Mingxiao' },
  { zh: '叶疏影', en: 'Ye Shuying' },
  { zh: '季云舟', en: 'Ji Yunzhou' },
];

export function createTournamentBracket(playerPower: number, playerNameZh = '本尊', playerNameEn = 'You', rng: () => number = Math.random): TournamentBracket {
  const player: TournamentFighter = {
    id: 'player',
    nameZh: playerNameZh,
    nameEn: playerNameEn,
    power: Math.max(10, Math.round(playerPower)),
    isPlayer: true,
  };
  const scales = [0.68, 0.78, 0.86, 0.94, 1.02, 1.08, 1.15];
  const rivals: TournamentFighter[] = RIVAL_POOL.map((r, i) => ({
    id: `rival_${i}`,
    nameZh: r.zh,
    nameEn: r.en,
    power: Math.max(8, Math.round(player.power * scales[i] * (0.94 + rng() * 0.12))),
  }));

  // Shuffle rivals gently so brackets feel fresh
  for (let i = rivals.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rivals[i], rivals[j]] = [rivals[j], rivals[i]];
  }

  const qf: TournamentMatch[] = [
    { a: player, b: rivals[0] },
    { a: rivals[1], b: rivals[2] },
    { a: rivals[3], b: rivals[4] },
    { a: rivals[5], b: rivals[6] },
  ];

  return {
    round: 0,
    rounds: [qf],
    playerAlive: true,
  };
}

export function resolveTournamentRound(
  bracket: TournamentBracket,
  stance: TournamentStance,
  rng: () => number = Math.random
): TournamentBracket {
  if (bracket.round >= 3 || !bracket.playerAlive) return bracket;
  const curRound = bracket.rounds[bracket.round].map(m => ({ ...m }));
  const winners: TournamentFighter[] = [];
  let playerWon = false;
  let lastLogZh = '';
  let lastLogEn = '';

  const stanceMult = stance === 'fierce' ? 1.14 : stance === 'guard' ? 0.96 : 1.04;
  const variance = stance === 'fierce' ? 0.24 : stance === 'guard' ? 0.08 : 0.14;

  for (const m of curRound) {
    const isPlayerMatch = Boolean(m.a.isPlayer || m.b.isPlayer);
    const aRoll = m.a.power * (m.a.isPlayer ? stanceMult : 1) * (1 - variance / 2 + rng() * variance);
    const bRoll = m.b.power * (m.b.isPlayer ? stanceMult : 1) * (1 - variance / 2 + rng() * variance);
    const winner = aRoll >= bRoll ? m.a : m.b;
    m.winnerId = winner.id;
    winners.push(winner);
    if (isPlayerMatch) {
      const opp = m.a.isPlayer ? m.b : m.a;
      playerWon = Boolean(winner.isPlayer);
      lastLogZh = playerWon
        ? `你以「${stance === 'fierce' ? '搏命' : stance === 'guard' ? '稳守' : '均衡'}」势击败【${opp.nameZh}】，晋级下一轮！`
        : `惜败于【${opp.nameZh}】，止步本届大比。`;
      lastLogEn = playerWon
        ? `Defeated ${opp.nameEn} with ${stance} stance — advancing!`
        : `Fell to ${opp.nameEn} in the bracket.`;
    }
  }

  const nextRounds = bracket.rounds.slice(0, bracket.round).concat([curRound]);

  if (!playerWon) {
    const placement: TournamentBracket['placement'] =
      bracket.round === 0 ? 'top8' : bracket.round === 1 ? 'top4' : 'runner_up';
    return {
      round: 3,
      rounds: nextRounds,
      playerAlive: false,
      placement,
      lastLogZh,
      lastLogEn,
    };
  }

  if (bracket.round === 2) {
    return {
      round: 3,
      rounds: nextRounds,
      playerAlive: true,
      placement: 'champion',
      lastLogZh: '✦ 问鼎宗门大比魁首！威震八方！',
      lastLogEn: '✦ Claimed Champion of the Sect Grand Tournament!',
    };
  }

  const upcoming: TournamentMatch[] = [];
  for (let i = 0; i < winners.length; i += 2) {
    upcoming.push({ a: winners[i], b: winners[i + 1] });
  }
  return {
    round: bracket.round + 1,
    rounds: [...nextRounds, upcoming],
    playerAlive: true,
    lastLogZh,
    lastLogEn,
  };
}

export function getTournamentReward(placement: TournamentBracket['placement'], realmLv: number) {
  const mult = 1 + realmLv * 0.25;
  if (placement === 'champion') {
    return { stones: Math.round(900 * mult), contribute: 180, karma: 1, oreId: 'ore_star_silver' as const };
  }
  if (placement === 'runner_up') {
    return { stones: Math.round(520 * mult), contribute: 110, karma: 0, oreId: 'ore_cold_iron' as const };
  }
  if (placement === 'top4') {
    return { stones: Math.round(300 * mult), contribute: 65, karma: 0, oreId: null };
  }
  return { stones: Math.round(140 * mult), contribute: 30, karma: 0, oreId: null };
}

export type DecreeMetric = 'meditate' | 'battle' | 'alchemy' | 'forge' | 'roguelike';

export interface SeasonalDecree {
  id: string;
  metric: DecreeMetric;
  titleZh: string;
  titleEn: string;
  target: number;
  stones: number;
  contribute: number;
  itemId?: string;
}

const DECREE_TEMPLATES: Omit<SeasonalDecree, 'id'>[] = [
  { metric: 'battle', titleZh: '清剿山外妖兽', titleEn: 'Clear Outer Beasts', target: 3, stones: 240, contribute: 45, itemId: 'ore_cold_iron' },
  { metric: 'alchemy', titleZh: '奉交炉火新丹', titleEn: 'Deliver Fresh Elixirs', target: 2, stones: 200, contribute: 40, itemId: 'herb_adv' },
  { metric: 'forge', titleZh: '协助内堂铸兵', titleEn: 'Assist Inner Forge', target: 1, stones: 280, contribute: 55, itemId: 'stone_up' },
  { metric: 'meditate', titleZh: '晨课纳灵勤修', titleEn: 'Daily Qi Discipline', target: 8, stones: 180, contribute: 35, itemId: 'pill_basic' },
  { metric: 'roguelike', titleZh: '深入秘境拓图', titleEn: 'Chart Secret Sanctum', target: 1, stones: 340, contribute: 65, itemId: 'ore_star_silver' },
];

export function getSeasonalDecrees(year: number, season: number): SeasonalDecree[] {
  const seed = Math.abs(year * 17 + season * 31);
  const picked: SeasonalDecree[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = (seed + i * 2) % DECREE_TEMPLATES.length;
    const tpl = DECREE_TEMPLATES[idx];
    picked.push({ ...tpl, id: `decree_${year}_${season}_${tpl.metric}` });
  }
  return picked;
}
