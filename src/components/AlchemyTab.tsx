import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GameState, ITEMS, RECIPES, Recipe } from '../types';
import { itemName, Lang, RECIPE_EN, tr } from '../i18n';
import { getFurnaceTier, getNextFurnaceTier } from '../game/furnace';
import { RealmBanner } from './RealmBanner';

interface AlchemyTabProps {
  lang: Lang;
  state: GameState;
  alchemyPage: number;
  countItem: (id: string) => number;
  onChangePage: (fn: (p: number) => number) => void;
  onToggleAutoAlchemy: () => void;
  onUpgradeFurnace: () => void;
  onBrewPill: (rcp: Recipe, requestedQty?: number) => void;
}

export const AlchemyTab: React.FC<AlchemyTabProps> = ({
  lang,
  state: S,
  alchemyPage,
  countItem,
  onChangePage,
  onToggleAutoAlchemy,
  onUpgradeFurnace,
  onBrewPill,
}) => {
  const totalAlchemyPages = Math.ceil(RECIPES.length / 6);
  const curFurnace = getFurnaceTier(S.furnaceLv);
  const nextFurnace = getNextFurnaceTier(S.furnaceLv);
  const nextOreDef = nextFurnace?.oreCost ? ITEMS.find(x => x.id === nextFurnace.oreCost?.id) : null;
  const hasFurnaceOre = !nextFurnace?.oreCost || countItem(nextFurnace.oreCost.id) >= nextFurnace.oreCost.qty;
  const canUpgradeFurnace = Boolean(nextFurnace && S.stones >= nextFurnace.stoneCost && hasFurnaceOre);

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-5">
      <RealmBanner
        compact
        lang={lang}
        variant="alchemy"
        title={tr(
          lang,
          `${curFurnace.nameZh} · 丹道 Lv.${S.alchemyLv}`,
          `${curFurnace.nameEn} · Alchemy Lv.${S.alchemyLv}`
        )}
        subtitle={tr(
          lang,
          '升阶灵鼎可提升成丹品质、省草率与异变机缘。',
          'Upgrade your pill furnace to raise quality, herb saving, and mutation chances.'
        )}
        meta={tr(lang, `灵草 ${countItem('herb')}`, `Herbs ${countItem('herb')}`)}
      />

      <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-2.5 lg:gap-3">
          <div>
            <h4 className="text-sm font-bold text-[#1f5c6b] tracking-wider">
              {tr(
                lang,
                `${curFurnace.nameZh} · 丹道 Lv.${S.alchemyLv}`,
                `${curFurnace.nameEn} · Alchemy Lv.${S.alchemyLv}`
              )}
            </h4>
            <p className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
              {tr(
                lang,
                `经验 ${S.alchemyExp}/${S.alchemyLv * 50} · 丹方 ${S.recipes.length}/${RECIPES.length} · 灵草 ${countItem('herb')} · 异变 ${S.mutatedPills || 0}`,
                `EXP ${S.alchemyExp}/${S.alchemyLv * 50} · Recipes ${S.recipes.length}/${RECIPES.length} · Herbs ${countItem('herb')} · Mutated ${S.mutatedPills || 0}`
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleAutoAlchemy}
            className={`h-8 lg:h-9 px-3 lg:px-4 rounded-xl border text-xs lg:text-[13px] font-sans transition-colors whitespace-nowrap cursor-pointer ${
              S.autoAlchemy
                ? 'border-emerald-400/40 text-[#24614f] bg-[#2e6f5e]/10'
                : 'border-[#cfc0a7] text-[#574d3f] hover:text-[#26211b]'
            }`}
          >
            {S.autoAlchemy ? tr(lang, '自动炼丹：开启', 'Auto Brew: ON') : tr(lang, '自动炼丹：关闭', 'Auto Brew: OFF')}
          </button>
        </div>

        <div className="pt-2.5 border-t border-[#e5dac6] flex flex-wrap items-center justify-between gap-2 font-sans text-xs">
          <div className="text-[#574d3f] space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <span className="font-semibold text-[#7f5b1d]">
                {tr(lang, `丹炉 Lv.${curFurnace.lv}/4`, `Furnace Lv.${curFurnace.lv}/4`)}
              </span>
              <span>{tr(lang, `品质+${Math.round(curFurnace.qualityBonus * 100)}%`, `Quality +${Math.round(curFurnace.qualityBonus * 100)}%`)}</span>
              <span>·</span>
              <span>
                {tr(
                  lang,
                  `异变 ${Math.round((curFurnace.mutationChance + S.luck * 0.002 + Math.max(0, S.alchemyLv - 1) * 0.01) * 100)}%`,
                  `Mutation ${Math.round((curFurnace.mutationChance + S.luck * 0.002 + Math.max(0, S.alchemyLv - 1) * 0.01) * 100)}%`
                )}
              </span>
              <span>·</span>
              <span>{tr(lang, `省草 ${Math.round(curFurnace.herbSaveChance * 100)}%`, `Save ${Math.round(curFurnace.herbSaveChance * 100)}%`)}</span>
            </div>
            <p className="text-[11px] text-[#7a6d59]">{lang === 'en' ? curFurnace.descEn : curFurnace.descZh}</p>
          </div>
          {nextFurnace ? (
            <button
              type="button"
              disabled={!canUpgradeFurnace}
              onClick={onUpgradeFurnace}
              className={`h-8 px-3 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors tabular-nums ${
                canUpgradeFurnace
                  ? 'border-[#8f6b2e]/55 bg-[#8f6b2e]/14 hover:bg-[#8f6b2e]/24 text-[#6e4f19] cursor-pointer'
                  : 'border-[#d8ccb7] bg-[#f3ece0] text-[#8a7d6a] cursor-not-allowed'
              }`}
            >
              {tr(
                lang,
                `升阶${nextFurnace.nameZh} (${nextFurnace.stoneCost}石${nextFurnace.oreCost ? ` + ${nextOreDef?.name || nextFurnace.oreCost.id}×${nextFurnace.oreCost.qty}` : ''})`,
                `Upgrade (${nextFurnace.stoneCost} Stones${nextFurnace.oreCost ? ` + ${nextOreDef ? itemName(lang, nextOreDef.id, nextOreDef.name) : nextFurnace.oreCost.id}×${nextFurnace.oreCost.qty}` : ''})`
              )}
            </button>
          ) : (
            <span className="text-[11px] font-semibold text-[#7f5b1d] px-2.5 py-1 rounded-lg bg-[#8f6b2e]/12 border border-[#8f6b2e]/30">
              {tr(lang, '已达神鼎圆满', 'Max Furnace')}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 lg:gap-3.5">
        {RECIPES.map((rcp, rcpIdx) => {
          const inPage = rcpIdx >= alchemyPage * 6 && rcpIdx < (alchemyPage + 1) * 6;
          const learned = S.recipes.includes(rcp.id);
          const herbCount = countItem('herb');
          const canCraft = learned && herbCount >= rcp.need;
          const maxBrewQty = Math.floor(herbCount / rcp.need);

          return (
            <div
              key={rcp.id}
              className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl bg-[#fbf8f1] flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-3 ${
                learned ? 'border-[#d3c5ad]' : 'border-dashed border-[#ded3bf] opacity-50'
              }`}
            >
              <div className="min-w-0">
                <span className="text-[13px] lg:text-sm font-bold text-[#26211b] block truncate">
                  {lang === 'en' ? (RECIPE_EN[rcp.id]?.name || rcp.name) : rcp.name}
                </span>
                <span className="text-[11px] lg:text-xs text-[#6b5f4f] font-sans mt-0.5 lg:mt-1 block truncate">
                  {lang === 'en' ? (RECIPE_EN[rcp.id]?.desc || rcp.desc) : rcp.desc}
                </span>
              </div>
              {learned ? (
                <div className="flex items-center gap-1.5 shrink-0 font-sans">
                  <button
                    type="button"
                    onClick={() => onBrewPill(rcp, 1)}
                    className={`h-8 lg:h-9 px-2.5 lg:px-3 rounded-xl text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                      canCraft
                        ? 'border-emerald-400/40 text-[#24614f] bg-[#2e6f5e]/10 hover:bg-[#2e6f5e]/16'
                        : 'border-[#d8ccb7] text-[#6b5f4f] cursor-not-allowed'
                    }`}
                  >
                    {canCraft ? tr(lang, `炼制 (${rcp.need})`, `Brew (${rcp.need})`) : tr(lang, `缺草 (${rcp.need})`, `Need ${rcp.need}`)}
                  </button>
                  {maxBrewQty >= 2 && (
                    <button
                      type="button"
                      onClick={() => onBrewPill(rcp, 5)}
                      className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-emerald-400/30 text-[#1e5444] bg-emerald-500/[0.07] hover:bg-[#2e6f5e]/16 cursor-pointer"
                      title={tr(lang, '批量炼制 5 炉', 'Brew up to 5×')}
                    >
                      ×{Math.min(5, maxBrewQty)}
                    </button>
                  )}
                  {maxBrewQty >= 6 && (
                    <button
                      type="button"
                      onClick={() => onBrewPill(rcp, -1)}
                      className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-amber-400/35 text-[#6e4f19] bg-amber-500/[0.08] hover:bg-[#8f6b2e]/16 cursor-pointer"
                      title={tr(lang, '一键全部炼制', 'Brew Max')}
                    >
                      {tr(lang, '全炼', 'Max')}
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-xs text-[#7d705e] font-sans shrink-0">{tr(lang, '未解锁', 'Locked')}</span>
              )}
            </div>
          );
        })}
      </div>

      {totalAlchemyPages > 1 && (
        <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
          <button
            type="button"
            disabled={alchemyPage === 0}
            onClick={() => onChangePage(p => Math.max(0, p - 1))}
            className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
          >
            <ChevronLeft size={14} />
            <span>{tr(lang, '上一页', 'Prev')}</span>
          </button>
          <span className="text-[#6b5f4f] tabular-nums">
            {alchemyPage + 1} / {totalAlchemyPages}
          </span>
          <button
            type="button"
            disabled={alchemyPage >= totalAlchemyPages - 1}
            onClick={() => onChangePage(p => Math.min(totalAlchemyPages - 1, p + 1))}
            className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
          >
            <span>{tr(lang, '下一页', 'Next')}</span>
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
