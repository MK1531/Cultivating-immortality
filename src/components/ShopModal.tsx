import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, X, RefreshCw, Gavel } from 'lucide-react';
import { GameState, ITEMS, Item } from '../types';
import { Lang, tr, itemName, itemDesc } from '../i18n';
import { categorizeItem, getItemDisplayMeta } from '../utils/format';
import { AUCTION_ROTATE_MS, AuctionLot, generateAuctionBatch } from '../data/auction';
import { formatCountdown } from '../utils/format';
import type { ItemFilterKey } from './InventoryModal';

interface ShopModalProps {
  lang: Lang;
  state: GameState;
  filter: ItemFilterKey;
  nowMs: number;
  onFilterChange: (f: ItemFilterKey) => void;
  onBuy: (item: Item) => void;
  onBuyAuctionLot: (lot: AuctionLot) => void;
  onRefreshAuction: () => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  lang,
  state,
  filter,
  nowMs,
  onFilterChange,
  onBuy,
  onBuyAuctionLot,
  onRefreshAuction,
  onClose,
}) => {
  const [mode, setMode] = useState<'shop' | 'auction'>('shop');
  const [query, setQuery] = useState('');

  const tabs: { key: ItemFilterKey; label: string }[] = [
    { key: 'all', label: tr(lang, '全部', 'All') },
    { key: 'pill', label: tr(lang, '丹药', 'Pills') },
    { key: 'equip', label: tr(lang, '装备', 'Gear') },
    { key: 'mat', label: tr(lang, '材料', 'Mats') },
    { key: 'manual', label: tr(lang, '心法', 'Arts') },
    { key: 'recipe', label: tr(lang, '丹方', 'Recipes') },
    { key: 'blueprint', label: tr(lang, '图谱', 'BPs') },
  ];

  const q = query.trim().toLowerCase();
  const visibleItems = ITEMS.filter(item => {
    if (filter !== 'all' && categorizeItem(item) !== filter) return false;
    if (!q) return true;
    const n = itemName(lang, item.id, item.name).toLowerCase();
    const d = itemDesc(lang, item.id, item.desc).toLowerCase();
    return n.includes(q) || d.includes(q) || item.name.toLowerCase().includes(q);
  });

  const windowIdx = Math.floor(nowMs / AUCTION_ROTATE_MS);
  const auctionSeed = windowIdx + (state.auctionManualSeedOffset || 0) * 131;
  const auctionRemainMs = AUCTION_ROTATE_MS - (nowMs % AUCTION_ROTATE_MS);
  const lots = generateAuctionBatch(state.realm, auctionSeed);
  const boughtIds = state.auctionBoughtIds || [];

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
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        onClick={e => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[85vh] border border-[#c8bba3] bg-[#f7f2e8] rounded-2xl flex flex-col overflow-hidden shadow-[0_24px_70px_rgba(30,24,16,0.28)] text-[#1f1c17]"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#ddd2be] bg-[#efe7d8] flex justify-between items-center gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-wrap">
            <h3 className="text-sm font-bold text-[#1f1c17] tracking-widest font-serif">
              {tr(lang, '万宝坊市', 'Treasure Market')}
            </h3>
            <span className="text-[13px] text-[#8f6b2e] font-sans font-semibold tabular-nums">
              {tr(lang, '灵石：', 'Stones: ')}
              {state.stones}
            </span>
            {state.activeCompanion === 'ziling' && (
              <span className="text-xs text-[#a63a2a] font-sans">· {tr(lang, '紫灵九折', 'Ziling -10%')}</span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label={tr(lang, '关闭', 'Close')}
            className="h-8 w-8 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Mode Switch: Regular Shop vs Rotating Auction */}
        <div className="px-4 sm:px-6 pt-3.5 pb-1 shrink-0 font-sans">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#ebe2d2] border border-[#d6c9b3]">
            <button
              type="button"
              onClick={() => setMode('shop')}
              className={`h-8 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'shop' ? 'bg-[#fbf8f1] text-[#1f1c17] shadow-sm' : 'text-[#665a49] hover:text-[#1f1c17]'
              }`}
            >
              {tr(lang, '常驻商铺', 'Regular Market')}
            </button>
            <button
              type="button"
              onClick={() => setMode('auction')}
              className={`h-8 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                mode === 'auction' ? 'bg-[#a63a2a] text-[#faf6ee] shadow-sm' : 'text-[#665a49] hover:text-[#1f1c17]'
              }`}
            >
              <Gavel size={13} />
              <span>{tr(lang, '限时拍卖', 'Auction House')}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 sm:p-6 pt-3 overflow-y-auto space-y-4">
          {mode === 'auction' ? (
            <div className="space-y-4 font-sans">
              <div className="p-3.5 rounded-xl border border-[#d5c6ad] bg-[#efe7d8]/75 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs text-[#4f463a]">
                  <span>{tr(lang, '每 15 分钟轮换一批珍稀特惠拍件，下次刷新：', 'New discounted lots rotate every 15m. Next refresh: ')}</span>
                  <span className="font-semibold text-[#a63a2a] tabular-nums">{formatCountdown(auctionRemainMs)}</span>
                </div>
                <button
                  type="button"
                  onClick={onRefreshAuction}
                  className="h-8 px-3 rounded-lg border border-[#c5b394] bg-[#fbf8f1] hover:border-[#a63a2a] text-xs font-medium text-[#2c261e] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw size={12} />
                  <span>{tr(lang, '刷新拍件 (50灵石)', 'Refresh (50 Stones)')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lots.map(lot => {
                  const sold = boughtIds.includes(lot.lotId);
                  const meta = getItemDisplayMeta(lot.item, lang);
                  const cantAfford = state.stones < lot.bidPrice;
                  return (
                    <div
                      key={lot.lotId}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        sold ? 'border-[#dfd5c3] bg-[#efe9dc] opacity-65' : 'border-[#ccb998] bg-[#fbf8f1]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#a63a2a]">
                            {lang === 'en' ? lot.tagEn : lot.tagZh} · -{lot.discountPct}%
                          </span>
                          <span className="text-[11px] text-[#756857]">{meta.label}</span>
                        </div>
                        <div className="text-sm font-bold font-serif text-[#1f1c17] mt-1">
                          {itemName(lang, lot.item.id, lot.item.name)} ×{lot.qty}
                        </div>
                        <p className="text-xs text-[#615647] mt-1 leading-snug">
                          {itemDesc(lang, lot.item.id, lot.item.desc)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#e5dccb]">
                        <div className="text-xs tabular-nums">
                          <span className="text-[#8f6b2e] font-bold">{lot.bidPrice} {tr(lang, '灵石', 'Stones')}</span>
                          <span className="text-[#8e8270] line-through ml-1.5">{lot.originalPrice}</span>
                        </div>
                        <button
                          type="button"
                          disabled={sold || cantAfford}
                          onClick={() => onBuyAuctionLot(lot)}
                          className={`h-8 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                            sold
                              ? 'bg-[#dcd3c2] text-[#786c5c] cursor-default'
                              : cantAfford
                              ? 'bg-[#e3dac9] text-[#8f8371] cursor-not-allowed'
                              : 'bg-[#a63a2a] hover:bg-[#8d3022] text-[#faf6ee] cursor-pointer'
                          }`}
                        >
                          {sold ? tr(lang, '已拍得', 'Sold') : tr(lang, '一口拍下', 'Buy Lot')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 font-sans">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ebe2d2] border border-[#d6c9b3] overflow-x-auto flex-1 min-w-0">
                  {tabs.map(f => (
                    <button
                      key={f.key}
                      onClick={() => onFilterChange(f.key)}
                      className={`h-8 px-3 rounded-lg text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        filter === f.key ? 'bg-[#fbf8f1] text-[#1f1c17] font-semibold shadow-sm' : 'text-[#665a49] hover:text-[#1f1c17]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="relative sm:w-48 shrink-0">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#807360] pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={tr(lang, '搜索商品…', 'Search goods…')}
                    className="w-full h-10 sm:h-9 pl-8 pr-7 rounded-xl bg-[#fbf8f1] border border-[#d2c5ae] focus:border-[#a63a2a] text-xs text-[#1f1c17] placeholder:text-[#8c7f6c] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={tr(lang, '清除搜索', 'Clear search')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#807360] hover:text-[#1f1c17] cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              {visibleItems.length === 0 ? (
                <p className="text-sm text-[#6b5f4f] text-center py-10 font-sans">
                  {tr(lang, '未找到匹配商品', 'No matching items')}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                  {visibleItems.map(item => {
                    const meta = getItemDisplayMeta(item, lang);
                    const finalPrice = Math.floor(item.price * (state.activeCompanion === 'ziling' ? 0.9 : 1.0));
                    const recipeLearned = Boolean(item.recipeId && state.recipes.includes(item.recipeId));
                    const blueprintLearned = Boolean(item.blueprintId && (state.blueprints || []).includes(item.blueprintId));
                    const cantAfford = state.stones < finalPrice;

                    return (
                      <div key={item.id} className="p-3.5 border border-[#d6c9b3] bg-[#fbf8f1] rounded-xl flex justify-between items-center gap-2.5">
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#1f1c17] flex items-center gap-1.5 truncate">
                            <span className="text-xs text-[#706350] font-normal">{meta.label}</span>
                            <span className="text-[#bfb29b]">·</span>
                            <span className="truncate">{itemName(lang, item.id, item.name)}</span>
                            {(recipeLearned || blueprintLearned) && (
                              <span className="text-xs text-[#2e6f5e] font-normal shrink-0">· {tr(lang, '已掌握', 'Owned')}</span>
                            )}
                          </div>
                          <p className="text-xs text-[#64594a] mt-1 truncate">{itemDesc(lang, item.id, item.desc)}</p>
                        </div>
                        <button
                          onClick={() => onBuy(item)}
                          className={`h-8 px-3 rounded-lg border text-xs shrink-0 cursor-pointer whitespace-nowrap tabular-nums transition-colors ${
                            cantAfford
                              ? 'border-[#d6c9b3] text-[#8f8270] hover:border-[#b5a58d]'
                              : 'border-[#8f6b2e]/50 hover:bg-[#8f6b2e] hover:text-[#faf6ee] text-[#7a5a22] font-medium'
                          }`}
                        >
                          {finalPrice} {tr(lang, '灵石', 'Stones')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
