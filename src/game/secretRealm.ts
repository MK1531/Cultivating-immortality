export type RealmTileType = 'empty' | 'start' | 'chest' | 'shrine' | 'enemy' | 'altar' | 'trap' | 'stairs' | 'boss';

export interface RealmTile {
  x: number;
  y: number;
  type: RealmTileType;
  revealed: boolean;
  visited: boolean;
  cleared: boolean;
}

export interface RealmGridState {
  floor: number;
  size: number;
  playerX: number;
  playerY: number;
  tiles: RealmTile[][];
  haulStones: number;
  haulCult: number;
  haulItems: { id: string; qty: number }[];
  hpDeltaPending?: number;
  statusMessage?: string;
}

export const REALM_GRID_SIZE = 5;

export function generateRealmFloor(floor: number, rng: () => number = Math.random): RealmGridState {
  const size = REALM_GRID_SIZE;
  const tiles: RealmTile[][] = [];
  for (let y = 0; y < size; y++) {
    const row: RealmTile[] = [];
    for (let x = 0; x < size; x++) {
      row.push({ x, y, type: 'empty', revealed: false, visited: false, cleared: false });
    }
    tiles.push(row);
  }

  const startX = 0;
  const startY = size - 1;
  tiles[startY][startX].type = 'start';
  tiles[startY][startX].visited = true;
  tiles[startY][startX].cleared = true;

  const pool: { x: number; y: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x === startX && y === startY) continue;
      pool.push({ x, y });
    }
  }

  const pickCell = (farOnly = false) => {
    const candidates = farOnly
      ? pool.filter(p => Math.abs(p.x - startX) + Math.abs(p.y - startY) >= 4)
      : pool;
    const list = candidates.length > 0 ? candidates : pool;
    const idx = Math.floor(rng() * list.length);
    const chosen = list[idx];
    const poolIdx = pool.findIndex(p => p.x === chosen.x && p.y === chosen.y);
    if (poolIdx !== -1) pool.splice(poolIdx, 1);
    return chosen;
  };

  const exitCell = pickCell(true);
  tiles[exitCell.y][exitCell.x].type = floor % 3 === 0 ? 'boss' : 'stairs';

  const chestCount = 3;
  for (let i = 0; i < chestCount; i++) {
    const c = pickCell();
    tiles[c.y][c.x].type = 'chest';
  }
  const enemyCount = Math.min(7, 4 + Math.floor(floor / 2));
  for (let i = 0; i < enemyCount; i++) {
    const e = pickCell();
    tiles[e.y][e.x].type = 'enemy';
  }
  const shrineCell = pickCell();
  tiles[shrineCell.y][shrineCell.x].type = 'shrine';
  const altarCell = pickCell();
  tiles[altarCell.y][altarCell.x].type = 'altar';
  const trapCount = Math.min(3, 1 + Math.floor(floor / 3));
  for (let i = 0; i < trapCount; i++) {
    const t = pickCell();
    tiles[t.y][t.x].type = 'trap';
  }

  const state: RealmGridState = {
    floor,
    size,
    playerX: startX,
    playerY: startY,
    tiles,
    haulStones: 0,
    haulCult: 0,
    haulItems: [],
  };
  revealAround(state, startX, startY);
  return state;
}

export function revealAround(state: RealmGridState, cx: number, cy: number) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx >= 0 && nx < state.size && ny >= 0 && ny < state.size) {
        if (Math.abs(dx) + Math.abs(dy) <= 1 || (dx === 0 && dy === 0)) {
          state.tiles[ny][nx].revealed = true;
        }
      }
    }
  }
}

export function isAdjacent(state: RealmGridState, tx: number, ty: number): boolean {
  return Math.abs(state.playerX - tx) + Math.abs(state.playerY - ty) === 1;
}

export interface TileResolution {
  nextGrid: RealmGridState;
  stoneDelta: number;
  cultDelta: number;
  hpDeltaPct: number; // fraction of maxHp
  items: { id: string; qty: number }[];
  advanceFloor: boolean;
  logZh: string;
  logEn: string;
  sound: 'loot' | 'battle' | 'fail' | 'breakthrough' | 'click';
}

