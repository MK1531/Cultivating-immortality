import { BookOpen, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { ITEMS, REALMS, type GameState } from '../types';
import { itemName, realmLabel, tr, type Lang } from '../i18n';
import {
  STORY_CHAPTERS,
  STORY_ENDINGS,
  STORY_SUB_ARCS,
  calcEndingCodexBonus,
  getDominantAlignment,
  normalizeAlignment,
  type StoryAlignmentKey,
  type StoryReward,
} from '../game/story';
import { RealmBanner } from './RealmBanner';

interface StoryPanelProps {
  lang: Lang;
  state: GameState;
  onChoose: (chapterId: string, choiceId: string) => void;
  onChooseSub: (chapterId: string, subChoiceId: string) => void;
}

const ALIGNMENT_META: Record<StoryAlignmentKey, { labelZh: string; labelEn: string; cls: string; bar: string }> = {
  righteous: {
    labelZh: '正道',
    labelEn: 'Righteous',
    cls: 'text-[#1e5444] border-[#2e6f5e]/40 bg-[#2e6f5e]/10',
    bar: 'bg-[#2e6f5e]',
  },
  demonic: {
    labelZh: '魔道',
    labelEn: 'Demonic',
    cls: 'text-[#8c2d20] border-[#a63a2a]/40 bg-[#a63a2a]/10',
    bar: 'bg-[#a63a2a]',
  },
  free: {
    labelZh: '逍遥',
    labelEn: 'Free',
    cls: 'text-[#6e4f19] border-[#8f6b2e]/40 bg-[#8f6b2e]/12',
    bar: 'bg-[#8f6b2e]',
  },
};

function formatRewardChips(reward: StoryReward, lang: Lang): string[] {
  const chips: string[] = [];
  if (reward.stones) chips.push(tr(lang, `灵石 +${reward.stones}`, `+${reward.stones} Stones`));
  if (reward.cult) chips.push(tr(lang, `修为 +${reward.cult}`, `+${reward.cult} Cult`));
  if (reward.bone) chips.push(tr(lang, `根骨 +${reward.bone}`, `+${reward.bone} Bone`));
  if (reward.wit) chips.push(tr(lang, `悟性 +${reward.wit}`, `+${reward.wit} Wit`));
  if (reward.luck) chips.push(tr(lang, `气运 +${reward.luck}`, `+${reward.luck} Luck`));
  if (reward.karma) chips.push(tr(lang, `功德 +${reward.karma}`, `+${reward.karma} Karma`));
  reward.items?.forEach(it => {
    const def = ITEMS.find(x => x.id === it.id);
    chips.push(`${itemName(lang, it.id, def?.name || it.id)} ×${it.qty}`);
  });
  return chips;
}

export function StoryPanel({ lang, state, onChoose, onChooseSub }: StoryPanelProps) {
  const choices = state.storyChoices || {};
  const subChoices = state.storySubChoices || {};
  const unlockedEndings = Array.from(new Set(state.unlockedEndings || []));
  const codexBonus = calcEndingCodexBonus(unlockedEndings);
  const endingList = Object.values(STORY_ENDINGS);
  const alignment = normalizeAlignment(state.storyAlignment);
  const totalPts = Math.max(1, alignment.righteous + alignment.demonic + alignment.free);
  const completedCount = STORY_CHAPTERS.filter(ch => Boolean(choices[ch.id])).length;
  const ending = state.storyEndingId ? STORY_ENDINGS[state.storyEndingId as keyof typeof STORY_ENDINGS] : null;
  const dominant = getDominantAlignment(alignment);

  return (
    <div className="space-y-4">
      <RealmBanner
        compact
        variant={state.realm >= 8 ? 'sanctum' : 'peaks'}
        title={tr(lang, '主线仙途 · 卷轴纪事', 'Main Story · Chronicles')}
        subtitle={tr(
          lang,
          '每一次抉择皆入道心，五章终了依正、魔、逍遥或混元定格仙途结局。',
          'Every choice shapes your Dao. Complete all five chapters to claim one of four endings.'
        )}
        meta={`${completedCount} / ${STORY_CHAPTERS.length}`}
      />

      {/* Alignment Tally Bar */}
      <div className="p-3.5 sm:p-4 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] space-y-2.5 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#1f1c17] flex items-center gap-1.5">
            <BookOpen size={14} className="text-[#8f6b2e]" />
            {tr(lang, '道心倾向', 'Dao Alignment')}
          </span>
          <span className="text-[#574d3f] tabular-nums">
            {tr(lang, `正 ${alignment.righteous} · 魔 ${alignment.demonic} · 逍遥 ${alignment.free}`, `Righteous ${alignment.righteous} · Demonic ${alignment.demonic} · Free ${alignment.free}`)}
            {' · '}
            <strong className="text-[#7d261a]">
              {dominant === 'balanced'
                ? tr(lang, '混元未定', 'Balanced')
                : lang === 'en'
                  ? ALIGNMENT_META[dominant].labelEn
                  : ALIGNMENT_META[dominant].labelZh}
            </strong>
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden bg-[#e7dece] flex">
          <div className="h-full bg-[#2e6f5e] transition-all duration-300" style={{ width: `${(alignment.righteous / totalPts) * 100}%` }} />
          <div className="h-full bg-[#a63a2a] transition-all duration-300" style={{ width: `${(alignment.demonic / totalPts) * 100}%` }} />
          <div className="h-full bg-[#8f6b2e] transition-all duration-300" style={{ width: `${(alignment.free / totalPts) * 100}%` }} />
        </div>
      </div>

      {/* Persistent Ending Codex (跨世轮回结局图录) */}
      <div className="p-3.5 sm:p-4 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] space-y-3 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#1f1c17] flex items-center gap-1.5">
            <Sparkles size={13} className="text-[#a63a2a]" />
            {tr(lang, '轮回结局图录（跨世永久加成）', 'Ending Codex (Permanent Across Lives)')}
          </span>
          <span className="text-[11px] text-[#6b5f4f] tabular-nums">
            {unlockedEndings.length} / {endingList.length}
            {unlockedEndings.length > 0 && (
              <>
                {' · '}
                <strong className="text-[#2e6f5e]">
                  {tr(
                    lang,
                    `修炼+${Math.round(codexBonus.cultPct * 100)}% 功德+${codexBonus.karmaFlat}`,
                    `Cult+${Math.round(codexBonus.cultPct * 100)}% Karma+${codexBonus.karmaFlat}`
                  )}
                </strong>
              </>
            )}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {endingList.map(item => {
            const isUnlocked = unlockedEndings.includes(item.id);
            return (
              <div
                key={item.id}
                className={`p-2.5 rounded-xl border space-y-1 transition-colors ${
                  isUnlocked
                    ? 'border-[#8f6b2e]/55 bg-[#f6eedb]'
                    : 'border-dashed border-[#d8ccb7] bg-[#f4efe4]/60 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-[#1f1c17] truncate">
                    {isUnlocked ? (lang === 'en' ? item.titleEn : item.titleZh) : tr(lang, '未解锁结局', 'Locked Ending')}
                  </span>
                  <span
                    className={`w-6 h-6 rounded border text-[11px] font-serif font-bold flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? 'border-[#a63a2a] text-[#a63a2a] bg-[#fbf8f1]'
                        : 'border-[#c7b79c] text-[#8a7d6a]'
                    }`}
                  >
                    {isUnlocked ? (lang === 'en' ? item.sealEn[0] : item.sealZh) : '?'}
                  </span>
                </div>
                <p className="text-[10px] text-[#574d3f] leading-snug">
                  {lang === 'en' ? item.codexBonus.labelEn : item.codexBonus.labelZh}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlocked Ending Epilogue Scroll */}
      {ending && (
        <div className="p-4 sm:p-5 rounded-2xl border border-[#8f6b2e]/60 bg-[#f6eedb] space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-sans font-semibold tracking-wider text-[#7f5b1d]">
                <Sparkles size={13} />
                <span>{tr(lang, '仙途结局已成', 'Ending Unlocked')}</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold tracking-wider text-[#1f1c17]">
                {lang === 'en' ? ending.titleEn : ending.titleZh}
              </h4>
            </div>
            <div className="w-10 h-10 rounded-lg border-2 border-[#a63a2a] text-[#a63a2a] flex items-center justify-center font-bold text-base shrink-0 rotate-[-4deg]">
              {lang === 'en' ? ending.sealEn[0] : ending.sealZh}
            </div>
          </div>
          <p className="text-xs sm:text-[13px] font-sans leading-relaxed text-[#463d31]">
            {lang === 'en' ? ending.epilogueEn : ending.epilogueZh}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1 font-sans">
            {formatRewardChips(ending.reward, lang).map((chip, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded-md border border-[#c7b79c] bg-[#fbf8f1] text-[11px] text-[#6e4f19] tabular-nums">
                {chip}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Chapters Timeline */}
      <div className="space-y-3">
        {STORY_CHAPTERS.map(ch => {
          const unlocked = state.realm >= ch.minRealm;
          const pickedId = choices[ch.id];
          const pickedChoice = pickedId ? ch.choices.find(c => c.id === pickedId) : undefined;
          const reqRealmName = realmLabel(lang, ch.minRealm, REALMS[ch.minRealm]?.name || '');

          return (
            <div
              key={ch.id}
              className={`p-4 rounded-2xl border space-y-3 transition-colors ${
                pickedChoice
                  ? 'border-[#d3c5ad] bg-[#f7f2e7]'
                  : unlocked
                    ? 'border-[#a63a2a]/40 bg-[#fbf8f1]'
                    : 'border-dashed border-[#d8ccb7] bg-[#f3ece0]/70 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {pickedChoice ? (
                    <CheckCircle2 size={15} className="text-[#2e6f5e] shrink-0" />
                  ) : unlocked ? (
                    <BookOpen size={15} className="text-[#a63a2a] shrink-0" />
                  ) : (
                    <Lock size={14} className="text-[#7d705e] shrink-0" />
                  )}
                  <h4 className="text-sm font-bold text-[#1f1c17] tracking-wide">
                    {lang === 'en' ? ch.titleEn : ch.titleZh}
                  </h4>
                </div>
                <span className="text-[11px] font-sans text-[#6b5f4f] tabular-nums">
                  {pickedChoice
                    ? tr(lang, '已抉择', 'Chosen')
                    : unlocked
                      ? tr(lang, '可开启', 'Available')
                      : tr(lang, `需达 ${reqRealmName}`, `Requires ${reqRealmName}`)}
                </span>
              </div>

              <p className="text-xs sm:text-[13px] font-sans leading-relaxed text-[#4e4538]">
                {lang === 'en' ? ch.sceneEn : ch.sceneZh}
              </p>

              {pickedChoice ? (() => {
                const subArc = STORY_SUB_ARCS[ch.id];
                const pickedSubId = subChoices[ch.id];
                const pickedSub = subArc && pickedSubId ? subArc.choices.find(sc => sc.id === pickedSubId) : undefined;
                const subPrompt = subArc?.promptByPath[pickedChoice.alignment];

                return (
                  <div className="space-y-2.5 font-sans">
                    <div className="p-3 rounded-xl border border-[#dfd3be] bg-[#fbf8f1] space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${ALIGNMENT_META[pickedChoice.alignment].cls}`}>
                          {lang === 'en' ? ALIGNMENT_META[pickedChoice.alignment].labelEn : ALIGNMENT_META[pickedChoice.alignment].labelZh}
                        </span>
                        <span className="font-semibold text-[#26211b]">
                          {lang === 'en' ? pickedChoice.labelEn : pickedChoice.labelZh}
                        </span>
                      </div>
                      <p className="text-xs text-[#574d3f] leading-relaxed">
                        {lang === 'en' ? pickedChoice.outcomeEn : pickedChoice.outcomeZh}
                      </p>
                    </div>

                    {/* Branching Sub-Arc */}
                    {subArc && subPrompt && (
                      <div className="p-3 rounded-xl border border-[#8f6b2e]/40 bg-[#f6efe0] space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-[#7f5b1d]">
                            {lang === 'en' ? subArc.titleEn : subArc.titleZh}
                          </span>
                          <span className="text-[#6b5f4f]">
                            {pickedSub ? tr(lang, '支脉已结', 'Resolved') : tr(lang, '后续分支', 'Branching Follow-up')}
                          </span>
                        </div>
                        <p className="text-xs text-[#4e4538] leading-relaxed">
                          {lang === 'en' ? subPrompt.en : subPrompt.zh}
                        </p>
                        {pickedSub ? (
                          <div className="p-2.5 rounded-lg bg-[#fbf8f1] border border-[#dfd3be] text-xs space-y-1">
                            <span className="font-semibold text-[#26211b]">
                              {lang === 'en' ? pickedSub.labelEn : pickedSub.labelZh}
                            </span>
                            <p className="text-[11px] text-[#574d3f]">
                              {lang === 'en' ? pickedSub.outcomeEn : pickedSub.outcomeZh}
                            </p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {subArc.choices.map(sc => {
                              const sMeta = ALIGNMENT_META[sc.alignment];
                              const sChips = formatRewardChips(sc.reward, lang);
                              return (
                                <button
                                  key={sc.id}
                                  type="button"
                                  onClick={() => onChooseSub(ch.id, sc.id)}
                                  className="p-2.5 rounded-lg border border-[#d3c5ad] bg-[#fbf8f1] hover:border-[#a63a2a]/55 hover:bg-[#efe7d8] text-left space-y-1.5 cursor-pointer transition-colors"
                                >
                                  <div className="flex items-center gap-1.5">
                                    <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${sMeta.cls}`}>
                                      {lang === 'en' ? sMeta.labelEn : sMeta.labelZh}
                                    </span>
                                    <span className="text-xs font-semibold text-[#1f1c17]">
                                      {lang === 'en' ? sc.labelEn : sc.labelZh}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {sChips.slice(0, 3).map((chip, idx) => (
                                      <span key={idx} className="text-[10px] text-[#6b5f4f] bg-[#f4efe4] px-1.5 py-0.5 rounded border border-[#e3d9c7] tabular-nums">
                                        {chip}
                                      </span>
                                    ))}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })() : unlocked ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-sans">
                  {ch.choices.map(choice => {
                    const meta = ALIGNMENT_META[choice.alignment];
                    const chips = formatRewardChips(choice.reward, lang);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => onChoose(ch.id, choice.id)}
                        className="p-3 rounded-xl border border-[#d3c5ad] bg-[#f4efe4] hover:bg-[#efe7d8] hover:border-[#a63a2a]/50 text-left space-y-2 transition-colors cursor-pointer flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <span className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-semibold ${meta.cls}`}>
                            {lang === 'en' ? meta.labelEn : meta.labelZh}
                          </span>
                          <div className="text-xs font-semibold text-[#1f1c17] leading-snug">
                            {lang === 'en' ? choice.labelEn : choice.labelZh}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {chips.slice(0, 3).map((chip, i) => (
                            <span key={i} className="text-[10px] text-[#6b5f4f] bg-[#fbf8f1] px-1.5 py-0.5 rounded border border-[#e3d9c7] tabular-nums">
                              {chip}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
