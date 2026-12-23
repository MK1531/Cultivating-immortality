import React from 'react';
import { Hammer, ShieldCheck, Sparkles } from 'lucide-react';
import { GameState, ITEMS } from '../types';
import { itemName, Lang, tr } from '../i18n';
import { HEAVENLY_WEAPONS, getArtifactSetStatuses } from '../game/artifactSets';

interface ArtifactSetsPanelProps {
  lang: Lang;
  state: GameState;
  countItem: (id: string) => number;
  onForgeHeavenly: (weaponId: string) => void;
}

export const ArtifactSetsPanel: React.FC<ArtifactSetsPanelProps> = ({
  lang,
  state,
  countItem,
  onForgeHeavenly,
}) => {
  const setStatuses = getArtifactSetStatuses(state.equipped);
  const forged = new Set(state.heavenlyWeapons || []);

  return (
    <div className="space-y-4">
      {/* Equipment Set Resonance */}
      <div className="p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1f1c17]">
            <ShieldCheck size={15} className="text-[#2e6f5e]" />
            <span>{tr(lang, '套装共鸣（两件激活）', 'Artifact Set Bonuses (2-Piece)')}</span>
          </div>
          <span className="text-xs font-sans text-[#6b5f4f] tabular-nums">
            {tr(lang, `已激活 ${setStatuses.filter(s => s.active).length}/${setStatuses.length}`, `Active ${setStatuses.filter(s => s.active).length}/${setStatuses.length}`)}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-sans">
          {setStatuses.map(({ set, equippedCount, active }) => (
            <div
              key={set.id}
              className={`p-3 rounded-xl border space-y-1.5 ${
                active
                  ? 'border-[#2e6f5e]/55 bg-[#e6f1eb]'
                  : 'border-[#dfd3be] bg-[#f4efe4]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className={`font-semibold ${active ? 'text-[#1e5444]' : 'text-[#383128]'}`}>
                  {lang === 'en' ? set.nameEn : set.nameZh}
                </span>
                <span className={`tabular-nums text-[11px] font-semibold ${active ? 'text-[#24614f]' : 'text-[#7a6d59]'}`}>
                  {equippedCount}/2
                </span>
              </div>
              <p className={`text-[11px] ${active ? 'text-[#24614f]' : 'text-[#6b5f4f]'}`}>
                {lang === 'en' ? set.bonus2En : set.bonus2Zh}
              </p>
              <p className="text-[10px] text-[#7a6d59] leading-snug">
                {set.pieces
                  .map(pid => {
                    const def = ITEMS.find(x => x.id === pid);
                    return def ? itemName(lang, def.id, def.name) : pid;
                  })
                  .join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Heavenly Weapon Forging */}
      <div className="p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1f1c17]">
            <Sparkles size={15} className="text-[#8f6b2e]" />
            <span>{tr(lang, '天兵铸造（永久加成）', 'Heavenly Weapon Forging')}</span>
          </div>
          <span className="text-xs font-sans text-[#6b5f4f] tabular-nums">
            {tr(lang, `已铸 ${forged.size}/${HEAVENLY_WEAPONS.length}`, `Forged ${forged.size}/${HEAVENLY_WEAPONS.length}`)}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-sans">
          {HEAVENLY_WEAPONS.map(w => {
            const done = forged.has(w.id);
            const hasMats = w.materials.every(m => countItem(m.id) >= m.qty);
            const lvOk = state.artifactLv >= w.minArtifactLv;
            const canForge = !done && hasMats && lvOk && state.stones >= w.stoneCost;
            return (
              <div
                key={w.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${
                  done ? 'border-[#8f6b2e]/50 bg-[#f6ebd4]' : 'border-[#d8ccb7] bg-[#f4efe4]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#1f1c17]">{lang === 'en' ? w.nameEn : w.nameZh}</span>
                    <span className="text-[10px] text-[#7f5b1d] tabular-nums">
                      {done ? tr(lang, '已铸成', 'Forged') : tr(lang, `炼器 Lv.${w.minArtifactLv}`, `Lv.${w.minArtifactLv}`)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#574d3f]">{lang === 'en' ? w.descEn : w.descZh}</p>
                  <p className="text-[11px] text-[#24614f] font-medium tabular-nums">
                    {tr(
                      lang,
                      `攻+${w.atkBonus} 防+${w.defBonus} 血+${w.hpBonus} 修炼+${Math.round(w.cultPct * 100)}%`,
                      `ATK+${w.atkBonus} DEF+${w.defBonus} HP+${w.hpBonus} Cult+${Math.round(w.cultPct * 100)}%`
                    )}
                  </p>
                  {!done && (
                    <p className="text-[10px] text-[#6b5f4f] tabular-nums">
                      {w.stoneCost} {tr(lang, '石', 'stones')} ·{' '}
                      {w.materials
                        .map(m => {
                          const def = ITEMS.find(x => x.id === m.id);
                          return `${def ? itemName(lang, def.id, def.name) : m.id}×${m.qty}`;
                        })
                        .join(' · ')}
                    </p>
                  )}
                </div>
                {done ? (
                  <div className="text-center text-[11px] font-semibold text-[#7f5b1d] py-1.5 rounded-lg bg-[#fbf8f1]/80 border border-[#caa874]">
                    {tr(lang, '神兵铭魂生效中', 'Active Forever')}
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canForge}
                    onClick={() => onForgeHeavenly(w.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors ${
                      canForge
                        ? 'bg-[#a63a2a] hover:bg-[#8d2f21] text-[#fbf8f1] cursor-pointer'
                        : 'bg-[#e3d9c7] text-[#8a7d6a] cursor-not-allowed'
                    }`}
                  >
                    <Hammer size={12} />
                    <span>{tr(lang, '铸造天兵', 'Forge Relic')}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
