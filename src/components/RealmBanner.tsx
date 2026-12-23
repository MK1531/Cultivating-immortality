import mistyPeaksImg from '../assets/images/ink_misty_peaks_1798019938087.jpg';
import ancientSanctumImg from '../assets/images/ink_ancient_sanctum_1798019939495.jpg';
import sectPavilionImg from '../assets/images/ink_sect_pavilion_1798044108931.jpg';
import alchemyFurnaceImg from '../assets/images/ink_alchemy_furnace_1798044108694.jpg';
import artifactForgeImg from '../assets/images/ink_artifact_forge_1798044108328.jpg';
import daoLotusImg from '../assets/images/ink_dao_lotus_1798044109129.jpg';

export type RealmArtworkVariant = 'peaks' | 'sanctum' | 'sect' | 'alchemy' | 'forge' | 'dao';

const ARTWORK_MAP: Record<RealmArtworkVariant, { src: string; tagZh: string; tagEn: string }> = {
  peaks: { src: mistyPeaksImg, tagZh: '云山仙途', tagEn: 'Misty Peaks' },
  sanctum: { src: ancientSanctumImg, tagZh: '玄境深渊', tagEn: 'Ancient Sanctum' },
  sect: { src: sectPavilionImg, tagZh: '万宗问道', tagEn: 'Sect Hall' },
  alchemy: { src: alchemyFurnaceImg, tagZh: '丹烟缭绕', tagEn: 'Alchemy Hearth' },
  forge: { src: artifactForgeImg, tagZh: '千锤铸剑', tagEn: 'Spirit Forge' },
  dao: { src: daoLotusImg, tagZh: '静水明心', tagEn: 'Still Lotus' },
};

interface RealmBannerProps {
  variant: RealmArtworkVariant;
  title: string;
  subtitle?: string;
  meta?: string;
  compact?: boolean;
  lang?: 'zh' | 'en';
}

export function RealmBanner({ variant, title, subtitle, meta, compact = false, lang = 'zh' }: RealmBannerProps) {
  const art = ARTWORK_MAP[variant] || ARTWORK_MAP.peaks;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#d3c5ad] bg-[#f4efe4] ${
        compact ? 'h-24 sm:h-28' : 'h-32 sm:h-40'
      }`}
    >
      <img
        src={art.src}
        alt={title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-90 mix-blend-multiply"
        loading="eager"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(251,248,241,0.92) 0%, rgba(251,248,241,0.68) 48%, rgba(244,239,228,0.12) 100%)',
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between p-3.5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base sm:text-xl font-bold tracking-[0.14em] text-[#1f1c17] leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-[13px] font-sans text-[#4e4538] leading-snug max-w-md line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>
          {meta && (
            <span className="shrink-0 text-[11px] font-sans font-semibold text-[#574d3f] tabular-nums bg-[#fbf8f1]/80 px-2 py-0.5 rounded border border-[#cfc0a7]">
              {meta}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[10px] font-sans tracking-[0.22em] text-[#7d261a]/85">
          <span className="inline-block w-5 h-px bg-[#a63a2a]/60" />
          <span>{lang === 'en' ? art.tagEn : art.tagZh}</span>
        </div>
      </div>
    </div>
  );
}
