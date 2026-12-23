import React from 'react';
import { Compass, Flame, Gift, Heart, LogOut, Mountain, Skull, Sparkles, Footprints } from 'lucide-react';
import { Lang, tr } from '../i18n';
import { isAdjacent, type RealmGridState, type RealmTile } from '../game/secretRealm';

interface SecretRealmMapProps {
  lang: Lang;
  grid: RealmGridState | null;
  bestFloor: number;
  energy: number;
  onStart: () => void;
  onStep: (x: number, y: number) => void;
  onRetreat: () => void;
}

const tileMeta = (tile: RealmTile, isPlayer: boolean) => {
  if (isPlayer) return { icon: Footprints, zh: '本尊', en: 'You', tone: 'text-[#fbf8f1] bg-[#a63a2a] border-[#8b2c1e]' };
  if (!tile.revealed) return { icon: Mountain, zh: '迷雾', en: 'Fog', tone: 'text-[#a39682] bg-[#e5dccb] border-[#d3c5ad]' };
  if (tile.cleared && tile.type !== 'stairs' && tile.type !== 'start') {
    return { icon: Compass, zh: '已探', en: 'Done', tone: 'text-[#8c7e6a] bg-[#f4efe4] border-[#dfd3be]' };
  }
  switch (tile.type) {
    case 'start':
      return { icon: Compass, zh: '入口', en: 'Entry', tone: 'text-[#574d3f] bg-[#efe7d8] border-[#c7b79c]' };
    case 'chest':
      return { icon: Gift, zh: '古匣', en: 'Chest', tone: 'text-[#7f5b1d] bg-[#f6ebd4] border-[#caa874]' };
    case 'shrine':
      return { icon: Heart, zh: '灵泉', en: 'Shrine', tone: 'text-[#24614f] bg-[#e3efe8] border-[#8fbca8]' };
    case 'enemy':
      return { icon: Skull, zh: '妖傀', en: 'Foe', tone: 'text-[#8a2e20] bg-[#f4e2de] border-[#c9958c]' };
    case 'altar':
      return { icon: Sparkles, zh: '祭坛', en: 'Altar', tone: 'text-[#54406b] bg-[#ece6f2] border-[#b7a7cb]' };
    case 'trap':
      return { icon: Flame, zh: '禁制', en: 'Trap', tone: 'text-[#7d491a] bg-[#f3e6d6] border-[#c9a47a]' };
    case 'boss':
      return { icon: Skull, zh: '兽王', en: 'Boss', tone: 'text-[#fbf8f1] bg-[#7d261a] border-[#5f1a11]' };
    case 'stairs':
      return { icon: Compass, zh: '石阵', en: 'Portal', tone: 'text-[#1c4f5c] bg-[#dcebf0] border-[#7aa8b8]' };
    default:
      return { icon: Compass, zh: '空地', en: 'Stone', tone: 'text-[#6e614e] bg-[#fbf8f1] border-[#d8ccb7]' };
  }
};

export const SecretRealmMap: React.FC<SecretRealmMapProps> = ({
  lang,
  grid,
  bestFloor,
  energy,
  onStart,
  onStep,
  onRetreat,
}) => {
  if (!grid) {
    return (
      <div className="p-5 sm:p-6 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-sm sm:text-base font-bold text-[#1f1c17] tracking-wider">
            {tr(lang, '残图秘境 · 五行迷阵探险', 'Fogged Sanctum · Grid Exploration')}
          </h4>
          <p className="text-xs font-sans text-[#574d3f] leading-relaxed max-w-lg">
            {tr(
              lang,
              '逐格驱散 5×5 迷雾：寻找古匣、灵泉、祭坛与传送石阵，每三层迎战镇殿兽王。',
              'Explore a 5×5 fogged sanctum step by step for chests, shrines, altars, and portals—slay the Boss every 3rd floor.'
            )}
          </p>
          <p className="text-xs font-sans text-[#7f5b1d] tabular-nums">
            {tr(lang, `历史最深：第 ${bestFloor} 层 · 当前体力：${energy}`, `Best Floor: ${bestFloor} · Energy: ${energy}`)}
          </p>
        </div>
        <button
          type="button"
          disabled={energy < 10}
          onClick={onStart}
          className={`h-10 px-5 rounded-xl font-sans text-xs font-semibold whitespace-nowrap transition-colors ${
            energy >= 10
              ? 'bg-[#2e6f5e] hover:bg-[#24594b] text-[#fbf8f1] cursor-pointer'
              : 'bg-[#e3d9c7] text-[#8a7d6a] cursor-not-allowed'
          }`}
        >
          {tr(lang, '开启秘境 (10体力)', 'Enter Sanctum (10 EP)')}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e5dac6] font-sans">
        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className="font-bold text-[#1f1c17]">{tr(lang, `第 ${grid.floor} 层`, `Floor ${grid.floor}`)}</span>
          <span className="text-[#a99c87]">·</span>
          <span className="text-[#7f5b1d]">{tr(lang, `灵石 +${grid.haulStones}`, `Stones +${grid.haulStones}`)}</span>
          <span className="text-[#a99c87]">·</span>
          <span className="text-[#24614f]">{tr(lang, `修为 +${grid.haulCult}`, `Cult +${grid.haulCult}`)}</span>
          <span className="text-[#a99c87]">·</span>
          <span className="text-[#574d3f]">{tr(lang, `最深 ${bestFloor} 层`, `Best ${bestFloor}`)}</span>
        </div>
        <button
          type="button"
          onClick={onRetreat}
          className="h-8 px-3 rounded-lg border border-[#c7b79c] bg-[#f4efe4] hover:bg-[#e8decb] text-xs text-[#574d3f] font-sans inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <LogOut size={13} />
          <span>{tr(lang, '带宝撤离', 'Retreat')}</span>
        </button>
      </div>

      {/* 5x5 Responsive Interactive Grid */}
      <div className="max-w-sm mx-auto grid grid-cols-5 gap-2" role="grid" aria-label={tr(lang, '秘境网格', 'Secret Realm Grid')}>
        {grid.tiles.flat().map(tile => {
          const isPlayer = tile.x === grid.playerX && tile.y === grid.playerY;
          const canMove = isAdjacent(grid, tile.x, tile.y);
          const meta = tileMeta(tile, isPlayer);
          const Icon = meta.icon;
          return (
            <button
              key={`${tile.x}_${tile.y}`}
              type="button"
              disabled={!canMove}
              onClick={() => onStep(tile.x, tile.y)}
              aria-label={tr(lang, `${meta.zh} (${tile.x + 1},${tile.y + 1})`, `${meta.en} (${tile.x + 1},${tile.y + 1})`)}
              className={`min-h-[52px] sm:min-h-[60px] rounded-xl border flex flex-col items-center justify-center gap-0.5 font-sans transition-transform duration-150 ${meta.tone} ${
                canMove
                  ? 'cursor-pointer ring-2 ring-[#8f6b2e]/45 hover:scale-[1.03] active:scale-[0.97]'
                  : isPlayer
                    ? 'cursor-default shadow-sm'
                    : 'cursor-default opacity-80'
              }`}
            >
              <Icon size={15} />
              <span className="text-[10px] font-medium leading-none">{lang === 'en' ? meta.en : meta.zh}</span>
            </button>
          );
        })}
      </div>

      <p className="text-xs font-sans text-center text-[#574d3f] min-h-[1.25rem]">
        {grid.statusMessage || tr(lang, '点击高亮相邻格向四周探索。', 'Click a highlighted adjacent tile to move.')}
      </p>
    </div>
  );
};
