import { ISLANDS, type IslandSpec } from './islands';

export const TILE_SIZE = 16;
export const WORLD_WIDTH = 100;
export const WORLD_HEIGHT = 70;

export const TILE = {
  DEEP: 0,
  SHALLOW: 1,
  SAND: 2,
  SAND2: 3,
  GRASS: 4,
  GRASS2: 5,
  PATH: 6,
  PLANK: 7,
  ROCK: 8,
  FLOWER: 9,
} as const;

export type TileId = (typeof TILE)[keyof typeof TILE];

/** Tiles the player cannot walk on. Planks, paths, sand and grass are walkable. */
export const SOLID_TILES: number[] = [TILE.DEEP, TILE.SHALLOW, TILE.ROCK];

export interface Vec {
  x: number;
  y: number;
}

export interface Decoration {
  kind: 'palm' | 'tree' | 'rock' | 'barrel';
  x: number;
  y: number;
}

export interface IslandRuntime extends IslandSpec {
  landmark: Vec;
  npc: Vec;
  chest: Vec | null;
  spawn: Vec;
}

export interface SecretCove {
  center: Vec;
  chest: Vec;
  rx: number;
  ry: number;
}

export interface WorldData {
  width: number;
  height: number;
  tiles: number[][];
  islands: IslandRuntime[];
  decorations: Decoration[];
  spawn: Vec;
  ship: Vec;
  dockEnd: Vec;
  /** A tiny islet south-west of Dream Island. Not shown on the sea chart. */
  secretCove: SecretCove;
}

const SECRET = { cx: 10, cy: 56, rx: 3.4, ry: 2.4 } as const;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inEllipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number): boolean {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

function inBounds(x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < WORLD_WIDTH && y < WORLD_HEIGHT;
}

function isLandTile(tile: number): boolean {
  return (
    tile === TILE.SAND ||
    tile === TILE.SAND2 ||
    tile === TILE.GRASS ||
    tile === TILE.GRASS2 ||
    tile === TILE.PATH ||
    tile === TILE.FLOWER
  );
}

function setLandTile(tiles: number[][], x: number, y: number, tile: number): void {
  if (!inBounds(x, y)) return;
  if (!isLandTile(tiles[y]![x]!)) return;
  tiles[y]![x] = tile;
}

function drawTerrain(tiles: number[][], rng: () => number): void {
  for (const island of ISLANDS) {
    const { cx, cy, rx, ry } = island;

    for (let y = cy - ry - 2; y <= cy + ry + 2; y += 1) {
      for (let x = cx - rx - 2; x <= cx + rx + 2; x += 1) {
        if (!inBounds(x, y)) continue;
        if (!inEllipse(x, y, cx, cy, rx + 2, ry + 2)) continue;
        if (tiles[y]![x] === TILE.DEEP) {
          tiles[y]![x] = TILE.SHALLOW;
        }
      }
    }

    for (let y = cy - ry; y <= cy + ry; y += 1) {
      for (let x = cx - rx; x <= cx + rx; x += 1) {
        if (!inBounds(x, y)) continue;
        if (!inEllipse(x, y, cx, cy, rx, ry)) continue;
        tiles[y]![x] = rng() < 0.18 ? TILE.SAND2 : TILE.SAND;
      }
    }

    const grassRx = Math.max(2, rx - 2.6);
    const grassRy = Math.max(2, ry - 2.1);
    for (let y = cy - ry; y <= cy + ry; y += 1) {
      for (let x = cx - rx; x <= cx + rx; x += 1) {
        if (!inBounds(x, y)) continue;
        if (!inEllipse(x, y, cx, cy, grassRx, grassRy)) continue;
        const roll = rng();
        tiles[y]![x] = roll < 0.035 ? TILE.FLOWER : roll < 0.2 ? TILE.GRASS2 : TILE.GRASS;
      }
    }
  }

  // Paths through every island, with a small plaza under the landmark.
  for (const island of ISLANDS) {
    const { cx, cy, rx, ry } = island;
    for (let x = cx - rx + 1; x <= cx + rx - 1; x += 1) {
      setLandTile(tiles, x, cy, TILE.PATH);
    }
    for (let y = cy - ry + 1; y <= cy + ry - 1; y += 1) {
      setLandTile(tiles, cx, y, TILE.PATH);
    }
    for (let y = cy - 2; y <= cy; y += 1) {
      for (let x = cx - 1; x <= cx + 1; x += 1) {
        setLandTile(tiles, x, y, TILE.PATH);
      }
    }
  }
}

function drawBridges(tiles: number[][]): void {
  const pairs: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
  ];

  for (const [a, b] of pairs) {
    const from = ISLANDS[a];
    const to = ISLANDS[b];
    if (!from || !to) continue;

    const dx = to.cx - from.cx;
    const dy = to.cy - from.cy;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = Math.round(from.cx + dx * t);
      const y = Math.round(from.cy + dy * t);
      for (let ox = 0; ox < 2; ox += 1) {
        for (let oy = 0; oy < 2; oy += 1) {
          const tx = x + ox;
          const ty = y + oy;
          if (!inBounds(tx, ty)) continue;
          const tile = tiles[ty]![tx];
          if (tile === TILE.DEEP || tile === TILE.SHALLOW) {
            tiles[ty]![tx] = TILE.PLANK;
          }
        }
      }
    }
  }

  // Dock extending west from Contact Port.
  const contact = ISLANDS[5];
  if (contact) {
    for (let x = contact.cx - 13; x <= contact.cx - 4; x += 1) {
      for (let y = contact.cy; y <= contact.cy + 1; y += 1) {
        if (!inBounds(x, y)) continue;
        const tile = tiles[y]![x];
        if (tile === TILE.DEEP || tile === TILE.SHALLOW) {
          tiles[y]![x] = TILE.PLANK;
        }
      }
    }
  }
}

