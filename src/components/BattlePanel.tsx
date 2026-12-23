import { RefreshCw, Sword } from 'lucide-react';
import { ITEMS, REALMS, SKILLS, type GameState, type Item } from '../types';
import { MONSTER_EN, SKILL_EN, itemDesc, itemName, realmLabel, tr, type Lang } from '../i18n';
import type { ActiveBattle } from '../game/combat';

interface BattlePanelProps {
  lang: Lang;
  state: GameState;
  activeBattle: ActiveBattle;
  battleFx: 'none' | 'playerHit' | 'enemyHit' | 'crit' | 'heal';
  autoBattle: boolean;
  maxHp: number;
  maxSp: number;
  spCostMult: number;
  countItem: (id: string) => number;
  onToggleAuto: () => void;
  onFlee: () => void;
  onAction: (actionId: string) => void;
  onUsePill: (pillId: string) => void;
}

const BATTLE_PILL_IDS = ['herb', 'herb_adv', 'herb_spirit', 'pill_spirit', 'pill_qi', 'pill_soul', 'pill_life'];

export function BattlePanel({
  lang,
  state,
  activeBattle,
  battleFx,
  autoBattle,
  maxHp,
  maxSp,
  spCostMult,
  countItem,
  onToggleAuto,
  onFlee,
  onAction,
  onUsePill,
}: BattlePanelProps) {
  const playerHpPct = Math.max(0, Math.min(100, (state.hp / Math.max(1, maxHp)) * 100));
  const playerSpPct = Math.max(0, Math.min(100, (state.sp / Math.max(1, maxSp)) * 100));
  const enemyHpPct = Math.max(0, Math.min(100, (activeBattle.hp / Math.max(1, activeBattle.maxHp)) * 100));

  const fxClass =
    battleFx === 'playerHit'
      ? 'anim-hit-shake anim-flash-red'
      : battleFx === 'crit'
        ? 'anim-hit-shake anim-flash-gold'
        : battleFx === 'heal'
          ? 'anim-flash-emerald'
          : battleFx === 'enemyHit'
            ? 'anim-hit-shake'
            : '';

  const enemyDisplayName = lang === 'en' ? (MONSTER_EN[activeBattle.name] || activeBattle.name) : activeBattle.name;
  const availableBattlePills = BATTLE_PILL_IDS
    .map(pid => ({ def: ITEMS.find(x => x.id === pid), qty: countItem(pid) }))
    .filter(x => x.def && x.qty > 0) as { def: Item; qty: number }[];

  return (
    <div
      className={`p-3.5 lg:p-5 border border-[#a63a2a]/45 bg-[#fbf8f1] rounded-2xl space-y-3.5 shadow-sm transition-shadow ${fxClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e5d9c5]">
        <div className="flex items-center gap-2 flex-wrap">
          <Sword size={15} className="text-[#a63a2a]" />
          <span className="text-sm font-bold text-[#7d261a]">
            {activeBattle.isTower
              ? tr(lang, `妖塔第 ${activeBattle.towerFloor || 1} 层 · `, `Tower F${activeBattle.towerFloor || 1} · `)
              : activeBattle.isBoss
                ? tr(lang, '首领鏖战 · ', 'BOSS · ')
                : tr(lang, '秘境交战 · ', 'Battle · ')}
            {enemyDisplayName}
          </span>
          <span className="text-xs font-sans text-[#574d3f] tabular-nums">
            {tr(lang, `第 ${activeBattle.round} 回合`, `Round ${activeBattle.round}`)}
          </span>
          {activeBattle.shieldTurns > 0 && (
            <span className="text-[11px] font-sans text-[#1f5c6b]">
              · {tr(lang, `金钟盾 ${activeBattle.shieldTurns} 回合`, `Shield ${activeBattle.shieldTurns}t`)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 font-sans">
          <button
            type="button"
            onClick={onToggleAuto}
            className={`h-7 px-3 rounded-lg border text-xs cursor-pointer transition-colors flex items-center gap-1 ${
              autoBattle
                ? 'border-amber-600/50 bg-[#8f6b2e]/14 text-[#6e4f19]'
                : 'border-[#c7b79c] text-[#574d3f] hover:text-[#26211b] hover:border-amber-600/40'
            }`}
          >
            <RefreshCw size={11} className={autoBattle ? 'animate-spin' : ''} />
            <span>{autoBattle ? tr(lang, '自动中', 'Auto ON') : tr(lang, '自动', 'Auto')}</span>
          </button>
          <button
            type="button"
            onClick={onFlee}
            className="h-7 px-3 rounded-lg border border-[#c7b79c] hover:border-[#a63a2a]/50 text-xs text-[#574d3f] hover:text-[#942f21] cursor-pointer"
          >
            {tr(lang, '遁逃', 'Flee')}
          </button>
        </div>
      </div>

      {/* HP / SP Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-[#24614f] font-medium">{tr(lang, '本尊气血 / 灵力', 'You · HP / SP')}</span>
            <span className="text-[#383128]">{state.hp}/{maxHp} · {state.sp}/{maxSp}</span>
          </div>
          <div className="h-2 rounded-full bg-[#e3d9c7] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#2e6f5e] to-[#4e9984] transition-all duration-200" style={{ width: `${playerHpPct}%` }} />
          </div>
          <div className="h-1.5 rounded-full bg-[#e3d9c7] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#3a5d7c] to-[#5e88ad] transition-all duration-200" style={{ width: `${playerSpPct}%` }} />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-[#942f21] font-medium">{enemyDisplayName}</span>
            <span className="text-[#383128]">{activeBattle.hp}/{activeBattle.maxHp}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#e3d9c7] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#a63a2a] to-[#c96a42] transition-all duration-200" style={{ width: `${enemyHpPct}%` }} />
          </div>
          <div className="text-[11px] text-[#6b5f4f] tabular-nums">
            {tr(
              lang,
              `攻 ${activeBattle.atk} · 防 ${activeBattle.def} · 奖励 ${activeBattle.stoneReward}石 / ${activeBattle.cultReward}修为`,
              `ATK ${activeBattle.atk} · DEF ${activeBattle.def} · ${activeBattle.stoneReward}S / ${activeBattle.cultReward} Cult`
            )}
          </div>
        </div>
      </div>

      {/* Combat Action Grid (Basic Attack + 8 Skills) */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-5 gap-2 font-sans">
        <button
          type="button"
          onClick={() => onAction('basic')}
          className="p-2 rounded-xl border border-[#c1b094] bg-[#efe7d8] hover:bg-[#e7dcc7] text-left transition-colors cursor-pointer"
        >
          <div className="text-xs font-semibold text-[#1f1c17]">{tr(lang, '普攻', 'Strike')}</div>
          <div className="text-[10px] text-[#20596c] mt-0.5">+8 SP</div>
        </button>
        {SKILLS.map(sk => {
          const unlocked = state.realm >= sk.minRealm || state.skills.includes(sk.id);
          const cost = Math.max(1, Math.floor(sk.spCost * spCostMult));
          const canCast = unlocked && state.sp >= cost;
          const lv = state.skillLv?.[sk.id] || 1;
          const skName = lang === 'en' ? (SKILL_EN[sk.id]?.name || sk.name) : sk.name;
          return (
            <button
              key={sk.id}
              type="button"
              disabled={!canCast}
              onClick={() => onAction(sk.id)}
              className={`p-2 rounded-xl border text-left transition-colors ${
                canCast
                  ? 'border-[#a63a2a]/45 bg-[#a63a2a]/[0.08] hover:bg-[#a63a2a]/[0.15] cursor-pointer'
                  : unlocked
                    ? 'border-[#d8ccb7] bg-[#f3ece0]/75 opacity-50 cursor-not-allowed'
                    : 'border-dashed border-[#ded3bf] opacity-35 cursor-not-allowed'
              }`}
              title={lang === 'en' ? (SKILL_EN[sk.id]?.desc || sk.desc) : sk.desc}
            >
              <div className="text-[11px] font-semibold text-[#1f1c17] truncate">
                {skName}{unlocked ? ` · ${lv}` : ''}
              </div>
              <div className="text-[10px] text-[#574d3f] mt-0.5 tabular-nums truncate">
                {unlocked ? `${cost} SP` : realmLabel(lang, sk.minRealm, REALMS[sk.minRealm].name)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mid-Battle Healing & Spirit Pills */}
      {availableBattlePills.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 font-sans">
          <span className="text-[11px] text-[#6b5f4f] mr-1">{tr(lang, '丹药:', 'Pills:')}</span>
          {availableBattlePills.map(({ def, qty }) => {
            const isHeal = def.effect === 'heal';
            const isFull = def.effect === 'fullHeal';
            return (
              <button
                key={def.id}
                type="button"
                onClick={() => onUsePill(def.id)}
                className={`h-7 px-2.5 rounded-lg border text-[11px] cursor-pointer transition-colors tabular-nums ${
                  isFull
                    ? 'border-amber-600/45 bg-[#8f6b2e]/10 text-[#6e4f19] hover:bg-[#8f6b2e]/16'
                    : isHeal
                      ? 'border-[#2e6f5e]/40 bg-[#2e6f5e]/10 text-[#1e5444] hover:bg-[#2e6f5e]/16'
                      : 'border-[#3a5d7c]/40 bg-[#3a5d7c]/10 text-[#1d4c5c] hover:bg-[#3a5d7c]/20'
                }`}
                title={itemDesc(lang, def.id, def.desc)}
              >
                {itemName(lang, def.id, def.name)} ×{qty}
              </button>
            );
          })}
        </div>
      )}

      {/* Battle Feed (warm parchment scroll) */}
      <div className="p-2.5 rounded-xl bg-[#f3ece0] border border-[#ded3bf] space-y-1 text-xs font-sans max-h-24 overflow-y-auto">
        {activeBattle.battleLog.map((entry, idx) => (
          <div
            key={idx}
            className={
              entry.tone === 'player'
                ? 'text-[#6e4f19]'
                : entry.tone === 'enemy'
                  ? 'text-[#942f21]'
                  : entry.tone === 'heal'
                    ? 'text-[#24614f]'
                    : entry.tone === 'gold'
                      ? 'text-[#806019] font-medium'
                      : 'text-[#574d3f]'
            }
          >
            {entry.text}
          </div>
        ))}
      </div>
    </div>
  );
}
