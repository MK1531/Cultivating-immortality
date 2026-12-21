import React from 'react';
import { GameState, ITEMS, SECT_SHOP_ITEMS } from '../types';
import { Lang, tr, SECT_RANK_EN, itemName, itemDesc } from '../i18n';
import { getItemDisplayMeta } from '../utils/format';

interface SectShopModalProps {
  lang: Lang;
  state: GameState;
  onBuySectItem: (item: typeof SECT_SHOP_ITEMS[number], rankLocked: boolean, rankLabel: string) => void;
  onClose: () => void;
}

export const SectShopModal: React.FC<SectShopModalProps> = ({
  lang,
  state,
  onBuySectItem,
  onClose,
}) => {
  const rankNamesZh = ['外门弟子', '内门执事', '宗门长老', '隐世宗主'];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[85vh] border border-white/10 bg-[#0b0b14] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-white/[0.06] flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3.5 flex-wrap">
            <h3 className="text-sm font-bold text-zinc-100 tracking-widest">
              {tr(lang, '宗门天库兑换', 'Sect Treasury')}
            </h3>
            <span className="text-[13px] text-[#c4b0ff] font-sans tabular-nums">
              {tr(lang, '贡献：', 'Contrib: ')}
              {state.sectContribute}
            </span>
            <span className="text-xs text-zinc-400 font-sans">
              · {lang === 'en' ? SECT_RANK_EN[state.sectRank] || 'Disciple' : rankNamesZh[state.sectRank]}
            </span>
          </div>
          <button onClick={onClose} className="text-xs text-zinc-300 hover:text-zinc-100 font-sans cursor-pointer px-2 py-1 rounded-lg hover:bg-white/[0.06] transition-colors">
            {tr(lang, '关闭', 'Close')}
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
            {SECT_SHOP_ITEMS.map(item => {
              const minRank = item.minRank || 0;
              const rankLocked = state.sectRank < minRank;
              const rankLabel = lang === 'en' ? SECT_RANK_EN[minRank] || 'Disciple' : rankNamesZh[minRank];
              const actualItem = ITEMS.find(x => x.id === item.id);
              const meta = actualItem ? getItemDisplayMeta(actualItem, lang) : { color: 'text-zinc-200', label: tr(lang, '仙材', 'Mat') };
              const blueprintLearned = Boolean(actualItem?.blueprintId && (state.blueprints || []).includes(actualItem.blueprintId));

              return (
                <div
                  key={item.id}
                  className={`p-3.5 border border-white/[0.07] bg-white/[0.02] rounded-xl flex justify-between items-center gap-2.5 ${
                    rankLocked ? 'opacity-60' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`text-[13px] font-semibold ${meta.color} flex items-center gap-1.5 truncate`}>
                      <span className="text-[11px] text-zinc-500">{meta.label}</span>
                      <span className="text-zinc-700">·</span>
                      <span className="truncate">
                        {itemName(lang, item.id, item.name)} ×{item.quantity}
                      </span>
                      {blueprintLearned && (
                        <span className="text-[11px] text-emerald-400 shrink-0">· {tr(lang, '已掌握', 'Owned')}</span>
                      )}
                      {minRank > 0 && (
                        <span className="text-[11px] text-amber-400/80 shrink-0">
                          · {tr(lang, `需${rankLabel.slice(-2)}`, rankLabel)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-1 truncate">
                      {actualItem ? itemDesc(lang, actualItem.id, actualItem.desc) : tr(lang, '宗门珍稀炼器原料', 'Rare sect material')}
                    </p>
                  </div>
                  <button
                    onClick={() => onBuySectItem(item, rankLocked, rankLabel)}
                    disabled={rankLocked}
                    className={`h-8 px-3.5 rounded-lg border text-xs shrink-0 whitespace-nowrap tabular-nums ${
                      rankLocked
                        ? 'border-white/[0.06] text-zinc-500 cursor-not-allowed'
                        : 'border-purple-400/35 hover:border-purple-400 hover:bg-purple-500/15 text-[#d6c8ff] cursor-pointer'
                    }`}
                  >
                    {item.cost} {tr(lang, '贡献', 'Pts')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
