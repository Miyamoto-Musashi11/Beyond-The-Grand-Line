import { applyCanvasScale } from './viewport';

/** The only part of Phaser.Game this module needs. Keeps Phaser out of the entry chunk. */
interface DestroyableGame {
  destroy(removeCanvas: boolean): void;
}

let game: DestroyableGame | null = null;
let lastFocused: HTMLElement | null = null;
let detachListeners: (() => void) | null = null;

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`[gate] Required element not found: ${selector}`);
  }
  return element;
}

/**
 * Wires the static page to the lazy-loaded game.
 * Nothing here runs Phaser until the visitor asks for the world.
 */
export function initGate(): void {
  const enterButton = required<HTMLButtonElement>('#enter-game');
  const exitButton = required<HTMLButtonElement>('#exit-game');
  const overlay = required<HTMLElement>('#game-overlay');
  const stage = required<HTMLElement>('#game-stage');
  const status = required<HTMLElement>('#game-status');

  let frame = 0;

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

  // Mobile browsers finish reflow after the orientation event fires.
  const onOrientationChange = (): void => {
    window.setTimeout(scheduleScale, 300);
  };

  const close = (): void => {
    if (overlay.hidden) return;

    overlay.hidden = true;
    document.body.classList.remove('game-open');
    detachListeners?.();
    detachListeners = null;

    if (frame !== 0) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    game?.destroy(true);
    game = null;
    stage.replaceChildren();

    status.textContent = 'Back on the page. The world is one button away.';
    lastFocused?.focus();
    lastFocused = null;
  };

  const open = async (): Promise<void> => {
    if (!overlay.hidden) return;

    const active = document.activeElement;
    lastFocused = active instanceof HTMLElement && active !== document.body ? active : enterButton;
    overlay.hidden = false;
    document.body.classList.add('game-open');
    status.textContent = 'Loading the world…';

    try {
      if (!game) {
        const { createGame } = await import('../game/createGame');
        game = createGame(stage);
      }

      const canvas = stage.querySelector('canvas');
      if (canvas && stage.clientWidth > 0 && stage.clientHeight > 0) {
        applyCanvasScale(canvas, { width: stage.clientWidth, height: stage.clientHeight });
      }

      window.addEventListener('resize', scheduleScale);
      window.visualViewport?.addEventListener('resize', scheduleScale);
      window.addEventListener('orientationchange', onOrientationChange);
      detachListeners = () => {
        window.removeEventListener('resize', scheduleScale);
        window.visualViewport?.removeEventListener('resize', scheduleScale);
        window.removeEventListener('orientationchange', onOrientationChange);
      };

      status.textContent = 'World loaded. Press Escape to leave.';
      exitButton.focus();
    } catch (error) {
      console.error('[gate] Failed to start the game', error);
      status.textContent = 'The world could not start. The page below still works.';
      close();
    }
  };

  enterButton.addEventListener('click', () => {
    void open();
  });
  exitButton.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.hidden) {
      event.preventDefault();
      close();
    }
  });
}
