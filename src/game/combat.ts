export interface ActiveBattle {
  name: string;
  isBoss: boolean;
  isTower?: boolean;
  towerFloor?: number;
  zoneIdx: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  stoneReward: number;
  cultReward: number;
  lootId?: string;
  round: number;
  shieldTurns: number;
  battleLog: BattleLogEntry[];
}

export interface BattleLogEntry {
  text: string;
  tone: 'player' | 'enemy' | 'heal' | 'gold' | 'info';
}

export interface CombatSkillInput {
  id: string;
  spCost: number;
  dmgMult?: number;
  healPct?: number;
  shield?: boolean;
  trueDmg?: number;
  drainPct?: number;
}

export interface CombatPlayerStats {
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  atk: number;
  def: number;
  critChance: number;
  dodgeChance: number;
  piercePct: number;
  lifestealPct: number;
  spCostMult: number;
  regenPct: number;
  spRegenBonus: number;
  elemBonus: number;
}

export interface PlayerActionResult {
  kind: 'basic' | 'heal' | 'shield' | 'trueDmg' | 'skill';
  nextEnemyHp: number;
  nextPlayerHp: number;
  nextPlayerSp: number;
  nextShieldTurns: number;
  damageDealt: number;
  healed: number;
  spRestored: number;
  isCrit: boolean;
  spCost: number;
}

export interface EnemyTurnResult {
  dodged: boolean;
  damageTaken: number;
  shielded: boolean;
  nextPlayerHp: number;
  nextPlayerSp: number;
  nextShieldTurns: number;
  passiveHeal: number;
}

export function resolvePlayerBasicAttack(
  player: CombatPlayerStats,
  enemyHp: number,
  enemyDef: number,
  shieldTurns: number,
  rng: () => number = Math.random
): PlayerActionResult {
  const effectiveEnemyDef = enemyDef * Math.max(0.2, 1 - player.piercePct / 100);
  const isCrit = rng() < player.critChance;
  const rawDmg = Math.max(4, player.atk - effectiveEnemyDef * 0.35);
  const dmg = Math.floor(rawDmg * (isCrit ? 1.55 : 1) * (0.92 + rng() * 0.16));
  const nextEnemyHp = Math.max(0, enemyHp - dmg);

  let healed = 0;
  let nextPlayerHp = player.hp;
  if (player.lifestealPct > 0) {
    healed = Math.max(1, Math.floor(dmg * (player.lifestealPct / 100)));
    nextPlayerHp = Math.min(player.maxHp, nextPlayerHp + healed);
  }
  const spRestored = Math.min(player.maxSp - player.sp, 8);
  const nextPlayerSp = Math.min(player.maxSp, player.sp + 8);

  return {
    kind: 'basic',
    nextEnemyHp,
    nextPlayerHp,
    nextPlayerSp,
    nextShieldTurns: shieldTurns,
    damageDealt: dmg,
    healed,
    spRestored,
    isCrit,
    spCost: 0,
  };
}

