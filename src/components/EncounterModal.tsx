import React from 'react';
import { motion } from 'motion/react';
import { EncounterEvent, EncounterChoice } from '../data/encounters';
import { Lang, tr } from '../i18n';

interface EncounterModalProps {
  lang: Lang;
  event: EncounterEvent;
  stones: number;
  onChoose: (choice: EncounterChoice) => void;
  onClose: () => void;
}

export const EncounterModal: React.FC<EncounterModalProps> = ({
  lang,
  event,
  stones,
  onChoose,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/55 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md rounded-2xl bg-[#f7f2e8] border border-[#c8bba3] shadow-[0_24px_70px_rgba(30,24,16,0.28)] overflow-hidden text-[#1f1c17]"
      >
        {/* Vermilion seal header */}
        <div className="px-6 py-4 border-b border-[#ddd2be] bg-[#efe7d8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#a63a2a] text-[#f9f4ea] flex items-center justify-center text-base font-bold font-serif shrink-0 shadow-sm">
              {event.seal}
            </div>
            <div>
              <div className="text-[11px] text-[#7a6d5a] font-sans tracking-wider">
                {tr(lang, '秘境奇遇', 'Realm Encounter')}
              </div>
              <h3 className="text-base font-bold text-[#1f1c17] tracking-wider font-serif">
                {lang === 'en' ? event.titleEn : event.titleZh}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[#695e4e] hover:text-[#1f1c17] font-sans cursor-pointer px-2 py-1 rounded-lg hover:bg-[#e4dac8] transition-colors"
          >
            {tr(lang, '离开', 'Skip')}
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-[#352f27] leading-relaxed font-serif">
            {lang === 'en' ? event.descEn : event.descZh}
          </p>

          <div className="space-y-2.5 font-sans">
            {event.choices.map(choice => {
              const cannotAfford = Boolean(choice.costStones && stones < choice.costStones);
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={cannotAfford}
                  onClick={() => onChoose(choice)}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    cannotAfford
                      ? 'border-[#d8cebb] bg-[#eee7d9]/60 text-[#968a77] cursor-not-allowed'
                      : 'border-[#c8b99e] bg-[#fbf8f1] hover:border-[#a63a2a] hover:bg-[#f2e8d7] text-[#1f1c17]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                      {lang === 'en' ? choice.labelEn : choice.labelZh}
                    </span>
                    {choice.costStones && (
                      <span className={`text-xs tabular-nums ${cannotAfford ? 'text-[#9e473a]' : 'text-[#8f6b2e] font-medium'}`}>
                        -{choice.costStones} {tr(lang, '灵石', 'Stones')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#655a4b] mt-1">
                    {lang === 'en' ? choice.hintEn : choice.hintZh}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
