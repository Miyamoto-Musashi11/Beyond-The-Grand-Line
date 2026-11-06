import Phaser from 'phaser';
import { createGameTextures } from '../art/textures';

/**
 * Generates every texture at runtime, registers the walk animations, then
 * hands control to the world. There is no network loading step, so the game
 * is playable as soon as the scene starts.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    createGameTextures(this);
    this.createAnimations();
    this.scene.start('World');
  }

  private createAnimations(): void {
    const anims = this.anims;

    const add = (key: string, frames: string[], frameRate: number): void => {
      if (anims.exists(key)) return;
      anims.create({
        key,
        frames: frames.map((frame) => ({ key: frame })),
        frameRate,
        repeat: -1,
      });
    };

    add('walk-down', ['player-down-0', 'player-down-1'], 6);
    add('walk-up', ['player-up-0', 'player-up-1'], 6);
    add('walk-side', ['player-side-0', 'player-side-1'], 7);
  }
}
