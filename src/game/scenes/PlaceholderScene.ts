import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../app/config';

/**
 * M0 placeholder scene.
 *
 * Deliberately asset-free: it proves the canvas boots at the fixed internal
 * resolution, the game loop runs, and the pixel palette reads well. M1 replaces
 * this with a real tilemap world.
 */
export class PlaceholderScene extends Phaser.Scene {
  constructor() {
    super('Placeholder');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#070a12');

    const art = this.add.graphics();

    // Night sky.
    art.fillStyle(0xdfe9ff, 0.8);
    const stars: ReadonlyArray<readonly [number, number]> = [
      [24, 18],
      [58, 34],
      [96, 14],
      [140, 28],
      [186, 12],
      [214, 38],
      [300, 44],
      [308, 16],
    ];
    for (const [x, y] of stars) {
      art.fillRect(x, y, 1, 1);
    }

    // Crescent moon.
    art.fillStyle(0xf2e6c0, 0.95);
    art.fillCircle(262, 42, 11);
    art.fillStyle(0x070a12, 1);
    art.fillCircle(257, 37, 9);

    // Layered hills.
    art.fillStyle(0x0e1a2b, 1);
    art.fillTriangle(-10, 140, 80, 92, 170, 140);
    art.fillTriangle(120, 140, 214, 100, 300, 140);
    art.fillTriangle(240, 140, 320, 108, 380, 140);

    // Ground.
    art.fillStyle(0x14231f, 1);
    art.fillRect(0, 140, GAME_WIDTH, GAME_HEIGHT - 140);
    art.fillStyle(0x1d3a31, 1);
    art.fillRect(0, 140, GAME_WIDTH, 1);

    // Grass detail.
    art.fillStyle(0x1f3d33, 1);
    for (let x = 8; x < GAME_WIDTH; x += 24) {
      art.fillRect(x, 146, 2, 3);
    }
    for (let x = 18; x < GAME_WIDTH; x += 31) {
      art.fillRect(x, 154, 3, 2);
    }

    const drawTree = (x: number, y: number): void => {
      art.fillStyle(0x3a2a1c, 1);
      art.fillRect(x + 4, y + 10, 3, 10);
      art.fillStyle(0x1d3a31, 1);
      art.fillTriangle(x, y + 12, x + 5.5, y - 4, x + 11, y + 12);
      art.fillStyle(0x245045, 1);
      art.fillTriangle(x + 1, y + 6, x + 5.5, y - 6, x + 10, y + 6);
    };
    drawTree(24, 126);
    drawTree(198, 128);
    drawTree(232, 132);

    // Signpost — a first hint at M3 interactions.
    art.fillStyle(0x3a2a1c, 1);
    art.fillRect(286, 122, 2, 18);
    art.fillStyle(0x6b4f2a, 1);
    art.fillRect(278, 116, 18, 8);
    art.fillStyle(0x0b0f18, 1);
    art.fillRect(281, 119, 12, 1);
    art.fillRect(281, 121, 8, 1);

    // Placeholder avatar, drawn from primitives until real sprites arrive.
    this.add.ellipse(64, 141, 12, 3, 0x000000, 0.35);
    const body = this.add.rectangle(64, 140, 8, 10, 0x5ad1c8).setOrigin(0.5, 1);
    this.add.rectangle(64, 131, 6, 6, 0xe6ecf5).setOrigin(0.5, 1);
    this.tweens.add({
      targets: body,
      y: body.y - 2,
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const label = (x: number, y: number, text: string, color: string): Phaser.GameObjects.Text =>
      this.add.text(x, y, text, {
        fontFamily: 'monospace',
        fontSize: '8px',
        color,
      });

    const title = label(10, 8, 'PIXEL PORTFOLIO', '#e6ecf5');
    label(10, 20, 'M0 / FOUNDATION', '#f2c14e');
    label(10, 32, '320 x 180 // INTEGER SCALE', '#8b98b0');
    label(10, 160, 'M1 NEXT: WORLD + CAMERA', '#5ad1c8');

    const cursor = this.add.rectangle(title.x + title.width + 4, title.y, 3, 8, 0xf2c14e);
    cursor.setOrigin(0, 0);
    this.tweens.add({
      targets: cursor,
      alpha: 0,
      duration: 480,
      yoyo: true,
      repeat: -1,
    });
  }
}
