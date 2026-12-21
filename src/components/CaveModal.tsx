import React from 'react';
import { Sprout } from 'lucide-react';
import { CAVE_LEVELS, GameState } from '../types';
import { Lang, tr, CAVE_EN } from '../i18n';
import { formatCountdown } from '../utils/format';

interface SeclusionRates {
  eff: number;
  caveCultMult: number;
  cultPerHour: number;
  stonesPerHour: number;
  herbsPerHour: number;
}

interface CaveModalProps {
  lang: Lang;
  state: GameState;
  rates: SeclusionRates;
  secludeHours: number;
  nowMs: number;
  seclusionTickMs: number;
  onSetSecludeHours: (hours: number) => void;
  onStartSeclusion: (hours: number) => void;
  onStopSeclusionEarly: () => void;
  onUnlockGarden: () => void;
  onPlantGarden: () => void;
  onHarvestGarden: () => void;
  onUpgradeCave: () => void;
  onPlayClick: () => void;
  onClose: () => void;
}

export const CaveModal: React.FC<CaveModalProps> = ({
  lang,
  state,
  rates,
  secludeHours,
  nowMs,
  seclusionTickMs,
  onSetSecludeHours,
  onStartSeclusion,
  onStopSeclusionEarly,
  onUnlockGarden,
  onPlantGarden,
  onHarvestGarden,
  onUpgradeCave,
  onPlayClick,
  onClose,
}) => {
  const caveCurrent = CAVE_LEVELS[state.caveLv] || CAVE_LEVELS[0];
  const caveNext = state.caveLv < CAVE_LEVELS.length - 1 ? CAVE_LEVELS[state.caveLv + 1] : null;
  const caveCurrentName = lang === 'en' ? CAVE_EN[state.caveLv] || caveCurrent.name : caveCurrent.name;
  const caveNextName = caveNext ? (lang === 'en' ? CAVE_EN[state.caveLv + 1] || caveNext.name : caveNext.name) : '';

  const sec = state.seclusion;
  const isSecluding = Boolean(sec?.active);
  const remainingMs = sec?.active ? Math.max(0, sec.endTime - nowMs) : 0;
  const totalMs = sec?.active ? Math.max(1, sec.endTime - sec.startTime) : 1;
  const elapsedMs = sec?.active ? Math.min(totalMs, Math.max(0, nowMs - sec.startTime)) : 0;
  const pct = sec?.active ? Math.min(100, (elapsedMs / totalMs) * 100) : 0;
  const nextTickSec = sec?.active
    ? Math.max(1, Math.ceil((seclusionTickMs - (elapsedMs % seclusionTickMs)) / 1000))
    : 30;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="max-w-xl w-full max-h-[88vh] overflow-y-auto p-5 sm:p-6 border border-white/10 bg-[#0b0b14] rounded-2xl space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold text-amber-300 tracking-wider">
              {tr(lang, '洞府仙居', 'Cave Dwelling')}
            </h3>
            <span className="text-xs text-zinc-400 font-sans">· {caveCurrentName}</span>
          </div>
          <button onClick={onClose} className="text-xs text-zinc-300 hover:text-zinc-100 font-sans cursor-pointer px-2 py-1 rounded-lg hover:bg-white/[0.06] transition-colors">
            {tr(lang, '关闭', 'Close')}
          </button>
        </div>

        {/* Cave Stats Summary */}
        <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans text-center">
          <div>
            <div className="text-[11px] text-zinc-500">{tr(lang, '当前洞府', 'Cave Tier')}</div>
            <div className="text-sm font-bold text-zinc-200 mt-1">{caveCurrentName}</div>
          </div>
          <div>
            <div className="text-[11px] text-zinc-500">{tr(lang, '修炼增效', 'Cult Bonus')}</div>
            <div className="text-sm font-bold text-emerald-400 mt-1 tabular-nums">+{(caveCurrent.cultBonus * 100).toFixed(0)}%</div>
          </div>
          <div>
            <div className="text-[11px] text-zinc-500">{tr(lang, '采药增效', 'Herb Bonus')}</div>
            <div className="text-sm font-bold text-emerald-400 mt-1 tabular-nums">+{(caveCurrent.gatherBonus * 100).toFixed(0)}%</div>
          </div>
        </div>

        {/* Seclusion Idle Cultivation System */}
        <div className="p-4 border border-purple-500/25 bg-purple-500/[0.04] rounded-2xl space-y-4 font-sans">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#d6c8ff] font-serif tracking-wider flex items-center gap-2">
                <span>{tr(lang, '闭关潜修', 'Seclusion')}</span>
                {isSecluding && (
                  <span className="text-[11px] font-sans font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {tr(lang, '潜修中', 'Active')}
                  </span>
                )}
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                {tr(
                  lang,
                  `按当前修炼总倍率（+${(rates.eff * rates.caveCultMult * 100 - 100).toFixed(0)}%）自动积累修为，每 30 秒定时领取灵石与灵草`,
                  `Auto-gathers cultivation (+${(rates.eff * rates.caveCultMult * 100 - 100).toFixed(0)}%), stones, and herbs every 30s.`
                )}
              </p>
            </div>
          </div>

          {isSecluding && sec ? (
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-zinc-400">
                    {tr(
                      lang,
                      `闭关进度（${sec.completedTicks}/${sec.totalTicks} 轮 · 下次领取 ${nextTickSec}s 后）`,
                      `Progress (${sec.completedTicks}/${sec.totalTicks} ticks · next in ${nextTickSec}s)`
                    )}
                  </span>
                  <span className="text-[#c4b0ff] font-semibold">
                    {tr(lang, '剩余', 'Left')} {formatCountdown(remainingMs)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#a88aff] to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-black/30 border border-white/[0.06] text-center tabular-nums">
                <div>
                  <div className="text-[11px] text-zinc-500">{tr(lang, '已积修为', 'Cultivation')}</div>
                  <div className="text-sm font-bold text-sky-300 mt-0.5">+{sec.gainedCult}</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">{tr(lang, '已领灵石', 'Stones')}</div>
                  <div className="text-sm font-bold text-amber-300 mt-0.5">+{sec.gainedStones}</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">{tr(lang, '已领灵草', 'Herbs')}</div>
                  <div className="text-sm font-bold text-emerald-300 mt-0.5">+{sec.gainedHerbs}</div>
                </div>
              </div>

              <button
                onClick={onStopSeclusionEarly}
                className="h-10 px-4 border border-rose-400/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 text-[13px] font-medium rounded-xl w-full cursor-pointer transition-colors"
              >
                {tr(lang, '提前出关（保留已获资源）', 'End Seclusion Early (keep rewards)')}
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{tr(lang, '设定挂机时长', 'Seclusion Duration')}</span>
                  <span className="text-[#d6c8ff] font-bold tabular-nums">
                    {tr(lang, `${secludeHours} 小时`, `${secludeHours}h`)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 4, 8].map(h => (
                    <button
                      key={h}
                      onClick={() => { onPlayClick(); onSetSecludeHours(h); }}
                      className={`h-9 rounded-xl border text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                        secludeHours === h
                          ? 'border-purple-400/70 bg-purple-500/20 text-[#e4dcff]'
                          : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tr(lang, `${h} 小时`, `${h}h`)}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={secludeHours}
                  onChange={e => onSetSecludeHours(Number(e.target.value))}
                  className="w-full accent-[#a88aff] cursor-pointer"
                  aria-label={tr(lang, '闭关挂机时长', 'Seclusion duration')}
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-black/30 border border-white/[0.06] text-center tabular-nums">
                <div>
                  <div className="text-[11px] text-zinc-500">{tr(lang, '预计总修为', 'Est. Cult')}</div>
                  <div className="text-sm font-bold text-sky-300 mt-0.5">+{rates.cultPerHour * secludeHours}</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">{tr(lang, '预计总灵石', 'Est. Stones')}</div>
                  <div className="text-sm font-bold text-amber-300 mt-0.5">+{rates.stonesPerHour * secludeHours}</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">{tr(lang, '预计总灵草', 'Est. Herbs')}</div>
                  <div className="text-sm font-bold text-emerald-300 mt-0.5">+{rates.herbsPerHour * secludeHours}</div>
                </div>
              </div>

              <button
                onClick={() => onStartSeclusion(secludeHours)}
                className="h-10 px-4 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-[#e4dcff] text-[13px] font-semibold rounded-xl w-full cursor-pointer transition-colors"
              >
                {tr(lang, `开启闭关潜修（${secludeHours} 小时）`, `Start Seclusion (${secludeHours}h)`)}
              </button>
            </div>
          )}
        </div>

        {/* Herb Garden Section */}
        <div className="p-4 border border-emerald-500/25 bg-emerald-500/[0.04] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
          <div className="space-y-0.5">
            <div className="text-[13px] font-bold text-emerald-300 flex items-center gap-1.5">
              <Sprout size={15} />
              <span>{tr(lang, '洞府灵药园', 'Herb Garden')}</span>
            </div>
            <p className="text-xs text-zinc-400">
              {state.gardenPlot === 0
                ? tr(lang, '开辟后可培育灵草、灵芝、仙灵草及寒铁矿。', 'Grow herbs, lingzhi, spirit herbs, and cold iron ore passively.')
                : state.gardenPlot === 1
                  ? tr(lang, `已闲置 · 每次收获灵草×${3 + state.caveLv}及稀有灵材`, `Idle · Yields ${3 + state.caveLv}+ herbs & rare drops`)
                  : (state.gardenTurnsLeft ?? 0) > 0
                    ? tr(lang, `灵药生长中 · 还需 ${state.gardenTurnsLeft} 回合`, `Growing · ${state.gardenTurnsLeft} turns remaining`)
                    : tr(lang, '✦ 灵药已成熟，可立即采收！', '✦ Ready to harvest!')}
            </p>
          </div>
          {state.gardenPlot === 0 ? (
            <button
              onClick={onUnlockGarden}
              className="h-9 px-4 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {tr(lang, '开辟 · 300 灵石', 'Unlock · 300')}
            </button>
          ) : state.gardenPlot === 1 ? (
            <button
              onClick={onPlantGarden}
              className="h-9 px-4 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {tr(lang, '播种 · 30 灵石', 'Plant · 30')}
            </button>
          ) : (state.gardenTurnsLeft ?? 0) <= 0 ? (
            <button
              onClick={onHarvestGarden}
              className="h-9 px-4 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/55 text-amber-200 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              {tr(lang, '立即收获', 'Harvest')}
            </button>
          ) : (
            <span className="text-xs text-emerald-300/80 tabular-nums shrink-0">
              {tr(lang, `${state.gardenTurnsLeft} 回合后成熟`, `${state.gardenTurnsLeft}t left`)}
            </span>
          )}
        </div>

        {/* Cave Upgrade Section */}
        {caveNext ? (
          <div className="p-4 border border-white/[0.07] bg-white/[0.02] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
            <div className="text-[13px] text-zinc-300">
              {tr(lang, '扩建下一级：', 'Next Tier: ')}
              <span className="text-[#c4b0ff] font-bold">{caveNextName}</span>
              {' · '}
              {tr(lang, '需 ', 'Cost: ')}
              <span className="text-amber-300 font-bold tabular-nums">{caveNext.cost}</span>
              {tr(lang, ' 灵石', ' stones')}
            </div>
            <button
              onClick={onUpgradeCave}
              className="h-9 px-4 bg-white/[0.04] hover:bg-purple-500/20 border border-purple-400/35 text-[#d6c8ff] text-[13px] font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              {tr(lang, '升级洞府', 'Upgrade Cave')}
            </button>
          </div>
        ) : (
          <p className="text-[13px] text-amber-300 text-center font-sans">
            {tr(lang, '洞府已臻至圆满极境。', 'Your cave dwelling is at max level.')}
          </p>
        )}
      </div>
    </div>
  );
};
