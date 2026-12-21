import { ITEMS, Item } from '../types';

export const AUCTION_ROTATE_MS = 15 * 60 * 1000; // rotates every 15 minutes

export interface AuctionLot {
  lotId: string;
  item: Item;
  qty: number;
  originalPrice: number;
  bidPrice: number;
  discountPct: number;
  tagZh: string;
  tagEn: string;
}

// Deterministic simple PRNG so lots stay consistent during a rotation window
const seededRand = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

export const generateAuctionBatch = (realm: number, windowSeed: number): AuctionLot[] => {
  const rng = seededRand(windowSeed + 7919);
  const candidates = ITEMS.filter(i => {
    // Exclude very cheap basic junk when realm is higher
    if (realm >= 6 && i.price < 80) return false;
    return true;
  });
  const pool = candidates.length >= 4 ? [...candidates] : [...ITEMS];
  const lots: AuctionLot[] = [];

  for (let i = 0; i < 4 && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length);
    const item = pool.splice(idx, 1)[0];
    const isMat = item.effect === 'mat' || item.id === 'herb' || item.id === 'ore_cold_iron' || item.id === 'ore_star_silver' || item.id === 'stone_up';
    const qty = isMat ? 2 + Math.floor(rng() * 4) : 1;
    const discountPct = 15 + Math.floor(rng() * 26); // 15%–40% off!
    const originalPrice = item.price * qty;
    const bidPrice = Math.max(20, Math.floor(originalPrice * (1 - discountPct / 100)));
    const isRare = item.effect === 'recipe' || item.effect === 'blueprint' || item.price >= 500;
    lots.push({
      lotId: `${windowSeed}_${item.id}_${i}`,
      item,
      qty,
      originalPrice,
      bidPrice,
      discountPct,
      tagZh: isRare ? '珍品拍件' : '特惠流拍',
      tagEn: isRare ? 'Rare Lot' : 'Discount',
    });
  }

  return lots;
};
