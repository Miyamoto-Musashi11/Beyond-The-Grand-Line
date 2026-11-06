import { describe, expect, it } from 'vitest';
import {
  SECTION_ORDER,
  getSection,
  isSectionId,
  profile,
  sections,
  totalChests,
} from '../src/content/profile';

describe('portfolio content', () => {
  it('defines six sections in the documented order', () => {
    expect(SECTION_ORDER).toEqual(['origin', 'skills', 'projects', 'treasure', 'dream', 'contact']);
    expect(sections).toHaveLength(6);
    expect(sections.map((section) => section.id)).toEqual(SECTION_ORDER);
  });

  it('gives every section readable metadata and content', () => {
    for (const id of SECTION_ORDER) {
      const section = getSection(id);
      expect(section.island.length).toBeGreaterThan(0);
      expect(section.islandSubtitle.length).toBeGreaterThan(0);
      expect(section.title.length).toBeGreaterThan(0);
      expect(section.guide.length).toBeGreaterThan(0);
      expect(section.intro.length).toBeGreaterThan(0);
      expect(section.blocks.length).toBeGreaterThan(0);
    }
  });

  it('includes the four requested projects', () => {
    const projects = getSection('projects').blocks.find((block) => block.kind === 'projects');
    expect(projects?.kind).toBe('projects');
    if (projects?.kind !== 'projects') return;

    expect(projects.items.map((project) => project.name)).toEqual([
      'LazyLoop AI',
      'ECHO Smart Attendance Planner',
      'PHANTOM-TRACE',
      'RoomHue Copilot',
    ]);
  });

  it('never invents project URLs', () => {
    const projects = getSection('projects').blocks.find((block) => block.kind === 'projects');
    if (projects?.kind !== 'projects') throw new Error('Projects block missing');

    for (const project of projects.items) {
      for (const link of project.links) {
        expect(link.href).toBeNull();
      }
    }
  });

  it('marks unverified achievements and contact details as placeholders', () => {
    const treasure = getSection('treasure').blocks;
    const treasureItems = treasure.flatMap((block) => (block.kind === 'list' ? block.items : []));
    expect(treasureItems.length).toBeGreaterThan(0);
    expect(treasureItems.every((item) => item.placeholder === true)).toBe(true);

    const contact = getSection('contact').blocks.find((block) => block.kind === 'links');
    expect(contact?.kind).toBe('links');
    if (contact?.kind !== 'links') return;
    expect(contact.items.every((item) => item.placeholder === true)).toBe(true);
  });

  it('keeps the profile honest about affiliation', () => {
    expect(profile.name).toBe('Dhyey Patel');
    expect(profile.role).toMatch(/Artificial Intelligence/i);
    expect(profile.disclaimer).toMatch(/not affiliated/i);
  });

  it('exposes section guards and the chest total', () => {
    expect(isSectionId('projects')).toBe(true);
    expect(isSectionId('unknown')).toBe(false);
    expect(totalChests).toBe(3);
    expect(() => getSection('nope' as never)).toThrow();
  });
});
