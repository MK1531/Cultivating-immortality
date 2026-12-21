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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1812]/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#f7f2e8] border border-[#c8bba3] shadow-[0_24px_70px_rgba(30,24,16,0.28)] overflow-hidden text-[#1f1c17]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ddd2be] bg-[#efe7d8]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2e6f5e] text-[#faf6ee] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-wider text-[#1f1c17] font-serif">
                {tr(lang, '离尘归来 · 自动结算', 'Welcome Back · Offline Gains')}
              </h3>
              <p className="text-xs text-[#695e4e] font-sans">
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
            className="p-1.5 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] transition cursor-pointer"
            aria-label={tr(lang, '关闭', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 font-sans">
          <p className="text-xs text-[#4d4438] leading-relaxed">
            {tr(
              lang,
              '道友离尘期间，洞府聚灵阵仍默默运转，所得修为与资材已自动入账。',
              'While you were away, your cave arrays kept gathering qi. All rewards have been claimed automatically.'
            )}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#fbf8f1] border border-[#d6c9b3] p-3 text-center">
              <div className="text-[11px] text-[#6a5e4d] mb-1">{tr(lang, '修为', 'Cultivation')}</div>
              <div className="text-base font-bold tabular-nums text-[#a63a2a]">
                +{gains.cult.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#fbf8f1] border border-[#d6c9b3] p-3 text-center">
              <div className="text-[11px] text-[#6a5e4d] mb-1">{tr(lang, '灵石', 'Spirit Stones')}</div>
              <div className="text-base font-bold tabular-nums text-[#8f6b2e]">
                +{gains.stones.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#fbf8f1] border border-[#d6c9b3] p-3 text-center">
              <div className="text-[11px] text-[#6a5e4d] mb-1">{tr(lang, '灵草', 'Herbs')}</div>
              <div className="text-base font-bold tabular-nums text-[#2e6f5e]">
                +{gains.herbs}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#2e6f5e] hover:bg-[#24594b] text-[#faf6ee] text-xs font-semibold tracking-widest transition cursor-pointer"
          >
            {tr(lang, '收入囊中', 'Continue Cultivating')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
