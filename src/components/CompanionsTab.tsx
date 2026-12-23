import { useState } from 'react';
import { Feather, Gift, Sparkles } from 'lucide-react';
import {
  DEFAULT_RELATIONS,
  ITEMS,
  PET_EVOLUTIONS,
  PET_TYPES,
  type GameState,
  type PetType,
} from '../types';
import { COMPANION_DESC_EN, PET_EN, RELATION_EN, itemName, tr, type Lang } from '../i18n';
import { resolvePetMeta } from '../game/stats';
import {
  COMPANION_GIFTS,
  DUAL_CULT_ENERGY_COST,
  DUAL_CULT_MIN_FAVOR,
  getBondTier,
} from '../game/companions';
import { PetExpeditionPanel } from './PetExpeditionPanel';
import type { ExpeditionRoute } from '../data/expeditions';

interface CompanionsTabProps {
  lang: Lang;
  state: GameState;
  nowMs: number;
  companionSubTab: 'relations' | 'pets';
  setCompanionSubTab: (tab: 'relations' | 'pets') => void;
  companionMobileIdx: number;
  setCompanionMobileIdx: (idx: number) => void;
  petMobileIdx: number;
  setPetMobileIdx: (idx: number) => void;
  activePetType: PetType | null | undefined;
  countItem: (id: string) => number;
  onChat: (compId: string) => void;
  onToggleCompanion: (compId: string) => void;
  onGiftItem: (compId: string, itemId: string) => void;
  onGiftStonePouch: (compId: string, cost: number) => void;
  onDualCultivate: (compId: string) => void;
  onFeedPet: (petId: string) => void;
  onTogglePetActive: (petId: string) => void;
  onEvolvePet: (baseId: string) => void;
  onBuyPet: (pet: PetType) => void;
  onStartExpedition: (petId: string, route: ExpeditionRoute) => void;
  onClaimExpedition: (petId: string) => void;
  onPlayClick: () => void;
}

