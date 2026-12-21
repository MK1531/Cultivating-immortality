import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Search, X } from 'lucide-react';
import { GameState, ITEMS, Item } from '../types';
import { Lang, tr, itemName, itemDesc } from '../i18n';
import { categorizeItem, getItemDisplayMeta } from '../utils/format';

export type ItemFilterKey = 'all' | 'pill' | 'equip' | 'mat' | 'manual' | 'recipe' | 'blueprint';

interface InventoryModalProps {
  lang: Lang;
  state: GameState;
  filter: ItemFilterKey;
  onFilterChange: (f: ItemFilterKey) => void;
  onQuickEquip: () => void;
  onUnequip: (slot: keyof GameState['equipped']) => void;
  onUseItem: (id: string) => void;
  onSellItem: (id: string, sellAll: boolean) => void;
  onClose: () => void;
}

const getEquipSlotForItem = (item: Item): keyof GameState['equipped'] | null => {
  if (item.effect === 'atk') return 'weapon';
  if (item.effect === 'def') return 'armor';
  if (item.effect === 'hp') return 'ring';
  if (item.effect === 'eff') return 'accessory';
  return null;
};

const calcItemEffectiveStat = (item: Item, lv: number): number => {
  const base = item.val || 0;
  return base * (1 + lv * 0.25);
};

