import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../app/config';
import { BootScene } from './scenes/BootScene';
import { WorldScene } from './scenes/WorldScene';

/**
 * Builds the Phaser game. This module is imported dynamically by the gate,
 * so Phaser never ships in the initial page chunk.
 */
export function createGame(parent: HTMLElement): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#143a5c',
    banner: false,
    pixelArt: true,
    roundPixels: true,
    disableContextMenu: true,
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    },
    render: {
      antialias: false,
      pixelArt: true,
      roundPixels: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [BootScene, WorldScene],
  });

  if (import.meta.env.DEV) {
    Object.assign(window, { __BTGL_GAME__: game });
  }

  return game;
}
