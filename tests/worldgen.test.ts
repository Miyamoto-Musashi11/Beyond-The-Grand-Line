import { describe, expect, it } from 'vitest';
import {
  buildWorld,
  reachableTiles,
  SOLID_TILES,
  TILE,
  TILE_SIZE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../src/game/world/worldgen';

function tileOf(point: { x: number; y: number }): { x: number; y: number } {
  return {
    x: Math.floor(point.x / TILE_SIZE),
    y: Math.floor(point.y / TILE_SIZE),
  };
}

function key(point: { x: number; y: number }): string {
  return `${point.x},${point.y}`;
}

describe('buildWorld', () => {
  const world = buildWorld();

  it('creates the expected 100 x 70 tile grid', () => {
    expect(world.width).toBe(WORLD_WIDTH);
    expect(world.height).toBe(WORLD_HEIGHT);
    expect(world.tiles).toHaveLength(WORLD_HEIGHT);
    for (const row of world.tiles) {
      expect(row).toHaveLength(WORLD_WIDTH);
    }
  });

  it('creates six islands with guides and landmarks', () => {
    expect(world.islands).toHaveLength(6);
    for (const island of world.islands) {
      expect(island.name.length).toBeGreaterThan(0);
      expect(island.guide.length).toBeGreaterThan(0);
      expect(island.landmark).toBeDefined();
      expect(island.npc).toBeDefined();
    }
  });

  it('keeps every island spawn and chest on walkable ground', () => {
    const solid = new Set(SOLID_TILES);

    for (const island of world.islands) {
      const spawn = tileOf(island.spawn);
      expect(solid.has(world.tiles[spawn.y]?.[spawn.x] ?? TILE.DEEP)).toBe(false);

      if (island.chest) {
        const chest = tileOf(island.chest);
        expect(solid.has(world.tiles[chest.y]?.[chest.x] ?? TILE.DEEP)).toBe(false);
      }
    }
  });

  it('connects every island, chest and the secret cove to the spawn', () => {
    const start = tileOf(world.spawn);
    const reachable = reachableTiles(world.tiles, start);

    for (const island of world.islands) {
      expect(reachable.has(key(tileOf(island.spawn)))).toBe(true);
      if (island.chest) {
        expect(reachable.has(key(tileOf(island.chest)))).toBe(true);
      }
    }

    expect(reachable.has(key(tileOf(world.secretCove.chest)))).toBe(true);
  });

  it('places the secret cove away from the six charted islands', () => {
    const cove = tileOf(world.secretCove.center);
    const isNearChartedIsland = world.islands.some((island) => {
      const dx = (cove.x - island.cx) / (island.rx + 2);
      const dy = (cove.y - island.cy) / (island.ry + 2);
      return dx * dx + dy * dy <= 1;
    });

    expect(isNearChartedIsland).toBe(false);
  });

  it('is deterministic for the same seed', () => {
    const first = buildWorld(1337);
    const second = buildWorld(1337);
    expect(first.tiles).toEqual(second.tiles);
    expect(first.decorations).toEqual(second.decorations);
  });

  it('treats water and rock as solid but not paths or planks', () => {
    expect(SOLID_TILES).toContain(TILE.DEEP);
    expect(SOLID_TILES).toContain(TILE.SHALLOW);
    expect(SOLID_TILES).toContain(TILE.ROCK);
    expect(SOLID_TILES).not.toContain(TILE.PATH);
    expect(SOLID_TILES).not.toContain(TILE.PLANK);
    expect(SOLID_TILES).not.toContain(TILE.SAND);
    expect(SOLID_TILES).not.toContain(TILE.GRASS);
  });
});