export const InventoryModal: React.FC<InventoryModalProps> = ({
  lang,
  state,
  filter,
  onFilterChange,
  onQuickEquip,
  onUnequip,
  onUseItem,
  onSellItem,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const slotNames: Record<keyof GameState['equipped'], string> = {
    weapon: tr(lang, '武器', 'Weapon'),
    armor: tr(lang, '防具', 'Armor'),
    ring: tr(lang, '指环', 'Ring'),
    accessory: tr(lang, '法宝', 'Relic'),
  };

  const statLabels: Record<keyof GameState['equipped'], string> = {
    weapon: tr(lang, '攻', 'ATK'),
    armor: tr(lang, '防', 'DEF'),
    ring: tr(lang, '血', 'HP'),
    accessory: tr(lang, '效', 'EFF'),
  };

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
  const filteredItems = state.inv
    .map(entry => ({ entry, def: ITEMS.find(x => x.id === entry.id) }))
    .filter((x): x is { entry: { id: string; qty: number }; def: Item } => {
      if (!x.def) return false;
      if (filter !== 'all' && categorizeItem(x.def) !== filter) return false;
      if (!q) return true;
      const n = itemName(lang, x.def.id, x.def.name).toLowerCase();
      const d = itemDesc(lang, x.def.id, x.def.desc).toLowerCase();
      return n.includes(q) || d.includes(q) || x.def.name.toLowerCase().includes(q);
    });

  const sellRate = state.activeCompanion === 'ziling' ? 0.75 : 0.6;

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
          <h3 className="text-sm font-bold text-zinc-100 tracking-widest">
            {tr(lang, '九幽乾坤袋', 'Inventory')}
          </h3>
          <div className="flex items-center gap-2.5 font-sans">
            <button
              type="button"
              onClick={onQuickEquip}
              className="h-8 px-3 rounded-lg border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Sparkles size={12} />
              <span>{tr(lang, '一键换装', 'Equip Best')}</span>
            </button>
            <button
              onClick={onClose}
              aria-label={tr(lang, '关闭', 'Close')}
              className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Equipped Slots */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-sans">
            {(['weapon', 'armor', 'ring', 'accessory'] as const).map(slot => {
              const eqId = state.equipped?.[slot];
              const eqItem = eqId ? ITEMS.find(x => x.id === eqId) : null;
              const lv = eqId ? state.equipLv?.[eqId] || 0 : 0;
              return (
                <div key={slot} className="p-3 border border-white/[0.08] bg-white/[0.02] rounded-xl flex flex-col justify-between">
                  <span className="text-xs text-zinc-400">{slotNames[slot]}</span>
                  {eqItem ? (
                    <div className="flex items-center justify-between gap-1.5 mt-1">
                      <span className="text-xs text-amber-300 font-medium truncate">
                        {itemName(lang, eqItem.id, eqItem.name)}
                        {lv > 0 ? ` +${lv}` : ''}
                      </span>
                      <button
                        onClick={() => onUnequip(slot)}
                        className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer shrink-0"
                      >
                        {tr(lang, '卸下', 'Off')}
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-zinc-500 mt-1">{tr(lang, '空置', 'Empty')}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Filter Tabs + Search */}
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
                placeholder={tr(lang, '搜索物品…', 'Search items…')}
                className="w-full h-10 sm:h-9 pl-8 pr-7 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-purple-400/50 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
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

          {/* Inventory Items */}
          {filteredItems.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-10 font-sans">
              {q ? tr(lang, '未找到匹配物品', 'No matching items') : tr(lang, '暂无此类物品', 'No items in this category')}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
              {filteredItems.map(({ entry: item, def: d }) => {
                const slot = getEquipSlotForItem(d);
                const isEquip = slot !== null;
                const isEquippedNow = Boolean(slot && state.equipped?.[slot] === d.id);
                const meta = getItemDisplayMeta(d, lang);
                const unitSell = Math.max(5, Math.floor(d.price * sellRate));

                let diffLabel: string | null = null;
                let diffPositive = true;
                if (slot && !isEquippedNow) {
                  const curId = state.equipped?.[slot];
                  const curItem = curId ? ITEMS.find(x => x.id === curId) : null;
                  const curStat = curItem ? calcItemEffectiveStat(curItem, state.equipLv?.[curId!] || 0) : 0;
                  const nextStat = calcItemEffectiveStat(d, state.equipLv?.[d.id] || 0);
                  const diff = nextStat - curStat;
                  if (Math.abs(diff) > 0.001) {
                    diffPositive = diff > 0;
                    const formatted =
                      slot === 'accessory'
                        ? `${diff > 0 ? '+' : ''}${(diff * 100).toFixed(0)}%`
                        : `${diff > 0 ? '+' : ''}${Math.round(diff)}`;
                    diffLabel = `${statLabels[slot]} ${formatted} ${diff > 0 ? '▲' : '▼'}`;
                  }
                }

                return (
                  <div key={item.id} className="p-3.5 border border-white/[0.08] bg-white/[0.02] rounded-xl flex justify-between items-center gap-2.5">
                    <div className="min-w-0">
                      <div className={`text-[13px] font-semibold ${meta.color} flex items-center gap-1.5 flex-wrap`}>
                        <span className="text-xs text-zinc-400 font-normal">{meta.label}</span>
                        <span className="text-zinc-600">·</span>
                        <span className="truncate">{itemName(lang, d.id, d.name)}</span>
                        <span className="text-xs text-zinc-300 font-normal tabular-nums">×{item.qty}</span>
                        {isEquippedNow && (
                          <span className="text-xs text-amber-300 font-normal">· {tr(lang, '穿戴中', 'On')}</span>
                        )}
                        {diffLabel && (
                          <span className={`text-xs font-medium tabular-nums ${diffPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {diffLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-1 truncate">{itemDesc(lang, d.id, d.desc)}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onUseItem(item.id)}
                        className={`h-8 px-3 rounded-lg text-xs border cursor-pointer whitespace-nowrap ${
                          isEquip
                            ? 'border-amber-400/35 text-amber-300 hover:bg-amber-500/10'
                            : 'border-purple-400/35 text-[#d6c8ff] hover:bg-purple-500/10'
                        }`}
                      >
                        {isEquip
                          ? tr(lang, '装备', 'Equip')
                          : d.effect === 'recipe' || d.effect === 'blueprint'
                          ? tr(lang, '研习', 'Learn')
                          : tr(lang, '使用', 'Use')}
                      </button>
                      <button
                        onClick={() => onSellItem(item.id, false)}
                        title={tr(lang, `单卖 +${unitSell} 灵石`, `Sell 1 for +${unitSell}`)}
                        className="h-8 px-2.5 rounded-lg text-xs border border-white/[0.1] hover:border-amber-400/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        {tr(lang, `售+${unitSell}`, `+${unitSell}`)}
                      </button>
                      {item.qty >= 2 && (
                        <button
                          onClick={() => onSellItem(item.id, true)}
                          title={tr(lang, `全部出售 +${unitSell * item.qty} 灵石`, `Sell all for +${unitSell * item.qty}`)}
                          className="h-8 px-2.5 rounded-lg text-xs border border-white/[0.1] hover:border-amber-400/40 text-zinc-300 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                        >
                          {tr(lang, '全售', 'All')}
                        </button>
                      )}
                    </div>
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
