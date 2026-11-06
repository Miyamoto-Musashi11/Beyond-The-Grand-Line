import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../app/config';
import { chestMessages, islandDialogues, shipLines } from '../../content/dialogue';
import { getSection, totalChests, type SectionId } from '../../content/profile';
import { gameUi } from '../../ui/gameUi';
import { consumeInteract, touchState } from '../input/touchState';
import { subscribeTravel } from '../travelRequest';
import { ISLAND_BY_ID } from '../world/islands';
import {
  buildWorld,
  SOLID_TILES,
  TILE,
  TILE_SIZE,
  type IslandRuntime,
  type WorldData,
} from '../world/worldgen';

interface Interactable {
  x: number;
  y: number;
  radius: number;
  label: string;
  action: () => void;
}

interface Chest {
  image: Phaser.GameObjects.Image;
  x: number;
  y: number;
  secret: boolean;
  opened: boolean;
  interactable: Interactable;
}

type Facing = 'down' | 'up' | 'left' | 'right';

type KeyMap = Record<
  'up' | 'down' | 'left' | 'right' | 'up2' | 'down2' | 'left2' | 'right2' | 'interact',
  Phaser.Input.Keyboard.Key
>;

const PLAYER_SPEED = 78;

export class WorldScene extends Phaser.Scene {
  private world!: WorldData;
  private player!: Phaser.Physics.Arcade.Sprite;
  private keys!: KeyMap;

  private interactables: Interactable[] = [];
  private chests: Chest[] = [];
  private nearest: Interactable | null = null;

  private prompt!: Phaser.GameObjects.Container;
  private promptBg!: Phaser.GameObjects.Graphics;
  private promptText!: Phaser.GameObjects.Text;

  private facing: Facing = 'down';
  private found = 0;
  private travelling = false;
  private currentLocation = '';
  private secretDiscovered = false;
  private unsubscribeTravel: (() => void) | null = null;

  constructor() {
    super('World');
  }

  create(): void {
    this.world = buildWorld();
    this.cameras.main.setBackgroundColor('#143a5c');
    this.physics.world.setBounds(0, 0, this.world.width * TILE_SIZE, this.world.height * TILE_SIZE);

    this.createPlayer();
    this.createTilemap();
    this.createAmbient();
    this.createDecorations();
    this.createIslands();
    this.createSecretCove();
    this.createShip();
    this.createPrompt();
    this.createCamera();
    this.createInput();
    this.wireUi();

    this.unsubscribeTravel = subscribeTravel((id) => this.travelTo(id));
    const releaseTravel = (): void => {
      this.unsubscribeTravel?.();
      this.unsubscribeTravel = null;
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, releaseTravel);
    this.events.once(Phaser.Scenes.Events.DESTROY, releaseTravel);

    if (!this.travelling) {
      this.cameras.main.fadeIn(520, 5, 10, 20);
    }
  }

  /* ---------------------------------------------------------------- world */

