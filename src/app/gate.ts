import { isSectionId, type SectionId } from '../content/profile';
import { requestTravel, resetTravel } from '../game/travelRequest';
import { gameUi } from '../ui/gameUi';
import { applyCanvasScale } from './viewport';

/** The only part of Phaser.Game this module needs. Keeps Phaser out of the entry chunk. */
interface DestroyableGame {
  destroy(removeCanvas: boolean): void;
}

let game: DestroyableGame | null = null;
let lastFocused: HTMLElement | null = null;
let detachListeners: (() => void) | null = null;
let session = 0;

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`[gate] Required element not found: ${selector}`);
  }
  return element;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Wires the static page to the lazy-loaded game.
 * Nothing here runs Phaser until the visitor asks for the world.
 */
export function initGate(): void {
  const enterButton = required<HTMLButtonElement>('#enter-game');
  const overlay = required<HTMLElement>('#game-overlay');
  const stage = required<HTMLElement>('#game-stage');
  const uiRoot = required<HTMLElement>('#game-ui');
  const status = required<HTMLElement>('#game-status');
  const loading = document.querySelector<HTMLElement>('#game-loading');

  let frame = 0;
  let orientationTimer = 0;

  const scaleCanvas = (): void => {
    const canvas = stage.querySelector('canvas');
    if (!canvas) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width <= 0 || height <= 0) return;

    applyCanvasScale(canvas, { width, height });
  };

  const onFrame = (): void => {
    frame = 0;
    scaleCanvas();
  };

  const scheduleScale = (): void => {
    // Apply immediately: rAF is throttled in background tabs, and a stale
    // canvas is worse than a redundant style write. The rAF pass re-checks
    // after layout has settled.
    scaleCanvas();
    if (frame !== 0) {
      window.cancelAnimationFrame(frame);
    }
    frame = window.requestAnimationFrame(onFrame);
  };

  const onOrientationChange = (): void => {
    window.clearTimeout(orientationTimer);
    orientationTimer = window.setTimeout(scheduleScale, 300);
  };

  const waitForCanvas = async (): Promise<void> => {
    for (let attempt = 0; attempt < 90; attempt += 1) {
      if (stage.querySelector('canvas')) return;
      await wait(16);
    }
  };

  const close = (): void => {
    if (overlay.hidden) return;

    session += 1;
    overlay.hidden = true;
    document.body.classList.remove('game-open');
    gameUi.reset();

    detachListeners?.();
    detachListeners = null;
    resetTravel();

    if (frame !== 0) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    window.clearTimeout(orientationTimer);

    game?.destroy(true);
    game = null;
    stage.replaceChildren();

    if (loading) loading.hidden = true;
    status.textContent = 'Back on the page. The world is one button away.';
    lastFocused?.focus();
    lastFocused = null;
  };

  const onSail = (): void => {
    status.textContent = 'Sailing. WASD to move, E to interact, J for the journal, M for the map.';
    gameUi.toast('Welcome aboard, captain. The archipelago is yours.');
    stage.focus();
  };

  const open = async (target?: SectionId): Promise<void> => {
    if (!overlay.hidden) {
      if (target) {
        requestTravel(target);
        gameUi.enterSection(target);
      }
      return;
    }

    const mySession = ++session;
    const active = document.activeElement;
    lastFocused = active instanceof HTMLElement && active !== document.body ? active : enterButton;

    overlay.hidden = false;
    document.body.classList.add('game-open');
    if (loading) loading.hidden = false;
    status.textContent = 'Charting the seas…';

    try {
      gameUi.init(uiRoot);
      gameUi.setExitHandler(close);

      if (!game) {
        const { createGame } = await import('../game/createGame');
        if (overlay.hidden || mySession !== session) return;
        game = createGame(stage);
      }

      await waitForCanvas();
      if (overlay.hidden || mySession !== session) {
        game?.destroy(true);
        game = null;
        stage.replaceChildren();
        return;
      }

      scaleCanvas();
      if (loading) loading.hidden = true;

      gameUi.showStart({
        sail: onSail,
        portfolio: () => {
          status.textContent = 'Journal open. Every section is one click away.';
          stage.focus();
        },
      });

      if (target) {
        requestTravel(target);
        gameUi.enterSection(target);
      } else {
        uiRoot.querySelector<HTMLElement>('[data-action="sail"]')?.focus();
      }

      window.addEventListener('resize', scheduleScale);
      window.visualViewport?.addEventListener('resize', scheduleScale);
      window.addEventListener('orientationchange', onOrientationChange);

      const observer =
        typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleScale);
      observer?.observe(stage);

      detachListeners = () => {
        observer?.disconnect();
        window.removeEventListener('resize', scheduleScale);
        window.visualViewport?.removeEventListener('resize', scheduleScale);
        window.removeEventListener('orientationchange', onOrientationChange);
      };

      status.textContent = 'World loaded. Press Escape to leave, or explore the islands.';
    } catch (error) {
      console.error('[gate] Failed to start the game', error);
      if (loading) loading.hidden = true;
      close();
      status.textContent = 'The world could not start. The portfolio below still works.';
    }
  };

  enterButton.addEventListener('click', () => {
    void open();
  });

  // Several entry points exist on the landing page: hero, nav and archipelago.
  for (const button of document.querySelectorAll<HTMLElement>('[data-enter-game]')) {
    if (button === enterButton) continue;
    button.addEventListener('click', () => {
      void open();
    });
  }

  // Recruiters can jump straight from a static section into its island.
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const trigger = target.closest<HTMLElement>('[data-open-section]');
    if (!trigger) return;
    const id = trigger.dataset.openSection;
    if (!id || !isSectionId(id)) return;
    event.preventDefault();
    void open(id);
  });

  document.addEventListener('keydown', (event) => {
    if (overlay.hidden || event.key !== 'Escape') return;

    // Escape closes a dialogue or a panel first; only then does it leave the world.
    if (gameUi.handleEscape()) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    close();
  });
}
