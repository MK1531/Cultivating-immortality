import React from 'react';
import { motion } from 'motion/react';
import { X, RefreshCw, Sparkles } from 'lucide-react';
import { GameState } from '../types';
import { Lang, tr } from '../i18n';
import {
  SPIRITUAL_ROOTS,
  ROOT_REROLL_KARMA_COST,
  RootTier,
  getRootMeta,
  getRootTierOdds,
  rootTierLabel,
  rootTierBadgeClass,
} from '../data/roots';

interface RootDetailModalProps {
  lang: Lang;
  state: GameState;
  onRerollWithKarma: () => void;
  onClose: () => void;
}

const TIER_ORDER: RootTier[] = ['common', 'rare', 'epic', 'mythic'];

export const RootDetailModal: React.FC<RootDetailModalProps> = ({
  lang,
  state,
  onRerollWithKarma,
  onClose,
}) => {
  const current = getRootMeta(state.spiritualRoot);
  const reinc = state.reincarnations || 0;
  const odds = getRootTierOdds(reinc);
  const karma = state.karma || 0;
  const canReroll = karma >= ROOT_REROLL_KARMA_COST;

  const statItems = [
    { label: tr(lang, '修炼速度', 'Cult Speed'), value: `×${current.cultMult.toFixed(2)}` },
    { label: tr(lang, '攻击增幅', 'ATK Bonus'), value: `+${Math.round(current.atkPct * 100)}%` },
    { label: tr(lang, '防御增幅', 'DEF Bonus'), value: `+${Math.round(current.defPct * 100)}%` },
    { label: tr(lang, '气血增幅', 'HP Bonus'), value: `+${Math.round(current.hpPct * 100)}%` },
    { label: tr(lang, '破境概率', 'Breakthrough'), value: `+${Math.round(current.btBonus * 100)}%` },
    { label: tr(lang, '炼丹加持', 'Alchemy'), value: `+${Math.round(current.alchemyBonus * 100)}%` },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/55 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="root-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#f7f2e8] border border-[#c8bba3] shadow-[0_24px_70px_rgba(30,24,16,0.28)] overflow-hidden text-[#1f1c17]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ddd2be] bg-[#efe7d8] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#a63a2a] text-[#faf6ee] font-serif font-bold text-lg flex items-center justify-center shadow-sm">
              {current.sealChar}
            </div>
            <div>
              <h3 id="root-modal-title" className="text-sm sm:text-base font-bold font-serif tracking-wider text-[#1f1c17]">
                {tr(lang, '五行灵根 · 命格图鉴', 'Spiritual Roots · Compendium')}
              </h3>
              <p className="text-xs text-[#695e4e] font-sans tabular-nums">
                {tr(lang, `轮回 ${reinc} 世 · 功德 ${karma}`, `Reincarnations: ${reinc} · Karma: ${karma}`)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, '关闭', 'Close')}
            className="h-8 w-8 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 font-sans">
          {/* Active Root Highlight Card */}
          <div className="rounded-xl bg-[#fbf8f1] border border-[#cbb692] p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-[#a63a2a]/12 border border-[#a63a2a]/35 text-[#a63a2a] font-serif font-bold text-2xl flex items-center justify-center shrink-0">
                  {current.sealChar}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-bold font-serif text-[#1f1c17]">
                      {lang === 'en' ? current.nameEn : current.nameZh}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${rootTierBadgeClass(current.tier)}`}>
                      {rootTierLabel(lang, current.tier)}
                    </span>
                  </div>
                  <p className="text-xs text-[#64594a] mt-1 leading-relaxed">
                    {lang === 'en' ? current.descEn : current.descZh}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {statItems.map(item => (
                <div key={item.label} className="px-3 py-2 rounded-lg bg-[#f3ece0] border border-[#dfd4c0] flex items-center justify-between text-xs">
                  <span className="text-[#695e4e]">{item.label}</span>
                  <span className="font-bold text-[#2e6f5e] tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#e4dac8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-xs text-[#6e6252] flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#8f6b2e] shrink-0" />
                <span>
                  {tr(
                    lang,
                    '每次轮回转世均免费重随灵根；亦可用因果功德逆天洗灵。',
                    'Reincarnation rerolls your root for free; or spend Karma to reroll now.'
                  )}
                </span>
              </p>
              <button
                type="button"
                disabled={!canReroll}
                onClick={onRerollWithKarma}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
                  canReroll
                    ? 'bg-[#a63a2a] hover:bg-[#8d3022] text-[#faf6ee] cursor-pointer'
                    : 'bg-[#e6ddcd] text-[#8d816f] cursor-not-allowed'
                }`}
              >
                <RefreshCw size={13} />
                <span>
                  {tr(lang, `功德洗灵（${ROOT_REROLL_KARMA_COST} 功德）`, `Reroll (${ROOT_REROLL_KARMA_COST} Karma)`)}
                </span>
              </button>
            </div>
          </div>

          {/* Current Reincarnation Tier Odds */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#3f382e] tracking-wider">
                {tr(lang, '当前世数灵根觉醒概率', 'Current Roll Odds')}
              </span>
              <span className="text-[11px] text-[#786b59]">
                {tr(lang, '轮回越高，仙品/天灵概率越高', 'Higher reincarnations boost rare odds')}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TIER_ORDER.map(tier => (
                <div key={tier} className={`px-2.5 py-2 rounded-lg border text-center ${rootTierBadgeClass(tier)}`}>
                  <div className="text-[11px] font-medium truncate">{rootTierLabel(lang, tier)}</div>
                  <div className="text-sm font-bold tabular-nums mt-0.5">
                    {(odds[tier] * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Full 10-Root Compendium */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#3f382e] tracking-wider">
              {tr(lang, '五行灵根图鉴', 'All Spiritual Roots')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SPIRITUAL_ROOTS.map(root => {
                const isCurrent = root.id === current.id;
                return (
                  <div
                    key={root.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      isCurrent
                        ? 'border-[#a63a2a] bg-[#f1e5d3]'
                        : 'border-[#d8cbb4] bg-[#fbf8f1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded bg-[#a63a2a]/90 text-[#faf6ee] font-serif font-bold text-xs flex items-center justify-center shrink-0">
                          {root.sealChar}
                        </span>
                        <span className="text-xs font-bold text-[#1f1c17] truncate">
                          {lang === 'en' ? root.nameEn : root.nameZh}
                        </span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${rootTierBadgeClass(root.tier)}`}>
                        {isCurrent ? tr(lang, '当前', 'Active') : rootTierLabel(lang, root.tier)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-[#5c5143] tabular-nums">
                      <span>{tr(lang, '修炼', 'Cult')} ×{root.cultMult.toFixed(2)}</span>
                      {root.atkPct > 0 && <span>{tr(lang, '攻', 'ATK')} +{Math.round(root.atkPct * 100)}%</span>}
                      {root.defPct > 0 && <span>{tr(lang, '防', 'DEF')} +{Math.round(root.defPct * 100)}%</span>}
                      {root.hpPct > 0 && <span>{tr(lang, '血', 'HP')} +{Math.round(root.hpPct * 100)}%</span>}
                      {root.btBonus > 0 && <span>{tr(lang, '破境', 'BT')} +{Math.round(root.btBonus * 100)}%</span>}
                      {root.alchemyBonus > 0 && <span>{tr(lang, '丹', 'Alch')} +{Math.round(root.alchemyBonus * 100)}%</span>}
                    </div>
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
