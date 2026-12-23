import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ACHIEVEMENTS, GameState } from '../types';
import { ACHIEVEMENT_EN, Lang, tr } from '../i18n';

interface AchievementsTabProps {
  lang: Lang;
  state: GameState;
  achievePage: number;
  onChangePage: (fn: (p: number) => number) => void;
  onClaimOne: (id: string, reward: number) => void;
  onClaimAll: (items: { id: string; reward: number }[]) => void;
}

export const AchievementsTab: React.FC<AchievementsTabProps> = ({
  lang,
  state: S,
  achievePage,
  onChangePage,
  onClaimOne,
  onClaimAll,
}) => {
  const achievePageSize = 5;
  const totalAchievePages = Math.max(1, Math.ceil(ACHIEVEMENTS.length / achievePageSize));
  const safeAchievePage = Math.min(achievePage, totalAchievePages - 1);
  const claimed = S.claimedAchievements || [];

  const isAchDone = (id: string) => {
    if (S.achieved.includes(id)) return true;
    if (id === 'first_break' && S.realm >= 1) return true;
    if (id === 'foundation' && S.realm >= 6) return true;
    if (id === 'golden' && S.realm >= 10) return true;
    if (id === 'battle_10' && S.battleWins >= 10) return true;
    if (id === 'battle_50' && S.battleWins >= 50) return true;
    if (id === 'rich' && S.stones >= 3000) return true;
    if (id === 'sect_join' && S.sect !== null) return true;
    if (id === 'sect_rank' && S.sectRank >= 2) return true;
    if (id === 'alchemy_10' && S.totalAlchemy >= 10) return true;
    if (id === 'alchemy_50' && S.totalAlchemy >= 50) return true;
    if (id === 'artifact_5' && (S.totalForged || 0) >= 5) return true;
    if (id === 'artifact_20' && (S.totalForged || 0) >= 20) return true;
    if (id === 'zone_master' && S.zonesCleared >= 4) return true;
    if (id === 'explorer' && S.zonesCleared >= 1) return true;
    if (id === 'dao_init' && S.daoComprehend >= 3) return true;
    if (id === 'seclude_10' && S.totalSeclude >= 10) return true;
    if (id === 'legendary' && S.realm >= 16) return true;
    if (id === 'immortal' && S.realm >= 21) return true;
    return false;
  };

  const claimable = ACHIEVEMENTS.filter(a => isAchDone(a.id) && !claimed.includes(a.id)).map(a => ({
    id: a.id,
    reward: a.reward,
  }));
  const claimableTotal = claimable.reduce((s, x) => s + x.reward, 0);

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-4">
      <div className="p-3 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-wrap items-center justify-between gap-2 font-sans">
        <div className="text-xs text-[#574d3f] tabular-nums">
          {tr(
            lang,
            `已达成 ${ACHIEVEMENTS.filter(a => isAchDone(a.id)).length}/${ACHIEVEMENTS.length} · 已领取 ${claimed.length}`,
            `Unlocked ${ACHIEVEMENTS.filter(a => isAchDone(a.id)).length}/${ACHIEVEMENTS.length} · Claimed ${claimed.length}`
          )}
        </div>
        <button
          type="button"
          disabled={claimable.length === 0}
          onClick={() => onClaimAll(claimable)}
          className={`h-8 px-3.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors tabular-nums ${
            claimable.length > 0
              ? 'border-amber-400/55 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
              : 'border-[#d8ccb7] text-[#7d705e] cursor-not-allowed'
          }`}
        >
          {claimable.length > 0
            ? tr(lang, `一键领取 (${claimable.length}项 · +${claimableTotal})`, `Claim All (${claimable.length} · +${claimableTotal})`)
            : tr(lang, '暂无可领奖励', 'Nothing to claim')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
        {ACHIEVEMENTS.map((ach, idx) => {
          const done = isAchDone(ach.id);
          const isClaimed = claimed.includes(ach.id);
          const inMobilePage = idx >= safeAchievePage * achievePageSize && idx < (safeAchievePage + 1) * achievePageSize;
          const achEn = ACHIEVEMENT_EN[ach.id];

          return (
            <div
              key={ach.id}
              className={`${inMobilePage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl items-center justify-between gap-3 ${
                done
                  ? isClaimed
                    ? 'border-emerald-400/25 bg-emerald-500/[0.03] text-[#26211b]'
                    : 'border-amber-400/45 bg-[#8f6b2e]/[0.08] text-[#5e4315]'
                  : 'border-[#ded3bf] opacity-45 text-[#6b5f4f]'
              }`}
            >
              <div className="flex items-center gap-3 lg:gap-3.5 min-w-0">
                <span className="text-lg lg:text-xl shrink-0">{ach.icon}</span>
                <div className="min-w-0">
                  <p className="text-[13px] lg:text-sm font-bold truncate">
                    {lang === 'en' && achEn ? achEn.name : ach.name}
                  </p>
                  <p className="text-[11px] lg:text-xs font-sans mt-0.5 truncate">
                    {lang === 'en' && achEn ? achEn.desc : ach.desc}
                  </p>
                </div>
              </div>
              {done ? (
                isClaimed ? (
                  <span className="text-[11px] text-[#24614f]/80 font-sans shrink-0 tabular-nums">
                    {tr(lang, '已领取', 'Claimed')}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onClaimOne(ach.id, ach.reward)}
                    className="h-7 px-3 rounded-lg border border-amber-400/55 bg-[#8f6b2e]/16 hover:bg-amber-500/30 text-[#6e4f19] text-xs font-sans font-medium shrink-0 cursor-pointer tabular-nums"
                  >
                    {tr(lang, `领取 +${ach.reward}`, `Claim +${ach.reward}`)}
                  </button>
                )
              ) : (
                <span className="text-[11px] font-sans shrink-0 tabular-nums text-[#6b5f4f]">
                  +{ach.reward}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {totalAchievePages > 1 && (
        <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
          <button
            type="button"
            disabled={safeAchievePage === 0}
            onClick={() => onChangePage(p => Math.max(0, p - 1))}
            className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
          >
            <ChevronLeft size={14} />
            <span>{tr(lang, '上一页', 'Prev')}</span>
          </button>
          <span className="text-[#6b5f4f] tabular-nums">
            {safeAchievePage + 1} / {totalAchievePages}
          </span>
          <button
            type="button"
            disabled={safeAchievePage >= totalAchievePages - 1}
            onClick={() => onChangePage(p => Math.min(totalAchievePages - 1, p + 1))}
            className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
          >
            <span>{tr(lang, '下一页', 'Next')}</span>
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
