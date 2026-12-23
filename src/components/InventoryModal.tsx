import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Search, X, Trash2 } from 'lucide-react';
import { GameState, ITEMS, Item } from '../types';
import { Lang, tr, itemName, itemDesc } from '../i18n';
import { categorizeItem, getItemDisplayMeta } from '../utils/format';
import { formatAffix, affixRarityLabel, affixRarityBadgeClass } from '../data/affixes';
import { isGearWeakerThanEquipped } from '../game/stats';

export type ItemFilterKey = 'all' | 'pill' | 'equip' | 'mat' | 'manual' | 'recipe' | 'blueprint';

interface InventoryModalProps {
  lang: Lang;
  state: GameState;
  filter: ItemFilterKey;
  onFilterChange: (f: ItemFilterKey) => void;
  onQuickEquip: () => void;
  onToggleAutoSell: () => void;
  onSellWeakGear: () => void;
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
  onToggleAutoSell,
  onSellWeakGear,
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

  const weakCount = state.inv.reduce((acc, e) => acc + (isGearWeakerThanEquipped(state, e.id) ? e.qty : 0), 0);
  const sellRate = state.activeCompanion === 'ziling' ? 0.75 : 0.6;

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
        <div className="px-5 sm:px-6 py-4 border-b border-[#ddd2be] bg-[#efe7d8] flex justify-between items-center gap-3 shrink-0 flex-wrap">
          <h3 className="text-sm font-bold text-[#1f1c17] tracking-widest font-serif">
            {tr(lang, '九幽乾坤袋', 'Inventory')}
          </h3>
          <div className="flex items-center gap-2 font-sans flex-wrap">
            <button
              type="button"
              onClick={onToggleAutoSell}
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                state.autoSellWeakGear
                  ? 'border-[#2e6f5e] bg-[#2e6f5e] text-[#f8f5ee]'
                  : 'border-[#c8b99e] bg-[#fbf8f1] text-[#4e4539] hover:border-[#2e6f5e]'
              }`}
              title={tr(lang, '探索掉落弱于已穿戴装备时自动出售', 'Auto-sell gear drops weaker than equipped')}
            >
              {tr(lang, '自动售低阶', 'Auto-Sell')}: {state.autoSellWeakGear ? tr(lang, '开', 'ON') : tr(lang, '关', 'OFF')}
            </button>
            <button
              type="button"
              disabled={weakCount === 0}
              onClick={onSellWeakGear}
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 whitespace-nowrap ${
                weakCount > 0
                  ? 'border-[#a63a2a]/45 bg-[#fbf8f1] hover:bg-[#a63a2a] hover:text-[#faf6ee] text-[#a63a2a] cursor-pointer'
                  : 'border-[#d6c9b3] text-[#9b8f7d] cursor-not-allowed'
              }`}
            >
              <Trash2 size={12} />
              <span>{tr(lang, `售弱装 (${weakCount})`, `Sell Weak (${weakCount})`)}</span>
            </button>
            <button
              type="button"
              onClick={onQuickEquip}
              className="h-8 px-3 rounded-lg bg-[#8f6b2e] hover:bg-[#775824] text-[#faf6ee] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Sparkles size={12} />
              <span>{tr(lang, '一键换装', 'Equip Best')}</span>
            </button>
            <button
              onClick={onClose}
              aria-label={tr(lang, '关闭', 'Close')}
              className="h-8 w-8 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] flex items-center justify-center cursor-pointer transition-colors"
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
                <div key={slot} className="p-3 border border-[#d6c9b3] bg-[#fbf8f1] rounded-xl flex flex-col justify-between">
                  <span className="text-xs text-[#6e6252]">{slotNames[slot]}</span>
                  {eqItem ? (
                    <div className="space-y-1 mt-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs text-[#8f6b2e] font-semibold truncate">
                          {itemName(lang, eqItem.id, eqItem.name)}
                          {lv > 0 ? ` +${lv}` : ''}
                        </span>
                        <button
                          onClick={() => onUnequip(slot)}
                          className="text-xs text-[#a63a2a] hover:underline cursor-pointer shrink-0"
                        >
                          {tr(lang, '卸下', 'Off')}
                        </button>
                      </div>
                      {(state.itemAffixes?.[eqId!] || []).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {(state.itemAffixes?.[eqId!] || []).map((af, idx) => (
                            <span
                              key={idx}
                              className={`px-1 py-0.5 rounded border text-[9px] font-semibold ${affixRarityBadgeClass(af.rarity)}`}
                            >
                              {formatAffix(af, lang)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-[#918471] mt-1">{tr(lang, '空置', 'Empty')}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Filter Tabs + Search */}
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
                placeholder={tr(lang, '搜索物品…', 'Search items…')}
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

          {/* Inventory Items */}
          {filteredItems.length === 0 ? (
            <p className="text-sm text-[#6b5f4f] text-center py-10 font-sans">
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
                const affixes = state.itemAffixes?.[d.id] || [];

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
                  <div key={item.id} className="p-3.5 border border-[#d6c9b3] bg-[#fbf8f1] rounded-xl flex justify-between items-center gap-2.5">
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#1f1c17] flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs text-[#706350] font-normal">{meta.label}</span>
                        <span className="text-[#bfb29b]">·</span>
                        <span className="truncate">{itemName(lang, d.id, d.name)}</span>
                        <span className="text-xs text-[#544a3d] font-normal tabular-nums">×{item.qty}</span>
                        {isEquippedNow && (
                          <span className="text-xs text-[#a63a2a] font-medium">· {tr(lang, '穿戴中', 'On')}</span>
                        )}
                        {diffLabel && (
                          <span className={`text-xs font-semibold tabular-nums ${diffPositive ? 'text-[#2e6f5e]' : 'text-[#a63a2a]'}`}>
                            {diffLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64594a] mt-1 truncate">{itemDesc(lang, d.id, d.desc)}</p>
                      {affixes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5 text-[10px] font-semibold">
                          {affixes.map((af, idx) => (
                            <span
                              key={idx}
                              className={`px-1.5 py-0.5 rounded border ${affixRarityBadgeClass(af.rarity)}`}
                            >
                              [{affixRarityLabel(af.rarity, lang)}] {formatAffix(af, lang)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onUseItem(item.id)}
                        className={`h-8 px-3 rounded-lg text-xs border font-medium cursor-pointer whitespace-nowrap transition-colors ${
                          isEquip
                            ? 'border-[#8f6b2e]/50 text-[#7a5a22] hover:bg-[#8f6b2e] hover:text-[#faf6ee]'
                            : 'border-[#2e6f5e]/50 text-[#2e6f5e] hover:bg-[#2e6f5e] hover:text-[#faf6ee]'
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
                        className="h-8 px-2.5 rounded-lg text-xs border border-[#d6c9b3] hover:border-[#8f6b2e] text-[#7a5a22] cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        +{unitSell}
                      </button>
                      {item.qty >= 2 && (
                        <button
                          onClick={() => onSellItem(item.id, true)}
                          title={tr(lang, `全部出售 +${unitSell * item.qty} 灵石`, `Sell all for +${unitSell * item.qty}`)}
                          className="h-8 px-2.5 rounded-lg text-xs border border-[#d6c9b3] hover:border-[#a63a2a] text-[#5e5344] hover:text-[#a63a2a] cursor-pointer whitespace-nowrap"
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
