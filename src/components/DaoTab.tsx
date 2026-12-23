import React from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { DAO_HEART, GameState, SPIRIT_ITEMS } from '../types';
import { DAO_HEART_EN, Lang, SPIRIT_ITEM_EN, tr } from '../i18n';
import { STORY_CHAPTERS, STORY_SUB_ARCS } from '../game/story';
import { StoryPanel } from './StoryPanel';
import { RealmBanner } from './RealmBanner';

interface DaoTabProps {
  lang: Lang;
  state: GameState;
  daoSubTab: 'dao' | 'story';
  daoMobileSub: 'heart' | 'spirit';
  spiritPage: number;
  onChangeSubTab: (tab: 'dao' | 'story') => void;
  onChangeMobileSub: (sub: 'heart' | 'spirit') => void;
  onChangeSpiritPage: (fn: (p: number) => number) => void;
  onStoryChoice: (chapterId: string, choiceId: string) => void;
  onStorySubChoice: (chapterId: string, subChoiceId: string) => void;
  onDaoMeditate: () => void;
  onLockDaoHeart: (id: string) => void;
  onHarvestSpiritDew: () => void;
  onRefineSpiritItem: (id: string, idx: number) => void;
}

export const DaoTab: React.FC<DaoTabProps> = ({
  lang,
  state: S,
  daoSubTab,
  daoMobileSub,
  spiritPage,
  onChangeSubTab,
  onChangeMobileSub,
  onChangeSpiritPage,
  onStoryChoice,
  onStorySubChoice,
  onDaoMeditate,
  onLockDaoHeart,
  onHarvestSpiritDew,
  onRefineSpiritItem,
}) => {
  const spiritPageSize = 4;
  const totalSpiritPages = Math.max(1, Math.ceil(S.spiritItems.length / spiritPageSize));
  const safeSpiritPage = Math.min(spiritPage, totalSpiritPages - 1);
  const pendingStoryCount = STORY_CHAPTERS.filter(ch => {
    if (S.realm < ch.minRealm) return false;
    if (!S.storyChoices?.[ch.id]) return true;
    return Boolean(STORY_SUB_ARCS[ch.id] && !S.storySubChoices?.[ch.id]);
  }).length;

  return (
    <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
      {/* Top Dao / Main Story Sub-Tab Toggle */}
      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
        <button
          type="button"
          onClick={() => onChangeSubTab('dao')}
          className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            daoSubTab === 'dao' ? 'bg-[#a63a2a]/14 text-[#7d281c]' : 'text-[#574d3f] hover:text-[#26211b]'
          }`}
        >
          {tr(lang, '道心灵宝', 'Dao & Relics')}
        </button>
        <button
          type="button"
          onClick={() => onChangeSubTab('story')}
          className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            daoSubTab === 'story' ? 'bg-[#8f6b2e]/18 text-[#6e4f19]' : 'text-[#574d3f] hover:text-[#26211b]'
          }`}
        >
          <BookOpen size={14} />
          <span>{tr(lang, '主线仙途', 'Main Story')}</span>
          {pendingStoryCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#a63a2a] text-[#fbf8f1] text-[10px] font-bold leading-none tabular-nums">
              {pendingStoryCount}
            </span>
          )}
        </button>
      </div>

      {daoSubTab === 'story' ? (
        <StoryPanel
          lang={lang}
          state={S}
          onChoose={onStoryChoice}
          onChooseSub={onStorySubChoice}
        />
      ) : (
        <>
          <RealmBanner
            compact
            lang={lang}
            variant="dao"
            title={tr(lang, '静水明心 · 凝练大道', 'Dao Heart & Spirit Treasures')}
            subtitle={tr(
              lang,
              '定本命道心以塑修行之路，十里寻露炼化天地灵宝。',
              'Set your Dao Heart to shape your path and refine rare spirit treasures.'
            )}
            meta={tr(lang, `悟道 ${S.daoComprehend}`, `Insight ${S.daoComprehend}`)}
          />

          {/* Mobile Sub-Screen Selector */}
          <div className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
            {([
              { key: 'heart', label: tr(lang, '道心凝练', 'Dao Heart') },
              { key: 'spirit', label: tr(lang, `天地灵宝 (${S.spiritItems.length})`, `Treasures (${S.spiritItems.length})`) },
            ] as const).map(sub => (
              <button
                key={sub.key}
                type="button"
                onClick={() => onChangeMobileSub(sub.key)}
                className={`h-9 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  daoMobileSub === sub.key ? 'bg-pink-500/20 text-[#70293d]' : 'text-[#574d3f] hover:text-[#26211b]'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {/* Dao Heart Section */}
          <div className={`${daoMobileSub === 'heart' ? 'block' : 'hidden'} lg:block space-y-3 lg:space-y-4`}>
            <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-wrap justify-between items-center gap-2.5 lg:gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#853149] tracking-wider">{tr(lang, '道心凝练', 'Dao Heart')}</h4>
                <p className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                  {tr(lang, `悟道感悟 ${S.daoComprehend} · 当前道心：`, `Insights ${S.daoComprehend} · Heart: `)}
                  {S.daoHeart
                    ? (lang === 'en'
                        ? (DAO_HEART_EN[S.daoHeart]?.name || DAO_HEART.find(x => x.id === S.daoHeart)?.name)
                        : DAO_HEART.find(x => x.id === S.daoHeart)?.name)
                    : tr(lang, '未定心', 'Unset')}
                </p>
              </div>
              {!S.daoHeart && (
                <button
                  type="button"
                  onClick={onDaoMeditate}
                  className="h-8 lg:h-9 px-3.5 lg:px-4 rounded-xl border border-pink-400/35 bg-pink-500/10 hover:bg-pink-500/20 text-[#70293d] text-xs lg:text-[13px] font-sans cursor-pointer whitespace-nowrap"
                >
                  {tr(lang, '静坐悟道', 'Comprehend')}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 lg:gap-3">
              {DAO_HEART.map(dh => {
                const active = S.daoHeart === dh.id;
                const dhEn = DAO_HEART_EN[dh.id];
                return (
                  <button
                    key={dh.id}
                    type="button"
                    disabled={Boolean(S.daoHeart)}
                    onClick={() => { if (!S.daoHeart) onLockDaoHeart(dh.id); }}
                    className={`p-3 lg:p-4 border rounded-2xl text-left transition-colors ${
                      active
                        ? 'border-amber-400/60 bg-[#8f6b2e]/10 text-[#6e4f19]'
                        : S.daoHeart
                          ? 'border-[#e3d9c7] opacity-40 text-[#6b5f4f] cursor-not-allowed'
                          : 'border-[#d3c5ad] bg-[#fbf8f1] hover:border-pink-400/40 text-[#26211b] cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-1">
                      <span className="text-[13px] lg:text-sm font-bold truncate">
                        {lang === 'en' && dhEn ? dhEn.name : dh.name}
                      </span>
                      {active && <span className="text-[11px] lg:text-xs text-[#7f5b1d] font-sans shrink-0">{tr(lang, '已定', 'Set')}</span>}
                    </div>
                    <p className="text-[11px] lg:text-xs text-[#6b5f4f] font-sans mt-1 lg:mt-1.5 leading-snug lg:leading-relaxed line-clamp-2 lg:line-clamp-none">
                      {lang === 'en' && dhEn ? dhEn.desc : dh.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spirit Items Section */}
          <div className={`${daoMobileSub === 'spirit' ? 'block' : 'hidden'} lg:block lg:pt-4 lg:border-t lg:border-[#d8ccb7] space-y-3 lg:space-y-3.5`}>
            <div className="flex justify-between items-center gap-2">
              <h4 className="text-sm font-semibold text-[#24614f] tracking-wider">{tr(lang, '天地灵宝', 'Spirit Treasures')}</h4>
              <button
                type="button"
                onClick={onHarvestSpiritDew}
                className="h-9 px-3.5 lg:px-4 rounded-xl border border-emerald-400/35 bg-[#2e6f5e]/10 hover:bg-[#2e6f5e]/16 text-[#1e5444] text-xs lg:text-[13px] font-sans cursor-pointer whitespace-nowrap"
              >
                {tr(lang, '十里寻露 (15 体力)', 'Gather Dew (15 E)')}
              </button>
            </div>

            {S.spiritItems.length === 0 ? (
              <div className="py-5 px-5 rounded-2xl border border-dashed border-[#cfc0a7] text-center text-[13px] text-[#6b5f4f] font-sans">
                {tr(lang, '暂无天材地宝，点击“十里寻露”外出搜寻。', 'No spirit treasures yet. Click Gather Dew to search.')}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                  {S.spiritItems.map((si, idx) => {
                    const itemDef = SPIRIT_ITEMS.find(x => x.id === si.id);
                    if (!itemDef) return null;
                    const siEn = SPIRIT_ITEM_EN[si.id];
                    const inMobileSpiritPage = idx >= safeSpiritPage * spiritPageSize && idx < (safeSpiritPage + 1) * spiritPageSize;
                    return (
                      <div
                        key={`${si.id}_${idx}`}
                        className={`${inMobileSpiritPage ? 'flex' : 'hidden lg:flex'} p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] justify-between items-center gap-3`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#26211b] truncate">
                            {lang === 'en' && siEn ? siEn.name : itemDef.name} ×{si.qty}
                          </p>
                          <p className="text-xs text-[#6b5f4f] font-sans truncate mt-0.5">
                            {lang === 'en' && siEn ? siEn.desc : itemDef.desc}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRefineSpiritItem(si.id, idx)}
                          className="h-9 px-3.5 rounded-xl border border-emerald-400/30 text-[#24614f] hover:bg-[#2e6f5e]/10 text-xs lg:text-[13px] font-sans shrink-0 cursor-pointer whitespace-nowrap"
                        >
                          {tr(lang, '炼化', 'Refine')}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {totalSpiritPages > 1 && (
                  <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                    <button
                      type="button"
                      disabled={safeSpiritPage === 0}
                      onClick={() => onChangeSpiritPage(p => Math.max(0, p - 1))}
                      className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft size={14} />
                      <span>{tr(lang, '上一页', 'Prev')}</span>
                    </button>
                    <span className="text-[#6b5f4f] tabular-nums">
                      {safeSpiritPage + 1} / {totalSpiritPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeSpiritPage >= totalSpiritPages - 1}
                      onClick={() => onChangeSpiritPage(p => Math.min(totalSpiritPages - 1, p + 1))}
                      className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                    >
                      <span>{tr(lang, '下一页', 'Next')}</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};
