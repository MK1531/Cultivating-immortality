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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/50 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="max-w-xl w-full max-h-[88vh] overflow-y-auto p-5 sm:p-6 border border-[#c7b79c] bg-[#f7f2e8] rounded-2xl space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold text-[#7f5b1d] tracking-wider">
              {tr(lang, '洞府仙居', 'Cave Dwelling')}
            </h3>
            <span className="text-xs text-[#574d3f] font-sans">· {caveCurrentName}</span>
          </div>
          <button onClick={onClose} className="text-xs text-[#383128] hover:text-[#1f1c17] font-sans cursor-pointer px-2 py-1 rounded-lg hover:bg-[#e3d9c7] transition-colors">
            {tr(lang, '关闭', 'Close')}
          </button>
        </div>

        {/* Cave Stats Summary */}
        <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] font-sans text-center">
          <div>
            <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '当前洞府', 'Cave Tier')}</div>
            <div className="text-sm font-bold text-[#26211b] mt-1">{caveCurrentName}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '修炼增效', 'Cult Bonus')}</div>
            <div className="text-sm font-bold text-[#2e6f5e] mt-1 tabular-nums">+{(caveCurrent.cultBonus * 100).toFixed(0)}%</div>
          </div>
          <div>
            <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '采药增效', 'Herb Bonus')}</div>
            <div className="text-sm font-bold text-[#2e6f5e] mt-1 tabular-nums">+{(caveCurrent.gatherBonus * 100).toFixed(0)}%</div>
          </div>
        </div>

        {/* Seclusion Idle Cultivation System */}
        <div className="p-4 border border-[#8f6b2e]/35 bg-[#4a3560]/[0.06] rounded-2xl space-y-4 font-sans">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#7d281c] font-serif tracking-wider flex items-center gap-2">
                <span>{tr(lang, '闭关潜修', 'Seclusion')}</span>
                {isSecluding && (
                  <span className="text-[11px] font-sans font-medium text-[#24614f] bg-[#2e6f5e]/14 border border-emerald-400/35 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {tr(lang, '潜修中', 'Active')}
                  </span>
                )}
              </h4>
              <p className="text-xs text-[#574d3f] mt-0.5">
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
                  <span className="text-[#574d3f]">
                    {tr(
                      lang,
                      `闭关进度（${sec.completedTicks}/${sec.totalTicks} 轮 · 下次领取 ${nextTickSec}s 后）`,
                      `Progress (${sec.completedTicks}/${sec.totalTicks} ticks · next in ${nextTickSec}s)`
                    )}
                  </span>
                  <span className="text-[#a63a2a] font-semibold">
                    {tr(lang, '剩余', 'Left')} {formatCountdown(remainingMs)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#e3d9c7] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#a63a2a] to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] text-center tabular-nums">
                <div>
                  <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '已积修为', 'Cultivation')}</div>
                  <div className="text-sm font-bold text-[#20596c] mt-0.5">+{sec.gainedCult}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '已领灵石', 'Stones')}</div>
                  <div className="text-sm font-bold text-[#7f5b1d] mt-0.5">+{sec.gainedStones}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '已领灵草', 'Herbs')}</div>
                  <div className="text-sm font-bold text-[#24614f] mt-0.5">+{sec.gainedHerbs}</div>
                </div>
              </div>

              <button
                onClick={onStopSeclusionEarly}
                className="h-10 px-4 border border-rose-400/35 bg-[#a63a2a]/10 hover:bg-[#a63a2a]/16 text-[#7d261a] text-[13px] font-medium rounded-xl w-full cursor-pointer transition-colors"
              >
                {tr(lang, '提前出关（保留已获资源）', 'End Seclusion Early (keep rewards)')}
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#574d3f]">{tr(lang, '设定挂机时长', 'Seclusion Duration')}</span>
                  <span className="text-[#7d281c] font-bold tabular-nums">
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
                          ? 'border-purple-400/70 bg-[#4a3560]/14 text-[#7d281c]'
                          : 'border-[#cfc0a7] bg-[#f3ece0]/75 text-[#574d3f] hover:text-[#26211b]'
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

              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] text-center tabular-nums">
                <div>
                  <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '预计总修为', 'Est. Cult')}</div>
                  <div className="text-sm font-bold text-[#20596c] mt-0.5">+{rates.cultPerHour * secludeHours}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '预计总灵石', 'Est. Stones')}</div>
                  <div className="text-sm font-bold text-[#7f5b1d] mt-0.5">+{rates.stonesPerHour * secludeHours}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '预计总灵草', 'Est. Herbs')}</div>
                  <div className="text-sm font-bold text-[#24614f] mt-0.5">+{rates.herbsPerHour * secludeHours}</div>
                </div>
              </div>

              <button
                onClick={() => onStartSeclusion(secludeHours)}
                className="h-10 px-4 bg-[#4a3560]/14 hover:bg-purple-500/30 border border-[#a63a2a]/55 text-[#7d281c] text-[13px] font-semibold rounded-xl w-full cursor-pointer transition-colors"
              >
                {tr(lang, `开启闭关潜修（${secludeHours} 小时）`, `Start Seclusion (${secludeHours}h)`)}
              </button>
            </div>
          )}
        </div>

        {/* Herb Garden Section */}
        <div className="p-4 border border-emerald-500/25 bg-emerald-500/[0.04] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
          <div className="space-y-0.5">
            <div className="text-[13px] font-bold text-[#24614f] flex items-center gap-1.5">
              <Sprout size={15} />
              <span>{tr(lang, '洞府灵药园', 'Herb Garden')}</span>
            </div>
            <p className="text-xs text-[#574d3f]">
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
              className="h-9 px-4 bg-[#2e6f5e]/14 hover:bg-emerald-500/25 border border-emerald-400/40 text-[#1e5444] text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {tr(lang, '开辟 · 300 灵石', 'Unlock · 300')}
            </button>
          ) : state.gardenPlot === 1 ? (
            <button
              onClick={onPlantGarden}
              className="h-9 px-4 bg-[#2e6f5e]/14 hover:bg-emerald-500/25 border border-emerald-400/40 text-[#1e5444] text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {tr(lang, '播种 · 30 灵石', 'Plant · 30')}
            </button>
          ) : (state.gardenTurnsLeft ?? 0) <= 0 ? (
            <button
              onClick={onHarvestGarden}
              className="h-9 px-4 bg-[#8f6b2e]/16 hover:bg-amber-500/30 border border-amber-400/55 text-[#6e4f19] text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              {tr(lang, '立即收获', 'Harvest')}
            </button>
          ) : (
            <span className="text-xs text-[#24614f]/80 tabular-nums shrink-0">
              {tr(lang, `${state.gardenTurnsLeft} 回合后成熟`, `${state.gardenTurnsLeft}t left`)}
            </span>
          )}
        </div>

        {/* Cave Upgrade Section */}
        {caveNext ? (
          <div className="p-4 border border-[#d3c5ad] bg-[#f3ece0]/75 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
            <div className="text-[13px] text-[#383128]">
              {tr(lang, '扩建下一级：', 'Next Tier: ')}
              <span className="text-[#a63a2a] font-bold">{caveNextName}</span>
              {' · '}
              {tr(lang, '需 ', 'Cost: ')}
              <span className="text-[#7f5b1d] font-bold tabular-nums">{caveNext.cost}</span>
              {tr(lang, ' 灵石', ' stones')}
            </div>
            <button
              onClick={onUpgradeCave}
              className="h-9 px-4 bg-[#ebe2d2] hover:bg-[#4a3560]/14 border border-[#a63a2a]/40 text-[#7d281c] text-[13px] font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              {tr(lang, '升级洞府', 'Upgrade Cave')}
            </button>
          </div>
        ) : (
          <p className="text-[13px] text-[#7f5b1d] text-center font-sans">
            {tr(lang, '洞府已臻至圆满极境。', 'Your cave dwelling is at max level.')}
          </p>
        )}
      </div>
    </div>
  );
};
