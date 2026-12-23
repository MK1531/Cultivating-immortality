import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Hammer,
  Layers,
  Lock,
  RefreshCw,
  Shield,
  Sparkles,
  Sword,
} from 'lucide-react';
import {
  ARTIFACT_BLUEPRINTS,
  ArtifactBlueprint,
  GameState,
  ITEMS,
  Item,
  REALMS,
  TRIBULATION_WEAPONS,
} from '../types';
import { itemDesc, itemName, Lang, TRIB_WEAPON_EN, tr } from '../i18n';
import { ReforgeTier } from '../data/affixes';
import { ReforgePanel, PendingReforge } from './ReforgePanel';
import { ArtifactSetsPanel } from './ArtifactSetsPanel';
import { RealmBanner } from './RealmBanner';

export type ArtifactSubTab = 'forge' | 'enchant' | 'reforge' | 'sets' | 'tribulation';

interface ArtifactsTabProps {
  lang: Lang;
  state: GameState;
  artifactSubTab: ArtifactSubTab;
  artifactPage: number;
  tribWeaponBonus: { count: number; btBonus: number };
  pendingReforge: PendingReforge | null;
  countItem: (id: string) => number;
  getItemDisplayMeta: (def: Item) => { color: string };
  onChangeSubTab: (tab: ArtifactSubTab) => void;
  onChangePage: (fn: (p: number) => number) => void;
  onCraftArtifact: (bp: ArtifactBlueprint, qty: number) => void;
  onUpgradeEquipment: (id: string) => void;
  onTriggerEnchantment: (id: string, kind: 'enchant_stone' | 'enchant_crystal') => void;
  onReforgeItem: (itemId: string, tier: ReforgeTier, lockedIdx: number | null) => void;
  onAcceptPendingReforge: () => void;
  onRejectPendingReforge: () => void;
  onForgeHeavenlyWeapon: (weaponId: string) => void;
  onBuyTribulationWeapon: (tw: (typeof TRIBULATION_WEAPONS)[number]) => void;
}

