import { getSection, type SectionId } from '../../content/profile';

export interface IslandSpec {
  id: SectionId;
  name: string;
  subtitle: string;
  guide: string;
  /** Tile coordinates of the island centre. */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  roof: string;
  roofDark: string;
  accent: string;
  /** Index into NPC_PALETTES. */
  guideIndex: number;
  hasChest: boolean;
}

function island(
  id: SectionId,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  roof: string,
  roofDark: string,
  accent: string,
  guideIndex: number,
  hasChest = false,
): IslandSpec {
  const section = getSection(id);
  return {
    id,
    name: section.island,
    subtitle: section.islandSubtitle,
    guide: section.guide,
    cx,
    cy,
    rx,
    ry,
    roof,
    roofDark,
    accent,
    guideIndex,
    hasChest,
  };
}

/**
 * Six islands on a ring around a central sea. Neighbouring islands are joined
 * by plank bridges, so the whole world is walkable without a sailing system.
 */
export const ISLANDS: IslandSpec[] = [
  island('origin', 50, 12, 9, 6, '#e63946', '#a82633', '#ff8f8f', 0, true),
  island('skills', 72, 24, 8, 5, '#2b5fa8', '#1d4275', '#7fd3d8', 1),
  island('projects', 72, 46, 9, 6, '#7c5cbf', '#5b3a8a', '#c9b3f0', 2),
  island('treasure', 50, 58, 8, 5, '#c9a227', '#8a6d14', '#fff2b8', 3, true),
  island('dream', 28, 46, 8, 5, '#e07a9a', '#a84f6c', '#ffd0e0', 4, true),
  island('contact', 28, 24, 8, 5, '#2f8f8f', '#1f5f5f', '#7fd3d8', 5),
];

export const ISLAND_BY_ID = new Map(ISLANDS.map((item) => [item.id, item]));
