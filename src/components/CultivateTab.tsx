import React from 'react';
import { BookOpen, ChevronRight, Flame, Lock, Pause, RefreshCw } from 'lucide-react';
import { GameState, HeartMethod, Realm } from '../types';
import { HEART_METHOD_EN, Lang, realmLabel, tr } from '../i18n';
import { formatCountdown } from '../utils/format';
import { RealmBanner } from './RealmBanner';

interface CultivateTabProps {
  lang: Lang;
  state: GameState;
  rCurrent: Realm;
  rNext: Realm | undefined;
  cultProgressPct: number;
  btChancePct: number;
  canAttemptBreakthrough: boolean;
  effValue: number;
  autoMeditateUnlocked: boolean;
  autoMeditateEnabled: boolean;
  autoMeditateRunning: boolean;
  autoMeditatePauseReason: string;
  caveName: string;
  activeSynergyCount: number;
  activeSynergyNames: string[];
  nowMs: number;
  cultivateMobileSub: 'meditate' | 'affairs' | 'heartMethods';
  onChangeMobileSub: (sub: 'meditate' | 'affairs' | 'heartMethods') => void;
  onMeditate: () => void;
  onToggleAutoMeditate: () => void;
  onBreakthrough: () => void;
  onGatherHerbs: () => void;
  onMineStones: () => void;
  onRest: () => void;
  onOpenShop: () => void;
  onOpenCave: () => void;
  onOpenFormations: () => void;
  onUnequipHeartMethod: (hm: HeartMethod) => void;
}

