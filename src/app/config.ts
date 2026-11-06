/**
 * Global game constants.
 *
 * 320x180 is a 16:9 base that fits a 360px-wide phone at exactly 1x and a
 * 1080p display at exactly 6x, so integer scaling works on both ends.
 */
export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;

/** Tile size in game pixels. Used from M1 onward. */
export const TILE_SIZE = 16;

export const GAME_ASPECT_RATIO = GAME_WIDTH / GAME_HEIGHT;
