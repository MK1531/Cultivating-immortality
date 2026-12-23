import React from 'react';
import { Compass, Flame, RefreshCw, Zap } from 'lucide-react';
import { GameState, REALMS, SKILLS, ZONES } from '../types';
import { Lang, SKILL_EN, ZONE_EN, realmLabel, tr } from '../i18n';
import { ActiveBattle } from '../game/combat';
import { RealmGridState } from '../game/secretRealm';
import { BattlePanel } from './BattlePanel';
import { TowerPanel } from './TowerPanel';
import { SecretRealmMap } from './SecretRealmMap';
import { RealmBanner } from './RealmBanner';

export type AdventureSubTab = 'zones' | 'realm' | 'tower';

interface AdventureTabProps {
  lang: Lang;
  state: GameState;
  adventureSubTab: AdventureSubTab;
  activeBattle: ActiveBattle | null;
  battleFx: 'none' | 'enemyHit' | 'playerHit' | 'heal' | 'crit';
  autoBattle: boolean;
  maxHp: number;
  maxSp: number;
  spCostMult: number;
  realmGrid: RealmGridState | null;
  countItem: (id: string) => number;
  onChangeSubTab: (tab: AdventureSubTab) => void;
  onToggleAutoBattle: () => void;
  onFleeBattle: () => void;
  onBattleAction: (action: 'attack' | string) => void;
  onUseBattlePill: (pillId: string) => void;
  onChallengeTower: () => void;
  onExploreZone: () => void;
  onEnterZone: (idx: number) => void;
  onLeaveZone: () => void;
  onUpgradeSkill: (skillId: string) => void;
  onStartSecretRealm: () => void;
  onStepSecretRealm: (x: number, y: number) => void;
  onRetreatSecretRealm: () => void;
}