export function CompanionsTab({
  lang,
  state,
  nowMs,
  companionSubTab,
  setCompanionSubTab,
  companionMobileIdx,
  setCompanionMobileIdx,
  petMobileIdx,
  setPetMobileIdx,
  activePetType,
  countItem,
  onChat,
  onToggleCompanion,
  onGiftItem,
  onGiftStonePouch,
  onDualCultivate,
  onFeedPet,
  onTogglePetActive,
  onEvolvePet,
  onBuyPet,
  onStartExpedition,
  onClaimExpedition,
  onPlayClick,
}: CompanionsTabProps) {
  const [openGiftId, setOpenGiftId] = useState<string | null>(null);
  const relList = state.relations || DEFAULT_RELATIONS;
  const safeCompIdx = Math.min(companionMobileIdx, Math.max(0, relList.length - 1));
  const safePetIdx = Math.min(petMobileIdx, Math.max(0, PET_TYPES.length - 1));

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
      {/* Segmented Sub-Tab Control */}
      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
        <button
          type="button"
          onClick={() => { onPlayClick(); setCompanionSubTab('relations'); }}
          className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            companionSubTab === 'relations'
              ? 'bg-[#a63a2a]/14 text-[#7d281c]'
              : 'text-[#574d3f] hover:text-[#26211b]'
          }`}
        >
          {tr(lang, '八荒仙友', 'Companions')}
        </button>
        <button
          type="button"
          onClick={() => { onPlayClick(); setCompanionSubTab('pets'); }}
          className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            companionSubTab === 'pets'
              ? 'bg-[#4a3560]/14 text-[#4a3261]'
              : 'text-[#574d3f] hover:text-[#26211b]'
          }`}
        >
          <Feather size={14} />
          <span>{tr(lang, '御兽灵宠', 'Spirit Pets')}</span>
        </button>
      </div>

      {companionSubTab === 'relations' ? (
        <div className="space-y-3 lg:space-y-3.5">
          {/* Mobile Companion Selector Strip */}
          <div className="lg:hidden grid grid-cols-4 gap-1.5 font-sans">
            {relList.map((comp, idx) => {
              const selected = idx === safeCompIdx;
              const isAcc = state.activeCompanion === comp.id;
              const rEn = RELATION_EN[comp.id];
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => { onPlayClick(); setCompanionMobileIdx(idx); }}
                  className={`h-9 px-1.5 rounded-xl border text-xs font-medium truncate cursor-pointer flex items-center justify-center gap-1 ${
                    selected
                      ? 'border-[#a63a2a]/60 bg-[#a63a2a]/12 text-[#7d281c]'
                      : isAcc
                        ? 'border-amber-600/35 bg-[#8f6b2e]/[0.08] text-[#6e4f19]'
                        : 'border-[#d3c5ad] bg-[#f3ece0]/75 text-[#574d3f]'
                  }`}
                >
                  <span>{comp.avatar}</span>
                  <span className="truncate">{lang === 'en' && rEn ? rEn.name.split(' ')[0] : comp.name.slice(0, 3)}</span>
                </button>
              );
            })}
          </div>

          {relList.map((comp, idx) => {
            const isAccompanying = state.activeCompanion === comp.id;
            const visibleOnMobile = idx === safeCompIdx;
            const rEn = RELATION_EN[comp.id];
            const tier = getBondTier(comp.favor);
            const tierLabel = lang === 'en' ? tier.labelEn : tier.labelZh;
            const dualCd = state.dualCultCd?.[comp.id] || 0;
            const dualUnlocked = comp.favor >= DUAL_CULT_MIN_FAVOR;
            const canDualCult = dualUnlocked && dualCd <= 0 && state.exploreEnergy >= DUAL_CULT_ENERGY_COST;
            const giftDrawerOpen = openGiftId === comp.id;

            const curatedGifts = COMPANION_GIFTS.filter(g => g.isStoneGift || countItem(g.id) > 0);
            const extraInvGifts = state.inv.filter(
              it => it.qty > 0 && !COMPANION_GIFTS.some(g => g.id === it.id)
            );

            return (
              <div
                key={comp.id}
                className={`${visibleOnMobile ? 'flex' : 'hidden lg:flex'} p-4 lg:p-5 border rounded-2xl flex-col gap-3.5 ${
                  isAccompanying
                    ? 'border-[#8f6b2e]/55 bg-[#f8f1e1]'
                    : 'border-[#d3c5ad] bg-[#fbf8f1]'
                }`}
              >
                <div className="flex flex-col md:flex-row gap-3.5 lg:gap-4 justify-between">
                  <div className="flex gap-3.5 lg:gap-4 items-start flex-1 min-w-0">
                    <div
                      className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center text-xl lg:text-2xl border shrink-0 ${
                        isAccompanying ? 'bg-[#8f6b2e]/14 border-[#8f6b2e]/60' : 'bg-[#efe7d8] border-[#cfc0a7]'
                      }`}
                    >
                      {comp.avatar}
                    </div>
                    <div className="space-y-1.5 lg:space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-[#1f1c17]">
                          {lang === 'en' && rEn ? rEn.name : comp.name}
                        </h4>
                        <span className={`px-1.5 py-0.5 rounded border border-[#d3c5ad] bg-[#f4efe4] text-[10px] font-sans font-semibold ${tier.colorClass}`}>
                          {tierLabel}
                        </span>
                        <span className="text-xs text-[#6b5f4f] font-sans">
                          · {lang === 'en' && rEn ? `Likes ${rEn.likes}` : `偏好 ${comp.likes}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#574d3f] font-sans leading-relaxed line-clamp-2 lg:line-clamp-none">
                        {lang === 'en' && COMPANION_DESC_EN[comp.id] ? COMPANION_DESC_EN[comp.id].desc : comp.desc}
                      </p>
                      <div className="text-xs text-[#a63a2a] font-sans">
                        {tr(lang, '羁绊：', 'Bond: ')}
                        {lang === 'en' && COMPANION_DESC_EN[comp.id] ? COMPANION_DESC_EN[comp.id].bonusDesc : comp.bonusDesc}
                      </div>
                      <div className="flex items-center gap-2.5 pt-0.5 max-w-sm font-sans">
                        <div className="flex-1 h-2 bg-[#e7dece] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#a63a2a] rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, (comp.favor / 120) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#574d3f] tabular-nums">{comp.favor}/120</span>
                        {tier.nextFavor !== null && (
                          <span className="text-[10px] text-[#7d705e] tabular-nums hidden sm:inline">
                            {tr(lang, `下一阶 ${tier.nextFavor}`, `Next ${tier.nextFavor}`)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 md:w-56 font-sans">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onChat(comp.id)}
                        className="h-9 px-3 rounded-xl border border-[#cfc0a7] hover:border-[#a63a2a]/45 text-[#26211b] text-[13px] cursor-pointer whitespace-nowrap"
                      >
                        {tr(lang, '论道', 'Chat')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompanion(comp.id)}
                        className={`h-9 px-3 rounded-xl border text-[13px] cursor-pointer whitespace-nowrap ${
                          isAccompanying
                            ? 'border-[#8f6b2e]/50 text-[#6e4f19] bg-[#8f6b2e]/12'
                            : 'border-[#cfc0a7] hover:border-[#8f6b2e]/45 text-[#26211b]'
                        }`}
                      >
                        {isAccompanying ? tr(lang, '辞别', 'Dismiss') : tr(lang, '随行', 'Accompany')}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onPlayClick();
                          setOpenGiftId(giftDrawerOpen ? null : comp.id);
                        }}
                        className={`h-9 px-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                          giftDrawerOpen
                            ? 'border-[#a63a2a]/60 bg-[#a63a2a]/12 text-[#7d261a]'
                            : 'border-[#d3c5ad] hover:border-[#a63a2a]/45 text-[#383128]'
                        }`}
                      >
                        <Gift size={13} />
                        <span>{tr(lang, '赠礼', 'Gift')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!canDualCult}
                        onClick={() => onDualCultivate(comp.id)}
                        title={
                          !dualUnlocked
                            ? tr(lang, `需好感达 ${DUAL_CULT_MIN_FAVOR}`, `Requires ${DUAL_CULT_MIN_FAVOR} Favor`)
                            : dualCd > 0
                              ? tr(lang, `调息冷却 ${dualCd} 回合`, `Cooldown: ${dualCd} turns`)
                              : tr(lang, `耗 ${DUAL_CULT_ENERGY_COST} 体力，共修获修为/悟性/好感`, `Costs ${DUAL_CULT_ENERGY_COST} Energy for Cult/Wit/Favor`)
                        }
                        className={`h-9 px-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1 whitespace-nowrap ${
                          canDualCult
                            ? 'border-[#2e6f5e]/55 bg-[#2e6f5e]/12 hover:bg-[#2e6f5e]/20 text-[#1e5444] cursor-pointer'
                            : 'border-[#ded3bf] bg-[#f3ece0]/75 text-[#8a7d6a] cursor-not-allowed'
                        }`}
                      >
                        <Sparkles size={13} />
                        <span>
                          {!dualUnlocked
                            ? tr(lang, `双修(${DUAL_CULT_MIN_FAVOR})`, `Dual(${DUAL_CULT_MIN_FAVOR})`)
                            : dualCd > 0
                              ? tr(lang, `冷却 ${dualCd}`, `CD ${dualCd}`)
                              : tr(lang, '双修', 'Dual')}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Gifting Shelf */}
                {giftDrawerOpen && (
                  <div className="pt-3 border-t border-[#e5d9c5] space-y-2 font-sans">
                    <div className="flex items-center justify-between text-[11px] text-[#6b5f4f]">
                      <span>{tr(lang, '择物相赠（标“喜”者大幅提升好感）', 'Select a gift (Favorites give bonus favor)')}</span>
                      <span className="tabular-nums">{tr(lang, `灵石 ${state.stones}`, `Stones ${state.stones}`)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {curatedGifts.map(gift => {
                        const liked = gift.likedBy.includes(comp.id);
                        if (gift.isStoneGift) {
                          const cost = gift.stoneCost || 80;
                          const canAfford = state.stones >= cost;
                          return (
                            <button
                              key={gift.id}
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onGiftStonePouch(comp.id, cost)}
                              className={`h-8 px-2.5 rounded-lg border text-xs flex items-center gap-1 transition-colors whitespace-nowrap tabular-nums ${
                                canAfford
                                  ? 'border-[#8f6b2e]/50 bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/18 text-[#6e4f19] cursor-pointer'
                                  : 'border-[#ded3bf] bg-[#f3ece0] text-[#9b8e7b] cursor-not-allowed'
                              }`}
                            >
                              <span>{lang === 'en' ? gift.labelEn : gift.labelZh}</span>
                              {liked && <span className="text-[10px] font-bold text-[#a63a2a]">{tr(lang, '喜', '★')}</span>}
                            </button>
                          );
                        }
                        const qty = countItem(gift.id);
                        return (
                          <button
                            key={gift.id}
                            type="button"
                            onClick={() => onGiftItem(comp.id, gift.id)}
                            className="h-8 px-2.5 rounded-lg border border-[#d3c5ad] hover:border-[#a63a2a]/60 bg-[#f4efe4] text-xs text-[#26211b] flex items-center gap-1 cursor-pointer whitespace-nowrap tabular-nums"
                          >
                            <span>{lang === 'en' ? gift.labelEn : gift.labelZh} ×{qty}</span>
                            {liked && <span className="text-[10px] font-bold text-[#a63a2a]">{tr(lang, '喜', '★')}</span>}
                          </button>
                        );
                      })}
                      {extraInvGifts.slice(0, 6).map(it => {
                        const d = ITEMS.find(x => x.id === it.id);
                        if (!d) return null;
                        return (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => onGiftItem(comp.id, it.id)}
                            className="h-8 px-2.5 rounded-lg border border-[#ded3bf] hover:border-[#a63a2a]/45 bg-[#fbf8f1] text-xs text-[#4e4538] cursor-pointer whitespace-nowrap tabular-nums"
                          >
                            {itemName(lang, d.id, d.name)} ×{it.qty}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 lg:space-y-4">
          {/* Active Pet Summary */}
          <div className="p-3 lg:p-5 border border-[#d3c5ad] bg-[#fbf8f1] rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 lg:gap-3">
            <div className="flex items-center gap-3 lg:gap-3.5">
              <div
                className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-xl lg:text-2xl border shrink-0 ${
                  activePetType ? 'bg-[#4a3560]/12 border-purple-400/60' : 'bg-[#efe7d8] border-[#cfc0a7] text-[#6b5f4f]'
                }`}
              >
                {activePetType ? activePetType.icon : '☁️'}
              </div>
              <div>
                <div className="text-[13px] lg:text-sm font-bold text-[#4a3261]">
                  {activePetType
                    ? tr(lang, `出战灵宠 · ${activePetType.name}`, `Active Pet · ${PET_EN[activePetType.id]?.name || activePetType.name}`)
                    : tr(lang, '未派遣出战灵宠', 'No active spirit pet')}
                </div>
                <div className="text-[11px] lg:text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 truncate">
                  {activePetType
                    ? (lang === 'en' ? (PET_EN[activePetType.id]?.desc || activePetType.desc) : activePetType.desc)
                    : tr(lang, '契约并出战灵宠后可获得属性增益', 'Summon and deploy a spirit pet for passive bonuses.')}
                </div>
              </div>
            </div>
            <div className="text-[11px] lg:text-xs text-[#574d3f] font-sans tabular-nums shrink-0">
              {tr(
                lang,
                `灵兽丹 ×${countItem('pet_food')} · 天灵丹 ×${countItem('pet_food_adv')} · 神兽仙粮 ×${countItem('pet_food_myth')}`,
                `Beast ×${countItem('pet_food')} · Sky ×${countItem('pet_food_adv')} · Myth ×${countItem('pet_food_myth')}`
              )}
            </div>
          </div>

          {/* Mobile 6-Pet Selector Grid */}
          <div className="lg:hidden grid grid-cols-3 gap-1.5 font-sans">
            {PET_TYPES.map((pt, idx) => {
              const evoDef = PET_EVOLUTIONS.find(e => e.id === pt.id);
              const ownedEvo = evoDef ? state.pets?.find(p => p.id === evoDef.next) : undefined;
              const displayId = ownedEvo ? evoDef!.next : pt.id;
              const displayMeta = resolvePetMeta(displayId) || pt;
              const selected = idx === safePetIdx;
              const isActive = state.activePet === displayId;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => { onPlayClick(); setPetMobileIdx(idx); }}
                  className={`h-9 px-2 rounded-xl border text-xs font-medium truncate cursor-pointer flex items-center justify-center gap-1 ${
                    selected
                      ? 'border-purple-400/60 bg-[#4a3560]/12 text-[#3e2954]'
                      : isActive
                        ? 'border-amber-600/40 bg-[#8f6b2e]/[0.07] text-[#6e4f19]'
                        : 'border-[#d3c5ad] bg-[#f3ece0]/75 text-[#574d3f]'
                  }`}
                >
                  <span>{displayMeta.icon}</span>
                  <span className="truncate">{lang === 'en' ? (PET_EN[displayId]?.name || displayMeta.name) : displayMeta.name}</span>
                </button>
              );
            })}
          </div>

          {/* Pet Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {PET_TYPES.map((pt, idx) => {
              const evoDef = PET_EVOLUTIONS.find(e => e.id === pt.id);
              const ownedEvo = evoDef ? state.pets?.find(p => p.id === evoDef.next) : undefined;
              const ownedBase = state.pets?.find(p => p.id === pt.id);
              const owned = ownedEvo || ownedBase;
              const displayId = ownedEvo ? evoDef!.next : pt.id;
              const displayMeta = resolvePetMeta(displayId) || pt;
              const isActive = state.activePet === displayId;
              const totalPetFood = countItem('pet_food') + countItem('pet_food_adv') + countItem('pet_food_myth');
              const hasFood = totalPetFood > 0;
              const currentLv = owned ? owned.lv : 1;
              const maxExp = currentLv * 60;
              const lvMult = 1 + (currentLv - 1) * 0.12;
              const currentBonusPercent = (displayMeta.val * lvMult * 100).toFixed(0);
              const visibleOnMobile = idx === safePetIdx;
              const canEvolve = Boolean(ownedBase && evoDef && ownedBase.lv >= evoDef.reqLv && state.stones >= evoDef.cost);
              const bonusText =
                displayMeta.bonus === 'atkPct'
                  ? tr(lang, `太初攻击 +${currentBonusPercent}%`, `ATK +${currentBonusPercent}%`)
                  : displayMeta.bonus === 'defPct'
                    ? tr(lang, `九玄防御 +${currentBonusPercent}%`, `DEF +${currentBonusPercent}%`)
                    : displayMeta.bonus === 'spRegen'
                      ? tr(lang, `灵力恢复 +${currentBonusPercent}%`, `SP Regen +${currentBonusPercent}%`)
                      : displayMeta.bonus === 'dodge'
                        ? tr(lang, `闪避概率 +${currentBonusPercent}%`, `Dodge +${currentBonusPercent}%`)
                        : displayMeta.bonus === 'fireDmgPet'
                          ? tr(lang, `火元伤害 +${currentBonusPercent}%`, `Fire DMG +${currentBonusPercent}%`)
                          : tr(lang, `全维属性 +${currentBonusPercent}%`, `All Stats +${currentBonusPercent}%`);

              return (
                <div
                  key={pt.id}
                  className={`${visibleOnMobile ? 'flex' : 'hidden lg:flex'} p-4 lg:p-5 border rounded-2xl flex-col justify-between gap-3 lg:gap-3.5 ${
                    isActive
                      ? 'border-[#a63a2a]/55 bg-[#4a3560]/[0.05]'
                      : ownedEvo
                        ? 'border-amber-600/35 bg-amber-500/[0.04]'
                        : 'border-[#d3c5ad] bg-[#fbf8f1]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border shrink-0 ${
                        isActive ? 'bg-[#4a3560]/12 border-purple-400' : owned ? 'bg-[#efe7d8] border-[#c7b79c]' : 'bg-[#f3ece0]/75 border-[#ded3bf] opacity-45 grayscale'
                      }`}
                    >
                      {displayMeta.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[#1f1c17]">
                          {lang === 'en' ? (PET_EN[displayId]?.name || displayMeta.name) : displayMeta.name}
                        </span>
                        {ownedEvo && (
                          <span className="text-[10px] text-[#7f5b1d] font-sans">
                            {tr(lang, '✦ 进阶', '✦ Evolved')}
                          </span>
                        )}
                        {owned && <span className="text-xs text-[#574d3f] font-sans tabular-nums">Lv.{owned.lv}</span>}
                        {isActive && <span className="text-[11px] text-[#583b73] font-sans">· {tr(lang, '出战中', 'Active')}</span>}
                      </div>
                      <p className="text-xs text-[#574d3f] font-sans mt-1 truncate">{bonusText}</p>
                    </div>
                  </div>

                  {owned && (
                    <div className="space-y-1.5 font-sans">
                      <div className="flex justify-between text-[11px] text-[#6b5f4f] tabular-nums">
                        <span>{tr(lang, `修灵 ${owned.exp || 0}/${maxExp}`, `EXP ${owned.exp || 0}/${maxExp}`)}</span>
                        <span>{tr(lang, `羁绊 ${owned.affinity || 10}`, `Bond ${owned.affinity || 10}`)}</span>
                      </div>
                      <div className="h-2 bg-[#e7dece] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#a63a2a] rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, ((owned.exp || 0) / maxExp) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 font-sans">
                    {owned ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onFeedPet(displayId)}
                          disabled={!hasFood}
                          className={`h-9 px-3.5 rounded-xl border text-[13px] flex-1 cursor-pointer whitespace-nowrap ${
                            hasFood
                              ? 'border-[#8f6b2e]/40 text-[#7d281c] hover:bg-[#4a3560]/10'
                              : 'border-[#ded3bf] text-[#7d705e] cursor-not-allowed'
                          }`}
                        >
                          {tr(lang, `喂丹 (${totalPetFood})`, `Feed (${totalPetFood})`)}
                        </button>
                        <button
                          type="button"
                          onClick={() => onTogglePetActive(displayId)}
                          className={`h-9 px-4 rounded-xl border text-[13px] cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'border-rose-400/40 text-[#942f21] bg-[#a63a2a]/10'
                              : 'border-[#a63a2a]/40 text-[#1f1c17] hover:bg-[#a63a2a]/12'
                          }`}
                        >
                          {isActive ? tr(lang, '召回', 'Recall') : tr(lang, '出战', 'Deploy')}
                        </button>
                        {ownedBase && evoDef && (
                          <button
                            type="button"
                            onClick={() => onEvolvePet(pt.id)}
                            disabled={!canEvolve}
                            className={`h-8 w-full px-3 rounded-xl border text-xs cursor-pointer transition-colors tabular-nums ${
                              canEvolve
                                ? 'border-amber-600/55 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-[#8f6b2e]/22'
                                : 'border-[#d8ccb7] text-[#6b5f4f] cursor-not-allowed'
                            }`}
                          >
                            {tr(
                              lang,
                              `血脉进阶 → ${evoDef.name} (Lv.${evoDef.reqLv} · ${evoDef.cost}石)`,
                              `Evolve → ${PET_EN[evoDef.next]?.name || evoDef.name} (Lv.${evoDef.reqLv} · ${evoDef.cost})`
                            )}
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onBuyPet(pt)}
                        className="h-9 px-4 rounded-xl border border-amber-600/35 bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/16 text-[#6e4f19] text-[13px] w-full cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        {tr(lang, `契约召唤 · ${pt.price} 灵石`, `Summon · ${pt.price} Stones`)}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <PetExpeditionPanel
            lang={lang}
            state={state}
            nowMs={nowMs}
            onStartExpedition={onStartExpedition}
            onClaimExpedition={onClaimExpedition}
          />
        </div>
      )}
    </div>
  );
}
