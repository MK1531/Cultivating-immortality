import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { GameState, ITEMS, Item } from '../types';
import { Lang, tr, itemName, itemDesc } from '../i18n';
import { categorizeItem, getItemDisplayMeta } from '../utils/format';
import type { ItemFilterKey } from './InventoryModal';

interface ShopModalProps {
  lang: Lang;
  state: GameState;
  filter: ItemFilterKey;
  onFilterChange: (f: ItemFilterKey) => void;
  onBuy: (item: Item) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  lang,
  state,
  filter,
  onFilterChange,
  onBuy,
  onClose,
}) => {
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        onClick={e => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[85vh] border border-white/10 bg-[#0b0b14] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-white/[0.06] flex justify-between items-center gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-wrap">
            <h3 className="text-sm font-bold text-zinc-100 tracking-widest">
              {tr(lang, '万宝坊市', 'Treasure Market')}
            </h3>
            <span className="text-[13px] text-amber-300 font-sans tabular-nums">
              {tr(lang, '灵石：', 'Stones: ')}
              {state.stones}
            </span>
            {state.activeCompanion === 'ziling' && (
              <span className="text-xs text-pink-300 font-sans">· {tr(lang, '紫灵九折', 'Ziling -10%')}</span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label={tr(lang, '关闭', 'Close')}
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 font-sans">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-x-auto flex-1 min-w-0">
              {tabs.map(f => (
                <button
                  key={f.key}
                  onClick={() => onFilterChange(f.key)}
                  className={`h-8 px-3 rounded-lg text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    filter === f.key ? 'bg-white/10 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="relative sm:w-48 shrink-0">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={tr(lang, '搜索商品…', 'Search goods…')}
                className="w-full h-10 sm:h-9 pl-8 pr-7 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-amber-400/50 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={tr(lang, '清除搜索', 'Clear search')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-10 font-sans">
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
                  <div key={item.id} className="p-3.5 border border-white/[0.08] bg-white/[0.02] rounded-xl flex justify-between items-center gap-2.5">
                    <div className="min-w-0">
                      <div className={`text-[13px] font-semibold ${meta.color} flex items-center gap-1.5 truncate`}>
                        <span className="text-xs text-zinc-400 font-normal">{meta.label}</span>
                        <span className="text-zinc-600">·</span>
                        <span className="truncate">{itemName(lang, item.id, item.name)}</span>
                        {(recipeLearned || blueprintLearned) && (
                          <span className="text-xs text-emerald-400 font-normal shrink-0">· {tr(lang, '已掌握', 'Owned')}</span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-1 truncate">{itemDesc(lang, item.id, item.desc)}</p>
                    </div>
                    <button
                      onClick={() => onBuy(item)}
                      className={`h-8 px-3 rounded-lg border text-xs shrink-0 cursor-pointer whitespace-nowrap tabular-nums transition-colors ${
                        cantAfford
                          ? 'border-white/[0.08] text-zinc-500 hover:border-white/20'
                          : 'border-amber-400/35 hover:border-amber-400 hover:bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      {finalPrice} {tr(lang, '灵石', 'Stones')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
