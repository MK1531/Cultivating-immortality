import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { GameState, ITEMS } from '../types';
import { Lang, tr, itemName } from '../i18n';
import { formatAffix, affixRarityLabel, affixRarityColor } from '../data/affixes';

interface ReforgePanelProps {
  lang: Lang;
  state: GameState;
  stoneCost: number;
  oreCost: number;
  ownedOre: number;
  onReforge: (itemId: string) => void;
}

export const ReforgePanel: React.FC<ReforgePanelProps> = ({
  lang,
  state,
  stoneCost,
  oreCost,
  ownedOre,
  onReforge,
}) => {
  const ownedGear = Array.from(
    new Set([
      ...Object.values(state.equipped || {}).filter((id): id is string => Boolean(id)),
      ...state.inv
        .filter(e => {
          const d = ITEMS.find(x => x.id === e.id);
          return d && ['atk', 'def', 'hp', 'eff'].includes(d.effect);
        })
        .map(e => e.id),
    ])
  )
    .map(id => ITEMS.find(x => x.id === id))
    .filter((x): x is typeof ITEMS[number] => Boolean(x));

  const [selectedId, setSelectedId] = useState<string>(ownedGear[0]?.id || '');
  const activeId = ownedGear.some(g => g.id === selectedId) ? selectedId : ownedGear[0]?.id || '';
  const activeItem = ownedGear.find(g => g.id === activeId) || null;
  const activeAffixes = (activeId && state.itemAffixes?.[activeId]) || [];
  const canAfford = state.stones >= stoneCost && ownedOre >= oreCost;

  if (ownedGear.length === 0) {
    return (
      <div className="p-8 text-center rounded-xl border border-[#d6c9b3] bg-[#fbf8f1] font-sans space-y-2">
        <p className="text-sm font-semibold text-[#3f382e]">
          {tr(lang, '暂无可洗炼法器', 'No Gear to Reforge')}
        </p>
        <p className="text-xs text-[#6e6252]">
          {tr(lang, '先在炼器坊锻造或从坊市购入装备后，即可洗炼稀有副词条。', 'Craft or buy equipment first to roll secondary affixes.')}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 font-sans">
      {/* Gear list */}
      <div className="md:col-span-5 space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {ownedGear.map(gear => {
          const isEq = Object.values(state.equipped || {}).includes(gear.id);
          const selected = gear.id === activeId;
          const affCount = (state.itemAffixes?.[gear.id] || []).length;
          return (
            <button
              key={gear.id}
              type="button"
              onClick={() => setSelectedId(gear.id)}
              className={`w-full p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                selected
                  ? 'border-[#a63a2a] bg-[#f1e6d5]'
                  : 'border-[#d6c9b3] bg-[#fbf8f1] hover:border-[#b5a284]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1f1c17] truncate">
                  {itemName(lang, gear.id, gear.name)}
                </span>
                {isEq && (
                  <span className="text-[11px] text-[#a63a2a] font-medium shrink-0">
                    {tr(lang, '穿戴中', 'On')}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#6d6150] mt-1">
                {affCount > 0
                  ? tr(lang, `已洗炼 ${affCount} 条词条`, `${affCount} affixes rolled`)
                  : tr(lang, '尚未洗炼副词条', 'No affixes yet')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected item reforge chamber */}
      {activeItem && (
        <div className="md:col-span-7 p-5 rounded-xl border border-[#d0c1a8] bg-[#fbf8f1] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#e4dac8] pb-2.5">
              <div>
                <h4 className="text-sm font-bold font-serif text-[#1f1c17] tracking-wider">
                  {itemName(lang, activeItem.id, activeItem.name)}
                </h4>
                <p className="text-xs text-[#6d6150] mt-0.5">
                  {tr(lang, '每次洗炼重铸 2 条随机副词条（凡 / 玄 / 地 / 仙）', 'Each reforge rolls 2 random affixes (Mortal to Mythic).')}
                </p>
              </div>
            </div>

            {activeAffixes.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#7a6e5c] border border-dashed border-[#d6c9b3] rounded-lg">
                {tr(lang, '此器尚未开启灵纹词条，点击下方洗炼即可觉醒。', 'No affixes yet. Reforge below to awaken stats.')}
              </div>
            ) : (
              <div className="space-y-2">
                {activeAffixes.map((aff, idx) => (
                  <div
                    key={`${aff.type}_${idx}`}
                    className="px-3.5 py-2.5 rounded-lg border border-[#dfd4c0] bg-[#f4efe4] flex items-center justify-between text-xs"
                  >
                    <span className={`font-semibold ${affixRarityColor(aff.rarity)}`}>
                      [{affixRarityLabel(aff.rarity, lang)}] {formatAffix(aff, lang)}
                    </span>
                    <span className="text-[11px] text-[#756857]">
                      {tr(lang, '穿戴生效', 'Active when worn')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#e4dac8]">
            <div className="flex items-center justify-between text-xs text-[#574d40] tabular-nums">
              <span>{tr(lang, '洗炼消耗', 'Cost')}</span>
              <span>
                <span className={state.stones >= stoneCost ? 'text-[#8f6b2e] font-semibold' : 'text-[#a63a2a] font-semibold'}>
                  {stoneCost} {tr(lang, '灵石', 'Stones')}
                </span>
                {' · '}
                <span className={ownedOre >= oreCost ? 'text-[#2e6f5e] font-semibold' : 'text-[#a63a2a] font-semibold'}>
                  {tr(lang, '星辰矿', 'Star Ore')} {ownedOre}/{oreCost}
                </span>
              </span>
            </div>
            <button
              type="button"
              disabled={!canAfford}
              onClick={() => onReforge(activeItem.id)}
              className={`w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                canAfford
                  ? 'bg-[#a63a2a] hover:bg-[#8e3022] text-[#faf6ee]'
                  : 'bg-[#e3dac9] text-[#8d816f] cursor-not-allowed'
              }`}
            >
              <RefreshCw size={14} />
              <span>{tr(lang, '重铸洗炼词条', 'Reforge Affixes')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
