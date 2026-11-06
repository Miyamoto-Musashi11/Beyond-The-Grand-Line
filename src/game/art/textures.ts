import Phaser from 'phaser';
import { PALETTE, TILE_COLORS } from './palette';
import { NPC_PALETTES, SPRITES, validateSprite, type AsciiSprite } from './ascii';
import { ISLANDS } from '../world/islands';

type Ctx = CanvasRenderingContext2D;

function canvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) {
    throw new Error(`Could not create canvas texture "${key}"`);
  }
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function drawAscii(ctx: Ctx, sprite: AsciiSprite, palette: Record<string, string> = {}): void {
  const merged = { ...PALETTE, ...sprite.palette, ...palette };
  sprite.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const char = row[x];
      if (!char) continue;
      const color = merged[char];
      if (!color || color === 'transparent') continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  });
}

/* ------------------------------------------------------------------ tileset */

const TILE_ORDER = [
  'deep',
  'shallow',
  'sand',
  'sand2',
  'grass',
  'grass2',
  'path',
  'plank',
  'rock',
  'flower',
] as const;

function drawTiles(ctx: Ctx): void {
  TILE_ORDER.forEach((kind, index) => {
    ctx.save();
    ctx.translate(index * 16, 0);
    drawTile(ctx, kind);
    ctx.restore();
  });
}

function drawTile(ctx: Ctx, kind: (typeof TILE_ORDER)[number]): void {
  const c = TILE_COLORS;
  switch (kind) {
    case 'deep': {
      ctx.fillStyle = c.deepWater;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.deepWaterMid;
      ctx.fillRect(1, 4, 6, 1);
      ctx.fillRect(10, 2, 4, 1);
      ctx.fillRect(4, 11, 7, 1);
      ctx.fillRect(12, 13, 3, 1);
      ctx.fillStyle = c.deepWaterLight;
      ctx.fillRect(8, 5, 2, 1);
      ctx.fillRect(2, 12, 2, 1);
      break;
    }
    case 'shallow': {
      ctx.fillStyle = c.shallow;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.shallowLight;
      ctx.fillRect(2, 3, 5, 1);
      ctx.fillRect(9, 6, 4, 1);
      ctx.fillRect(4, 10, 6, 1);
      ctx.fillRect(11, 13, 3, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(6, 7, 2, 1);
      break;
    }
    case 'sand': {
      ctx.fillStyle = c.sand;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.sandDark;
      ctx.fillRect(3, 4, 1, 1);
      ctx.fillRect(11, 2, 1, 1);
      ctx.fillRect(7, 9, 1, 1);
      ctx.fillRect(13, 12, 1, 1);
      ctx.fillRect(1, 13, 1, 1);
      ctx.fillStyle = c.sandLight;
      ctx.fillRect(9, 6, 1, 1);
      ctx.fillRect(5, 12, 1, 1);
      break;
    }
    case 'sand2': {
      ctx.fillStyle = c.sandDark;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.sand;
      ctx.fillRect(0, 0, 16, 15);
      ctx.fillStyle = c.sandLight;
      ctx.fillRect(2, 2, 2, 1);
      ctx.fillRect(8, 5, 1, 1);
      ctx.fillRect(12, 9, 2, 1);
      ctx.fillRect(4, 12, 1, 1);
      break;
    }
    case 'grass': {
      ctx.fillStyle = c.grass;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.grassDark;
      ctx.fillRect(2, 3, 1, 2);
      ctx.fillRect(7, 1, 1, 2);
      ctx.fillRect(12, 6, 1, 2);
      ctx.fillRect(4, 10, 1, 2);
      ctx.fillRect(10, 12, 1, 2);
      ctx.fillStyle = c.grassLight;
      ctx.fillRect(5, 4, 1, 1);
      ctx.fillRect(14, 3, 1, 1);
      ctx.fillRect(2, 12, 1, 1);
      ctx.fillRect(8, 9, 1, 1);
      break;
    }
    case 'grass2': {
      ctx.fillStyle = c.grass;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.grassLight;
      ctx.fillRect(1, 6, 2, 1);
      ctx.fillRect(9, 2, 2, 1);
      ctx.fillRect(12, 11, 2, 1);
      ctx.fillStyle = c.grassDark;
      ctx.fillRect(6, 8, 1, 2);
      ctx.fillRect(13, 4, 1, 1);
      ctx.fillRect(3, 13, 1, 1);
      break;
    }
    case 'path': {
      ctx.fillStyle = c.path;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.pathDark;
      ctx.fillRect(2, 2, 3, 1);
      ctx.fillRect(9, 5, 4, 1);
      ctx.fillRect(4, 9, 2, 1);
      ctx.fillRect(11, 12, 3, 1);
      ctx.fillStyle = c.pathLight;
      ctx.fillRect(7, 3, 1, 1);
      ctx.fillRect(1, 7, 1, 1);
      ctx.fillRect(13, 8, 1, 1);
      ctx.fillRect(6, 13, 1, 1);
      break;
    }
    case 'plank': {
      ctx.fillStyle = c.plank;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.plankDark;
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 5, 16, 1);
      ctx.fillRect(0, 10, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(7, 1, 1, 4);
      ctx.fillRect(3, 6, 1, 4);
      ctx.fillRect(11, 11, 1, 4);
      ctx.fillStyle = c.plankLight;
      ctx.fillRect(1, 2, 5, 1);
      ctx.fillRect(9, 7, 5, 1);
      ctx.fillRect(5, 12, 4, 1);
      break;
    }
    case 'rock': {
      ctx.fillStyle = c.rock;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.rockDark;
      ctx.fillRect(0, 12, 16, 4);
      ctx.fillRect(2, 4, 3, 3);
      ctx.fillRect(9, 7, 4, 4);
      ctx.fillStyle = c.rockLight;
      ctx.fillRect(3, 3, 2, 1);
      ctx.fillRect(10, 6, 2, 1);
      ctx.fillRect(6, 10, 2, 1);
      break;
    }
    case 'flower': {
      ctx.fillStyle = c.grass;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = c.grassDark;
      ctx.fillRect(2, 4, 1, 2);
      ctx.fillRect(12, 10, 1, 2);
      const flowers: Array<[number, number, string]> = [
        [4, 3, '#f2c14e'],
        [11, 5, '#f7f3e8'],
        [7, 9, '#e63946'],
        [13, 13, '#f2c14e'],
      ];
      for (const [x, y, color] of flowers) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 2, 1);
        ctx.fillRect(x, y + 1, 1, 1);
      }
      break;
    }
  }
}