function drawSecretCove(tiles: number[][], rng: () => number): void {
  const { cx, cy, rx, ry } = SECRET;

  for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y += 1) {
    for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
      if (!inBounds(x, y)) continue;
      if (!inEllipse(x, y, cx, cy, rx + 2, ry + 2)) continue;
      if (tiles[y]![x] === TILE.DEEP) tiles[y]![x] = TILE.SHALLOW;
    }
  }

  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      if (!inBounds(x, y)) continue;
      if (!inEllipse(x, y, cx, cy, rx, ry)) continue;
      tiles[y]![x] = rng() < 0.2 ? TILE.SAND2 : TILE.SAND;
    }
  }

  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      if (!inBounds(x, y)) continue;
      if (!inEllipse(x, y, cx, cy, rx - 1.4, ry - 1.1)) continue;
      tiles[y]![x] = rng() < 0.12 ? TILE.FLOWER : TILE.GRASS;
    }
  }

  // A narrow, unmarked plank path from the south-west tip of Dream Island.
  const dream = ISLANDS[4];
  if (!dream) return;
  const from = { x: dream.cx - 6, y: dream.cy + 3 };
  const to = { x: cx, y: cy + 2 };
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(from.x + dx * t);
    const y = Math.round(from.y + dy * t);
    for (let oy = 0; oy < 2; oy += 1) {
      const tx = x;
      const ty = y + oy;
      if (!inBounds(tx, ty)) continue;
      const tile = tiles[ty]![tx];
      if (tile === TILE.DEEP || tile === TILE.SHALLOW) {
        tiles[ty]![tx] = TILE.PLANK;
      }
    }
  }
}

function placeDecorations(tiles: number[][], rng: () => number): Decoration[] {
  const decorations: Decoration[] = [];

  for (const island of ISLANDS) {
    const { cx, cy, rx, ry } = island;
    const trees: Vec[] = [];
    const palms: Vec[] = [];
    const rocks: Vec[] = [];

    for (let y = cy - ry; y <= cy + ry; y += 1) {
      for (let x = cx - rx; x <= cx + rx; x += 1) {
        if (!inBounds(x, y)) continue;
        const tile = tiles[y]![x];
        if (tile === TILE.GRASS || tile === TILE.GRASS2 || tile === TILE.FLOWER) {
          const dist = Math.hypot(x - cx, (y - cy) * 1.15);
          if (dist < 4.6) continue;
          if (Math.abs(x - cx) <= 1 || Math.abs(y - cy) <= 1) continue;
          if (Math.hypot(x - (cx + 3), y - (cy + 2)) < 2.2) continue;
          if (Math.hypot(x - (cx - 4), y - (cy + 3)) < 2.2) continue;
          trees.push({ x, y });
        } else if (tile === TILE.SAND || tile === TILE.SAND2) {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist > rx - 3.4) palms.push({ x, y });
        }
      }
    }

    shuffle(trees, rng);
    shuffle(palms, rng);

    const placed: Vec[] = [];
    const take = (pool: Vec[], limit: number, spacing: number): Vec[] => {
      const picked: Vec[] = [];
      for (const candidate of pool) {
        if (picked.length >= limit) break;
        if (placed.some((p) => Math.hypot(p.x - candidate.x, p.y - candidate.y) < spacing)) {
          continue;
        }
        placed.push(candidate);
        picked.push(candidate);
      }
      return picked;
    };

    for (const spot of take(trees, 11, 2.2)) {
      if (rng() < 0.16) {
        rocks.push(spot);
      } else {
        decorations.push({ kind: 'tree', x: spot.x * TILE_SIZE + 8, y: spot.y * TILE_SIZE + 16 });
      }
    }
    for (const spot of take(palms, 5, 2.4)) {
      decorations.push({ kind: 'palm', x: spot.x * TILE_SIZE + 8, y: spot.y * TILE_SIZE + 16 });
    }
    for (const spot of take(rocks, 3, 2.4)) {
      decorations.push({ kind: 'rock', x: spot.x * TILE_SIZE + 8, y: spot.y * TILE_SIZE + 16 });
    }
  }

  // A few barrels on the Contact Port dock.
  const contact = ISLANDS[5];
  if (contact) {
    decorations.push({
      kind: 'barrel',
      x: (contact.cx - 5) * TILE_SIZE + 8,
      y: contact.cy * TILE_SIZE + 16,
    });
    decorations.push({
      kind: 'barrel',
      x: (contact.cx - 5) * TILE_SIZE + 22,
      y: contact.cy * TILE_SIZE + 30,
    });
  }

  // The hidden cove is deliberately sparse: two palms and a rock frame the chest.
  decorations.push({
    kind: 'palm',
    x: (SECRET.cx - 2) * TILE_SIZE + 8,
    y: (SECRET.cy + 1) * TILE_SIZE + 16,
  });
  decorations.push({
    kind: 'palm',
    x: (SECRET.cx + 2) * TILE_SIZE + 8,
    y: (SECRET.cy + 1) * TILE_SIZE + 16,
  });
  decorations.push({
    kind: 'rock',
    x: (SECRET.cx + 2) * TILE_SIZE + 8,
    y: (SECRET.cy - 1) * TILE_SIZE + 16,
  });

  return decorations;
}

