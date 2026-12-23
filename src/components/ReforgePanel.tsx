import React, { useState } from 'react';
import { RefreshCw, Lock, Unlock, Check, Undo2, Sparkles } from 'lucide-react';
import { GameState, ITEMS } from '../types';
import { Lang, tr, itemName } from '../i18n';
import {
  ItemAffix,
  ReforgeTier,
  AFFIX_ODDS,
  REFORGE_LOCK_STONE_COST,
  getReforgeCost,
  formatAffix,
  affixRarityLabel,
  affixRarityColor,
  affixRarityBadgeClass,
} from '../data/affixes';
import { getAffixTotals } from '../game/stats';

export interface PendingReforge {
  itemId: string;
  affixes: ItemAffix[];
  tier: ReforgeTier;
}

interface ReforgePanelProps {
  lang: Lang;
  state: GameState;
  ownedStarOre: number;
  pendingRoll: PendingReforge | null;
  onReforge: (itemId: string, lockedIndices: number[], tier: ReforgeTier) => void;
  onAcceptPending: () => void;
  onRejectPending: () => void;
}

export const ReforgePanel: React.FC<ReforgePanelProps> = ({
  lang,
  state,
  ownedStarOre,
  pendingRoll,
  onReforge,
  onAcceptPending,
  onRejectPending,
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
  const [tier, setTier] = useState<ReforgeTier>('standard');
  const [lockedSlots, setLockedSlots] = useState<number[]>([]);

  const activeId = pendingRoll?.itemId && ownedGear.some(g => g.id === pendingRoll.itemId)
    ? pendingRoll.itemId
    : ownedGear.some(g => g.id === selectedId)
    ? selectedId
    : ownedGear[0]?.id || '';

  const activeItem = ownedGear.find(g => g.id === activeId) || null;
  const activeAffixes = (activeId && state.itemAffixes?.[activeId]) || [];
  const validLocks = lockedSlots.filter(i => i < activeAffixes.length).slice(0, 1);
  const cost = getReforgeCost(tier, validLocks.length);
  const canAfford = state.stones >= cost.stones && ownedStarOre >= cost.ore;
  const totals = getAffixTotals(state);
  const hasPendingForActive = Boolean(pendingRoll && pendingRoll.itemId === activeId);

  const toggleLock = (idx: number) => {
    if (hasPendingForActive) return;
    setLockedSlots(prev => (prev.includes(idx) ? prev.filter(x => x !== idx) : [idx]));
  };

  const handleSelectItem = (id: string) => {
    if (pendingRoll && pendingRoll.itemId !== id) return;
    setSelectedId(id);
    setLockedSlots([]);
  };

  const summaryStats = [
    { key: 'crit', label: tr(lang, '暴击', 'Crit'), val: `${totals.crit}%`, show: totals.crit > 0 },
    { key: 'pierce', label: tr(lang, '破甲', 'Pierce'), val: `${totals.pierce}%`, show: totals.pierce > 0 },
    { key: 'lifesteal', label: tr(lang, '吸血', 'Drain'), val: `${totals.lifesteal}%`, show: totals.lifesteal > 0 },
    { key: 'atkPct', label: tr(lang, '攻增', 'ATK'), val: `+${totals.atkPct}%`, show: totals.atkPct > 0 },
    { key: 'defPct', label: tr(lang, '防增', 'DEF'), val: `+${totals.defPct}%`, show: totals.defPct > 0 },
    { key: 'hpPct', label: tr(lang, '血增', 'HP'), val: `+${totals.hpPct}%`, show: totals.hpPct > 0 },
    { key: 'cultEff', label: tr(lang, '悟道', 'Cult'), val: `+${totals.cultEff}%`, show: totals.cultEff > 0 },
    { key: 'luck', label: tr(lang, '气运', 'Luck'), val: `+${totals.luck}`, show: totals.luck > 0 },
  ].filter(x => x.show);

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

  const odds = AFFIX_ODDS[tier];

  return (
    <div className="space-y-3.5 font-sans">
      {/* Equipped Total Affix Summary */}
      <div className="px-3.5 py-2.5 rounded-xl border border-[#d6c9b3] bg-[#f3ece0] flex items-center justify-between gap-2 flex-wrap text-xs">
        <span className="font-semibold text-[#473e33] flex items-center gap-1.5">
          <Sparkles size={13} className="text-[#2e6f5e]" />
          <span>{tr(lang, '当前穿戴词条总加成', 'Active Equipped Affixes')}</span>
        </span>
        {summaryStats.length === 0 ? (
          <span className="text-[11px] text-[#786b59]">
            {tr(lang, '暂无生效副词条', 'None active yet')}
          </span>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {summaryStats.map(st => (
              <span key={st.key} className="px-2 py-0.5 rounded bg-[#fbf8f1] border border-[#d9ccb5] text-[11px] font-semibold text-[#2e6f5e] tabular-nums">
                {st.label} {st.val}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Gear list */}
        <div className="md:col-span-5 space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {ownedGear.map(gear => {
            const isEq = Object.values(state.equipped || {}).includes(gear.id);
            const selected = gear.id === activeId;
            const lockedByPending = Boolean(pendingRoll && pendingRoll.itemId !== gear.id);
            const affCount = (state.itemAffixes?.[gear.id] || []).length;
            return (
              <button
                key={gear.id}
                type="button"
                disabled={lockedByPending}
                onClick={() => handleSelectItem(gear.id)}
                className={`w-full p-3 rounded-xl border text-left transition-colors ${
                  selected
                    ? 'border-[#a63a2a] bg-[#f1e6d5] cursor-pointer'
                    : lockedByPending
                    ? 'border-[#e0d6c5] bg-[#efe9dd]/60 opacity-55 cursor-not-allowed'
                    : 'border-[#d6c9b3] bg-[#fbf8f1] hover:border-[#b5a284] cursor-pointer'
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
              <div className="flex items-center justify-between border-b border-[#e4dac8] pb-2.5 gap-2">
                <div>
                  <h4 className="text-sm font-bold font-serif text-[#1f1c17] tracking-wider">
                    {itemName(lang, activeItem.id, activeItem.name)}
                  </h4>
                  <p className="text-[11px] text-[#6d6150] mt-0.5">
                    {tr(lang, '可锁定 1 条心仪词条（额外 +60 灵石）后重铸另一条。', 'Lock 1 affix (+60 stones) while rerolling the other slot.')}
                  </p>
                </div>
              </div>

              {/* Current Affixes (with Lock toggles) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#6c604f]">
                  {tr(lang, '当前词条', 'Current Affixes')}
                </div>
                {activeAffixes.length === 0 ? (
                  <div className="py-5 text-center text-xs text-[#7a6e5c] border border-dashed border-[#d6c9b3] rounded-lg">
                    {tr(lang, '此器尚未开启灵纹词条，选择洗炼档位即可觉醒。', 'No affixes yet. Pick a tier below to awaken stats.')}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeAffixes.map((aff, idx) => {
                      const isLocked = validLocks.includes(idx);
                      return (
                        <div
                          key={`${aff.type}_${idx}`}
                          className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-xs ${
                            isLocked
                              ? 'border-[#8f6b2e]/50 bg-[#f6ecd9]'
                              : 'border-[#dfd4c0] bg-[#f4efe4]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${affixRarityBadgeClass(aff.rarity)}`}>
                              {affixRarityLabel(aff.rarity, lang)}
                            </span>
                            <span className={`font-semibold truncate ${affixRarityColor(aff.rarity)}`}>
                              {formatAffix(aff, lang)}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={hasPendingForActive}
                            onClick={() => toggleLock(idx)}
                            aria-label={isLocked ? tr(lang, '解锁词条', 'Unlock affix') : tr(lang, '锁定词条', 'Lock affix')}
                            className={`h-7 px-2 rounded-md border text-[11px] font-medium flex items-center gap-1 shrink-0 transition-colors ${
                              isLocked
                                ? 'border-[#8f6b2e] bg-[#8f6b2e] text-[#faf6ee] cursor-pointer'
                                : hasPendingForActive
                                ? 'border-[#ded4c2] text-[#a09480] cursor-not-allowed'
                                : 'border-[#cfc0a7] bg-[#fbf8f1] text-[#5c5143] hover:border-[#8f6b2e] cursor-pointer'
                            }`}
                          >
                            {isLocked ? <Lock size={11} /> : <Unlock size={11} />}
                            <span>{isLocked ? tr(lang, '已锁', 'Locked') : tr(lang, '锁定', 'Lock')}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pending Roll Comparison Preview */}
              {hasPendingForActive && pendingRoll && (
                <div className="p-3 rounded-xl border border-[#2e6f5e]/40 bg-[#e7f0eb]/80 space-y-2.5">
                  <div className="text-[11px] font-semibold text-[#1f5646] flex items-center justify-between">
                    <span>{tr(lang, '✦ 新洗炼结果（请择一保留）', '✦ New Roll Preview (Keep or Replace)')}</span>
                    <span className="text-[10px] opacity-80">
                      {pendingRoll.tier === 'star' ? tr(lang, '星辰仙炼', 'Star Reforge') : tr(lang, '凡品洗炼', 'Standard')}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {pendingRoll.affixes.map((aff, idx) => (
                      <div key={`new_${aff.type}_${idx}`} className="px-3 py-1.5 rounded-lg bg-[#fbf8f1] border border-[#cde0d6] flex items-center gap-2 text-xs">
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${affixRarityBadgeClass(aff.rarity)}`}>
                          {affixRarityLabel(aff.rarity, lang)}
                        </span>
                        <span className={`font-semibold ${affixRarityColor(aff.rarity)}`}>
                          {formatAffix(aff, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onRejectPending}
                      className="h-9 rounded-lg border border-[#c8b99e] bg-[#fbf8f1] hover:bg-[#ebe2d2] text-[#4e4539] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Undo2 size={13} />
                      <span>{tr(lang, '保留原词条', 'Keep Old')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onAcceptPending}
                      className="h-9 rounded-lg bg-[#2e6f5e] hover:bg-[#235749] text-[#faf6ee] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Check size={13} />
                      <span>{tr(lang, '替换为新词条', 'Apply New')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Tier Selector + Reforge Action */}
            {!hasPendingForActive && (
              <div className="space-y-3 pt-2 border-t border-[#e4dac8]">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTier('standard')}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      tier === 'standard'
                        ? 'border-[#8f6b2e] bg-[#f4ead6]'
                        : 'border-[#d6c9b3] bg-[#f7f2e8] hover:border-[#bba98c]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#1f1c17]">
                      {tr(lang, '凡品洗炼', 'Standard')}
                    </div>
                    <div className="text-[10px] text-[#6d6150] tabular-nums mt-0.5">
                      80 {tr(lang, '灵石', 'Stones')} · {tr(lang, '仙品', 'Mythic')} 8%
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTier('star')}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      tier === 'star'
                        ? 'border-[#a63a2a] bg-[#f5e5e0]'
                        : 'border-[#d6c9b3] bg-[#f7f2e8] hover:border-[#bba98c]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#8e281a]">
                      {tr(lang, '星辰仙炼', 'Star Reforge')}
                    </div>
                    <div className="text-[10px] text-[#6d6150] tabular-nums mt-0.5">
                      160 {tr(lang, '灵石', 'Stones')} + 1 {tr(lang, '星辰银', 'Star')} · {tr(lang, '保底玄品', 'Rare+')}
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#6d6150] tabular-nums">
                  <span>
                    {tr(lang, '概率', 'Odds')}: {tr(lang, '凡', 'M')} {Math.round(odds.common * 100)}% · {tr(lang, '玄', 'R')} {Math.round(odds.rare * 100)}% · {tr(lang, '地', 'E')} {Math.round(odds.epic * 100)}% · {tr(lang, '仙', 'S')} {Math.round(odds.mythic * 100)}%
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-[#574d40] tabular-nums">
                  <span>
                    {tr(lang, '本次消耗', 'Cost')}
                    {validLocks.length > 0 && ` (+${REFORGE_LOCK_STONE_COST} ${tr(lang, '锁', 'lock')})`}
                  </span>
                  <span>
                    <span className={state.stones >= cost.stones ? 'text-[#8f6b2e] font-semibold' : 'text-[#a63a2a] font-semibold'}>
                      {cost.stones} {tr(lang, '灵石', 'Stones')}
                    </span>
                    {cost.ore > 0 && (
                      <>
                        {' · '}
                        <span className={ownedStarOre >= cost.ore ? 'text-[#2e6f5e] font-semibold' : 'text-[#a63a2a] font-semibold'}>
                          {tr(lang, '星辰银', 'Star Silver')} {ownedStarOre}/{cost.ore}
                        </span>
                      </>
                    )}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onReforge(activeItem.id, validLocks, tier)}
                  className={`w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    canAfford
                      ? 'bg-[#a63a2a] hover:bg-[#8e3022] text-[#faf6ee] cursor-pointer'
                      : 'bg-[#e3dac9] text-[#8d816f] cursor-not-allowed'
                  }`}
                >
                  <RefreshCw size={14} />
                  <span>
                    {tier === 'star'
                      ? tr(lang, '星辰仙炼重铸词条', 'Star Reforge Affixes')
                      : tr(lang, '凡品重铸词条', 'Reforge Affixes')}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