/* ----------------------------------------------------------------- sprites */

function createAsciiSprites(scene: Phaser.Scene): void {
  for (const [key, sprite] of Object.entries(SPRITES)) {
    validateSprite(key, sprite);
    const width = sprite.rows[0]?.length ?? 0;
    canvasTexture(scene, key, width, sprite.rows.length, (ctx) => {
      drawAscii(ctx, sprite);
    });
  }

  const base = SPRITES['player-down-0'];
  NPC_PALETTES.forEach((palette, index) => {
    canvasTexture(scene, `npc-${index}`, 16, 20, (ctx) => {
      drawAscii(ctx, base, palette);
    });
  });
}

/* ------------------------------------------------------------------- props */

function createHuts(scene: Phaser.Scene): void {
  for (const island of ISLANDS) {
    canvasTexture(scene, `hut-${island.id}`, 40, 42, (ctx) => {
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(20, 40, 16, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Walls
      ctx.fillStyle = '#8a6238';
      ctx.fillRect(7, 24, 26, 16);
      ctx.fillStyle = '#a87c48';
      ctx.fillRect(7, 24, 26, 2);
      ctx.fillStyle = '#5b3a2a';
      for (let y = 29; y < 40; y += 5) {
        ctx.fillRect(7, y, 26, 1);
      }

      // Door
      ctx.fillStyle = '#3a2a1c';
      ctx.fillRect(17, 30, 8, 10);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(23, 35, 1, 1);

      // Windows
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(10, 27, 4, 4);
      ctx.fillRect(28, 27, 4, 4);
      ctx.fillStyle = '#141420';
      ctx.fillRect(11, 28, 1, 3);
      ctx.fillRect(29, 28, 1, 3);

      // Roof
      ctx.fillStyle = island.roofDark;
      ctx.beginPath();
      ctx.moveTo(1, 25);
      ctx.lineTo(20, 5);
      ctx.lineTo(39, 25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = island.roof;
      ctx.beginPath();
      ctx.moveTo(4, 23);
      ctx.lineTo(20, 7);
      ctx.lineTo(36, 23);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = island.roofDark;
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(8 + i * 6, 14 + i * 2, 3, 1);
      }

      // Banner
      ctx.fillStyle = '#3a2a1c';
      ctx.fillRect(20, 0, 1, 8);
      ctx.fillStyle = island.accent;
      ctx.fillRect(21, 0, 7, 5);
      ctx.fillStyle = '#141420';
      ctx.fillRect(23, 2, 2, 2);
    });
  }
}

function createProps(scene: Phaser.Scene): void {
  createHuts(scene);

  canvasTexture(scene, 'palm', 20, 30, (ctx) => {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(10, 28, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curved trunk
    ctx.fillStyle = '#5b3a2a';
    for (let i = 0; i < 9; i += 1) {
      const x = 9 + Math.round(Math.sin(i * 0.35) * 1.5);
      ctx.fillRect(x, 27 - i * 2, 3, 2);
    }
    ctx.fillStyle = '#8a6238';
    for (let i = 0; i < 9; i += 1) {
      const x = 9 + Math.round(Math.sin(i * 0.35) * 1.5);
      ctx.fillRect(x, 27 - i * 2, 1, 2);
    }

    // Fronds
    const fronds: Array<[number, number, number, number, string]> = [
      [10, 11, 0, 4, '#2f7339'],
      [10, 11, 20, 4, '#2f7339'],
      [10, 11, 2, 18, '#3f8f4a'],
      [10, 11, 18, 18, '#3f8f4a'],
      [10, 11, 10, 1, '#58b05c'],
    ];
    for (const [x1, y1, x2, y2, color] of fronds) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, y2 - 2, x2, y2);
      ctx.stroke();
    }
    ctx.fillStyle = '#58b05c';
    ctx.fillRect(9, 10, 3, 2);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(8, 12, 2, 2);
    ctx.fillRect(11, 13, 2, 2);
  });

  canvasTexture(scene, 'tree', 20, 26, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(10, 24, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5b3a2a';
    ctx.fillRect(9, 15, 3, 9);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(9, 15, 1, 9);

    ctx.fillStyle = '#2f7339';
    ctx.beginPath();
    ctx.arc(10, 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f8f4a';
    ctx.beginPath();
    ctx.arc(9, 9, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#58b05c';
    ctx.beginPath();
    ctx.arc(7, 7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8fd06a';
    ctx.fillRect(6, 5, 2, 1);
  });

  canvasTexture(scene, 'rock-prop', 18, 14, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(9, 12, 7, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3a47';
    ctx.beginPath();
    ctx.moveTo(1, 12);
    ctx.lineTo(4, 5);
    ctx.lineTo(9, 2);
    ctx.lineTo(15, 6);
    ctx.lineTo(17, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    ctx.beginPath();
    ctx.moveTo(4, 6);
    ctx.lineTo(9, 3);
    ctx.lineTo(12, 6);
    ctx.lineTo(8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    ctx.fillRect(5, 11, 8, 1);
  });

  canvasTexture(scene, 'barrel', 12, 14, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(6, 13, 5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(2, 1, 8, 12);
    ctx.fillStyle = '#a87c48';
    ctx.fillRect(3, 1, 2, 12);
    ctx.fillStyle = '#5b3a2a';
    ctx.fillRect(1, 3, 10, 2);
    ctx.fillRect(1, 9, 10, 2);
    ctx.fillRect(2, 0, 8, 1);
  });

  canvasTexture(scene, 'marker', 9, 11, (ctx) => {
    ctx.fillStyle = '#141420';
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(8, 4);
    ctx.lineTo(4, 10);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(4, 1);
    ctx.lineTo(7, 4);
    ctx.lineTo(4, 9);
    ctx.lineTo(1, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff2b8';
    ctx.fillRect(3, 2, 2, 2);
  });

  canvasTexture(scene, 'ship', 60, 44, (ctx) => {
    // Water shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(30, 40, 26, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hull
    ctx.fillStyle = '#5b3a2a';
    ctx.beginPath();
    ctx.moveTo(2, 25);
    ctx.lineTo(54, 25);
    ctx.lineTo(48, 38);
    ctx.lineTo(10, 38);
    ctx.closePath();
    ctx.fill();

    // Deck
    ctx.fillStyle = '#a87c48';
    ctx.fillRect(6, 23, 46, 4);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(6, 27, 46, 3);

    // Hull planks
    ctx.fillStyle = '#3a2a1c';
    for (let x = 10; x < 52; x += 7) {
      ctx.fillRect(x, 28, 1, 10);
    }

    // Bow
    ctx.fillStyle = '#5b3a2a';
    ctx.beginPath();
    ctx.moveTo(54, 25);
    ctx.lineTo(59, 28);
    ctx.lineTo(50, 38);
    ctx.closePath();
    ctx.fill();

    // Stern castle
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(4, 17, 12, 7);
    ctx.fillStyle = '#5b3a2a';
    ctx.fillRect(4, 17, 12, 1);
    ctx.fillRect(4, 23, 12, 1);

    // Masts
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(20, 3, 2, 22);
    ctx.fillRect(40, 1, 2, 24);

    // Sails
    ctx.fillStyle = '#f4e7c5';
    ctx.beginPath();
    ctx.moveTo(21, 5);
    ctx.lineTo(21, 20);
    ctx.quadraticCurveTo(12, 19, 9, 9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(41, 3);
    ctx.lineTo(41, 19);
    ctx.quadraticCurveTo(50, 18, 54, 7);
    ctx.closePath();
    ctx.fill();

    // Sail shading
    ctx.fillStyle = '#d8c8a8';
    ctx.beginPath();
    ctx.moveTo(21, 5);
    ctx.lineTo(21, 20);
    ctx.lineTo(18, 19);
    ctx.lineTo(18, 7);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(41, 3);
    ctx.lineTo(41, 19);
    ctx.lineTo(38, 18);
    ctx.lineTo(38, 5);
    ctx.closePath();
    ctx.fill();

    // Flag
    ctx.fillStyle = '#a82633';
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.lineTo(52, 3);
    ctx.lineTo(42, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(44, 2, 2, 2);

    // Cannons
    ctx.fillStyle = '#141420';
    ctx.fillRect(14, 31, 3, 2);
    ctx.fillRect(28, 31, 3, 2);
    ctx.fillRect(42, 31, 3, 2);
  });

  canvasTexture(scene, 'dock-post', 4, 10, (ctx) => {
    ctx.fillStyle = '#5b3a2a';
    ctx.fillRect(0, 0, 4, 10);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(0, 0, 1, 10);
  });
}

/* ---------------------------------------------------------------- effects */

function createEffects(scene: Phaser.Scene): void {
  canvasTexture(scene, 'sparkle-0', 8, 8, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(3, 0, 2, 8);
    ctx.fillRect(0, 3, 8, 2);
    ctx.fillStyle = '#7fd3d8';
    ctx.fillRect(3, 3, 2, 2);
  });

  canvasTexture(scene, 'sparkle-1', 8, 8, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(3, 1, 2, 6);
    ctx.fillRect(1, 3, 6, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 3, 2, 2);
  });

  canvasTexture(scene, 'particle', 2, 2, (ctx) => {
    ctx.fillStyle = '#fff2b8';
    ctx.fillRect(0, 0, 2, 2);
  });

  canvasTexture(scene, 'vignette', 64, 36, (ctx) => {
    const gradient = ctx.createRadialGradient(32, 18, 10, 32, 18, 40);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 36);
  });
}

export function createGameTextures(scene: Phaser.Scene): void {
  canvasTexture(scene, 'tiles', 16 * TILE_ORDER.length, 16, drawTiles);
  createAsciiSprites(scene);
  createProps(scene);
  createEffects(scene);
}

export const TILE_COUNT = TILE_ORDER.length;