function shuffle<T>(items: T[], rng: () => number): void {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const a = items[i];
    const b = items[j];
    if (a === undefined || b === undefined) continue;
    items[i] = b;
    items[j] = a;
  }
}

export function buildWorld(seed = 1337): WorldData {
  const rng = mulberry32(seed);
  const tiles: number[][] = Array.from({ length: WORLD_HEIGHT }, () =>
    Array.from({ length: WORLD_WIDTH }, () => TILE.DEEP as number),
  );

  drawTerrain(tiles, rng);
  drawBridges(tiles);
  drawSecretCove(tiles, rng);
  const decorations = placeDecorations(tiles, rng);

  const islands: IslandRuntime[] = ISLANDS.map((island) => ({
    ...island,
    landmark: {
      x: island.cx * TILE_SIZE + 8,
      y: (island.cy - 1) * TILE_SIZE + 16,
    },
    npc: {
      x: (island.cx + 3) * TILE_SIZE + 8,
      y: (island.cy + 2) * TILE_SIZE + 16,
    },
    chest: island.hasChest
      ? {
          x: (island.cx - 4) * TILE_SIZE + 8,
          y: (island.cy + 3) * TILE_SIZE + 16,
        }
      : null,
    spawn: {
      x: island.cx * TILE_SIZE + 8,
      y: (island.cy + 4) * TILE_SIZE + 16,
    },
  }));

  const origin = islands[0];
  if (!origin) throw new Error('Origin island missing');

  const contact = ISLANDS[5];
  if (!contact) throw new Error('Contact island missing');

  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    tiles,
    islands,
    decorations,
    spawn: origin.spawn,
    ship: {
      x: (contact.cx - 15) * TILE_SIZE + 8,
      y: (contact.cy + 1) * TILE_SIZE + 16,
    },
    dockEnd: {
      x: (contact.cx - 11) * TILE_SIZE + 8,
      y: contact.cy * TILE_SIZE + 16,
    },
    secretCove: {
      center: { x: SECRET.cx * TILE_SIZE + 8, y: SECRET.cy * TILE_SIZE + 16 },
      chest: { x: SECRET.cx * TILE_SIZE + 8, y: SECRET.cy * TILE_SIZE + 16 },
      rx: SECRET.rx,
      ry: SECRET.ry,
    },
  };
}

/** Flood fill used by tests and by spawn validation. */
export function reachableTiles(
  tiles: number[][],
  start: Vec,
  solid: number[] = SOLID_TILES,
): Set<string> {
  const seen = new Set<string>();
  const queue: Vec[] = [start];
  const solidSet = new Set(solid);

  while (queue.length > 0) {
    const current = queue.pop();
    if (!current) continue;
    const key = `${current.x},${current.y}`;
    if (seen.has(key)) continue;
    if (!inBounds(current.x, current.y)) continue;
    const tile = tiles[current.y]?.[current.x];
    if (tile === undefined || solidSet.has(tile)) continue;

    seen.add(key);
    queue.push({ x: current.x + 1, y: current.y });
    queue.push({ x: current.x - 1, y: current.y });
    queue.push({ x: current.x, y: current.y + 1 });
    queue.push({ x: current.x, y: current.y - 1 });
  }

  return seen;
}
