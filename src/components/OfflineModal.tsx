import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { Lang, tr } from '../i18n';
import { OfflineGainsResult } from '../game/stats';
import { formatDurationHuman } from '../utils/format';

interface OfflineModalProps {
  lang: Lang;
  gains: OfflineGainsResult;
  onClose: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({ lang, gains, onClose }) => {
  const wasCapped = gains.elapsedMs > gains.cappedMs;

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
        className="w-full max-w-md rounded-2xl bg-[#0a0a14] border border-purple-400/25 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] bg-gradient-to-r from-purple-950/40 via-indigo-950/25 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-400/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#c4b0ff]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wider text-zinc-100">
                {tr(lang, '离尘归来 · 自动结算', 'Welcome Back · Offline Gains')}
              </h3>
              <p className="text-[11px] text-zinc-400">
                {tr(
                  lang,
                  `离开 ${formatDurationHuman(gains.elapsedMs, lang)}${wasCapped ? '（最多计 12 小时）' : ''}`,
                  `Away ${formatDurationHuman(gains.elapsedMs, lang)}${wasCapped ? ' (capped at 12h)' : ''}`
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

        <div className="p-5 space-y-4">
          <p className="text-xs text-zinc-300 leading-relaxed">
            {tr(
              lang,
              '道友离尘期间，洞府聚灵阵仍默默运转，所得修为与资材已自动入账。',
              'While you were away, your cave arrays kept gathering qi. All rewards have been claimed automatically.'
            )}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-white/[0.03] border border-purple-400/20 p-3 text-center">
              <div className="text-[10px] text-zinc-400 mb-1">{tr(lang, '修为', 'Cultivation')}</div>
              <div className="text-base font-bold font-sans tabular-nums text-[#c4b0ff]">
                +{gains.cult.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-amber-400/20 p-3 text-center">
              <div className="text-[10px] text-zinc-400 mb-1">{tr(lang, '灵石', 'Spirit Stones')}</div>
              <div className="text-base font-bold font-sans tabular-nums text-amber-300">
                +{gains.stones.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-emerald-400/20 p-3 text-center">
              <div className="text-[10px] text-zinc-400 mb-1">{tr(lang, '灵草', 'Herbs')}</div>
              <div className="text-base font-bold font-sans tabular-nums text-emerald-300">
                +{gains.herbs}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c5cf6] to-[#5b3fd9] hover:from-[#8d70ff] hover:to-[#6c52e8] text-white text-xs font-semibold tracking-widest transition shadow-lg shadow-purple-900/30"
          >
            {tr(lang, '收入囊中', 'Continue Cultivating')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
