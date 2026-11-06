import { describe, expect, it } from 'vitest';
import { GAME_HEIGHT, GAME_WIDTH } from '../src/app/config';
import { computeCanvasScale } from '../src/app/viewport';

describe('game constants', () => {
  it('keeps a 16:9 base canvas', () => {
    expect(GAME_WIDTH / GAME_HEIGHT).toBeCloseTo(16 / 9);
  });
});

describe('computeCanvasScale', () => {
  it('fills a 1280x720 viewport at exactly 4x', () => {
    const result = computeCanvasScale({ width: 1280, height: 720 });

    expect(result).toEqual({
      scale: 4,
      width: 1280,
      height: 720,
      offsetX: 0,
      offsetY: 0,
      integer: true,
    });
  });

  it('fills a 1080p viewport at exactly 6x', () => {
    const result = computeCanvasScale({ width: 1920, height: 1080 });

    expect(result.scale).toBe(6);
    expect(result.width).toBe(1920);
    expect(result.height).toBe(1080);
    expect(result.offsetX).toBe(0);
    expect(result.offsetY).toBe(0);
  });

  it('letterboxes a 1440x900 viewport at 4x', () => {
    const result = computeCanvasScale({ width: 1440, height: 900 });

    expect(result.scale).toBe(4);
    expect(result.width).toBe(1280);
    expect(result.height).toBe(720);
    expect(result.offsetX).toBe(80);
    expect(result.offsetY).toBe(90);
    expect(result.integer).toBe(true);
  });

  it('fits a 360x640 phone at 1x without cropping', () => {
    const result = computeCanvasScale({ width: 360, height: 640 });

    expect(result.scale).toBe(1);
    expect(result.width).toBe(320);
    expect(result.height).toBe(180);
    expect(result.offsetX).toBe(20);
    expect(result.offsetY).toBe(230);
    expect(result.integer).toBe(true);
  });

  it('treats an exact 1x viewport as integer', () => {
    const result = computeCanvasScale({ width: 320, height: 180 });

    expect(result.scale).toBe(1);
    expect(result.integer).toBe(true);
    expect(result.offsetX).toBe(0);
    expect(result.offsetY).toBe(0);
  });

  it('shrinks fractionally rather than overflowing a tiny viewport', () => {
    const result = computeCanvasScale({ width: 240, height: 180 });

    expect(result.integer).toBe(false);
    expect(result.scale).toBeCloseTo(0.75);
    expect(result.width).toBe(240);
    expect(result.height).toBeCloseTo(135);
    expect(result.offsetX).toBe(0);
    expect(result.offsetY).toBeCloseTo(22.5);
  });

  it('never produces negative letterbox offsets', () => {
    const result = computeCanvasScale({ width: 300, height: 100 });

    expect(result.offsetX).toBeGreaterThanOrEqual(0);
    expect(result.offsetY).toBeGreaterThanOrEqual(0);
    expect(result.width).toBeLessThanOrEqual(300 + 1e-9);
    expect(result.height).toBeLessThanOrEqual(100 + 1e-9);
  });

  it('centres the canvas symmetrically', () => {
    const viewport = { width: 1366, height: 768 };
    const result = computeCanvasScale(viewport);

    expect(result.offsetX * 2 + result.width).toBeCloseTo(viewport.width);
    expect(result.offsetY * 2 + result.height).toBeCloseTo(viewport.height);
  });

  it('respects custom base dimensions', () => {
    const result = computeCanvasScale({ width: 300, height: 200 }, 100, 100);

    expect(result.scale).toBe(2);
    expect(result.width).toBe(200);
    expect(result.height).toBe(200);
    expect(result.offsetX).toBe(50);
    expect(result.offsetY).toBe(0);
  });

  it.each([
    ['zero width', { width: 0, height: 100 }],
    ['zero height', { width: 100, height: 0 }],
    ['negative width', { width: -1, height: 100 }],
    ['NaN width', { width: Number.NaN, height: 100 }],
    ['infinite height', { width: 100, height: Number.POSITIVE_INFINITY }],
  ])('rejects an invalid viewport: %s', (_label, viewport) => {
    expect(() => computeCanvasScale(viewport)).toThrow(RangeError);
  });

  it('rejects invalid base dimensions', () => {
    expect(() => computeCanvasScale({ width: 100, height: 100 }, 0, 100)).toThrow(RangeError);
    expect(() => computeCanvasScale({ width: 100, height: 100 }, 100, -5)).toThrow(RangeError);
  });
});
