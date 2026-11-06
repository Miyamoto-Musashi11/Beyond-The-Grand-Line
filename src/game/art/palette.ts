/**
 * Shared palette for all generated pixel art. Every asset in the game is
 * drawn from this palette, which keeps the world visually consistent.
 */
export const PALETTE: Record<string, string> = {
  '.': 'transparent',
  o: '#141420', // outline
  s: '#e8b98a', // skin
  S: '#c98f63', // skin shadow
  h: '#e8c56a', // straw
  H: '#b8913f', // straw shadow
  r: '#e63946', // red
  R: '#a82633', // red shadow
  m: '#ff8f8f', // red light
  b: '#2b5fa8', // blue
  B: '#1d4275', // blue shadow
  w: '#f7f3e8', // white
  y: '#f2c14e', // gold
  i: '#fff2b8', // gold light
  j: '#d8a72f', // gold mid
  k: '#0b0b12', // near black
  d: '#8a6238', // wood
  D: '#5b3a2a', // wood shadow
  e: '#c9a66b', // sand shadow
  g: '#6b7280', // grey
  G: '#3a3a47', // grey shadow
  c: '#7fd3d8', // cyan
  n: '#16243a', // navy
  p: '#7c5cbf', // purple
  l: '#8fd06a', // lime
  f: '#3f8f4a', // green
  E: '#2f7339', // green shadow
  u: '#58b05c', // green light
};

export const TILE_COLORS = {
  deepWater: '#143a5c',
  deepWaterMid: '#1f5f86',
  deepWaterLight: '#2f86a8',
  shallow: '#2f86a8',
  shallowLight: '#7fd3d8',
  sand: '#e0c48a',
  sandDark: '#c9a66b',
  sandLight: '#f2e2b6',
  grass: '#3f8f4a',
  grassDark: '#2f7339',
  grassLight: '#58b05c',
  path: '#c9a66b',
  pathDark: '#a8854f',
  pathLight: '#e0c48a',
  plank: '#8a6238',
  plankDark: '#5b3a2a',
  plankLight: '#a87c48',
  rock: '#4a4a57',
  rockLight: '#6b7280',
  rockDark: '#2b2b33',
} as const;
