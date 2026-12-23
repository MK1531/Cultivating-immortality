import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { EncounterEvent, EncounterChoice, EncounterChoiceOutcome } from '../data/encounters';
import { ITEMS } from '../types';
import { Lang, tr, itemName } from '../i18n';

interface EncounterModalProps {
  lang: Lang;
  event: EncounterEvent;
  outcome: EncounterChoiceOutcome | null;
  stones: number;
  onChoose: (choice: EncounterChoice) => void;
  onContinue: () => void;
  onClose: () => void;
}

const getTagStyle = (tag?: string) => {
  if (!tag) return 'border-[#cfc0a7] bg-[#ebe2d2] text-[#5c5143]';
  if (tag === '分支' || tag === 'Chain') return 'border-[#a63a2a]/40 bg-[#a63a2a]/10 text-[#8e281a]';
  if (tag === '险中求' || tag === 'Risk' || tag === '搏运' || tag === 'Bet') return 'border-[#8f6b2e]/45 bg-[#8f6b2e]/12 text-[#735219]';
  if (tag === '道缘' || tag === 'Dao' || tag === '灵根' || tag === 'Root' || tag === '善缘' || tag === 'Karma') return 'border-[#4a3560]/35 bg-[#4a3560]/10 text-[#4a3261]';
  return 'border-[#2e6f5e]/40 bg-[#2e6f5e]/10 text-[#225849]';
};

const getOutcomeBannerClass = (tone: EncounterChoiceOutcome['tone']) => {
  if (tone === 'gold') return 'border-[#8f6b2e]/40 bg-[#f6ecd9] text-[#6d4f1a]';
  if (tone === 'danger') return 'border-[#a63a2a]/35 bg-[#f7e7e3] text-[#8d2c1e]';
  if (tone === 'dao') return 'border-[#4a3560]/35 bg-[#efe8f3] text-[#452e59]';
  return 'border-[#2e6f5e]/35 bg-[#e5f0eb] text-[#225647]';
};

export const EncounterModal: React.FC<EncounterModalProps> = ({
  lang,
  event,
  outcome,
  stones,
  onChoose,
  onContinue,
  onClose,
}) => {
  const chips: { label: string; positive: boolean }[] = [];
  if (outcome) {
    if (outcome.stones && outcome.stones !== 0) {
      chips.push({
        label: `${tr(lang, '灵石', 'Stones')} ${outcome.stones > 0 ? `+${outcome.stones}` : outcome.stones}`,
        positive: outcome.stones > 0,
      });
    }
    if (outcome.cult && outcome.cult > 0) {
      chips.push({ label: `${tr(lang, '修为', 'Cult')} +${outcome.cult}`, positive: true });
    }
    if (outcome.hpDelta && outcome.hpDelta !== 0) {
      chips.push({
        label: outcome.hpDelta >= 9999
          ? tr(lang, '气血回满', 'Full HP')
          : `${tr(lang, '气血', 'HP')} ${outcome.hpDelta > 0 ? `+${outcome.hpDelta}` : outcome.hpDelta}`,
        positive: outcome.hpDelta > 0,
      });
    }
    if (outcome.wit) chips.push({ label: `${tr(lang, '悟性', 'Wit')} +${outcome.wit}`, positive: true });
    if (outcome.bone) chips.push({ label: `${tr(lang, '根骨', 'Bone')} +${outcome.bone}`, positive: true });
    if (outcome.luck) chips.push({ label: `${tr(lang, '气运', 'Luck')} +${outcome.luck}`, positive: true });
    (outcome.items || []).forEach(it => {
      const def = ITEMS.find(x => x.id === it.id);
      const name = def ? itemName(lang, def.id, def.name) : it.id;
      chips.push({ label: `${name} ×${it.qty}`, positive: true });
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/55 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="encounter-modal-title"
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
              <div className="flex items-center gap-2 text-[11px] text-[#7a6d5a] font-sans tracking-wider">
                <span>{tr(lang, '秘境奇遇', 'Realm Encounter')}</span>
                {event.stage && event.stage >= 2 && (
                  <span className="px-1.5 py-0.5 rounded border border-[#a63a2a]/35 bg-[#a63a2a]/10 text-[#8e281a] font-semibold">
                    {tr(lang, '二段分支', 'Stage 2')}
                  </span>
                )}
              </div>
              <h3 id="encounter-modal-title" className="text-base font-bold text-[#1f1c17] tracking-wider font-serif">
                {lang === 'en' ? event.titleEn : event.titleZh}
              </h3>
            </div>
          </div>
          {!outcome && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-[#695e4e] hover:text-[#1f1c17] font-sans cursor-pointer px-2 py-1 rounded-lg hover:bg-[#e4dac8] transition-colors"
            >
              {tr(lang, '离开', 'Skip')}
            </button>
          )}
        </div>

        <div className="p-6 space-y-4">
          {!outcome ? (
            <>
              <p className="text-sm text-[#352f27] leading-relaxed font-serif">
                {lang === 'en' ? event.descEn : event.descZh}
              </p>

              <div className="space-y-2.5 font-sans">
                {event.choices.map(choice => {
                  const cannotAfford = Boolean(choice.costStones && stones < choice.costStones);
                  const tag = lang === 'en' ? choice.tagEn : choice.tagZh;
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
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-semibold truncate">
                            {lang === 'en' ? choice.labelEn : choice.labelZh}
                          </span>
                          {tag && (
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${getTagStyle(tag)}`}>
                              {tag}
                            </span>
                          )}
                        </div>
                        {choice.costStones && (
                          <span className={`text-xs tabular-nums shrink-0 ${cannotAfford ? 'text-[#9e473a]' : 'text-[#8f6b2e] font-medium'}`}>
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
            </>
          ) : (
            <div className="space-y-4 font-sans">
              <div className={`p-4 rounded-xl border text-sm font-serif leading-relaxed ${getOutcomeBannerClass(outcome.tone)}`}>
                {lang === 'en' ? outcome.logEn : outcome.logZh}
              </div>

              {chips.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {chips.map((c, idx) => (
                    <span
                      key={`${c.label}_${idx}`}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold tabular-nums ${
                        c.positive
                          ? 'border-[#2e6f5e]/35 bg-[#e6f0eb] text-[#1f5646]'
                          : 'border-[#a63a2a]/35 bg-[#f7e7e3] text-[#8d2c1e]'
                      }`}
                    >
                      {c.label}
                    </span>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={onContinue}
                className="w-full h-10 rounded-xl bg-[#a63a2a] hover:bg-[#8d3022] text-[#faf6ee] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>
                  {outcome.nextEvent
                    ? tr(lang, `继续深入 · ${outcome.nextEvent.titleZh}`, `Continue · ${outcome.nextEvent.titleEn}`)
                    : tr(lang, '收起并继续历练', 'Continue Exploring')}
                </span>
                {outcome.nextEvent && <ArrowRight size={14} />}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
