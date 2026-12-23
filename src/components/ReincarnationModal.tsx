import React from 'react';
import { motion } from 'motion/react';
import { RefreshCw, X, Lock, Sparkles } from 'lucide-react';
import { GameState, KARMA_PERKS, REALMS } from '../types';
import { Lang, tr, KARMA_PERK_EN, realmLabel } from '../i18n';
import { calcReincarnationKarma } from '../game/stats';
import { getRootMeta, rootTierLabel } from '../data/roots';
import { STORY_ENDINGS, calcEndingCodexBonus } from '../game/story';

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
  const root = getRootMeta(state.spiritualRoot);
  const unlockedEndingIds: string[] = Array.from(new Set<string>(state.unlockedEndings || []));
  const codexBonus = calcEndingCodexBonus(unlockedEndingIds);
  const totalEndings = Object.keys(STORY_ENDINGS).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1812]/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-[#f7f2e8] border border-[#c8bba3] shadow-[0_24px_70px_rgba(30,24,16,0.28)] overflow-hidden text-[#1f1c17]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ddd2be] bg-[#efe7d8] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#a63a2a] text-[#faf6ee] flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-wider text-[#1f1c17] font-serif">
                {tr(lang, '轮回转世 · 因果功德', 'Reincarnation · Karma Perks')}
              </h3>
              <p className="text-xs text-[#685d4d] font-sans tabular-nums">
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
            className="p-1.5 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] transition cursor-pointer"
            aria-label={tr(lang, '关闭', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto font-sans">
          {/* Current Spiritual Root */}
          <div className="rounded-xl bg-[#fbf8f1] border border-[#d4c6ae] p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#a63a2a]/12 border border-[#a63a2a]/30 text-[#a63a2a] font-serif font-bold text-lg flex items-center justify-center shrink-0">
              {root.sealChar}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[#1f1c17]">
                  {lang === 'en' ? root.nameEn : root.nameZh}
                </span>
                <span className="text-[11px] text-[#8f6b2e]">
                  · {rootTierLabel(lang, root.tier)}
                </span>
              </div>
              <p className="text-[11px] text-[#64594a] mt-0.5 leading-snug">
                {tr(
                  lang,
                  `当前修炼 ×${root.cultMult.toFixed(2)} · 破境 +${Math.round(root.btBonus * 100)}%。转世时将免费重随灵根，轮回世数越高极品概率越高！`,
                  `Cultivation ×${root.cultMult.toFixed(2)} · BT +${Math.round(root.btBonus * 100)}%. Reincarnating freely rerolls your root with better mythic odds!`
                )}
              </p>
            </div>
          </div>

          {/* Prestige summary card */}
          <div className="rounded-xl bg-[#fbf8f1] border border-[#cbb692] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#8f6b2e] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {tr(lang, '本世结算功德', 'Karma Earned on Reset')}
                </div>
                <p className="text-xs text-[#64594a] mt-1 leading-relaxed">
                  {tr(
                    lang,
                    '重置境界、灵石、背包装备与宗门进度；保留成就、渡劫神兵、最高妖塔层数、结局图录加成、因果功德与永久天赋，并免费重随五行灵根。',
                    'Resets realm, stones, gear, and sect progress. Keeps achievements, tribulation weapons, best tower floor, Ending Codex bonuses, karma, perks, and freely rerolls your spiritual root.'
                  )}
                </p>
                {unlockedEndingIds.length > 0 && (
                  <p className="text-[11px] font-semibold text-[#2e6f5e] mt-1.5 tabular-nums">
                    {tr(
                      lang,
                      `结局图录 (${unlockedEndingIds.length}/${totalEndings})：修炼+${Math.round(codexBonus.cultPct * 100)}% · 攻+${Math.round(codexBonus.atkPct * 100)}% · 防+${Math.round(codexBonus.defPct * 100)}% · 血+${Math.round(codexBonus.hpPct * 100)}% · 转世功德+${codexBonus.karmaFlat}`,
                      `Ending Codex (${unlockedEndingIds.length}/${totalEndings}): Cult+${Math.round(codexBonus.cultPct * 100)}% · ATK+${Math.round(codexBonus.atkPct * 100)}% · DEF+${Math.round(codexBonus.defPct * 100)}% · HP+${Math.round(codexBonus.hpPct * 100)}% · Karma+${codexBonus.karmaFlat}`
                    )}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="text-2xl font-bold tabular-nums text-[#a63a2a]">
                  +{canReincarnate ? karmaReward : 0}
                </div>
                <div className="text-[11px] text-[#706350]">{tr(lang, '功德点', 'Karma')}</div>
              </div>
            </div>

            <button
              onClick={onReincarnate}
              disabled={!canReincarnate}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition ${
                canReincarnate
                  ? 'bg-[#a63a2a] hover:bg-[#8f3022] text-[#faf6ee] cursor-pointer shadow-sm'
                  : 'bg-[#e6ddcd] text-[#8b7f6d] cursor-not-allowed'
              }`}
            >
              {canReincarnate ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  {tr(lang, `兵解轮回 · 重随灵根（获 +${karmaReward} 功德）`, `Reincarnate & Reroll Root (+${karmaReward})`)}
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
            <div className="text-xs font-semibold tracking-wider text-[#3b342b]">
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
                    className="rounded-xl bg-[#fbf8f1] border border-[#d6c9b3] p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{perk.icon}</span>
                        <div>
                          <div className="text-xs font-semibold text-[#1f1c17]">{meta.name}</div>
                          <div className="text-[11px] text-[#64594a] mt-0.5">{meta.desc}</div>
                        </div>
                      </div>
                      <span className="text-[11px] tabular-nums text-[#8f6b2e] font-semibold shrink-0">
                        {lv}/{perk.maxLv}
                      </span>
                    </div>
                    <button
                      onClick={() => onBuyPerk(perk.id)}
                      disabled={!canAfford}
                      className={`w-full py-1.5 rounded-lg text-xs font-semibold transition ${
                        isMax
                          ? 'bg-[#e2ede6] text-[#2e6f5e] cursor-default'
                          : canAfford
                          ? 'bg-[#8f6b2e] hover:bg-[#775824] text-[#faf6ee] cursor-pointer'
                          : 'bg-[#e7decb] text-[#8d816f] cursor-not-allowed'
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