export const AdventureTab: React.FC<AdventureTabProps> = ({
  lang,
  state: S,
  adventureSubTab,
  activeBattle,
  battleFx,
  autoBattle,
  maxHp,
  maxSp,
  spCostMult,
  realmGrid,
  countItem,
  onChangeSubTab,
  onToggleAutoBattle,
  onFleeBattle,
  onBattleAction,
  onUseBattlePill,
  onChallengeTower,
  onExploreZone,
  onEnterZone,
  onLeaveZone,
  onUpgradeSkill,
  onStartSecretRealm,
  onStepSecretRealm,
  onRetreatSecretRealm,
}) => {
  const activeZoneMeta = S.curZone !== -1 ? ZONES[S.curZone] : null;
  const useSanctumArt = adventureSubTab === 'tower' || adventureSubTab === 'realm' || S.curZone >= 2;

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-4 overflow-y-auto pr-0.5">
      <RealmBanner
        lang={lang}
        variant={useSanctumArt ? 'sanctum' : 'peaks'}
        title={
          adventureSubTab === 'tower'
            ? tr(lang, '无尽妖塔 · 古渊镇魂', 'Endless Demon Tower')
            : adventureSubTab === 'realm'
              ? tr(lang, '残图秘境 · 五行迷阵', 'Fogged Sanctum Map')
              : activeZoneMeta
                ? (lang === 'en' ? (ZONE_EN[S.curZone]?.name || activeZoneMeta.name) : activeZoneMeta.name)
                : tr(lang, '八荒秘境 · 云山历练', 'Secret Realms')
        }
        subtitle={
          adventureSubTab === 'tower'
            ? tr(lang, '层层登临古渊石阶，每五层镇压首领必得因果功德与炼器灵矿。', 'Ascend the ancient spire. Every 5th floor boss drops Karma and rare ores.')
            : adventureSubTab === 'realm'
              ? tr(lang, '驱散 5×5 迷雾探索古匣、灵泉、祭坛与传送阵，每三层迎战镇殿兽王。', 'Clear a 5×5 fogged sanctum for chests, shrines, altars, and portals—face a Boss every 3rd floor.')
              : activeZoneMeta
                ? tr(lang, `已深入第 ${S.zoneFloor + 1} / ${activeZoneMeta.floors} 层，注意气血与神识体力。`, `Floor ${S.zoneFloor + 1} of ${activeZoneMeta.floors}. Watch your HP and Energy.`)
                : tr(lang, '择一秘境踏雾而行，斩妖夺宝、触发分支奇遇与上古传承。', 'Choose a realm to explore for relics, spirit ores, and branching encounters.')
        }
        meta={
          adventureSubTab === 'tower'
            ? `F${S.towerFloor || 1}`
            : adventureSubTab === 'realm'
              ? tr(lang, `最深 ${S.roguelikeBestFloor || 0} 层`, `Best F${S.roguelikeBestFloor || 0}`)
              : tr(lang, `体力 ${S.exploreEnergy}/${S.maxExploreEnergy}`, `E ${S.exploreEnergy}/${S.maxExploreEnergy}`)
        }
      />

      {activeBattle && (
        <BattlePanel
          lang={lang}
          state={S}
          activeBattle={activeBattle}
          battleFx={battleFx}
          autoBattle={autoBattle}
          maxHp={maxHp}
          maxSp={maxSp}
          spCostMult={spCostMult}
          countItem={countItem}
          onToggleAuto={onToggleAutoBattle}
          onFlee={onFleeBattle}
          onAction={onBattleAction}
          onUsePill={onUseBattlePill}
        />
      )}

      {/* Adventure Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] font-sans w-fit">
        <button
          type="button"
          onClick={() => onChangeSubTab('zones')}
          className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            adventureSubTab === 'zones'
              ? 'bg-[#8f6b2e]/16 text-[#6e4f19] border border-amber-400/35'
              : 'text-[#574d3f] hover:text-[#26211b] border border-transparent'
          }`}
        >
          {tr(lang, '秘境探索', 'Secret Zones')}
        </button>
        <button
          type="button"
          onClick={() => onChangeSubTab('realm')}
          className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
            adventureSubTab === 'realm'
              ? 'bg-[#2e6f5e]/16 text-[#1e5444] border border-[#2e6f5e]/35'
              : 'text-[#574d3f] hover:text-[#26211b] border border-transparent'
          }`}
        >
          <Compass size={12} />
          <span>{tr(lang, '残图秘境', 'Grid Map')}</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeSubTab('tower')}
          className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
            adventureSubTab === 'tower'
              ? 'bg-[#a63a2a]/16 text-[#7d261a] border border-rose-400/35'
              : 'text-[#574d3f] hover:text-[#26211b] border border-transparent'
          }`}
        >
          <Flame size={12} />
          <span>{tr(lang, '无尽妖塔', 'Demon Tower')}</span>
          <span className="text-[10px] opacity-80 tabular-nums">F{S.towerFloor || 1}</span>
        </button>
      </div>

      {adventureSubTab === 'realm' && (
        <SecretRealmMap
          lang={lang}
          grid={realmGrid}
          bestFloor={S.roguelikeBestFloor || 0}
          energy={S.exploreEnergy}
          onStart={onStartSecretRealm}
          onStep={onStepSecretRealm}
          onRetreat={onRetreatSecretRealm}
        />
      )}

      {adventureSubTab === 'tower' && (
        <TowerPanel
          lang={lang}
          state={S}
          onChallenge={onChallengeTower}
          hasActiveBattle={Boolean(activeBattle)}
        />
      )}

      {adventureSubTab === 'zones' && S.curZone !== -1 && !activeBattle && (
        <div className="p-3.5 lg:p-5 border border-amber-400/40 bg-amber-500/[0.04] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-4">
          <div>
            <div className="text-sm font-bold text-[#7f5b1d]">
              {tr(lang, '正在探索 · ', 'Exploring · ')}
              {lang === 'en' ? (ZONE_EN[S.curZone]?.name || ZONES[S.curZone].name) : ZONES[S.curZone].name}
            </div>
            <div className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
              {tr(
                lang,
                `第 ${S.zoneFloor + 1} / ${ZONES[S.curZone].floors} 层 · 每次消耗 15 神识体力`,
                `Floor ${S.zoneFloor + 1} / ${ZONES[S.curZone].floors} · Costs 15 Energy`
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 font-sans shrink-0">
            <button
              type="button"
              onClick={onToggleAutoBattle}
              className={`h-9 lg:h-10 px-3 rounded-xl border text-xs cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                autoBattle
                  ? 'border-amber-400/60 bg-[#8f6b2e]/16 text-[#6e4f19]'
                  : 'border-[#c7b79c] text-[#383128] hover:border-amber-400/40'
              }`}
            >
              <RefreshCw size={12} className={autoBattle ? 'animate-spin' : ''} />
              <span>{autoBattle ? tr(lang, '自动连刷中', 'Auto ON') : tr(lang, '自动连刷', 'Auto')}</span>
            </button>
            <button
              type="button"
              onClick={onExploreZone}
              className="h-9 lg:h-10 px-4 lg:px-5 rounded-xl border border-amber-400/60 bg-[#8f6b2e]/14 hover:bg-amber-500/25 text-[#6e4f19] text-xs lg:text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              {tr(lang, '深入探索', 'Explore')}
            </button>
            <button
              type="button"
              onClick={onLeaveZone}
              className="h-9 lg:h-10 px-3.5 lg:px-4 rounded-xl border border-[#cfc0a7] hover:border-rose-400/40 text-[#574d3f] hover:text-[#942f21] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
            >
              {tr(lang, '撤离', 'Leave')}
            </button>
          </div>
        </div>
      )}

      {adventureSubTab === 'zones' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3.5">
          {ZONES.map((z, idx) => {
            const unlocked = S.realm >= z.minRealm;
            const active = S.curZone === idx;
            const zEn = ZONE_EN[idx];
            return (
              <button
                key={z.name}
                type="button"
                disabled={!unlocked || Boolean(activeBattle)}
                onClick={() => onEnterZone(idx)}
                className={`p-3.5 lg:p-4 border rounded-2xl text-left flex items-center justify-between gap-3 transition-colors ${
                  unlocked
                    ? active
                      ? 'border-amber-400/50 bg-[#8f6b2e]/[0.08] text-[#6e4f19] cursor-pointer'
                      : 'border-[#d3c5ad] bg-[#fbf8f1] hover:border-[#b4a182] text-[#26211b] cursor-pointer'
                    : 'border-dashed border-[#ded3bf] opacity-40 text-[#6b5f4f] cursor-not-allowed'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold">{lang === 'en' && zEn ? zEn.name : z.name}</p>
                  <p className="text-xs text-[#6b5f4f] font-sans mt-0.5 truncate">{lang === 'en' && zEn ? zEn.desc : z.desc}</p>
                </div>
                <span className="text-xs font-sans shrink-0 tabular-nums">
                  {unlocked
                    ? active
                      ? tr(lang, '探索中', 'Active')
                      : `${z.floors}${tr(lang, '层 · 进入', 'F · Enter')}`
                    : `${tr(lang, '需 ', 'Req ')}${realmLabel(lang, z.minRealm, REALMS[z.minRealm].name)}`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Combat Skills Codex & Upgrades */}
      <div className="p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs lg:text-[13px] font-bold text-[#a63a2a] flex items-center gap-1.5 tracking-wider">
            <Zap size={13} className="text-[#a63a2a]" />
            <span>{tr(lang, '斗法功法 · 升级研习', 'Combat Skills')}</span>
          </h4>
          <span className="text-[11px] font-sans text-[#6b5f4f] tabular-nums">
            {tr(lang, '灵石', 'Stones')}: {S.stones}
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 font-sans">
          {SKILLS.map(sk => {
            const unlocked = S.realm >= sk.minRealm || S.skills.includes(sk.id);
            const lv = S.skillLv?.[sk.id] || 1;
            const upCost = lv * (220 + sk.minRealm * 70);
            const skEn = SKILL_EN[sk.id];
            return (
              <div
                key={sk.id}
                className={`p-2.5 rounded-xl border flex flex-col justify-between gap-2 ${
                  unlocked ? 'border-[#d3c5ad] bg-[#f3ece0]/75' : 'border-dashed border-[#ded3bf] opacity-45'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#26211b] truncate">
                      {lang === 'en' && skEn ? skEn.name : sk.name}
                    </span>
                    <span className="text-[10px] text-[#583b73] shrink-0 tabular-nums">
                      {unlocked ? `Lv.${lv}` : tr(lang, '未悟', 'Lock')}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#6b5f4f] mt-0.5 truncate">
                    {lang === 'en' && skEn ? skEn.desc : sk.desc} · {sk.spCost} SP
                  </p>
                </div>
                {unlocked ? (
                  <button
                    type="button"
                    disabled={lv >= sk.maxLevel || S.stones < upCost}
                    onClick={() => onUpgradeSkill(sk.id)}
                    className={`h-7 rounded-lg text-[10px] border transition-colors cursor-pointer tabular-nums ${
                      lv >= sk.maxLevel
                        ? 'border-emerald-400/25 text-[#24614f]/75 cursor-default'
                        : S.stones >= upCost
                          ? 'border-[#a63a2a]/45 bg-purple-500/12 text-[#4a3261] hover:bg-purple-500/22'
                          : 'border-[#d8ccb7] text-[#6b5f4f] cursor-not-allowed'
                    }`}
                  >
                    {lv >= sk.maxLevel ? tr(lang, '已圆满', 'MAX') : `${tr(lang, '参悟', 'Up')} (${upCost})`}
                  </button>
                ) : (
                  <span className="text-[10px] text-[#7d705e] text-center py-1">
                    {tr(lang, `需 ${REALMS[sk.minRealm].name}`, `Req ${REALMS[sk.minRealm].name}`)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
