import React from 'react';
import { ChevronLeft, ChevronRight, ScrollText, Trophy } from 'lucide-react';
import {
  GameState,
  MISSION_TYPES,
  MissionType,
  REALMS,
  SECTS,
  SECT_SHOP_ITEMS,
  SECT_TECHNIQUES,
  Sect,
  SectTechnique,
} from '../types';
import { Lang, MISSION_EN, SECT_EN, SECT_RANK_EN, SECT_TECH_EN, realmLabel, tr } from '../i18n';
import { getSeasonalDecrees } from '../game/sectSystems';
import { RealmBanner } from './RealmBanner';

interface SectTabProps {
  lang: Lang;
  state: GameState;
  currentSect: Sect | undefined;
  sectSubTab: 'overview' | 'missions' | 'techs';
  sectMissionPage: number;
  sectTechPage: number;
  onChangeSubTab: (tab: 'overview' | 'missions' | 'techs') => void;
  onChangeMissionPage: (fn: (p: number) => number) => void;
  onChangeTechPage: (fn: (p: number) => number) => void;
  onJoinSect: (sectId: string) => void;
  onPromoteSect: () => void;
  onLeaveSect: () => void;
  onClaimStipend: () => void;
  onDoTournament: () => void;
  onOpenTournamentBracket: () => void;
  onMasterTeach: () => void;
  onOpenSectShop: () => void;
  onDonateStones: (amount: number) => void;
  onDoMission: (m: MissionType) => void;
  onTrainTech: (tech: SectTechnique) => void;
  onClaimDecree: (decreeId: string) => void;
}

