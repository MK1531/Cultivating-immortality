import React from 'react';
import { Trophy, X } from 'lucide-react';
import { Lang, tr } from '../i18n';
import { getTournamentReward, type TournamentBracket, type TournamentStance } from '../game/sectSystems';

interface TournamentBracketModalProps {
  lang: Lang;
  realm: number;
  bracket: TournamentBracket;
  onFightRound: (stance: TournamentStance) => void;
  onClose: () => void;
}

const ROUND_LABELS = [
  { zh: '八强赛', en: 'Quarterfinals' },
  { zh: '半决赛', en: 'Semifinals' },
  { zh: '决赛', en: 'Final' },
];

export const TournamentBracketModal: React.FC<TournamentBracketModalProps> = ({
  lang,
  realm,
  bracket,
  onFightRound,
  onClose,
}) => {
  const finished = bracket.round >= 3 || !bracket.playerAlive;
  const reward = finished && bracket.placement ? getTournamentReward(bracket.placement, realm) : null;
  const placementText =
    bracket.placement === 'champion'
      ? tr(lang, '魁首冠军', 'Champion')
      : bracket.placement === 'runner_up'
        ? tr(lang, '亚军', 'Runner-Up')
        : bracket.placement === 'top4'
          ? tr(lang, '四强', 'Semifinalist')
          : tr(lang, '八强', 'Quarterfinalist');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/55 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-[#c8bba3] bg-[#f7f2e8] text-[#1f1c17] shadow-[0_24px_70px_rgba(30,24,16,0.28)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ddd2be] bg-[#efe7d8]">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-[#8f6b2e]" />
            <h3 className="text-sm sm:text-base font-bold tracking-wider">
              {tr(lang, '宗门大比 · 八强淘汰赛', 'Sect Grand Tournament')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, '关闭', 'Close')}
            className="p-1.5 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4 font-sans max-h-[80vh] overflow-y-auto">
          {/* Bracket Rounds */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[0, 1, 2].map(rIdx => {
              const matches = bracket.rounds[rIdx] || [];
              return (
                <div key={rIdx} className="space-y-2">
                  <div className={`text-xs font-semibold text-center pb-1 border-b ${bracket.round === rIdx ? 'border-[#a63a2a] text-[#a63a2a]' : 'border-[#dfd3be] text-[#6b5f4f]'}`}>
                    {lang === 'en' ? ROUND_LABELS[rIdx].en : ROUND_LABELS[rIdx].zh}
                  </div>
                  {matches.length === 0 ? (
                    <div className="p-3 rounded-xl border border-dashed border-[#d8ccb7] text-center text-[11px] text-[#8a7d6a]">
                      {tr(lang, '待定', 'TBD')}
                    </div>
                  ) : (
                    matches.map((m, mi) => (
                      <div key={mi} className="p-2 rounded-xl border border-[#d8ccb7] bg-[#fbf8f1] space-y-1 text-xs">
                        {[m.a, m.b].map(f => {
                          const isWin = m.winnerId === f.id;
                          return (
                            <div
                              key={f.id}
                              className={`flex items-center justify-between px-2 py-1 rounded-lg tabular-nums ${
                                isWin
                                  ? 'bg-[#e6f1eb] text-[#1e5444] font-semibold'
                                  : f.isPlayer
                                    ? 'bg-[#f4e9d6] text-[#7f5b1d] font-semibold'
                                    : 'text-[#4e4538]'
                              }`}
                            >
                              <span className="truncate">{lang === 'en' ? f.nameEn : f.nameZh}</span>
                              <span className="text-[10px] opacity-75">{f.power}</span>
                            </div>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>

          {bracket.lastLogZh && (
            <div className="p-3 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] text-xs text-[#383128]">
              {lang === 'en' ? bracket.lastLogEn : bracket.lastLogZh}
            </div>
          )}

          {finished ? (
            <div className="p-4 rounded-xl bg-[#f6ebd4] border border-[#caa874] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs space-y-0.5 tabular-nums">
                <div className="font-bold text-[#7f5b1d]">{tr(lang, `本届战绩：${placementText}`, `Result: ${placementText}`)}</div>
                {reward && (
                  <div className="text-[#574d3f]">
                    {tr(
                      lang,
                      `奖励已发放：灵石 +${reward.stones} · 贡献 +${reward.contribute}${reward.karma ? ` · 功德 +${reward.karma}` : ''}`,
                      `Awarded: +${reward.stones} Stones · +${reward.contribute} Contrib${reward.karma ? ` · +${reward.karma} Karma` : ''}`
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-lg bg-[#2e6f5e] text-[#fbf8f1] text-xs font-semibold cursor-pointer hover:bg-[#24594b]"
              >
                {tr(lang, '返回宗门', 'Return')}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs text-[#574d3f] text-center">
                {tr(lang, `选择本轮「${ROUND_LABELS[bracket.round]?.zh}」出战方略：`, `Choose stance for ${ROUND_LABELS[bracket.round]?.en}:`)}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { key: 'guard' as const, zh: '稳守', en: 'Guard', subZh: '波动小 · 稳妥', subEn: 'Low risk' },
                  { key: 'balanced' as const, zh: '均衡', en: 'Balanced', subZh: '战力 +4%', subEn: '+4% Power' },
                  { key: 'fierce' as const, zh: '搏命', en: 'Fierce', subZh: '战力 +14% · 险', subEn: '+14% · Volatile' },
                ]).map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onFightRound(opt.key)}
                    className={`p-2.5 rounded-xl border text-center cursor-pointer transition-colors ${
                      opt.key === 'fierce'
                        ? 'border-[#a63a2a]/50 bg-[#a63a2a]/10 hover:bg-[#a63a2a]/18 text-[#7d261a]'
                        : opt.key === 'guard'
                          ? 'border-[#2e6f5e]/45 bg-[#2e6f5e]/10 hover:bg-[#2e6f5e]/18 text-[#1e5444]'
                          : 'border-[#c7b79c] bg-[#fbf8f1] hover:bg-[#efe7d8] text-[#1f1c17]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{lang === 'en' ? opt.en : opt.zh}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{lang === 'en' ? opt.subEn : opt.subZh}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