export const ArtifactsTab: React.FC<ArtifactsTabProps> = ({
  lang,
  state: S,
  artifactSubTab,
  artifactPage,
  tribWeaponBonus,
  pendingReforge,
  countItem,
  getItemDisplayMeta,
  onChangeSubTab,
  onChangePage,
  onCraftArtifact,
  onUpgradeEquipment,
  onTriggerEnchantment,
  onReforgeItem,
  onAcceptPendingReforge,
  onRejectPendingReforge,
  onForgeHeavenlyWeapon,
  onBuyTribulationWeapon,
}) => {
  const artifactLv = S.artifactLv || 1;
  const artifactExp = S.artifactExp || 0;
  const ownedBps = S.blueprints || [];
  const totalForgePages = Math.ceil(ARTIFACT_BLUEPRINTS.length / 4);
  const safeForgePage = Math.min(artifactPage, Math.max(0, totalForgePages - 1));
  const oreIds = ['ore_cold_iron', 'stone_up', 'ore_star_silver', 'ore_flame_gold', 'stone_high', 'ore_void_jade'];

  const equippedIds = Object.values(S.equipped || {}).filter((id): id is string => Boolean(id));
  const invEquipIds = S.inv
    .map(i => i.id)
    .filter(id => {
      if (equippedIds.includes(id)) return false;
      const def = ITEMS.find(x => x.id === id);
      return Boolean(def && ['atk', 'def', 'hp', 'eff'].includes(def.effect));
    });
  const gearEntries = [
    ...equippedIds.map(id => ({ id, equipped: true })),
    ...invEquipIds.map(id => ({ id, equipped: false })),
  ];

  const enchantStoneCount = countItem('enchant_stone');
  const enchantCrystalCount = countItem('enchant_crystal');

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-4">
      <RealmBanner
        compact
        lang={lang}
        variant="forge"
        title={tr(lang, `离火炼器坊 · Lv.${artifactLv}`, `Artifact Forge · Lv.${artifactLv}`)}
        subtitle={tr(
          lang,
          '铸造灵兵、洗炼词条、激活套装共鸣与永久天兵铭魂。',
          'Forge gear, reforge affixes, trigger 2-piece set bonuses, and craft eternal heavenly relics.'
        )}
        meta={tr(lang, `灵石 ${S.stones}`, `Stones ${S.stones}`)}
      />

      {/* Header Card */}
      <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-2.5">
          <div>
            <h4 className="text-sm font-bold text-[#7f5b1d] tracking-wider flex items-center gap-2">
              <Hammer size={15} className="text-[#8f6b2e]" />
              <span>{tr(lang, `离火炼器坊 · Lv.${artifactLv}`, `Artifact Forge · Lv.${artifactLv}`)}</span>
            </h4>
            <p className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
              {tr(
                lang,
                `经验 ${artifactExp}/${artifactLv * 60} · 图谱 ${ownedBps.length}/${ARTIFACT_BLUEPRINTS.length} · 已铸 ${S.totalForged || 0} 件 · 天兵 ${(S.heavenlyWeapons || []).length}/3`,
                `EXP ${artifactExp}/${artifactLv * 60} · BPs ${ownedBps.length}/${ARTIFACT_BLUEPRINTS.length} · Forged ${S.totalForged || 0} · Relics ${(S.heavenlyWeapons || []).length}/3`
              )}
            </p>
          </div>
          <div className="flex flex-wrap p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans gap-0.5">
            {([
              { key: 'forge', icon: Hammer, zh: '图谱铸造', en: 'Forge', cls: 'bg-[#8f6b2e]/16 text-[#6e4f19]' },
              { key: 'enchant', icon: Sparkles, zh: '淬炼附魔', en: 'Enchant', cls: 'bg-[#4a3560]/14 text-[#4a3261]' },
              { key: 'reforge', icon: RefreshCw, zh: '洗炼', en: 'Reforge', cls: 'bg-[#2e6f5e]/15 text-[#225849]' },
              { key: 'sets', icon: Layers, zh: '套装天兵', en: 'Sets', cls: 'bg-[#1f5c6b]/15 text-[#1b4e5a]' },
              { key: 'tribulation', icon: Crown, zh: '本命神兵', en: 'Relics', cls: 'bg-[#a63a2a]/16 text-[#7d261a]' },
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onChangeSubTab(tab.key)}
                  className={`h-7 lg:h-8 px-2.5 lg:px-3 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                    artifactSubTab === tab.key ? `${tab.cls} font-medium` : 'text-[#574d3f] hover:text-[#26211b]'
                  }`}
                >
                  <Icon size={12} />
                  <span>{lang === 'en' ? tab.en : tab.zh}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Material Strip */}
        {(artifactSubTab === 'forge' || artifactSubTab === 'sets') ? (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-2 border-t border-[#ded3bf] font-sans">
            {oreIds.map(id => {
              const def = ITEMS.find(x => x.id === id);
              const qty = countItem(id);
              return (
                <div
                  key={id}
                  className="px-2 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between gap-1 text-[11px]"
                >
                  <span className={`truncate ${qty > 0 ? 'text-[#733c17]' : 'text-[#6b5f4f]'}`}>
                    {def ? itemName(lang, def.id, def.name) : id}
                  </span>
                  <span className={`tabular-nums shrink-0 ${qty > 0 ? 'text-[#7f5b1d] font-medium' : 'text-[#7d705e]'}`}>
                    {qty}
                  </span>
                </div>
              );
            })}
          </div>
        ) : artifactSubTab === 'reforge' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-[#ded3bf] font-sans">
            <div className="px-2.5 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between text-[11px]">
              <span className="text-[#383128]">{tr(lang, '灵石', 'Stones')}</span>
              <span className="tabular-nums font-semibold text-[#8f6b2e]">{S.stones}</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between text-[11px]">
              <span className={countItem('ore_star_silver') > 0 ? 'text-[#225849]' : 'text-[#6b5f4f]'}>
                {tr(lang, '星辰银', 'Star Silver')}
              </span>
              <span className={`tabular-nums font-semibold ${countItem('ore_star_silver') > 0 ? 'text-[#2e6f5e]' : 'text-[#7d705e]'}`}>
                {countItem('ore_star_silver')}
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between text-[11px]">
              <span className="text-[#6b5f4f]">{tr(lang, '凡品洗炼', 'Standard')}</span>
              <span className="tabular-nums font-medium text-[#383128]">80 {tr(lang, '灵石', 'Stones')}</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between text-[11px]">
              <span className="text-[#6b5f4f]">{tr(lang, '词条锁定', 'Slot Lock')}</span>
              <span className="tabular-nums font-medium text-[#a63a2a]">+60 {tr(lang, '灵石', 'Stones')}</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-[#ded3bf] font-sans">
            {[
              { id: 'stone_up', label: tr(lang, '玄铁精粹', 'Iron Essence') },
              { id: 'stone_high', label: tr(lang, '天外陨铁', 'Meteor Iron') },
              { id: 'enchant_stone', label: tr(lang, '附魔石', 'Enchant Stone') },
              { id: 'enchant_crystal', label: tr(lang, '附魔水晶', 'Enchant Crystal') },
            ].map(m => {
              const qty = countItem(m.id);
              return (
                <div
                  key={m.id}
                  className="px-2.5 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between text-[11px]"
                >
                  <span className={qty > 0 ? 'text-[#383128]' : 'text-[#6b5f4f]'}>{m.label}</span>
                  <span className={`tabular-nums font-medium ${qty > 0 ? 'text-[#583b73]' : 'text-[#7d705e]'}`}>{qty}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FORGE SUB-TAB */}
      {artifactSubTab === 'forge' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3.5">
            {ARTIFACT_BLUEPRINTS.map((bp, bpIdx) => {
              const inPage = bpIdx >= safeForgePage * 4 && bpIdx < (safeForgePage + 1) * 4;
              const learned = ownedBps.includes(bp.id);
              const lvOk = artifactLv >= bp.minLevel;
              const resultItem = ITEMS.find(x => x.id === bp.result);
              const hasAllMats = bp.materials.every(m => countItem(m.id) >= m.qty);
              const canForge = learned && lvOk && hasAllMats && S.stones >= bp.stoneCost;
              const isWeapon = bp.slot === 'weapon';

              return (
                <div
                  key={bp.id}
                  className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl bg-[#fbf8f1] flex-col justify-between gap-2.5 ${
                    learned ? 'border-[#d3c5ad]' : 'border-dashed border-[#ded3bf] opacity-55'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {isWeapon ? <Sword size={13} className="text-[#a63a2a] shrink-0" /> : <Shield size={13} className="text-[#2e6f5e] shrink-0" />}
                        <span className="text-[13px] lg:text-sm font-bold text-[#1f1c17] truncate">
                          {resultItem ? itemName(lang, resultItem.id, resultItem.name) : bp.name}
                        </span>
                        <span className="text-[11px] text-[#6b5f4f] font-sans shrink-0">
                          · {isWeapon ? tr(lang, '武器', 'Weapon') : tr(lang, '护甲', 'Armor')}
                        </span>
                      </div>
                      <p className="text-[11px] lg:text-xs text-[#7f5b1d]/90 font-sans mt-1">
                        {resultItem ? itemDesc(lang, resultItem.id, resultItem.desc) : ''} · {tr(lang, `需炼器 Lv.${bp.minLevel}`, `Forge Lv.${bp.minLevel}`)}
                      </p>
                    </div>
                    {learned ? (
                      <div className="flex items-center gap-1.5 shrink-0 font-sans">
                        <button
                          type="button"
                          onClick={() => onCraftArtifact(bp, 1)}
                          className={`h-8 lg:h-9 px-2.5 lg:px-3 rounded-xl text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                            canForge
                              ? 'border-amber-400/50 text-[#6e4f19] bg-[#8f6b2e]/14 hover:bg-amber-500/25'
                              : 'border-[#d8ccb7] text-[#6b5f4f] hover:border-[#c1b094]'
                          }`}
                        >
                          {!lvOk ? tr(lang, `需Lv.${bp.minLevel}`, `Lv.${bp.minLevel}`) : tr(lang, '铸造', 'Forge')}
                        </button>
                        {canForge && (
                          <>
                            <button
                              type="button"
                              onClick={() => onCraftArtifact(bp, 5)}
                              className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-amber-400/35 text-[#6e4f19] bg-amber-500/[0.08] hover:bg-[#8f6b2e]/16 cursor-pointer"
                            >
                              ×5
                            </button>
                            <button
                              type="button"
                              onClick={() => onCraftArtifact(bp, -1)}
                              className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-rose-400/35 text-[#7d261a] bg-rose-500/[0.08] hover:bg-[#a63a2a]/16 cursor-pointer"
                            >
                              {tr(lang, '全铸', 'Max')}
                            </button>
                          </>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[#7d705e] font-sans shrink-0 flex items-center gap-1">
                        <Lock size={11} />
                        <span>{tr(lang, '未解锁', 'Locked')}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 border-t border-[#ded3bf] text-[11px] font-sans">
                    {bp.materials.map(m => {
                      const mDef = ITEMS.find(x => x.id === m.id);
                      const owned = countItem(m.id);
                      const ok = owned >= m.qty;
                      return (
                        <span key={m.id} className={`tabular-nums ${ok ? 'text-[#24614f]/90' : 'text-[#6b5f4f]'}`}>
                          {mDef ? itemName(lang, mDef.id, mDef.name) : m.id} {owned}/{m.qty}
                        </span>
                      );
                    })}
                    <span className={`tabular-nums ml-auto ${S.stones >= bp.stoneCost ? 'text-[#7f5b1d]/90' : 'text-[#a63a2a]/80'}`}>
                      {bp.stoneCost} {tr(lang, '灵石', 'Stones')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {totalForgePages > 1 && (
            <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
              <button
                type="button"
                disabled={safeForgePage === 0}
                onClick={() => onChangePage(p => Math.max(0, p - 1))}
                className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft size={14} />
                <span>{tr(lang, '上一页', 'Prev')}</span>
              </button>
              <span className="text-[#6b5f4f] tabular-nums">
                {safeForgePage + 1} / {totalForgePages}
              </span>
              <button
                type="button"
                disabled={safeForgePage >= totalForgePages - 1}
                onClick={() => onChangePage(p => Math.min(totalForgePages - 1, p + 1))}
                className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
              >
                <span>{tr(lang, '下一页', 'Next')}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </>
      )}

      {/* ENCHANT & ENHANCE SUB-TAB */}
      {artifactSubTab === 'enchant' && (
        <div className="space-y-2.5 lg:space-y-3 overflow-y-auto max-h-[60vh] lg:max-h-none pr-0.5">
          <div className="px-3 py-2 rounded-xl border border-purple-400/20 bg-purple-500/[0.05] text-[11px] font-sans text-[#4a3261]/90">
            {tr(
              lang,
              '✦ 铭纹法则：仅【已装备】兵甲的附魔铭纹会计入人物战力面板；储物袋中未装备的铭纹暂不生效。',
              '✦ Enchant Rule: Only enchantments on currently equipped gear contribute to your combat stats.'
            )}
          </div>
          {gearEntries.length === 0 ? (
            <div className="p-8 border border-dashed border-[#cfc0a7] rounded-2xl bg-[#fbf8f1] text-center space-y-1.5">
              <p className="text-sm text-[#574d3f]">{tr(lang, '暂无可淬炼的武器或护甲', 'No weapons or armor to refine')}</p>
              <p className="text-xs text-[#7d705e] font-sans">
                {tr(lang, '可前往【图谱铸造】锻造兵甲，或在万宝坊市、秘境中获取装备。', 'Forge gear in the Forge tab, or obtain gear from the Market and Realms.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3.5">
              {gearEntries.map(({ id, equipped }) => {
                const itemDef = ITEMS.find(x => x.id === id);
                if (!itemDef) return null;
                const lv = S.equipLv[id] || 0;
                const ench = S.enchantSlots[id];
                const statMult = itemDef.effect === 'eff' ? 1 + lv * 0.2 : 1 + lv * 0.3;
                const scaledVal = itemDef.effect === 'eff'
                  ? `+${Math.round(itemDef.val * statMult * 100)}%`
                  : `+${Math.floor(itemDef.val * statMult)}`;
                const statLabel =
                  itemDef.effect === 'atk'
                    ? tr(lang, '攻击', 'ATK')
                    : itemDef.effect === 'def'
                      ? tr(lang, '防御', 'DEF')
                      : itemDef.effect === 'hp'
                        ? tr(lang, '生命', 'HP')
                        : tr(lang, '修炼', 'Cult');
                const meta = getItemDisplayMeta(itemDef);

                const upMatId = lv < 5 ? 'stone_up' : 'stone_high';
                const upMatName = lv < 5 ? tr(lang, '玄铁', 'Iron') : tr(lang, '陨铁', 'Meteor');
                const upMatQty = lv < 5 ? 1 + Math.floor(lv / 2) : 1 + Math.floor((lv - 5) / 2);
                const upStoneCost = (lv + 1) * (lv < 5 ? 120 : 280);
                const canUpgrade = lv < 10 && countItem(upMatId) >= upMatQty && S.stones >= upStoneCost;
                const canStoneEnch = enchantStoneCount > 0 && S.stones >= 150;
                const canCrystalEnch = enchantCrystalCount > 0 && S.stones >= 400;

                return (
                  <div key={id} className="p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[13px] lg:text-sm font-bold ${meta.color}`}>
                          {itemName(lang, itemDef.id, itemDef.name)}
                        </span>
                        {lv > 0 && <span className="text-xs text-[#20596c] font-sans tabular-nums">+{lv}</span>}
                        <span className={`text-[11px] font-sans ${equipped ? 'text-[#7f5b1d]' : 'text-[#6b5f4f]'}`}>
                          · {equipped ? tr(lang, '已装备', 'Equipped') : tr(lang, '储物袋', 'In Bag')}
                        </span>
                      </div>
                      <div className="text-xs text-[#574d3f] font-sans mt-1 flex items-center gap-2 flex-wrap tabular-nums">
                        <span>{statLabel} {scaledVal}</span>
                        {ench && (
                          <span className={equipped ? 'text-[#583b73]' : 'text-[#6b5f4f]'}>
                            · {tr(lang, '铭纹', 'Ench')} [{ench.type} +{ench.bonus}] ({equipped ? tr(lang, '生效中', 'Active') : tr(lang, '未装备', 'Inactive')})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 font-sans">
                      <button
                        type="button"
                        onClick={() => onUpgradeEquipment(id)}
                        disabled={lv >= 10}
                        className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                          lv >= 10
                            ? 'border-[#ded3bf] text-[#7d705e] cursor-not-allowed'
                            : canUpgrade
                              ? 'border-sky-400/45 text-[#1d4c5c] bg-sky-500/10 hover:bg-sky-500/20'
                              : 'border-[#d3c5ad] text-[#6b5f4f]'
                        }`}
                      >
                        {lv >= 10 ? tr(lang, '已满阶', 'MAX') : `${tr(lang, '强化', 'Up')}(${upMatName}${upMatQty})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTriggerEnchantment(id, 'enchant_stone')}
                        className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                          canStoneEnch
                            ? 'border-[#a63a2a]/45 text-[#4a3261] bg-[#4a3560]/10 hover:bg-[#4a3560]/14'
                            : 'border-[#d3c5ad] text-[#6b5f4f]'
                        }`}
                      >
                        {tr(lang, '附魔石(150)', 'Stone(150)')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTriggerEnchantment(id, 'enchant_crystal')}
                        className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                          canCrystalEnch
                            ? 'border-amber-400/45 text-[#6e4f19] bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/16'
                            : 'border-[#d3c5ad] text-[#6b5f4f]'
                        }`}
                      >
                        {tr(lang, '水晶(400)', 'Crystal(400)')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* REFORGE AFFIX SUB-TAB */}
      {artifactSubTab === 'reforge' && (
        <ReforgePanel
          lang={lang}
          state={S}
          ownedStarOre={countItem('ore_star_silver')}
          pendingRoll={pendingReforge}
          onReforge={onReforgeItem}
          onAcceptPending={onAcceptPendingReforge}
          onRejectPending={onRejectPendingReforge}
        />
      )}

      {/* ARTIFACT SETS & HEAVENLY WEAPONS SUB-TAB */}
      {artifactSubTab === 'sets' && (
        <ArtifactSetsPanel
          lang={lang}
          state={S}
          countItem={countItem}
          onForgeHeavenly={onForgeHeavenlyWeapon}
        />
      )}

      {/* TRIBULATION WEAPONS SUB-TAB */}
      {artifactSubTab === 'tribulation' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.05] text-xs font-sans text-[#7d261a]/90 flex flex-wrap items-center justify-between gap-2">
            <span>
              {tr(
                lang,
                '元婴期（第12重）后可祭炼本命渡劫神兵，每件永久提供高额属性及 +3% 破境/渡劫成功率。',
                'Unlocks at Nascent Soul (Realm 12). Each bound relic permanently boosts stats and grants +3% Breakthrough chance.'
              )}
            </span>
            <span className="tabular-nums text-[#7f5b1d] font-medium shrink-0">
              {tr(
                lang,
                `已祭炼 ${tribWeaponBonus.count}/${TRIBULATION_WEAPONS.length} · 破境 +${Math.round(tribWeaponBonus.btBonus * 100)}%`,
                `Bound ${tribWeaponBonus.count}/${TRIBULATION_WEAPONS.length} · BT +${Math.round(tribWeaponBonus.btBonus * 100)}%`
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 lg:gap-3.5">
            {TRIBULATION_WEAPONS.map(tw => {
              const owned = Boolean(S.tribulationWeapons?.[tw.id]);
              const unlocked = S.realm >= 12;
              const canBuy = unlocked && !owned && S.stones >= tw.price;
              const twEn = TRIB_WEAPON_EN[tw.id];
              return (
                <div
                  key={tw.id}
                  className={`p-4 border rounded-2xl bg-[#fbf8f1] flex flex-col justify-between gap-3 ${
                    owned
                      ? 'border-amber-400/50 bg-[#8f6b2e]/[0.08]'
                      : unlocked
                        ? 'border-[#cfc0a7]'
                        : 'border-dashed border-[#d8ccb7] opacity-55'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#6e4f19] flex items-center gap-1.5">
                        <Crown size={14} className="text-[#8f6b2e]" />
                        {lang === 'en' && twEn ? twEn.name : tw.name}
                      </span>
                      {owned && <span className="text-[11px] font-sans text-[#24614f]">{tr(lang, '已认主', 'Bound')}</span>}
                    </div>
                    <p className="text-xs text-[#574d3f] font-sans">{lang === 'en' && twEn ? twEn.desc : tw.desc}</p>
                    <div className="flex flex-wrap gap-2 text-[11px] font-sans pt-1 tabular-nums">
                      {tw.atk && <span className="text-[#942f21]">{tr(lang, '攻击', 'ATK')} +{tw.atk}</span>}
                      {tw.def && <span className="text-[#246153]">{tr(lang, '防御', 'DEF')} +{tw.def}</span>}
                      {tw.hp && <span className="text-[#24614f]">{tr(lang, '生命', 'HP')} +{tw.hp}</span>}
                      <span className="text-[#7f5b1d]">{tr(lang, '破境', 'BT')} +3%</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={owned || !unlocked}
                    onClick={() => onBuyTribulationWeapon(tw)}
                    className={`h-9 w-full rounded-xl border text-xs font-sans transition-colors cursor-pointer tabular-nums ${
                      owned
                        ? 'border-emerald-400/30 text-[#24614f]/80 cursor-default'
                        : canBuy
                          ? 'border-amber-400/50 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
                          : 'border-[#d3c5ad] text-[#6b5f4f] cursor-not-allowed'
                    }`}
                  >
                    {owned
                      ? tr(lang, '已祭炼完成', 'Already Bound')
                      : !unlocked
                        ? tr(lang, `需元婴初期 (${REALMS[12].name})`, `Requires ${REALMS[12].name}`)
                        : `${tr(lang, '祭炼神兵', 'Bind Relic')} · ${tw.price} ${tr(lang, '灵石', 'Stones')}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
