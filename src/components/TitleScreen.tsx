import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Globe } from 'lucide-react';
import titleInkImg from '../assets/images/title_ink_landscape_1798044107766.jpg';
import { Lang, realmLabel, tr } from '../i18n';
import { REALMS } from '../types';

interface TitleScreenProps {
  lang: Lang;
  realm: number;
  year: number;
  turn: number;
  reincarnations: number;
  unlockedEndingsCount: number;
  isMuted: boolean;
  onStart: () => void;
  onToggleMute: () => void;
  onToggleLang: () => void;
}

export function TitleScreen({
  lang,
  realm,
  year,
  turn,
  reincarnations,
  unlockedEndingsCount,
  isMuted,
  onStart,
  onToggleMute,
  onToggleLang,
}: TitleScreenProps) {
  const hasProgress = turn > 1 || realm > 0 || reincarnations > 0;
  const currentRealm = REALMS[realm]?.name || '炼气一层';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#f4efe4] text-[#1f1c17] font-serif flex flex-col">
      {/* Atmospheric ink-wash landscape with gentle camera drift */}
      <motion.img
        src={titleInkImg}
        alt={tr(lang, '水墨仙山画卷', 'Ink-wash immortal mountains')}
        referrerPolicy="no-referrer"
        initial={{ scale: 1.04, x: -6 }}
        animate={{ scale: 1.09, x: 8 }}
        transition={{ duration: 24, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />
      {/* Measured parchment scrim keeping left/center negative space luminous */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(100deg, rgba(244,239,228,0.92) 0%, rgba(244,239,228,0.72) 40%, rgba(244,239,228,0.16) 78%, rgba(244,239,228,0.06) 100%)',
        }}
      />

      {/* Minimal top-right utility controls */}
      <div className="relative z-20 flex items-center justify-end gap-2 px-5 py-4 lg:px-10 lg:py-6">
        <button
          type="button"
          onClick={onToggleLang}
          className="h-9 px-3 rounded-lg border border-[#c7b79c] bg-[#fbf8f1]/80 hover:bg-[#efe7d8] text-xs font-sans font-medium text-[#26211b] flex items-center gap-1.5 cursor-pointer transition-colors"
          title={tr(lang, 'Switch to English', '切换中文')}
        >
          <Globe size={14} />
          <span>{lang === 'zh' ? 'EN' : '中'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="h-9 w-9 rounded-lg border border-[#c7b79c] bg-[#fbf8f1]/80 hover:bg-[#efe7d8] text-[#26211b] flex items-center justify-center cursor-pointer transition-colors"
          aria-label={isMuted ? tr(lang, '开启音效', 'Unmute Audio') : tr(lang, '关闭音效', 'Mute Audio')}
          title={isMuted ? tr(lang, '开启古筝音效', 'Unmute Guzheng Audio') : tr(lang, '关闭音效', 'Mute Audio')}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>

      {/* Main Focal Lockup over calm negative space */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-8 sm:px-14 lg:px-24 pb-12 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {/* Bespoke Title Lockup with Vermilion Seal */}
          <div className="inline-flex flex-col gap-3">
            <div className="flex items-center gap-5">
              <h1 className="font-serif text-6xl sm:text-7xl font-bold tracking-[0.22em] text-[#1f1c17] leading-none select-none">
                {tr(lang, '修仙', '修仙')}
              </h1>
              {/* Vermilion Square Seal */}
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-[5px] bg-[#a63a2a]/92 p-[3px] flex items-center justify-center shadow-[0_4px_12px_rgba(166,58,42,0.18)] shrink-0"
                aria-hidden="true"
              >
                <div className="w-full h-full rounded-[3px] border border-[#fbf8f1]/55 flex flex-col items-center justify-center text-[#fbf8f1] font-serif text-[12px] sm:text-[13px] font-bold leading-[1.15] tracking-[0.06em] select-none">
                  <span>问道</span>
                  <span>长生</span>
                </div>
              </div>
            </div>
            <div className="w-44 sm:w-52 h-[1.5px] bg-[#a63a2a]/45" aria-hidden="true" />
          </div>

          <p className="text-sm sm:text-base font-sans text-[#4e4538] leading-relaxed max-w-md">
            {tr(
              lang,
              '一卷水墨，十万尘劫。择灵根、参丹炉、踏秘境、问仙途，在静谧宣纸间历练长生。',
              'An ink-wash idle journey across realms—awaken roots, refine elixirs, explore fogged sanctums, and ascend through reincarnation.'
            )}
          </p>

          {hasProgress && (
            <div className="text-xs font-sans text-[#574d3f] flex flex-wrap items-center gap-2 tabular-nums">
              <span>{tr(lang, `当前境界 ${realmLabel(lang, realm, currentRealm)}`, `Realm: ${realmLabel(lang, realm, currentRealm)}`)}</span>
              <span aria-hidden="true">·</span>
              <span>{tr(lang, `第 ${year} 年`, `Year ${year}`)}</span>
              {reincarnations > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{tr(lang, `第 ${reincarnations + 1} 世`, `Life #${reincarnations + 1}`)}</span>
                </>
              )}
              {unlockedEndingsCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{tr(lang, `结局图录 ${unlockedEndingsCount}/4`, `Codex ${unlockedEndingsCount}/4`)}</span>
                </>
              )}
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="h-12 px-8 rounded-xl bg-[#a63a2a] hover:bg-[#8d2f21] text-[#fbf8f1] font-sans text-sm font-semibold tracking-[0.14em] transition-colors cursor-pointer shadow-[0_8px_24px_rgba(166,58,42,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63a2a]"
            >
              {hasProgress ? tr(lang, '继续仙途', 'Continue Journey') : tr(lang, '踏入仙途', 'Begin Journey')}
            </button>
          </div>

          <p className="text-xs font-sans text-[#7a6d59] tracking-wide pt-1">
            {tr(
              lang,
              'Enter 进入 · Space 打坐纳灵 · 点击网格探秘境 · 本地存档',
              'Enter Start · Space Meditate · Click Tiles to Explore · Local Save'
            )}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
