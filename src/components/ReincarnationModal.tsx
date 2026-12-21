import React from 'react';
import { motion } from 'motion/react';
import { RefreshCw, X, Lock, Sparkles } from 'lucide-react';
import { GameState, KARMA_PERKS, REALMS } from '../types';
import { Lang, tr, KARMA_PERK_EN, realmLabel } from '../i18n';
import { calcReincarnationKarma } from '../game/stats';

interface ReincarnationModalProps {
  lang: Lang;
  state: GameState;
  onClose: () => void;
  onReincarnate: () => void;
  onBuyPerk: (perkId: string) => void;
}

export const ReincarnationModal: React.FC<ReincarnationModalProps> = ({
  lang,
  state,
  onClose,
  onReincarnate,
  onBuyPerk,
}) => {
  const canReincarnate = state.realm >= 18;
  const karmaReward = calcReincarnationKarma(state);
  const currentKarma = state.karma || 0;
  const reincCount = state.reincarnations || 0;
  const reqRealmName = realmLabel(lang, 18, REALMS[18]?.name || '合体');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.22 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-[#0a0a14] border border-amber-400/25 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] bg-gradient-to-r from-amber-950/35 via-purple-950/20 to-transparent shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wider text-zinc-100">
                {tr(lang, '轮回转世 · 因果功德', 'Reincarnation · Karma Perks')}
              </h3>
              <p className="text-[11px] text-zinc-400 font-sans tabular-nums">
                {tr(
                  lang,
                  `已轮回 ${reincCount} 世 · 持有功德 ${currentKarma}`,
                  `Reincarnations: ${reincCount} · Karma: ${currentKarma}`
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition"
            aria-label={tr(lang, '关闭', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Prestige summary card */}
          <div className="rounded-xl bg-white/[0.025] border border-amber-400/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {tr(lang, '本世结算功德', 'Karma Earned on Reset')}
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                  {tr(
                    lang,
                    '重置境界、灵石、背包装备与宗门进度；保留成就、渡劫神兵、最高妖塔层数、因果功德与永久天赋。',
                    'Resets realm, stones, gear, and sect progress. Keeps achievements, tribulation weapons, best tower floor, karma, and permanent perks.'
                  )}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-2xl font-bold font-sans tabular-nums text-amber-300">
                  +{canReincarnate ? karmaReward : 0}
                </div>
                <div className="text-[10px] text-zinc-500">{tr(lang, '功德点', 'Karma')}</div>
              </div>
            </div>

            <button
              onClick={onReincarnate}
              disabled={!canReincarnate}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition ${
                canReincarnate
                  ? 'bg-gradient-to-r from-amber-600 to-purple-600 hover:from-amber-500 hover:to-purple-500 text-white shadow-lg shadow-amber-900/20'
                  : 'bg-white/[0.04] text-zinc-500 border border-white/[0.06] cursor-not-allowed'
              }`}
            >
              {canReincarnate ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  {tr(lang, `兵解轮回（获 +${karmaReward} 功德）`, `Reincarnate (+${karmaReward} Karma)`)}
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  {tr(lang, `需达【${reqRealmName}】方可轮回`, `Requires ${reqRealmName} to unlock`)}
                </>
              )}
            </button>
          </div>

          {/* Permanent Karma Perks */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold tracking-wider text-zinc-300">
              {tr(lang, '永久因果天赋', 'Permanent Karma Perks')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {KARMA_PERKS.map(perk => {
                const lv = state.karmaPerks?.[perk.id] || 0;
                const isMax = lv >= perk.maxLv;
                const cost = perk.baseCost + lv * perk.costStep;
                const canAfford = currentKarma >= cost && !isMax;
                const meta = lang === 'en' ? KARMA_PERK_EN[perk.id] || perk : perk;
                return (
                  <div
                    key={perk.id}
                    className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{perk.icon}</span>
                        <div>
                          <div className="text-xs font-semibold text-zinc-100">{meta.name}</div>
                          <div className="text-[11px] text-zinc-400 mt-0.5">{meta.desc}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-sans tabular-nums px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-400/20 shrink-0">
                        {lv}/{perk.maxLv}
                      </span>
                    </div>
                    <button
                      onClick={() => onBuyPerk(perk.id)}
                      disabled={!canAfford}
                      className={`w-full py-1.5 rounded-lg text-[11px] font-semibold transition ${
                        isMax
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-400/20 cursor-default'
                          : canAfford
                          ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30'
                          : 'bg-white/[0.03] text-zinc-500 border border-white/[0.06] cursor-not-allowed'
                      }`}
                    >
                      {isMax
                        ? tr(lang, '已圆满', 'Maxed')
                        : tr(lang, `参悟（${cost} 功德）`, `Upgrade (${cost} Karma)`)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
