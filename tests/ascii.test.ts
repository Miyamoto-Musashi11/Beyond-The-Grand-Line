import { describe, expect, it } from 'vitest';
import { NPC_PALETTES, SPRITES, validateSprite, type AsciiSprite } from '../src/game/art/ascii';
import { PALETTE } from '../src/game/art/palette';

describe('ASCII sprites', () => {
  it('has rectangular, fully-palette-mapped sprites', () => {
    for (const [key, sprite] of Object.entries(SPRITES)) {
      expect(() => validateSprite(key, sprite)).not.toThrow();

      const width = sprite.rows[0]?.length ?? 0;
      expect(width).toBeGreaterThan(0);

      for (const row of sprite.rows) {
        expect(row).toHaveLength(width);
        for (const char of row) {
          expect(PALETTE[char], `Missing palette entry "${char}" in ${key}`).toBeDefined();
        }
      }
    }
  });

  it('ships player, chest and guide palettes', () => {
    expect(Object.keys(SPRITES)).toEqual(
      expect.arrayContaining([
        'player-down-0',
        'player-down-1',
        'player-up-0',
        'player-up-1',
        'player-side-0',
        'player-side-1',
        'chest-closed',
        'chest-open',
      ]),
    );
    expect(NPC_PALETTES).toHaveLength(6);
  });

  it('rejects a ragged sprite', () => {
    const bad: AsciiSprite = { rows: ['oo', 'o'] };
    expect(() => validateSprite('bad', bad)).toThrow(/row 1/);
  });

  it('rejects an empty sprite', () => {
    expect(() => validateSprite('empty', { rows: [] })).toThrow(/no rows/);
  });
});