  private createTilemap(): void {
    const map = this.make.tilemap({
      data: this.world.tiles,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const tileset = map.addTilesetImage('tiles', 'tiles', TILE_SIZE, TILE_SIZE, 0, 0);
    if (!tileset) throw new Error('Could not create the tileset');

    const layer = map.createLayer(0, tileset, 0, 0);
    if (!layer) throw new Error('Could not create the tile layer');

    layer.setCollision(SOLID_TILES);
    this.physics.add.collider(this.player, layer);
  }

  private createPlayer(): void {
    const spawn = this.world.spawn;
    this.player = this.physics.add.sprite(spawn.x, spawn.y, 'player-down-0');
    this.player.setOrigin(0.5, 1);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(spawn.y);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(10, 8);
    body.setOffset(3, 12);
  }

  private createAmbient(): void {
    for (let i = 0; i < 90; i += 1) {
      const x = Phaser.Math.Between(0, this.world.width - 1);
      const y = Phaser.Math.Between(0, this.world.height - 1);
      const tile = this.world.tiles[y]?.[x];
      if (tile !== TILE.DEEP && tile !== TILE.SHALLOW) continue;

      const sparkle = this.add
        .image(x * TILE_SIZE + 8, y * TILE_SIZE + 8, i % 2 === 0 ? 'sparkle-0' : 'sparkle-1')
        .setDepth(2)
        .setAlpha(Phaser.Math.FloatBetween(0.12, 0.42))
        .setScale(Phaser.Math.FloatBetween(0.55, 1.1));

      this.tweens.add({
        targets: sparkle,
        alpha: 0.04,
        duration: Phaser.Math.Between(1500, 3400),
        delay: Phaser.Math.Between(0, 2200),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    this.add
      .image(0, 0, 'vignette')
      .setOrigin(0)
      .setScrollFactor(0)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setDepth(9500)
      .setAlpha(0.7);
  }

  private createDecorations(): void {
    for (const decoration of this.world.decorations) {
      const key =
        decoration.kind === 'rock'
          ? 'rock-prop'
          : decoration.kind === 'barrel'
            ? 'barrel'
            : decoration.kind;

      const image = this.add
        .image(decoration.x, decoration.y, key)
        .setOrigin(0.5, 1)
        .setDepth(decoration.y);

      if (decoration.kind === 'palm' || decoration.kind === 'tree') {
        this.tweens.add({
          targets: image,
          angle: { from: -1.1, to: 1.1 },
          duration: Phaser.Math.Between(2400, 3600),
          delay: Phaser.Math.Between(0, 1400),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    }

    const contact = this.world.islands.find((island) => island.id === 'contact');
    if (!contact) return;

    for (let x = contact.cx - 12; x <= contact.cx - 4; x += 3) {
      this.add
        .image(x * TILE_SIZE + 8, contact.cy * TILE_SIZE + 2, 'dock-post')
        .setOrigin(0.5, 1)
        .setDepth(contact.cy * TILE_SIZE + 2);
      this.add
        .image(x * TILE_SIZE + 8, (contact.cy + 2) * TILE_SIZE + 2, 'dock-post')
        .setOrigin(0.5, 1)
        .setDepth((contact.cy + 2) * TILE_SIZE + 2);
    }
  }

  private createIslands(): void {
    for (const island of this.world.islands) {
      this.createLandmark(island);
      this.createNpc(island);
      if (island.chest) {
        this.createChest(island.chest.x, island.chest.y, `${island.id}-chest`, false);
      }
    }
  }

  private createLandmark(island: IslandRuntime): void {
    const { x, y } = island.landmark;

    this.add.image(x, y, `hut-${island.id}`).setOrigin(0.5, 1).setDepth(y);

    const blocker = this.add.rectangle(x, y - 5, 26, 10, 0x000000, 0);
    this.physics.add.existing(blocker, true);
    this.physics.add.collider(this.player, blocker);

    const marker = this.add.image(x, y - 64, 'marker').setDepth(y + 2);
    this.tweens.add({
      targets: marker,
      y: marker.y - 3,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(x, y - 48, island.name, {
        fontFamily: 'ui-monospace, monospace',
        fontSize: '7px',
        color: '#fff2b8',
        stroke: '#141420',
        strokeThickness: 2,
        align: 'center',
      })
      .setOrigin(0.5, 1)
      .setDepth(y + 2);

    this.interactables.push({
      x,
      y,
      radius: 36,
      label: `Enter ${island.name}`,
      action: () => this.openIsland(island.id),
    });
  }

  private createNpc(island: IslandRuntime): void {
    const { x, y } = island.npc;
    const npc = this.add.image(x, y, `npc-${island.guideIndex}`).setOrigin(0.5, 1).setDepth(y);

    this.tweens.add({
      targets: npc,
      y: y - 1,
      duration: Phaser.Math.Between(1200, 1700),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(x, y - 23, island.guide, {
        fontFamily: 'ui-monospace, monospace',
        fontSize: '6px',
        color: '#f7f3e8',
        stroke: '#141420',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 1)
      .setDepth(y + 2);

    this.interactables.push({
      x,
      y,
      radius: 26,
      label: `Talk to ${island.guide}`,
      action: () => this.openIsland(island.id),
    });
  }

  private createChest(x: number, y: number, id: string, secret: boolean): Chest {
    const image = this.add
      .image(x, y, 'chest-closed')
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setData('chest-id', id);

    if (secret) {
      image.setTint(0xffd76a);
      const glow = this.add
        .image(x, y - 8, 'sparkle-0')
        .setTint(0xffd76a)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(1.4)
        .setDepth(y - 1);
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.9, to: 0.25 },
        scale: { from: 1.5, to: 1.1 },
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const interactable: Interactable = {
      x,
      y,
      radius: 24,
      label: secret ? 'Open the secret chest' : 'Open the chest',
      action: () => this.openChest(chest),
    };

    const chest: Chest = { image, x, y, secret, opened: false, interactable };
    this.chests.push(chest);
    this.interactables.push(interactable);
    return chest;
  }

  private createSecretCove(): void {
    const { chest } = this.world.secretCove;
    this.createChest(chest.x, chest.y, 'secret-chest', true);
  }

  private createShip(): void {
    const { x, y } = this.world.ship;
    const ship = this.add.image(x, y, 'ship').setOrigin(0.5, 1).setDepth(y);

    this.tweens.add({
      targets: ship,
      y: y - 2,
      duration: 1700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.interactables.push({
      x,
      y,
      radius: 46,
      label: 'Sail the seas',
      action: () => {
        gameUi.showDialogue('The Ship', [...shipLines], () => gameUi.openMap());
      },
    });
  }

  /* ---------------------------------------------------------------- input */

  private createPrompt(): void {
    this.promptBg = this.add.graphics();
    this.promptText = this.add
      .text(0, 0, '', {
        fontFamily: 'ui-monospace, monospace',
        fontSize: '8px',
        color: '#141420',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    this.prompt = this.add
      .container(0, 0, [this.promptBg, this.promptText])
      .setDepth(10000)
      .setVisible(false);

    this.tweens.add({
      targets: this.prompt,
      alpha: { from: 1, to: 0.72 },
      duration: 720,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private setPrompt(label: string): void {
    this.promptText.setText(`E  ${label}`);
    const width = this.promptText.width + 10;
    const height = this.promptText.height + 6;

    this.promptBg.clear();
    this.promptBg.fillStyle(0xf2c14e, 0.98).fillRect(-width / 2, -height / 2, width, height);
    this.promptBg.lineStyle(1, 0x141420, 1).strokeRect(-width / 2, -height / 2, width, height);

    this.promptText.setPosition(-this.promptText.width / 2, -this.promptText.height / 2);
  }

  private createCamera(): void {
    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.world.width * TILE_SIZE, this.world.height * TILE_SIZE);
    camera.startFollow(this.player, true, 0.14, 0.14);
    camera.setDeadzone(44, 32);
    camera.setRoundPixels(true);
  }

  private createInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable');

    this.keys = keyboard.addKeys(
      {
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        up2: Phaser.Input.Keyboard.KeyCodes.UP,
        down2: Phaser.Input.Keyboard.KeyCodes.DOWN,
        left2: Phaser.Input.Keyboard.KeyCodes.LEFT,
        right2: Phaser.Input.Keyboard.KeyCodes.RIGHT,
        interact: Phaser.Input.Keyboard.KeyCodes.E,
      },
      false,
    ) as KeyMap;
  }

  private wireUi(): void {
    gameUi.setTravelHandler((id) => this.travelTo(id));
    gameUi.setTreasures(this.found, totalChests);
    this.updateLocation(true);
  }

  /* ---------------------------------------------------------------- update */

  override update(): void {
    if (!this.player) return;

    if (gameUi.isBlocking() || this.travelling) {
      this.player.setVelocity(0, 0);
      this.stopWalk();
      this.prompt.setVisible(false);
      return;
    }

    const keys = this.keys;
    let x = 0;
    let y = 0;

    if (keys.left.isDown || keys.left2.isDown) x -= 1;
    if (keys.right.isDown || keys.right2.isDown) x += 1;
    if (keys.up.isDown || keys.up2.isDown) y -= 1;
    if (keys.down.isDown || keys.down2.isDown) y += 1;

    x += touchState.x;
    y += touchState.y;

    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }

    this.player.setVelocity(x * PLAYER_SPEED, y * PLAYER_SPEED);
    this.updateWalk(x, y);
    this.player.setDepth(this.player.y);

    if (Phaser.Input.Keyboard.JustDown(keys.interact) || consumeInteract()) {
      this.tryInteract();
    }

    this.updateNearest();
    this.updateLocation();
  }

  private updateWalk(x: number, y: number): void {
    if (Math.abs(x) < 0.05 && Math.abs(y) < 0.05) {
      this.stopWalk();
      return;
    }

    if (Math.abs(x) > Math.abs(y)) {
      this.facing = x < 0 ? 'left' : 'right';
      this.player.setFlipX(x < 0);
      this.player.anims.play('walk-side', true);
      return;
    }

    this.facing = y < 0 ? 'up' : 'down';
    this.player.setFlipX(false);
    this.player.anims.play(y < 0 ? 'walk-up' : 'walk-down', true);
  }

  private stopWalk(): void {
    this.player.anims.stop();
    const texture =
      this.facing === 'left' || this.facing === 'right'
        ? 'player-side-0'
        : `player-${this.facing}-0`;
    this.player.setTexture(texture);
    this.player.setFlipX(this.facing === 'left');
  }

  private updateNearest(): void {
    let best: Interactable | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const target of this.interactables) {
      const distance = Phaser.Math.Distance.Squared(
        this.player.x,
        this.player.y,
        target.x,
        target.y,
      );
      if (distance <= target.radius * target.radius && distance < bestDistance) {
        best = target;
        bestDistance = distance;
      }
    }

    if (best !== this.nearest) {
      this.nearest = best;
      if (best) this.setPrompt(best.label);
    }

    if (best) {
      this.prompt.setPosition(this.player.x, this.player.y - 34);
      this.prompt.setVisible(true);
    } else {
      this.prompt.setVisible(false);
    }
  }

  private tryInteract(): void {
    const target = this.nearest;
    if (!target) return;
    this.prompt.setVisible(false);
    target.action();
  }

  /* -------------------------------------------------------------- locations */

  private updateLocation(force = false): void {
    const tileX = this.player.x / TILE_SIZE;
    const tileY = this.player.y / TILE_SIZE;

    let name = 'OPEN SEA';
    for (const island of this.world.islands) {
      const dx = (tileX - island.cx) / (island.rx + 2.5);
      const dy = (tileY - island.cy) / (island.ry + 2.5);
      if (dx * dx + dy * dy <= 1) {
        name = island.name;
        break;
      }
    }

    if (name === 'OPEN SEA') {
      const cove = this.world.secretCove;
      const dx = (this.player.x - cove.center.x) / (cove.rx * TILE_SIZE + 44);
      const dy = (this.player.y - cove.center.y) / (cove.ry * TILE_SIZE + 40);
      if (dx * dx + dy * dy <= 1) name = 'SECRET COVE';
    }

    if (name === 'SECRET COVE' && !this.secretDiscovered) {
      this.secretDiscovered = true;
      gameUi.toast('Secret cove discovered — this one is not on the chart.');
    }

    if (force || name !== this.currentLocation) {
      this.currentLocation = name;
      gameUi.setLocation(name);
    }
  }

  private openIsland(id: SectionId): void {
    const island = ISLAND_BY_ID.get(id);
    const section = getSection(id);
    const speaker = island?.guide ?? section.guide;
    const lines = islandDialogues[id];

    gameUi.showDialogue(speaker, [...lines], () => {
      gameUi.openSection(id);
    });
  }

  /* ----------------------------------------------------------------- chests */

  private openChest(chest: Chest): void {
    if (chest.opened) return;

    chest.opened = true;
    chest.image.setTexture('chest-open');
    if (chest.secret) chest.image.setTint(0xffd76a);

    this.interactables = this.interactables.filter((target) => target !== chest.interactable);
    this.nearest = null;
    this.prompt.setVisible(false);
    this.burst(chest.x, chest.y - 6);

    if (chest.secret) {
      this.secretDiscovered = true;
      gameUi.toast('SECRET FOUND — the cove that never made it onto the chart.');
      gameUi.showDialogue(
        '???',
        [
          'You found the cove that never made it onto the chart.',
          'The real treasure was the portfolio you explored along the way.',
        ],
        () => undefined,
      );
      return;
    }

    this.found += 1;
    gameUi.setTreasures(this.found, totalChests);

    const message = chestMessages[this.found - 1] ?? 'A treasure beyond the map.';
    gameUi.toast(`Treasure ${this.found}/${totalChests} — ${message}`);

    if (this.found >= totalChests) {
      gameUi.toast('All chests opened. A hidden cove waits south-west of Dream Island.');
    }
  }

  private burst(x: number, y: number): void {
    const emitter = this.add.particles(x, y, 'particle', {
      speed: { min: 26, max: 78 },
      angle: { min: 200, max: 340 },
      lifespan: 680,
      scale: { start: 1.4, end: 0 },
      gravityY: 90,
      blendMode: 'ADD',
      emitting: false,
    });
    emitter.setDepth(10001);
    emitter.explode(18);
    this.time.delayedCall(900, () => emitter.destroy());

    const pop = this.add
      .text(x, y - 14, '+1', {
        fontFamily: 'ui-monospace, monospace',
        fontSize: '9px',
        color: '#fff2b8',
        stroke: '#141420',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 1)
      .setDepth(10002);

    this.tweens.add({
      targets: pop,
      y: pop.y - 16,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => pop.destroy(),
    });
  }

  /* ---------------------------------------------------------------- travel */

  private travelTo(id: SectionId): void {
    if (this.travelling) return;
    if (!this.player?.body) return;
    const island = this.world.islands.find((item) => item.id === id);
    if (!island) return;

    this.travelling = true;
    this.player.setVelocity(0, 0);
    this.stopWalk();

    const camera = this.cameras.main;
    camera.fadeOut(180, 5, 10, 20);
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.player.setPosition(island.spawn.x, island.spawn.y);
      this.player.setDepth(island.spawn.y);
      this.updateLocation(true);

      camera.stopFollow();
      camera.centerOn(island.spawn.x, island.spawn.y);
      camera.startFollow(this.player, true, 0.14, 0.14);
      camera.fadeIn(240, 5, 10, 20);

      this.travelling = false;
      gameUi.toast(`Arrived at ${island.name}.`);
    });
  }
}