export function resolvePlayerSkillAction(
  player: CombatPlayerStats,
  skill: CombatSkillInput,
  skillLv: number,
  enemyHp: number,
  enemyDef: number,
  shieldTurns: number,
  rng: () => number = Math.random
): PlayerActionResult | null {
  const spCost = Math.max(1, Math.floor(skill.spCost * player.spCostMult));
  if (player.sp < spCost) return null;

  const lvMult = 1 + (Math.max(1, skillLv) - 1) * 0.18;
  const baseSp = player.sp - spCost;

  if (skill.healPct) {
    const healed = Math.floor(player.maxHp * skill.healPct * lvMult);
    return {
      kind: 'heal',
      nextEnemyHp: enemyHp,
      nextPlayerHp: Math.min(player.maxHp, player.hp + healed),
      nextPlayerSp: baseSp,
      nextShieldTurns: shieldTurns,
      damageDealt: 0,
      healed,
      spRestored: 0,
      isCrit: false,
      spCost,
    };
  }

  if (skill.shield) {
    const nextShieldTurns = 2 + (skillLv >= 4 ? 1 : 0);
    return {
      kind: 'shield',
      nextEnemyHp: enemyHp,
      nextPlayerHp: player.hp,
      nextPlayerSp: baseSp,
      nextShieldTurns,
      damageDealt: 0,
      healed: 0,
      spRestored: 0,
      isCrit: false,
      spCost,
    };
  }

  if (skill.trueDmg) {
    const isCrit = rng() < player.critChance;
    const dmg = Math.floor((skill.trueDmg * lvMult + player.atk * 0.9) * (isCrit ? 1.45 : 1));
    return {
      kind: 'trueDmg',
      nextEnemyHp: Math.max(0, enemyHp - dmg),
      nextPlayerHp: player.hp,
      nextPlayerSp: baseSp,
      nextShieldTurns: shieldTurns,
      damageDealt: dmg,
      healed: 0,
      spRestored: 0,
      isCrit,
      spCost,
    };
  }

  const effectiveEnemyDef = enemyDef * Math.max(0.2, 1 - player.piercePct / 100);
  const isCrit = rng() < player.critChance;
  const baseDmg = Math.max(6, player.atk * (skill.dmgMult || 1.4) * lvMult * (1 + player.elemBonus) - effectiveEnemyDef * 0.25);
  const dmg = Math.floor(baseDmg * (isCrit ? 1.5 : 1) * (0.94 + rng() * 0.14));
  const totalDrain = (skill.drainPct || 0) + player.lifestealPct / 100;
  let healed = 0;
  let nextPlayerHp = player.hp;
  if (totalDrain > 0) {
    healed = Math.max(1, Math.floor(dmg * totalDrain));
    nextPlayerHp = Math.min(player.maxHp, nextPlayerHp + healed);
  }

  return {
    kind: 'skill',
    nextEnemyHp: Math.max(0, enemyHp - dmg),
    nextPlayerHp,
    nextPlayerSp: baseSp,
    nextShieldTurns: shieldTurns,
    damageDealt: dmg,
    healed,
    spRestored: 0,
    isCrit,
    spCost,
  };
}

export function resolveEnemyTurn(
  player: CombatPlayerStats,
  currentHp: number,
  currentSp: number,
  enemyAtk: number,
  isBoss: boolean,
  shieldTurns: number,
  rng: () => number = Math.random
): EnemyTurnResult {
  const dodged = rng() < Math.min(0.45, player.dodgeChance);
  const shielded = shieldTurns > 0;
  let damageTaken = 0;
  let nextPlayerHp = currentHp;

  if (!dodged) {
    const rawEnemyDmg = Math.max(2, enemyAtk * (isBoss ? 1.15 : 1) - player.def * 0.38);
    const mitigated = shielded ? Math.floor(rawEnemyDmg * 0.55) : Math.floor(rawEnemyDmg);
    damageTaken = Math.max(1, Math.floor(mitigated * (0.9 + rng() * 0.2)));
    nextPlayerHp = Math.max(0, nextPlayerHp - damageTaken);
  }

  const nextShieldTurns = Math.max(0, shieldTurns - 1);
  let passiveHeal = 0;
  if (nextPlayerHp > 0 && player.regenPct > 0) {
    passiveHeal = Math.max(1, Math.floor(player.maxHp * player.regenPct));
    nextPlayerHp = Math.min(player.maxHp, nextPlayerHp + passiveHeal);
  }
  const nextPlayerSp =
    player.spRegenBonus > 0
      ? Math.min(player.maxSp, currentSp + Math.max(1, Math.floor(player.maxSp * player.spRegenBonus * 0.2)))
      : currentSp;

  return {
    dodged,
    damageTaken,
    shielded,
    nextPlayerHp,
    nextPlayerSp,
    nextShieldTurns,
    passiveHeal,
  };
}
