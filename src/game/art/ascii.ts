/**
 * Hand-authored pixel sprites. Each row is one pixel row; characters map to
 * the palette in palette.ts. Everything else in the game is drawn
 * procedurally in textures.ts.
 */

export interface AsciiSprite {
  rows: string[];
  palette?: Record<string, string>;
}

const PLAYER_DOWN_0 = [
  '................',
  '.....oooooo.....',
  '....ohhhhhho....',
  '...ohhhhhhhho...',
  '..oHHHHHHHHHHo..',
  '..oRRRRRRRRRRo..',
  '...osssssssso...',
  '...osksssksso...',
  '...osssssssso...',
  '....oSSssSSo....',
  '...orrrrrrrro...',
  '..osrrrrrrrrso..',
  '..osrrrrrrrrso..',
  '..osrrrrrrrrso..',
  '...orrrrrrrro...',
  '...obbbbbbbbo...',
  '...obbbbbbbbo...',
  '...obbo..obbo...',
  '...osso..osso...',
  '...oooo..oooo...',
];

const PLAYER_DOWN_1 = [
  ...PLAYER_DOWN_0.slice(0, 17),
  '..obbo....obbo..',
  '..osso....osso..',
  '..oooo....oooo..',
];

const PLAYER_UP_0 = [
  '................',
  '.....oooooo.....',
  '....ohhhhhho....',
  '...ohhhhhhhho...',
  '..oHHHHHHHHHHo..',
  '..oRRRRRRRRRRo..',
  '...oHHHHHHHHo...',
  '...oHHHHHHHHo...',
  '...oSSSSSSSSo...',
  '....oSSSSSSo....',
  '...orrrrrrrro...',
  '..osrrrrrrrrso..',
  '..osrrrrrrrrso..',
  '..osrrrrrrrrso..',
  '...orrrrrrrro...',
  '...obbbbbbbbo...',
  '...obbbbbbbbo...',
  '...obbo..obbo...',
  '...osso..osso...',
  '...oooo..oooo...',
];

const PLAYER_UP_1 = [
  ...PLAYER_UP_0.slice(0, 17),
  '..obbo....obbo..',
  '..osso....osso..',
  '..oooo....oooo..',
];

const PLAYER_SIDE_0 = [
  '................',
  '....oooooo......',
  '...ohhhhhho.....',
  '..ohhhhhhhho....',
  '..oHHHHHHHHHo...',
  '..oRRRRRRRRRo...',
  '...ossssssso....',
  '...oskssssso....',
  '...ossssssso....',
  '....oSSSSo......',
  '...orrrrrro.....',
  '..osrrrrrrro....',
  '..osrrrrrrro....',
  '..osrrrrrrro....',
  '...orrrrrro.....',
  '...obbbbbbo.....',
  '...obbbbbbo.....',
  '...obbobbbo.....',
  '...ossoosso.....',
  '...oooooooo.....',
];

const PLAYER_SIDE_1 = [
  ...PLAYER_SIDE_0.slice(0, 17),
  '..obbobbbo......',
  '..ossoosso......',
  '..oooooooo......',
];

const CHEST_CLOSED = [
  '..............',
  '..oooooooooo..',
  '.oiiiiiiiiiio.',
  '.oijjjjjjjjio.',
  '.oiiiiiiiiiio.',
  '.oooooooooooo.',
  '.oddddddddddo.',
  '.oddkkkkkkddo.',
  '.oddkyyyykddo.',
  '.oddkkkkkkddo.',
  '.oddddddddddo.',
  '.oooooooooooo.',
];

const CHEST_OPEN = [
  '..............',
  '...oooooooo...',
  '..oDDDDDDDDo..',
  '..oDiiiiiido..',
  '..oDDDDDDDDo..',
  '.oiiiiiiiiiio.',
  '.oddddddddddo.',
  '.oddkkkkkkddo.',
  '.oddkkkkkkddo.',
  '.oddddddddddo.',
  '.oddddddddddo.',
  '.oooooooooooo.',
];

export const SPRITES = {
  'player-down-0': { rows: PLAYER_DOWN_0 },
  'player-down-1': { rows: PLAYER_DOWN_1 },
  'player-up-0': { rows: PLAYER_UP_0 },
  'player-up-1': { rows: PLAYER_UP_1 },
  'player-side-0': { rows: PLAYER_SIDE_0 },
  'player-side-1': { rows: PLAYER_SIDE_1 },
  'chest-closed': { rows: CHEST_CLOSED },
  'chest-open': { rows: CHEST_OPEN },
} satisfies Record<string, AsciiSprite>;

/** Palette swaps for the six island guides, keyed to the base player sprite. */
export const NPC_PALETTES: Array<Record<string, string>> = [
  { r: '#2f8f8f', R: '#1f5f5f', h: '#f2e2b6', H: '#c9a66b' }, // Nia
  { r: '#8a5a2b', R: '#5b3a1c', h: '#e8c56a', H: '#b8913f' }, // Kito
  { r: '#7c5cbf', R: '#5b3a8a', h: '#d8c8f0', H: '#a894c9' }, // Sora
  { r: '#c9a227', R: '#8a6d14', h: '#e8c56a', H: '#b8913f' }, // Bram
  { r: '#e07a9a', R: '#a84f6c', h: '#f7d9e4', H: '#c9a6b8' }, // Luma
  { r: '#4a6fa5', R: '#2b4a75', h: '#dbe7f5', H: '#a8bcd4' }, // Rook
];

export function validateSprite(key: string, sprite: AsciiSprite): void {
  const width = sprite.rows[0]?.length ?? 0;
  if (width === 0) {
    throw new Error(`Sprite "${key}" has no rows`);
  }
  sprite.rows.forEach((row, index) => {
    if (row.length !== width) {
      throw new Error(`Sprite "${key}" row ${index} has length ${row.length}, expected ${width}`);
    }
  });
}
