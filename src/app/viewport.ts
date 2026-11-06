import { GAME_HEIGHT, GAME_WIDTH } from './config';

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

export interface CanvasScale {
  /** Integer whenever the viewport can fit the base canvas at 1x or more. */
  readonly scale: number;
  /** CSS pixel width of the canvas. */
  readonly width: number;
  /** CSS pixel height of the canvas. */
  readonly height: number;
  /** Left letterbox offset in CSS pixels. */
  readonly offsetX: number;
  /** Top letterbox offset in CSS pixels. */
  readonly offsetY: number;
  /** False only when the viewport is smaller than the base canvas. */
  readonly integer: boolean;
}

/**
 * Fit the fixed game canvas inside a viewport without distorting it.
 *
 * - At 1x or larger, the scale is floored to a whole number so every game
 *   pixel maps to the same number of screen pixels (no shimmer, no seams).
 * - Below 1x the canvas is shrunk fractionally instead of overflowing; a
 *   slightly soft image beats a clipped one on very small screens.
 */
export function computeCanvasScale(
  viewport: Viewport,
  baseWidth: number = GAME_WIDTH,
  baseHeight: number = GAME_HEIGHT,
): CanvasScale {
  const { width, height } = viewport;

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0 ||
    baseWidth <= 0 ||
    baseHeight <= 0
  ) {
    throw new RangeError(
      `Viewport and base must be positive and finite (viewport ${width}x${height}, base ${baseWidth}x${baseHeight})`,
    );
  }

  const raw = Math.min(width / baseWidth, height / baseHeight);
  const integer = raw >= 1;
  const scale = integer ? Math.floor(raw) : raw;
  const scaledWidth = baseWidth * scale;
  const scaledHeight = baseHeight * scale;

  return {
    scale,
    width: scaledWidth,
    height: scaledHeight,
    offsetX: Math.max(0, (width - scaledWidth) / 2),
    offsetY: Math.max(0, (height - scaledHeight) / 2),
    integer,
  };
}

/**
 * Apply the computed size to a canvas inside a positioned stage.
 * The stage is never transformed, so the toolbar and future touch controls
 * keep their real CSS pixel size.
 */
export function applyCanvasScale(canvas: HTMLCanvasElement, viewport: Viewport): CanvasScale {
  const result = computeCanvasScale(viewport);
  canvas.style.width = `${result.width}px`;
  canvas.style.height = `${result.height}px`;
  canvas.style.left = `${result.offsetX}px`;
  canvas.style.top = `${result.offsetY}px`;
  return result;
}
