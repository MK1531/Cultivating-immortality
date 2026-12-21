import { Item } from '../types';
import { Lang, tr } from '../i18n';

export const formatCountdown = (ms: number): string => {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const formatDurationHuman = (ms: number, lang: Lang): string => {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (lang === 'en') {
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }
  if (h > 0) return `${h}小时${m}分`;
  if (m > 0) return `${m}分${s}秒`;
  return `${s}秒`;
};

export const categorizeItem = (item: Item): 'pill' | 'equip' | 'mat' | 'manual' | 'recipe' | 'blueprint' => {
  if (['atk', 'def', 'hp', 'eff'].includes(item.effect)) return 'equip';
  if (item.effect === 'recipe') return 'recipe';
  if (item.effect === 'blueprint') return 'blueprint';
  if (item.effect === 'hm' || item.id.includes('manual')) return 'manual';
  if (['mat', 'enchant', 'petFood'].includes(item.effect)) return 'mat';
  return 'pill';
};

export const getItemDisplayMeta = (item: Item, lang: Lang = 'zh'): { color: string; label: string } => {
  if (item.effect === 'cult') return { color: 'text-[#b79eff]', label: tr(lang, '修灵', 'Cult') };
  if (['heal', 'fullHeal'].includes(item.effect)) return { color: 'text-emerald-400', label: tr(lang, '生息', 'Heal') };
  if (['spHeal', 'spBoost', 'energy'].includes(item.effect)) return { color: 'text-cyan-400', label: tr(lang, '灵元', 'SP') };
  if (item.effect === 'atk') return { color: 'text-rose-400', label: tr(lang, '法器', 'Wpn') };
  if (item.effect === 'def') return { color: 'text-teal-400', label: tr(lang, '护甲', 'Arm') };
  if (item.effect === 'eff') return { color: 'text-amber-300', label: tr(lang, '辅道', 'Ring') };
  if (['btBoost', 'trib'].includes(item.effect)) return { color: 'text-amber-400', label: tr(lang, '辟劫', 'BT') };
  if (['dao', 'luck'].includes(item.effect)) return { color: 'text-pink-300', label: tr(lang, '道韵', 'Dao') };
  if (item.effect === 'petFood') return { color: 'text-pink-400', label: tr(lang, '灵宠', 'Pet') };
  if (item.id.startsWith('ore_')) return { color: 'text-orange-300', label: tr(lang, '灵矿', 'Ore') };
  if (['mat', 'enchant'].includes(item.effect)) return { color: 'text-orange-400', label: tr(lang, '仙材', 'Mat') };
  if (item.effect === 'recipe') return { color: 'text-sky-300', label: tr(lang, '丹方', 'Rcp') };
  if (item.effect === 'blueprint') return { color: 'text-amber-300', label: tr(lang, '图谱', 'BP') };
  if (item.effect === 'hm' || item.id.includes('manual')) return { color: 'text-violet-300', label: tr(lang, '心诀', 'Art') };
  return { color: 'text-zinc-200', label: tr(lang, '杂物', 'Misc') };
};
