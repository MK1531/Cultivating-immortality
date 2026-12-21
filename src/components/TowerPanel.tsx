import React from 'react';
import { Crown, Shield, Sword, Sparkles, Flame } from 'lucide-react';
import { GameState } from '../types';
import { Lang, tr } from '../i18n';
import { getKarmaBonus } from '../game/stats';

interface TowerPanelProps {
  lang: Lang;
  state: GameState;
  onChallenge: () => void;
  hasActiveBattle: boolean;
}

export const TowerPanel: React.FC<TowerPanelProps> = ({
  lang,
  state,
  onChallenge,
  hasActiveBattle,
}) => {
  const floor = state.towerFloor || 1;
  const bestFloor = state.towerBestFloor || 0;
  const isBoss = floor % 5 === 0;
  const karmaBonus = getKarmaBonus(state);

  const estHp = Math.floor((90 + floor * 38 + Math.pow(floor, 1.35) * 14) * (isBoss ? 2.1 : 1));
  const estAtk = Math.floor((14 + floor * 5.2 + Math.pow(floor, 1.15) * 2.2) * (isBoss ? 1.35 : 1));
  const estDef = Math.floor((6 + floor * 2.6) * (isBoss ? 1.3 : 1));
  const estStones = Math.floor((45 + floor * 26) * (isBoss ? 2.6 : 1) * karmaBonus.stoneMult);
  const estCult = Math.floor((60 + floor * 35) * (isBoss ? 2.4 : 1));
  const nextBossFloor = Math.ceil(floor / 5) * 5;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0e0a1a] via-[#0a0a14] to-[#120a14] border border-rose-500/20 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-400" />
            <h3 className="text-base font-bold tracking-wider text-zinc-100">
              {tr(lang, '无尽妖塔', 'Endless Demon Tower')}
            </h3>
            {isBoss && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10px] font-semibold">
                {tr(lang, '首领层', 'BOSS FLOOR')}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {tr(
              lang,
              '层数越高妖魔越强。每 5 层镇守首领，击败可获稀有矿石与因果功德 +1。',
              'Monsters scale infinitely each floor. Every 5th floor spawns a Boss yielding rare ores and +1 Karma.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 font-sans tabular-nums">
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3.5 py-2 text-center">
            <div className="text-[10px] text-zinc-400">{tr(lang, '当前层数', 'Current Floor')}</div>
            <div className="text-lg font-bold text-rose-300">{floor}</div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-amber-400/20 px-3.5 py-2 text-center">
            <div className="text-[10px] text-zinc-400 flex items-center justify-center gap-1">
              <Crown className="w-3 h-3 text-amber-300" />
              {tr(lang, '最高纪录', 'Best')}
            </div>
            <div className="text-lg font-bold text-amber-300">{bestFloor}</div>
          </div>
        </div>
      </div>

      {/* Preview stats & rewards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
          <div className="text-[10px] text-zinc-400 flex items-center gap-1 mb-1">
            <Shield className="w-3 h-3 text-rose-400" />
            {tr(lang, '妖魔气血', 'Enemy HP')}
          </div>
          <div className="text-sm font-bold font-sans tabular-nums text-zinc-100">{estHp.toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
          <div className="text-[10px] text-zinc-400 flex items-center gap-1 mb-1">
            <Sword className="w-3 h-3 text-orange-400" />
            {tr(lang, '妖魔攻防', 'ATK / DEF')}
          </div>
          <div className="text-sm font-bold font-sans tabular-nums text-zinc-100">
            {estAtk} / {estDef}
          </div>
        </div>
        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
          <div className="text-[10px] text-zinc-400 mb-1">{tr(lang, '预计灵石', 'Stone Reward')}</div>
          <div className="text-sm font-bold font-sans tabular-nums text-amber-300">+{estStones.toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
          <div className="text-[10px] text-zinc-400 mb-1">{tr(lang, '预计修为', 'Cult Reward')}</div>
          <div className="text-sm font-bold font-sans tabular-nums text-[#c4b0ff]">+{estCult.toLocaleString()}</div>
        </div>
      </div>

      {/* Boss milestone progress */}
      <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 text-zinc-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>
            {isBoss
              ? tr(lang, '本层为首领试炼，胜利必得 +1 因果功德与稀有仙矿！', 'Boss trial ahead! Victory grants +1 Karma and rare ore!')
              : tr(
                  lang,
                  `距离下一位妖塔首领（第 ${nextBossFloor} 层）还差 ${nextBossFloor - floor} 层`,
                  `${nextBossFloor - floor} floor(s) until Boss on Floor ${nextBossFloor}`
                )}
          </span>
        </div>
        <span className="text-zinc-500 font-sans">
          {tr(lang, '不消耗探秘体力', 'No energy cost')}
        </span>
      </div>

      <button
        onClick={onChallenge}
        disabled={hasActiveBattle}
        className={`w-full py-3 rounded-xl text-xs font-bold tracking-[0.18em] flex items-center justify-center gap-2 transition ${
          hasActiveBattle
            ? 'bg-white/[0.05] text-zinc-500 border border-white/[0.06] cursor-not-allowed'
            : isBoss
            ? 'bg-gradient-to-r from-amber-600 via-rose-600 to-purple-600 hover:brightness-110 text-white shadow-lg shadow-rose-900/30'
            : 'bg-gradient-to-r from-rose-600 to-purple-700 hover:from-rose-500 hover:to-purple-600 text-white shadow-lg shadow-rose-900/25'
        }`}
      >
        <Sword className="w-4 h-4" />
        {hasActiveBattle
          ? tr(lang, '战斗进行中…', 'Battle in Progress…')
          : isBoss
          ? tr(lang, `挑战第 ${floor} 层首领`, `Challenge Floor ${floor} Boss`)
          : tr(lang, `登塔挑战第 ${floor} 层`, `Challenge Floor ${floor}`)}
      </button>
    </div>
  );
};
