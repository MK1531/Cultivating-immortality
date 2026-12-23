import React from 'react';
import { Flame, Shield, Sparkles, Zap } from 'lucide-react';
import { REALMS } from '../types';
import { realmLabel, tr, type Lang } from '../i18n';
import type {
  ActiveTribulationState,
  TribulationMode,
  TribulationOmenChoice,
} from '../game/tribulation';

interface TribulationModalProps {
  lang: Lang;
  realm: number;
  currentRealmName: string;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  tribPillCount: number;
  tribState: ActiveTribulationState;
  shake: boolean;
  onResolveWave: (mode: TribulationMode) => void;
  onResolveOmen: (choice: TribulationOmenChoice) => void;
}

export const TribulationModal: React.FC<TribulationModalProps> = ({
  lang,
  realm,
  currentRealmName,
  hp,
  maxHp,
  sp,
  maxSp,
  tribPillCount,
  tribState,
  shake,
  onResolveWave,
  onResolveOmen,
}) => {
  const targetRealmObj = REALMS[tribState.targetRealm];
  const omen = tribState.activeOmen;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/60 backdrop-blur-sm">
      <div
        className={`max-w-lg w-full p-5 sm:p-6 border border-[#a63a2a]/45 bg-[#f7f2e8] rounded-2xl space-y-4 shadow-[0_24px_70px_rgba(30,24,16,0.32)] text-[#1f1c17] ${
          shake ? 'anim-hit-shake anim-flash-gold' : ''
        }`}
      >
        <div className="text-center space-y-1 pb-2.5 border-b border-[#dfd3be]">
          <div className="inline-flex items-center gap-1.5 text-[#a63a2a] text-xs font-sans font-semibold tracking-wider">
            <Zap size={14} />
            <span>{tr(lang, '九霄天劫 · 抉择渡劫', 'Heavenly Tribulation')}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold tracking-wider text-[#1f1c17]">
            {realmLabel(lang, realm, currentRealmName)} →{' '}
            {targetRealmObj ? realmLabel(lang, tribState.targetRealm, targetRealmObj.name) : ''}
          </h3>
          <p className="text-xs text-[#574d3f] font-sans tabular-nums">
            {tr(lang, `第 ${tribState.wave} / ${tribState.totalWaves} 道雷劫`, `Wave ${tribState.wave} / ${tribState.totalWaves}`)}
            {tribState.mitigationTurns > 0 ? tr(lang, ` · 金钟减伤(${tribState.mitigationTurns})`, ` · Ward(${tribState.mitigationTurns})`) : ''}
            {(tribState.temperedWaves || 0) > 0 ? tr(lang, ` · 已淬体 ${tribState.temperedWaves} 次`, ` · Tempered ×${tribState.temperedWaves}`) : ''}
          </p>
        </div>

        {/* HP / SP Bars */}
        <div className="space-y-2 font-sans">
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-[#24614f] font-medium">{tr(lang, '本尊气血', 'HP')}</span>
            <span className="text-[#26211b]">{hp} / {maxHp}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#dfd4c1] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2e6f5e] to-[#4e9984] transition-all duration-200"
              style={{ width: `${Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100))}%` }}
            />
          </div>
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-[#1f5c6b] font-medium">{tr(lang, '本尊灵力', 'SP')}</span>
            <span className="text-[#26211b]">{sp} / {maxSp}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#dfd4c1] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#3a5d7c] to-[#5e88ad] transition-all duration-200"
              style={{ width: `${Math.max(0, Math.min(100, (sp / Math.max(1, maxSp)) * 100))}%` }}
            />
          </div>
        </div>

        {/* Wave Log Scroll */}
        <div className="p-3 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] space-y-1 text-xs font-sans max-h-28 overflow-y-auto">
          {tribState.waveLog.map((line, i) => (
            <p key={i} className={i === tribState.waveLog.length - 1 ? 'text-[#7d261a] font-medium' : 'text-[#574d3f]'}>
              {line}
            </p>
          ))}
        </div>

        {/* Interactive Mid-Tribulation Omen Event OR 4 Stance Buttons */}
        {omen ? (
          <div className="p-3.5 rounded-xl border border-[#8f6b2e]/55 bg-[#fbf8f1] space-y-3 font-sans">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#7f5b1d]">
                <Sparkles size={13} />
                <span>{lang === 'en' ? omen.titleEn : omen.titleZh}</span>
              </div>
              <p className="text-xs text-[#4e4538] leading-relaxed">
                {lang === 'en' ? omen.descEn : omen.descZh}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {omen.choices.map(ch => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onResolveOmen(ch)}
                  className="p-2.5 rounded-xl border border-[#d3c5ad] bg-[#f4efe4] hover:border-[#a63a2a]/60 hover:bg-[#efe7d8] text-left space-y-1 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#1f1c17]">
                      {lang === 'en' ? ch.labelEn : ch.labelZh}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#fbf8f1] border border-[#d8ccb7] text-[#7f5b1d]">
                      {lang === 'en' ? ch.tagEn : ch.tagZh}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-sans">
            <button
              type="button"
              onClick={() => onResolveWave('endure')}
              className="p-2.5 rounded-xl border border-[#c7b79c] bg-[#fbf8f1] hover:bg-[#efe7d8] text-center cursor-pointer transition-colors"
            >
              <div className="text-xs font-semibold text-[#26211b]">{tr(lang, '引雷硬抗', 'Endure')}</div>
              <div className="text-[10px] text-[#6b5f4f] mt-0.5">{tr(lang, '无消耗', 'No cost')}</div>
            </button>
            <button
              type="button"
              disabled={sp < 20}
              onClick={() => onResolveWave('shield')}
              className={`p-2.5 rounded-xl border text-center transition-colors ${
                sp >= 20
                  ? 'border-[#3a5d7c]/45 bg-[#3a5d7c]/10 hover:bg-[#3a5d7c]/18 text-[#1d4c5c] cursor-pointer'
                  : 'border-[#ded3bf] bg-[#f3ece0] text-[#8a7d6a] cursor-not-allowed'
              }`}
            >
              <div className="text-xs font-semibold flex items-center justify-center gap-1">
                <Shield size={11} />
                <span>{tr(lang, '金钟', 'Ward')}</span>
              </div>
              <div className="text-[10px] mt-0.5 tabular-nums">{tr(lang, '20SP · 减伤50%', '20SP · -50%')}</div>
            </button>
            <button
              type="button"
              onClick={() => onResolveWave('temper')}
              className="p-2.5 rounded-xl border border-[#a63a2a]/45 bg-[#a63a2a]/10 hover:bg-[#a63a2a]/18 text-[#7d261a] text-center cursor-pointer transition-colors"
              title={tr(lang, '承受+25%雷伤，换取根骨+1与灵石奖励', '+25% DMG taken for +1 Bone & bonus stones')}
            >
              <div className="text-xs font-semibold flex items-center justify-center gap-1">
                <Flame size={11} />
                <span>{tr(lang, '淬体', 'Temper')}</span>
              </div>
              <div className="text-[10px] mt-0.5">{tr(lang, '险 · +根骨/石', 'Risk · +Bone')}</div>
            </button>
            <button
              type="button"
              disabled={tribPillCount <= 0}
              onClick={() => onResolveWave('pill')}
              className={`p-2.5 rounded-xl border text-center transition-colors tabular-nums ${
                tribPillCount > 0
                  ? 'border-[#8f6b2e]/50 bg-[#8f6b2e]/12 hover:bg-[#8f6b2e]/20 text-[#6e4f19] cursor-pointer'
                  : 'border-[#ded3bf] bg-[#f3ece0] text-[#8a7d6a] cursor-not-allowed'
              }`}
            >
              <div className="text-xs font-semibold">{tr(lang, '渡劫丹', 'Trib. Pill')}</div>
              <div className="text-[10px] mt-0.5">{tr(lang, `存 ${tribPillCount} · 回血减伤`, `×${tribPillCount} · Heal`)}</div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
