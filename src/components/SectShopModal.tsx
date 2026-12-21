import React from 'react';
import { X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/55 backdrop-blur-sm"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[85vh] border border-[#c8bba3] bg-[#f7f2e8] rounded-2xl flex flex-col overflow-hidden shadow-[0_24px_70px_rgba(30,24,16,0.28)] text-[#1f1c17]"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#ddd2be] bg-[#efe7d8] flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3.5 flex-wrap">
            <h3 className="text-sm font-bold text-[#1f1c17] tracking-widest font-serif">
              {tr(lang, '宗门天库兑换', 'Sect Treasury')}
            </h3>
            <span className="text-[13px] text-[#2e6f5e] font-sans font-semibold tabular-nums">
              {tr(lang, '贡献：', 'Contrib: ')}
              {state.sectContribute}
            </span>
            <span className="text-xs text-[#695e4e] font-sans">
              · {lang === 'en' ? SECT_RANK_EN[state.sectRank] || 'Disciple' : rankNamesZh[state.sectRank]}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label={tr(lang, '关闭', 'Close')}
            className="h-8 w-8 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 p-5 sm:p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
            {SECT_SHOP_ITEMS.map(item => {
              const minRank = item.minRank || 0;
              const rankLocked = state.sectRank < minRank;
              const rankLabel = lang === 'en' ? SECT_RANK_EN[minRank] || 'Disciple' : rankNamesZh[minRank];
              const actualItem = ITEMS.find(x => x.id === item.id);
              const meta = actualItem ? getItemDisplayMeta(actualItem, lang) : { color: 'text-[#1f1c17]', label: tr(lang, '仙材', 'Mat') };
              const blueprintLearned = Boolean(actualItem?.blueprintId && (state.blueprints || []).includes(actualItem.blueprintId));

              return (
                <div
                  key={item.id}
                  className={`p-3.5 border border-[#d6c9b3] bg-[#fbf8f1] rounded-xl flex justify-between items-center gap-2.5 ${
                    rankLocked ? 'opacity-60' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1f1c17] flex items-center gap-1.5 truncate">
                      <span className="text-xs text-[#706350] font-normal">{meta.label}</span>
                      <span className="text-[#bfb29b]">·</span>
                      <span className="truncate">
                        {itemName(lang, item.id, item.name)} ×{item.quantity}
                      </span>
                      {blueprintLearned && (
                        <span className="text-xs text-[#2e6f5e] font-normal shrink-0">· {tr(lang, '已掌握', 'Owned')}</span>
                      )}
                      {minRank > 0 && (
                        <span className="text-xs text-[#8f6b2e] font-normal shrink-0">
                          · {tr(lang, `需${rankLabel.slice(-2)}`, rankLabel)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#64594a] mt-1 truncate">
                      {actualItem ? itemDesc(lang, actualItem.id, actualItem.desc) : tr(lang, '宗门珍稀炼器原料', 'Rare sect material')}
                    </p>
                  </div>
                  <button
                    onClick={() => onBuySectItem(item, rankLocked, rankLabel)}
                    disabled={rankLocked}
                    className={`h-8 px-3.5 rounded-lg border text-xs shrink-0 whitespace-nowrap tabular-nums font-medium ${
                      rankLocked
                        ? 'border-[#d6c9b3] text-[#8f8270] cursor-not-allowed'
                        : 'border-[#2e6f5e]/55 hover:bg-[#2e6f5e] hover:text-[#faf6ee] text-[#2e6f5e] cursor-pointer transition-colors'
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
