import React from 'react';
import { Compass, CheckCircle2 } from 'lucide-react';
import { GameState } from '../types';
import { Lang, tr, PET_EN } from '../i18n';
import { EXPEDITION_ROUTES, ExpeditionRoute } from '../data/expeditions';
import { resolvePetMeta } from '../game/stats';
import { formatCountdown } from '../utils/format';

interface PetExpeditionPanelProps {
  lang: Lang;
  state: GameState;
  nowMs: number;
  onStartExpedition: (petId: string, route: ExpeditionRoute) => void;
  onClaimExpedition: (petId: string) => void;
}

export const PetExpeditionPanel: React.FC<PetExpeditionPanelProps> = ({
  lang,
  state,
  nowMs,
  onStartExpedition,
  onClaimExpedition,
}) => {
  const expeditions = state.petExpeditions || [];
  const idlePets = state.pets.filter(
    p => p.id !== state.activePet && !expeditions.some(ex => ex.petId === p.id)
  );

  return (
    <div className="mt-5 pt-5 border-t border-[#d8ccb7] space-y-4 font-sans">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold font-serif text-[#1f1c17] tracking-wider flex items-center gap-2">
            <Compass size={15} className="text-[#2e6f5e]" />
            <span>{tr(lang, '灵兽远征', 'Pet Expeditions')}</span>
          </h4>
          <p className="text-xs text-[#695e4e] mt-0.5">
            {tr(
              lang,
              '派遣未出战的灵宠外出寻宝，到期可领取灵石、灵草、稀有矿石与丹药。',
              'Send idle pets on timed expeditions to gather stones, herbs, ores, and pills.'
            )}
          </p>
        </div>
        <span className="text-xs text-[#6e6150] tabular-nums shrink-0">
          {tr(lang, `空闲 ${idlePets.length} 只`, `${idlePets.length} idle`)}
        </span>
      </div>

      {/* Active expeditions */}
      {expeditions.length > 0 && (
        <div className="space-y-2">
          {expeditions.map(ex => {
            const route = EXPEDITION_ROUTES.find(r => r.id === ex.routeId);
            const meta = resolvePetMeta(ex.petId);
            const petName = meta ? (lang === 'en' ? PET_EN[meta.id]?.name || meta.name : meta.name) : ex.petId;
            const remainMs = Math.max(0, ex.endTime - nowMs);
            const done = remainMs <= 0;
            const pct = Math.min(100, Math.max(0, ((nowMs - ex.startTime) / Math.max(1, ex.endTime - ex.startTime)) * 100));

            return (
              <div
                key={ex.petId}
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  done ? 'border-[#2e6f5e] bg-[#e6efe9]' : 'border-[#d3c6b0] bg-[#fbf8f1]'
                }`}
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1f1c17]">
                    <span>{meta?.icon || '🐾'} {petName}</span>
                    <span className="text-[#8a7d6a]">·</span>
                    <span className="text-[#2e6f5e]">
                      {route ? (lang === 'en' ? route.nameEn : route.nameZh) : ex.routeId}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e1d7c5] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${done ? 'bg-[#2e6f5e]' : 'bg-[#8f6b2e]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                {done ? (
                  <button
                    type="button"
                    onClick={() => onClaimExpedition(ex.petId)}
                    className="h-8 px-3.5 rounded-lg bg-[#2e6f5e] hover:bg-[#24594b] text-[#f8f5ee] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <CheckCircle2 size={13} />
                    <span>{tr(lang, '领取战利品', 'Claim Loot')}</span>
                  </button>
                ) : (
                  <span className="text-xs text-[#70624f] tabular-nums shrink-0">
                    {formatCountdown(remainMs)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Available routes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {EXPEDITION_ROUTES.map(route => {
          const candidatePet = idlePets.find(p => p.lv >= route.minLv);
          const mins = Math.round(route.durationMs / 60000);
          const durLabel = mins >= 60 ? `${mins / 60}${tr(lang, '小时', 'h')}` : `${mins}${tr(lang, '分钟', 'm')}`;
          return (
            <div key={route.id} className="p-3.5 rounded-xl border border-[#d6c9b3] bg-[#fbf8f1] flex flex-col justify-between gap-2.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-[#a63a2a]/12 text-[#a63a2a] text-xs font-bold font-serif flex items-center justify-center shrink-0">
                      {route.seal}
                    </span>
                    <span className="text-xs font-bold text-[#1f1c17]">
                      {lang === 'en' ? route.nameEn : route.nameZh}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#70624f] tabular-nums">
                    {durLabel} · Lv.{route.minLv}+
                  </span>
                </div>
                <p className="text-xs text-[#64594a] mt-1.5 leading-snug">
                  {lang === 'en' ? route.descEn : route.descZh}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e7dece]">
                <span className="text-[11px] text-[#8f6b2e] tabular-nums">
                  {route.stonesMin}–{route.stonesMax} {tr(lang, '灵石', 'Stones')}
                </span>
                <button
                  type="button"
                  disabled={!candidatePet}
                  onClick={() => candidatePet && onStartExpedition(candidatePet.id, route)}
                  className={`h-7 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    candidatePet
                      ? 'bg-[#2e6f5e] hover:bg-[#24594b] text-[#f9f6f0] cursor-pointer'
                      : 'bg-[#e5dccb] text-[#8f8371] cursor-not-allowed'
                  }`}
                >
                  {candidatePet ? tr(lang, '派遣灵宠', 'Dispatch') : tr(lang, '无空闲灵宠', 'No Idle Pet')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