export function stepRealmGrid(
  grid: RealmGridState,
  tx: number,
  ty: number,
  realmLv: number,
  rng: () => number = Math.random
): TileResolution | null {
  if (!isAdjacent(grid, tx, ty)) return null;
  if (tx < 0 || tx >= grid.size || ty < 0 || ty >= grid.size) return null;

  const tiles = grid.tiles.map(row => row.map(cell => ({ ...cell })));
  const cell = tiles[ty][tx];
  cell.visited = true;
  cell.revealed = true;

  const nextGrid: RealmGridState = {
    ...grid,
    playerX: tx,
    playerY: ty,
    tiles,
    haulItems: grid.haulItems.map(i => ({ ...i })),
  };
  revealAround(nextGrid, tx, ty);

  const scale = 1 + realmLv * 0.25 + grid.floor * 0.35;
  let stoneDelta = 0;
  let cultDelta = 0;
  let hpDeltaPct = 0;
  const items: { id: string; qty: number }[] = [];
  let advanceFloor = false;
  let logZh = '此处静谧无声，唯有苔痕斑驳。';
  let logEn = 'Quiet stone floor covered in faint moss.';
  let sound: TileResolution['sound'] = 'click';

  const addHaulItem = (id: string, qty: number) => {
    items.push({ id, qty });
    const ex = nextGrid.haulItems.find(x => x.id === id);
    if (ex) ex.qty += qty;
    else nextGrid.haulItems.push({ id, qty });
  };

  if (!cell.cleared) {
    if (cell.type === 'chest') {
      cell.cleared = true;
      stoneDelta = Math.round((80 + rng() * 90) * scale);
      const orePool =
        grid.floor >= 4 ? ['ore_flame_gold', 'ore_void_jade', 'ore_star_silver'] : ['ore_cold_iron', 'ore_star_silver', 'herb_adv'];
      const picked = orePool[Math.floor(rng() * orePool.length)];
      addHaulItem(picked, 1);
      logZh = `开启古匣！获灵石 +${stoneDelta} 与珍材 ×1。`;
      logEn = `Opened relic chest! +${stoneDelta} Stones and rare material ×1.`;
      sound = 'loot';
    } else if (cell.type === 'shrine') {
      cell.cleared = true;
      hpDeltaPct = 0.28;
      cultDelta = Math.round((50 + rng() * 40) * scale);
      logZh = `拜谒清灵泉碑，气血恢复 +28%，修为 +${cultDelta}。`;
      logEn = `Rested at the Spirit Shrine (+28% HP, +${cultDelta} Cult).`;
      sound = 'loot';
    } else if (cell.type === 'altar') {
      cell.cleared = true;
      if (rng() < 0.65) {
        cultDelta = Math.round((110 + rng() * 90) * scale);
        stoneDelta = Math.round(70 * scale);
        addHaulItem('pill_enlight', 1);
        logZh = `古祭坛回应祈念！悟道丹 ×1、修为 +${cultDelta}、灵石 +${stoneDelta}。`;
        logEn = `The Altar blesses you (+1 Enlightenment Pill, +${cultDelta} Cult, +${stoneDelta} Stones).`;
        sound = 'breakthrough';
      } else {
        hpDeltaPct = -0.14;
        cultDelta = Math.round(65 * scale);
        logZh = `祭坛煞气微侵（HP -14%），仍参悟修为 +${cultDelta}。`;
        logEn = `Altar backlash (-14% HP), yet gained +${cultDelta} Cult.`;
        sound = 'fail';
      }
    } else if (cell.type === 'trap') {
      cell.cleared = true;
      hpDeltaPct = -0.12;
      logZh = '误触残破禁制！气血受损 -12%。';
      logEn = 'Triggered an ancient ward trap (-12% HP).';
      sound = 'fail';
    } else if (cell.type === 'enemy') {
      cell.cleared = true;
      hpDeltaPct = -0.1;
      stoneDelta = Math.round((55 + rng() * 60) * scale);
      cultDelta = Math.round((60 + rng() * 50) * scale);
      if (rng() < 0.45) addHaulItem('herb', 2);
      logZh = `斩落守卫妖傀！微损气血 -10%，获灵石 +${stoneDelta}、修为 +${cultDelta}。`;
      logEn = `Defeated guardian beast (-10% HP, +${stoneDelta} Stones, +${cultDelta} Cult).`;
      sound = 'battle';
    } else if (cell.type === 'boss') {
      cell.cleared = true;
      hpDeltaPct = -0.18;
      stoneDelta = Math.round(180 * scale);
      cultDelta = Math.round(220 * scale);
      addHaulItem(grid.floor >= 3 ? 'ore_flame_gold' : 'ore_star_silver', 1);
      addHaulItem('pill_realm', 1);
      advanceFloor = true;
      logZh = `击败第 ${grid.floor} 层镇殿兽王！破境丹 ×1、灵石 +${stoneDelta}、修为 +${cultDelta}，通往下一层！`;
      logEn = `Slayed Floor ${grid.floor} Boss! +1 Breakthrough Pill, +${stoneDelta} Stones, descending deeper!`;
      sound = 'breakthrough';
    } else if (cell.type === 'stairs') {
      advanceFloor = true;
      stoneDelta = Math.round(45 * scale);
      logZh = `踏入传送石阵，进入秘境第 ${grid.floor + 1} 层（灵石 +${stoneDelta}）。`;
      logEn = `Stepped through portal to Floor ${grid.floor + 1} (+${stoneDelta} Stones).`;
      sound = 'breakthrough';
    }
  } else if (cell.type === 'stairs') {
    advanceFloor = true;
    logZh = `前往秘境第 ${grid.floor + 1} 层。`;
    logEn = `Descending to Floor ${grid.floor + 1}.`;
  }

  nextGrid.haulStones += stoneDelta;
  nextGrid.haulCult += cultDelta;
  nextGrid.statusMessage = logZh;

  return { nextGrid, stoneDelta, cultDelta, hpDeltaPct, items, advanceFloor, logZh, logEn, sound };
}