export const CultivateTab: React.FC<CultivateTabProps> = ({
  lang,
  state: S,
  rCurrent,
  rNext,
  cultProgressPct,
  btChancePct,
  canAttemptBreakthrough,
  effValue,
  autoMeditateUnlocked,
  autoMeditateEnabled,
  autoMeditateRunning,
  autoMeditatePauseReason,
  caveName,
  activeSynergyCount,
  activeSynergyNames,
  nowMs,
  cultivateMobileSub,
  onChangeMobileSub,
  onMeditate,
  onToggleAutoMeditate,
  onBreakthrough,
  onGatherHerbs,
  onMineStones,
  onRest,
  onOpenShop,
  onOpenCave,
  onOpenFormations,
  onUnequipHeartMethod,
}) => {
  return (
    <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
      <RealmBanner
        compact
        lang={lang}
        variant="dao"
        title={tr(lang, '吐纳静修 · 感悟天地', 'Cultivation · Inner Stillness')}
        subtitle={tr(
          lang,
          '引气入体、参悟心法、破境渡劫，积攒万古长生之基。',
          'Draw qi inward, inscribe heart arts, and pierce through realm bottlenecks.'
        )}
        meta={realmLabel(lang, S.realm, rCurrent.name)}
      />

      {/* Mobile Sub-Screen Selector */}
      <div className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
        {([
          { key: 'meditate', label: tr(lang, '打坐破境', 'Meditate') },
          { key: 'affairs', label: tr(lang, '洞府事务', 'Cave') },
          { key: 'heartMethods', label: tr(lang, `心法 (${S.heartMethods.length})`, `Arts (${S.heartMethods.length})`) },
        ] as const).map(sub => (
          <button
            key={sub.key}
            type="button"
            onClick={() => onChangeMobileSub(sub.key)}
            className={`h-9 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
              cultivateMobileSub === sub.key
                ? 'bg-[#a63a2a]/14 text-[#7d281c]'
                : 'text-[#383128] hover:text-[#1f1c17]'
            }`}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {/* Core Action + Breakthrough Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 xl:gap-5 items-stretch">
        {/* Focus Meditation Trigger */}
        <div
          className={`${
            cultivateMobileSub === 'meditate' ? 'flex' : 'hidden'
          } lg:flex xl:col-span-5 min-w-0 overflow-hidden p-4 lg:p-6 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] flex-col items-center justify-center gap-3 lg:gap-4`}
        >
          <button
            type="button"
            onClick={onMeditate}
            className={`w-32 h-32 lg:w-36 lg:h-36 rounded-full border bg-gradient-to-tr from-[#efe3cd] to-[#faf6ed] hover:border-[#8f6b2e]/70 hover:shadow-[0_0_32px_rgba(143,107,46,0.22)] active:scale-95 transition-all duration-150 flex flex-col items-center justify-center gap-2 cursor-pointer group shrink-0 ${
              autoMeditateRunning
                ? 'border-[#8f6b2e]/75 shadow-[0_0_26px_rgba(143,107,46,0.24)]'
                : 'border-[#a63a2a]/40'
            }`}
          >
            <Flame
              size={32}
              className={`text-[#8f6b2e] group-hover:scale-110 transition-transform duration-150 ${
                autoMeditateRunning ? 'scale-105' : ''
              }`}
            />
            <span className="text-sm font-bold tracking-[0.22em] text-[#7d281c]">
              {tr(lang, '打坐纳灵', 'Meditate')}
            </span>
          </button>

          {/* Auto Meditation Toggle */}
          <div className="flex flex-col items-center gap-1.5 w-full max-w-[184px] mx-auto min-w-0">
            {!autoMeditateUnlocked ? (
              <button
                type="button"
                onClick={onToggleAutoMeditate}
                className="w-full h-9 px-3 rounded-xl border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#6b5f4f] hover:text-[#383128] text-xs font-sans font-medium flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-colors"
              >
                <Lock size={13} className="text-[#6b5f4f] shrink-0" />
                <span className="truncate">{tr(lang, '自动打坐 · 筑基解锁', 'Auto · Foundation')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleAutoMeditate}
                aria-pressed={autoMeditateEnabled}
                className={`w-full h-9 px-3 rounded-xl border text-xs font-sans font-medium flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-all duration-150 ${
                  autoMeditateRunning
                    ? 'border-[#8f6b2e]/60 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-[#8f6b2e]/22'
                    : autoMeditateEnabled && autoMeditatePauseReason
                      ? 'border-amber-500/45 bg-[#8f6b2e]/10 text-[#6e4f19]'
                      : 'border-[#c7b79c] bg-[#efe7d8] text-[#383128] hover:border-[#8f6b2e]/50'
                }`}
              >
                {autoMeditateRunning ? (
                  <RefreshCw size={13} className="text-[#7f5b1d] animate-spin shrink-0" />
                ) : autoMeditateEnabled && autoMeditatePauseReason ? (
                  <Pause size={13} className="text-[#7f5b1d] shrink-0" />
                ) : (
                  <RefreshCw size={13} className="text-[#574d3f] shrink-0" />
                )}
                <span className="truncate">
                  {autoMeditateRunning
                    ? tr(lang, '自动打坐 · 1秒/次', 'Auto · 1s/tick')
                    : autoMeditateEnabled && autoMeditatePauseReason
                      ? tr(lang, '自动打坐 · 已暂停', 'Auto · Paused')
                      : tr(lang, '自动打坐 · 已关闭', 'Auto · Off')}
                </span>
              </button>
            )}
            {autoMeditateUnlocked && autoMeditateEnabled && autoMeditatePauseReason && (
              <span className="text-[11px] text-[#7f5b1d]/90 font-sans text-center leading-snug">
                {autoMeditatePauseReason}
              </span>
            )}
          </div>

          <span className="text-xs text-[#6b5f4f] font-sans text-center leading-relaxed max-w-full tabular-nums">
            {tr(
              lang,
              `Space 快捷打坐 · 修炼效率 +${(effValue * 100).toFixed(0)}%`,
              `Space to meditate · Eff +${(effValue * 100).toFixed(0)}%`
            )}
          </span>

          {/* Mobile Compact Breakthrough Strip */}
          <div className="lg:hidden w-full pt-3 mt-1 border-t border-[#ded3bf] space-y-2">
            <div className="flex items-center justify-between text-xs font-sans tabular-nums">
              <span className="text-[#574d3f]">{tr(lang, '破境进度', 'Breakthrough')}</span>
              <span className="text-[#26211b] font-medium">
                {rNext
                  ? `${realmLabel(lang, S.realm, rCurrent.name)} → ${realmLabel(lang, S.realm + 1, rNext.name)} (${btChancePct.toFixed(1)}%)`
                  : `${realmLabel(lang, S.realm, rCurrent.name)} · MAX`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#e7dece] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#a63a2a] to-[#8f6b2e] rounded-full transition-all duration-300"
                style={{ width: `${cultProgressPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={onBreakthrough}
              className={`w-full h-10 rounded-xl border text-[13px] font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-between px-4 ${
                canAttemptBreakthrough
                  ? 'border-[#8f6b2e]/60 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-[#8f6b2e]/22'
                  : 'border-[#8f6b2e]/35 bg-[#4a3560]/10 text-[#a63a2a] hover:border-[#a63a2a]/55'
              }`}
            >
              <span>
                {canAttemptBreakthrough
                  ? tr(lang, '修为已满 · 立即渡劫破境', 'Ready · Break Through')
                  : tr(lang, '合掌冲关破境', 'Attempt Breakthrough')}
              </span>
              <span className="font-sans text-xs tabular-nums">{cultProgressPct.toFixed(0)}%</span>
            </button>
          </div>
        </div>

        {/* Breakthrough & Quick Affairs */}
        <div
          className={`${
            cultivateMobileSub === 'affairs' ? 'flex' : 'hidden'
          } lg:flex xl:col-span-7 min-w-0 p-4 lg:p-6 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] flex-col justify-between gap-4 lg:gap-5`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#574d3f] font-sans">{tr(lang, '破境进度', 'Breakthrough')}</span>
              <span className="text-[#26211b] font-sans font-medium tabular-nums">
                {rNext
                  ? `${realmLabel(lang, S.realm, rCurrent.name)} → ${realmLabel(lang, S.realm + 1, rNext.name)} (${btChancePct.toFixed(1)}%)`
                  : `${realmLabel(lang, S.realm, rCurrent.name)} · MAX`}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#e7dece] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#a63a2a] to-[#8f6b2e] rounded-full transition-all duration-300"
                style={{ width: `${cultProgressPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={onBreakthrough}
              className={`w-full h-10 rounded-xl border text-[13px] font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-between px-4 ${
                canAttemptBreakthrough
                  ? 'border-[#8f6b2e]/60 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-[#8f6b2e]/22'
                  : 'border-[#8f6b2e]/35 bg-[#4a3560]/10 text-[#a63a2a] hover:border-[#a63a2a]/55'
              }`}
            >
              <span>
                {canAttemptBreakthrough
                  ? tr(lang, '修为已满 · 立即渡劫破境', 'Ready · Break Through')
                  : tr(lang, '合掌冲关破境', 'Attempt Breakthrough')}
              </span>
              <span className="font-sans text-xs tabular-nums">{cultProgressPct.toFixed(0)}%</span>
            </button>
          </div>

          {/* 2x3 Quick Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-3.5 border-t border-[#ded3bf] font-sans">
            <button
              type="button"
              onClick={onGatherHerbs}
              className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#2e6f5e]/50 hover:bg-[#2e6f5e]/10 text-[13px] text-[#24614f] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{tr(lang, '寻山采药', 'Gather Herbs')}</span>
              <ChevronRight size={15} className="opacity-60" />
            </button>
            <button
              type="button"
              onClick={onMineStones}
              className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#8f6b2e]/50 hover:bg-[#8f6b2e]/10 text-[13px] text-[#7f5b1d] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{tr(lang, '灵脉开采', 'Mine Stones')}</span>
              <ChevronRight size={15} className="opacity-60" />
            </button>
            <button
              type="button"
              onClick={onRest}
              className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#1f5c6b]/50 hover:bg-cyan-500/10 text-[13px] text-[#1f5c6b] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{tr(lang, '吐纳息气', 'Rest & Recover')}</span>
              <ChevronRight size={15} className="opacity-60" />
            </button>
            <button
              type="button"
              onClick={onOpenShop}
              className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#8f6b2e]/45 hover:bg-[#8f6b2e]/10 text-[13px] text-[#26211b] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{tr(lang, '万宝坊市', 'Market')}</span>
              <ChevronRight size={15} className="opacity-60" />
            </button>
            <button
              type="button"
              onClick={onOpenCave}
              className={`h-11 lg:h-10 px-3.5 rounded-xl border text-[13px] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
                S.gardenPlot === 2 && (S.gardenTurnsLeft ?? 0) <= 0
                  ? 'border-[#2e6f5e]/55 bg-[#2e6f5e]/12 text-[#1e5444]'
                  : S.seclusion?.active
                    ? 'border-[#a63a2a]/55 bg-[#4a3560]/10 text-[#4a3261]'
                    : 'border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#8f6b2e]/45 text-[#26211b]'
              }`}
            >
              <span className="truncate tabular-nums">
                {S.gardenPlot === 2 && (S.gardenTurnsLeft ?? 0) <= 0
                  ? tr(lang, '洞府 · 药园可采', 'Cave · Herbs Ready')
                  : S.seclusion?.active
                    ? `${tr(lang, '闭关中', 'Secluding')} · ${formatCountdown(S.seclusion.endTime - nowMs)}`
                    : `${tr(lang, '洞府', 'Cave')} · ${caveName}`}
              </span>
              <ChevronRight size={15} className="opacity-60 shrink-0" />
            </button>
            <button
              type="button"
              onClick={onOpenFormations}
              className={`h-11 lg:h-10 px-3.5 rounded-xl border text-[13px] flex items-center justify-between transition-all cursor-pointer whitespace-nowrap ${
                activeSynergyCount > 0
                  ? 'border-[#8f6b2e]/55 bg-[#8f6b2e]/10 text-[#6e4f19]'
                  : 'border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#a63a2a]/45 text-[#26211b]'
              }`}
              title={
                activeSynergyNames.length > 0
                  ? tr(lang, `已激活连携: ${activeSynergyNames.join('、')}`, `Active Synergies: ${activeSynergyNames.join(', ')}`)
                  : tr(lang, '打开守护阵盘', 'Open Formations')
              }
            >
              <span className="truncate">
                {tr(lang, '守护阵盘', 'Formations')}
                {activeSynergyCount > 0 ? tr(lang, ` · 连携${activeSynergyCount}`, ` · ${activeSynergyCount}`) : ''}
              </span>
              <ChevronRight size={15} className="opacity-60 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Heart Methods */}
      <div
        className={`${
          cultivateMobileSub === 'heartMethods' ? 'block' : 'hidden'
        } lg:block pt-2 lg:pt-5 lg:border-t border-[#d8ccb7]`}
      >
        <div className="flex items-center justify-between mb-3.5">
          <h4 className="text-sm font-semibold text-[#383128] tracking-wider flex items-center gap-2">
            <BookOpen size={15} className="text-[#a63a2a]" />
            <span>{tr(lang, '已铭刻心法', 'Inscribed Heart Arts')}</span>
          </h4>
          <span className="text-xs text-[#6b5f4f] font-sans tabular-nums">
            {tr(lang, `${S.heartMethods.length} 部`, `${S.heartMethods.length} Arts`)}
          </span>
        </div>
        {S.heartMethods.length === 0 ? (
          <div className="py-6 px-5 rounded-xl border border-dashed border-[#cfc0a7] text-center text-[13px] text-[#6b5f4f] font-sans">
            {tr(lang, '暂无铭刻心法，可前往万宝坊市购入并在乾坤袋中参悟。', 'No heart arts inscribed yet. Purchase manuals in the Market and equip from Inventory.')}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-3">
            {S.heartMethods.map(hm => {
              const hmEn = HEART_METHOD_EN[hm.id];
              return (
                <div
                  key={hm.id}
                  className="p-3 lg:p-3.5 rounded-xl border border-[#d3c5ad] bg-[#fbf8f1] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#583b73] truncate">
                      {lang === 'en' && hmEn ? hmEn.name : hm.name}
                    </p>
                    <p className="text-xs text-[#6b5f4f] font-sans truncate mt-0.5">
                      {lang === 'en' && hmEn ? hmEn.desc : hm.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnequipHeartMethod(hm)}
                    className="text-xs text-[#a63a2a] hover:text-[#942f21] shrink-0 cursor-pointer font-sans"
                  >
                    {tr(lang, '卸下', 'Off')}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
