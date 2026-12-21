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
    <div className="rounded-2xl bg-[#fbf8f1] border border-[#c9b798] p-5 space-y-5 text-[#1f1c17]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#a63a2a]" />
            <h3 className="text-base font-bold tracking-wider text-[#1f1c17] font-serif">
              {tr(lang, '无尽妖塔', 'Endless Demon Tower')}
            </h3>
            {isBoss && (
              <span className="text-xs font-semibold text-[#a63a2a]">
                · {tr(lang, '首领层', 'Boss Floor')}
              </span>
            )}
          </div>
          <p className="text-xs text-[#615647] mt-1 font-sans">
            {tr(
              lang,
              '层数越高妖魔越强。每 5 层镇守首领，击败可获稀有矿石与因果功德 +1。',
              'Monsters scale infinitely each floor. Every 5th floor spawns a Boss yielding rare ores and +1 Karma.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 font-sans tabular-nums">
          <div className="rounded-xl bg-[#f3ece0] border border-[#d6c9b3] px-3.5 py-2 text-center">
            <div className="text-[11px] text-[#6a5e4d]">{tr(lang, '当前层数', 'Current')}</div>
            <div className="text-lg font-bold text-[#a63a2a]">{floor}</div>
          </div>
          <div className="rounded-xl bg-[#f3ece0] border border-[#cbb692] px-3.5 py-2 text-center">
            <div className="text-[11px] text-[#6a5e4d] flex items-center justify-center gap-1">
              <Crown className="w-3 h-3 text-[#8f6b2e]" />
              {tr(lang, '最高纪录', 'Best')}
            </div>
            <div className="text-lg font-bold text-[#8f6b2e]">{bestFloor}</div>
          </div>
        </div>
      </div>

      {/* Preview stats & rewards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-sans">
        <div className="rounded-xl bg-[#f4efe4] border border-[#ddd2be] p-3">
          <div className="text-[11px] text-[#6a5e4d] flex items-center gap-1 mb-1">
            <Shield className="w-3 h-3 text-[#a63a2a]" />
            {tr(lang, '妖魔气血', 'Enemy HP')}
          </div>
          <div className="text-sm font-bold tabular-nums text-[#1f1c17]">{estHp.toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-[#f4efe4] border border-[#ddd2be] p-3">
          <div className="text-[11px] text-[#6a5e4d] flex items-center gap-1 mb-1">
            <Sword className="w-3 h-3 text-[#8f6b2e]" />
            {tr(lang, '妖魔攻防', 'ATK / DEF')}
          </div>
          <div className="text-sm font-bold tabular-nums text-[#1f1c17]">
            {estAtk} / {estDef}
          </div>
        </div>
        <div className="rounded-xl bg-[#f4efe4] border border-[#ddd2be] p-3">
          <div className="text-[11px] text-[#6a5e4d] mb-1">{tr(lang, '预计灵石', 'Stone Reward')}</div>
          <div className="text-sm font-bold tabular-nums text-[#8f6b2e]">+{estStones.toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-[#f4efe4] border border-[#ddd2be] p-3">
          <div className="text-[11px] text-[#6a5e4d] mb-1">{tr(lang, '预计修为', 'Cult Reward')}</div>
          <div className="text-sm font-bold tabular-nums text-[#2e6f5e]">+{estCult.toLocaleString()}</div>
        </div>
      </div>

      {/* Boss milestone progress */}
      <div className="rounded-xl bg-[#efe7d8] border border-[#d6c9b3] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
        <div className="flex items-center gap-2 text-[#3a3329]">
          <Sparkles className="w-3.5 h-3.5 text-[#8f6b2e]" />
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
        <span className="text-[#6e6150]">
          {tr(lang, '不消耗探秘体力', 'No energy cost')}
        </span>
      </div>

      <button
        onClick={onChallenge}
        disabled={hasActiveBattle}
        className={`w-full py-3 rounded-xl text-xs font-bold tracking-[0.18em] flex items-center justify-center gap-2 transition font-sans ${
          hasActiveBattle
            ? 'bg-[#e3dac9] text-[#8d816f] cursor-not-allowed'
            : 'bg-[#a63a2a] hover:bg-[#8d3022] text-[#faf6ee] cursor-pointer shadow-sm'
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