export const SectTab: React.FC<SectTabProps> = ({
  lang,
  state: S,
  currentSect,
  sectSubTab,
  sectMissionPage,
  sectTechPage,
  onChangeSubTab,
  onChangeMissionPage,
  onChangeTechPage,
  onJoinSect,
  onPromoteSect,
  onLeaveSect,
  onClaimStipend,
  onDoTournament,
  onOpenTournamentBracket,
  onMasterTeach,
  onOpenSectShop,
  onDonateStones,
  onDoMission,
  onTrainTech,
  onClaimDecree,
}) => {
  const seasonKey = `${S.year}_${S.season}`;
  const decrees = getSeasonalDecrees(S.year, S.season);
  const progressMap = S.decreeSeasonKey === seasonKey ? (S.decreeProgress || {}) : {};
  const claimedIds = S.decreeSeasonKey === seasonKey ? (S.decreeClaimed || []) : [];

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
      <RealmBanner
        compact
        lang={lang}
        variant="sect"
        title={
          currentSect
            ? (lang === 'en' ? (SECT_EN[currentSect.id]?.name || currentSect.name) : currentSect.name)
            : tr(lang, '万宗问道 · 择木而栖', 'Sects · Choose Your Lineage')
        }
        subtitle={tr(
          lang,
          '完成四时宗令、参战八强大比擂台、参研本宗秘传绝学。',
          'Complete seasonal sect decrees, enter the 8-fighter Grand Tournament, and master secret techniques.'
        )}
        meta={S.sect ? tr(lang, `贡献 ${S.sectContribute}`, `Contrib ${S.sectContribute}`) : tr(lang, '散修', 'Rogue')}
      />

      {/* Seasonal Sect Decrees & Rotating Cultivation Bounties */}
      <div className="p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-2.5 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-bold text-[#1f1c17] flex items-center gap-1.5 tracking-wider">
            <ScrollText size={14} className="text-[#a63a2a]" />
            <span>{tr(lang, '四时宗令 · 轮换悬赏', 'Seasonal Decrees & Bounties')}</span>
          </h4>
          <span className="text-[11px] text-[#6b5f4f] tabular-nums">
            {tr(lang, `第 ${S.year} 年 · ${['春', '夏', '秋', '冬'][S.season] || '春'}季刷新`, `Year ${S.year} · ${['Spring', 'Summer', 'Autumn', 'Winter'][S.season] || 'Spring'}`)}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {decrees.map(decree => {
            const cur = progressMap[decree.metric] || 0;
            const done = cur >= decree.target;
            const claimed = claimedIds.includes(decree.id);
            const pct = Math.min(100, Math.round((cur / decree.target) * 100));
            return (
              <div
                key={decree.id}
                className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
                  claimed
                    ? 'border-[#2e6f5e]/35 bg-[#e6f1eb]/70'
                    : done
                      ? 'border-[#8f6b2e]/55 bg-[#f6ebd4]'
                      : 'border-[#dfd3be] bg-[#f4efe4]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1f1c17] truncate">
                      {lang === 'en' ? decree.titleEn : decree.titleZh}
                    </span>
                    <span className="tabular-nums text-[11px] text-[#6b5f4f] shrink-0">
                      {Math.min(cur, decree.target)}/{decree.target}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e3d9c7] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${claimed ? 'bg-[#2e6f5e]' : 'bg-[#a63a2a]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#574d3f] tabular-nums">
                    {tr(
                      lang,
                      `灵石 +${decree.stones} · 贡献 +${decree.contribute}`,
                      `+${decree.stones} Stones · +${decree.contribute} Contrib`
                    )}
                  </p>
                </div>
                {claimed ? (
                  <span className="text-[11px] font-medium text-[#24614f] text-right">
                    {tr(lang, '已领赏', 'Claimed')}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => onClaimDecree(decree.id)}
                    className={`h-7 px-3 rounded-lg text-[11px] font-semibold transition-colors ${
                      done
                        ? 'bg-[#a63a2a] hover:bg-[#8d2f21] text-[#fbf8f1] cursor-pointer'
                        : 'bg-[#e5dccb] text-[#8a7d6a] cursor-not-allowed'
                    }`}
                  >
                    {done ? tr(lang, '领取悬赏', 'Claim Reward') : tr(lang, '进行中', 'In Progress')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {!S.sect ? (
        <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
          {SECTS.map(s => {
            const sEn = SECT_EN[s.id];
            return (
              <div
                key={s.id}
                className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col justify-between gap-3 lg:gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-sm lg:text-base font-bold" style={{ color: s.color }}>
                      {lang === 'en' && sEn ? sEn.name : s.name}
                    </span>
                    <span className="text-[11px] lg:text-xs text-[#6b5f4f] font-sans">
                      {tr(lang, '需 ', 'Req ')}
                      {realmLabel(lang, s.needRealm, REALMS[s.needRealm].name)}
                    </span>
                  </div>
                  <p className="text-xs lg:text-[13px] text-[#574d3f] mt-1.5 lg:mt-2 font-sans leading-relaxed">
                    {lang === 'en' && sEn ? sEn.desc : s.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJoinSect(s.id)}
                  className="h-9 lg:h-10 px-3 lg:px-4 rounded-xl border border-[#cfc0a7] hover:border-[#2e6f5e]/50 hover:bg-[#2e6f5e]/10 text-xs lg:text-[13px] text-[#26211b] hover:text-[#24614f] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {tr(lang, '拜入宗门', 'Join Sect')}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 lg:space-y-5">
          {/* Sect Header Bar */}
          <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 lg:gap-4">
            <div>
              <h4 className="text-sm lg:text-base font-bold text-[#a63a2a]">
                {currentSect ? (lang === 'en' ? (SECT_EN[currentSect.id]?.name || currentSect.name) : currentSect.name) : ''}
              </h4>
              <p className="text-xs lg:text-[13px] text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                {lang === 'en'
                  ? (SECT_RANK_EN[S.sectRank] || 'Disciple')
                  : ['外门弟子', '内门执事', '宗门长老', '隐世宗主'][S.sectRank]}{' '}
                · {tr(lang, '贡献', 'Contrib')} <span className="text-[#7f5b1d] font-semibold">{S.sectContribute}</span> ·{' '}
                {tr(lang, '任务', 'Quests')} {S.sectMissions} · {tr(lang, '大比', 'Wins')} {S.tournamentWins}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-sans">
              <button
                type="button"
                onClick={onOpenTournamentBracket}
                className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-[#8f6b2e]/50 bg-[#f6ebd4] hover:bg-[#efe0be] text-[#6e4f19] text-xs lg:text-[13px] font-semibold cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <Trophy size={13} />
                <span>{tr(lang, '八强大比', 'Bracket')}</span>
              </button>
              <button
                type="button"
                onClick={onPromoteSect}
                className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-amber-400/35 bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/16 text-[#7f5b1d] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
              >
                {S.sectRank >= 3
                  ? tr(lang, '已至宗主', 'Max Rank')
                  : `${tr(lang, '晋升', 'Promote')} (${[400, 1500, 4500][S.sectRank]})`}
              </button>
              <button
                type="button"
                onClick={onLeaveSect}
                className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-rose-500/30 bg-[#a63a2a]/10 hover:bg-[#a63a2a]/16 text-[#942f21] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
              >
                {tr(lang, '退出宗门', 'Leave')}
              </button>
            </div>
          </div>

          {/* Sect Sub-Tab Strip */}
          <div className="grid grid-cols-3 lg:inline-flex items-center gap-1 lg:gap-1.5 p-1 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] font-sans">
            {([
              { key: 'overview', label: tr(lang, '宗门事务', 'Affairs') },
              { key: 'missions', label: tr(lang, '功德悬赏榜', 'Bounties') },
              { key: 'techs', label: tr(lang, '藏经秘术', 'Techs') },
            ] as const).map(st => (
              <button
                key={st.key}
                type="button"
                onClick={() => onChangeSubTab(st.key)}
                className={`h-8 lg:h-9 px-2 lg:px-4 rounded-lg text-xs lg:text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                  sectSubTab === st.key ? 'bg-[#dfd3be] text-[#1f1c17] font-medium' : 'text-[#574d3f] hover:text-[#26211b]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Sub-Tab 1: Overview Affairs */}
          {sectSubTab === 'overview' && (
            <div className="space-y-2.5 lg:space-y-4 font-sans">
              <div className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
                <button
                  type="button"
                  onClick={onClaimStipend}
                  className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-amber-400/40 rounded-2xl bg-[#fbf8f1] hover:bg-amber-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                >
                  <div>
                    <div className="text-[13px] lg:text-sm font-bold text-[#7f5b1d]">{tr(lang, '领取宗门俸禄', 'Claim Stipend')}</div>
                    <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1 tabular-nums">
                      {tr(
                        lang,
                        `灵石 +${([160, 400, 950, 2200][S.sectRank] || 160) + S.realm * 25} · 贡献 +${[30, 70, 150, 320][S.sectRank] || 30}`,
                        `+${([160, 400, 950, 2200][S.sectRank] || 160) + S.realm * 25} Stones · +${[30, 70, 150, 320][S.sectRank] || 30} Contrib`
                      )}
                    </div>
                  </div>
                  <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.sectStipendCd || 0) === 0 ? 'text-[#2e6f5e] font-semibold' : 'text-[#6b5f4f]'}`}>
                    {(S.sectStipendCd || 0) === 0 ? tr(lang, '可领取', 'Ready') : tr(lang, `${S.sectStipendCd}回合`, `${S.sectStipendCd}T`)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onDoTournament}
                  className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-rose-400/40 rounded-2xl bg-[#fbf8f1] hover:bg-rose-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                >
                  <div>
                    <div className="text-[13px] lg:text-sm font-bold text-[#942f21]">{tr(lang, '宗门大比切磋', 'Quick Spar')}</div>
                    <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1 tabular-nums">
                      {tr(
                        lang,
                        `胜获 ${240 + S.realm * 45 + S.sectRank * 140} 石 · 耗 20 体力`,
                        `Win ${240 + S.realm * 45 + S.sectRank * 140} Stones · 20 EP`
                      )}
                    </div>
                  </div>
                  <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.sectCompetitionCd || 0) === 0 ? 'text-[#2e6f5e] font-semibold' : 'text-[#6b5f4f]'}`}>
                    {(S.sectCompetitionCd || 0) === 0 ? tr(lang, '可参战', 'Ready') : tr(lang, `${S.sectCompetitionCd}回合`, `${S.sectCompetitionCd}T`)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onMasterTeach}
                  className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-[#a63a2a]/45 rounded-2xl bg-[#fbf8f1] hover:bg-purple-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                >
                  <div>
                    <div className="text-[13px] lg:text-sm font-bold text-[#a63a2a]">{tr(lang, '师尊传道指点', 'Master Guidance')}</div>
                    <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1">
                      {tr(lang, '赐海量修为或悟性 · 耗 10 体力', 'Grant Cult or Insight · 10 EP')}
                    </div>
                  </div>
                  <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.masterTeachCd || 0) === 0 ? 'text-[#2e6f5e] font-semibold' : 'text-[#6b5f4f]'}`}>
                    {(S.masterTeachCd || 0) === 0 ? tr(lang, '可请教', 'Ready') : tr(lang, `${S.masterTeachCd}回合`, `${S.masterTeachCd}T`)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenSectShop}
                  className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-emerald-400/40 rounded-2xl bg-[#fbf8f1] hover:bg-emerald-500/5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 lg:gap-3"
                >
                  <div>
                    <div className="text-[13px] lg:text-sm font-bold text-[#24614f]">{tr(lang, '宗门天库兑换', 'Sect Treasury')}</div>
                    <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1">
                      {tr(lang, `${SECT_SHOP_ITEMS.length} 种宗门秘藏兑换`, `${SECT_SHOP_ITEMS.length} exclusive items`)}
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-[#6b5f4f] shrink-0" />
                </button>
              </div>

              {/* Treasury Stone Donation */}
              <div className="p-3 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-3">
                <div>
                  <div className="text-[13px] lg:text-sm font-semibold text-[#26211b]">{tr(lang, '宝库捐献灵石', 'Donate Stones')}</div>
                  <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1 tabular-nums">
                    {tr(lang, `以灵石换贡献晋升 · 累计捐献 ${S.sectDonateTotal || 0} 石`, `Convert stones to contrib · Total ${S.sectDonateTotal || 0}`)}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onDonateStones(100)}
                    className="h-9 px-3 rounded-xl border border-[#8f6b2e]/40 hover:bg-[#4a3560]/12 text-[#a63a2a] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    {tr(lang, '捐 100 石 (+45)', 'Donate 100 (+45)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDonateStones(500)}
                    className="h-9 px-3 rounded-xl border border-[#8f6b2e]/40 hover:bg-[#4a3560]/12 text-[#a63a2a] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    {tr(lang, '捐 500 石 (+225)', 'Donate 500 (+225)')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 2: Selectable Sect Missions */}
          {sectSubTab === 'missions' && (() => {
            const totalMissionPages = Math.ceil(MISSION_TYPES.length / 3);
            return (
              <div className="space-y-2.5 font-sans">
                <div className="grid grid-cols-1 gap-2.5 lg:gap-3">
                  {MISSION_TYPES.map((m, idx) => {
                    const inPage = idx >= sectMissionPage * 3 && idx < (sectMissionPage + 1) * 3;
                    const estStones = Math.floor(m.stoneReward + S.realm * 22 + S.sectRank * 35);
                    const estContrib = Math.floor(m.baseReward + S.realm * 4 + S.sectRank * 8);
                    const estCult = Math.floor(m.cultReward * (1.2 + S.realm * 0.15));
                    return (
                      <div
                        key={m.id}
                        className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border border-[#d3c5ad] bg-[#fbf8f1] rounded-2xl flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-3`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[13px] lg:text-sm">
                            <span className="font-bold text-[#1f1c17]">
                              {lang === 'en' ? (MISSION_EN[m.id]?.name || m.name) : m.name}
                            </span>
                            <span className="text-[#7d705e]">·</span>
                            <span className="text-xs text-[#6b5f4f] truncate">
                              {lang === 'en' ? (MISSION_EN[m.id]?.desc || m.desc) : m.desc}
                            </span>
                          </div>
                          <div className="text-[11px] lg:text-xs text-[#574d3f] mt-1 lg:mt-1.5 tabular-nums flex flex-wrap items-center gap-2">
                            <span className="text-[#7f5b1d]">{tr(lang, `灵石 ~${estStones}`, `Stones ~${estStones}`)}</span>
                            <span className="text-[#a99c87]">·</span>
                            <span className="text-[#a63a2a]">{tr(lang, `贡献 +${estContrib}`, `Contrib +${estContrib}`)}</span>
                            <span className="text-[#a99c87]">·</span>
                            <span className="text-[#20596c]">{tr(lang, `修为 +${estCult}`, `Cult +${estCult}`)}</span>
                            <span className="text-[#a99c87]">·</span>
                            <span className="text-[#6b5f4f]">{tr(lang, `体力 ${m.energyCost}`, `Energy ${m.energyCost}`)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDoMission(m)}
                          className="h-8 lg:h-9 px-3.5 lg:px-4 rounded-xl border border-[#a63a2a]/40 hover:bg-[#4a3560]/12 text-[#7d281c] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {tr(lang, '领命前往', 'Accept')}
                        </button>
                      </div>
                    );
                  })}
                </div>
                {totalMissionPages > 1 && (
                  <div className="lg:hidden flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      disabled={sectMissionPage === 0}
                      onClick={() => onChangeMissionPage(p => Math.max(0, p - 1))}
                      className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft size={14} />
                      <span>{tr(lang, '上一页', 'Prev')}</span>
                    </button>
                    <span className="text-[#6b5f4f] tabular-nums">
                      {sectMissionPage + 1} / {totalMissionPages}
                    </span>
                    <button
                      type="button"
                      disabled={sectMissionPage >= totalMissionPages - 1}
                      onClick={() => onChangeMissionPage(p => Math.min(totalMissionPages - 1, p + 1))}
                      className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                    >
                      <span>{tr(lang, '下一页', 'Next')}</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Sub-Tab 3: Sect Secret Techniques */}
          {sectSubTab === 'techs' && (() => {
            const sectTechList = SECT_TECHNIQUES.filter(x => x.sect === S.sect || x.sect === 'heal' || x.sect === 'battle');
            const totalTechPages = Math.ceil(sectTechList.length / 3);
            return (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                  {sectTechList.map((tech, idx) => {
                    const inPage = idx >= sectTechPage * 3 && idx < (sectTechPage + 1) * 3;
                    const isActive = S.activeSectTech === tech.id;
                    const learnedList = S.learnedSectTechs || (S.activeSectTech ? [S.activeSectTech] : []);
                    const isLearned = learnedList.includes(tech.id);
                    return (
                      <div
                        key={tech.id}
                        className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3.5 lg:p-4 border rounded-2xl bg-[#fbf8f1] justify-between items-center gap-3 ${isActive ? 'border-emerald-500/40' : 'border-[#d3c5ad]'}`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1f1c17] truncate">
                            {lang === 'en' ? (SECT_TECH_EN[tech.id]?.name || tech.name) : tech.name}
                            <span className="ml-2 text-[11px] font-normal text-[#6b5f4f] font-sans">
                              {tech.sect === S.sect ? tr(lang, '本宗秘传', 'Sect') : tr(lang, '通用秘术', 'General')}
                            </span>
                          </p>
                          <p className="text-xs text-[#6b5f4f] font-sans mt-1 truncate">
                            {lang === 'en' ? (SECT_TECH_EN[tech.id]?.desc || tech.desc) : tech.desc}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onTrainTech(tech)}
                          disabled={isActive}
                          className={`h-9 px-3.5 rounded-xl text-xs lg:text-[13px] border font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'border-emerald-500/30 text-[#2e6f5e] bg-[#2e6f5e]/10 cursor-default'
                              : isLearned
                                ? 'border-sky-400/35 text-[#20596c] hover:bg-[#1f5763]/12'
                                : 'border-[#8f6b2e]/40 text-[#a63a2a] hover:bg-[#4a3560]/12'
                          }`}
                        >
                          {isActive
                            ? tr(lang, '运转中', 'Active')
                            : isLearned
                              ? tr(lang, '切换运转', 'Switch')
                              : tr(lang, `${tech.cost} 贡献`, `${tech.cost} Contrib`)}
                        </button>
                      </div>
                    );
                  })}
                </div>
                {totalTechPages > 1 && (
                  <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                    <button
                      type="button"
                      disabled={sectTechPage === 0}
                      onClick={() => onChangeTechPage(p => Math.max(0, p - 1))}
                      className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft size={14} />
                      <span>{tr(lang, '上一页', 'Prev')}</span>
                    </button>
                    <span className="text-[#6b5f4f] tabular-nums">
                      {sectTechPage + 1} / {totalTechPages}
                    </span>
                    <button
                      type="button"
                      disabled={sectTechPage >= totalTechPages - 1}
                      onClick={() => onChangeTechPage(p => Math.min(totalTechPages - 1, p + 1))}
                      className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                    >
                      <span>{tr(lang, '下一页', 'Next')}</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
