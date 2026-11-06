import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../app/config';
import { PlaceholderScene } from './scenes/PlaceholderScene';

/**
 * Builds the Phaser game. This module is imported dynamically by the gate,
 * so Phaser never ships in the initial page chunk.
 */
export function createGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#070a12',
    banner: false,
    pixelArt: true,
    roundPixels: true,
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
    scene: [PlaceholderScene],
  });
}
