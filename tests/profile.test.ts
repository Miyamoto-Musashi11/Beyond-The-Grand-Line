import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SECTION_ORDER,
  certificates,
  getSection,
  isSectionId,
  profile,
  sections,
  totalChests,
} from '../src/content/profile';

const root = process.cwd();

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
      expect(project).not.toHaveProperty('links');
    }
  });

  it('gives every project its own local artwork', () => {
    const projects = getSection('projects').blocks.find((block) => block.kind === 'projects');
    if (projects?.kind !== 'projects') throw new Error('Projects block missing');

    const art = projects.items.map((project) => project.art);
    expect(new Set(art).size).toBe(projects.items.length);
    for (const project of projects.items) {
      expect(project.art).toMatch(/^\/assets\/projects\/.+\.svg$/);
      expect(project.artAlt.length).toBeGreaterThan(10);
      expect(existsSync(join(root, 'public', project.art))).toBe(true);
    }
  });

  it('records the verified education details', () => {
    const educationBlock = getSection('origin').blocks.find((block) => block.kind === 'education');
    if (educationBlock?.kind !== 'education') throw new Error('Education block missing');

    expect(educationBlock.education).toMatchObject({
      university: 'Parul University',
      degree: 'Bachelor of Technology (B.Tech)',
      branch: 'Artificial Intelligence and Machine Learning (AIML)',
      duration: '2025–2029',
      currentYear: 'Second Year',
    });
  });

  it('integrates all nine certificates with real images', () => {
    expect(certificates).toHaveLength(9);

    const block = getSection('treasure').blocks.find(
      (candidate) => candidate.kind === 'certificates',
    );
    if (block?.kind !== 'certificates') throw new Error('Certificate block missing');
    expect(block.items).toBe(certificates);

    const ids = new Set<string>();
    for (const certificate of certificates) {
      expect(certificate.title.length).toBeGreaterThan(0);
      expect(certificate.issuer.length).toBeGreaterThan(0);
      expect(certificate.date.length).toBeGreaterThan(0);
      expect(certificate.image).toMatch(/^\/assets\/certificates\/.+\.(jpg|png)$/);
      expect(existsSync(join(root, 'public', certificate.image))).toBe(true);
      expect(ids.has(certificate.id)).toBe(false);
      ids.add(certificate.id);
    }

    const treasurePlaceholders = getSection('treasure').blocks.flatMap((candidate) =>
      candidate.kind === 'list' ? candidate.items.filter((item) => item.placeholder) : [],
    );
    expect(treasurePlaceholders).toHaveLength(0);
  });

  it('uses the exact contact links without placeholders', () => {
    const contact = getSection('contact').blocks.find((block) => block.kind === 'links');
    expect(contact?.kind).toBe('links');
    if (contact?.kind !== 'links') return;

    expect(contact.items.map((item) => item.href)).toEqual([
      'mailto:dhyeycloud1147@gmail.com',
      'https://github.com/Miyamoto-Musashi11',
      'https://www.linkedin.com/in/dhyey-patel-2ab0b537b/',
      'https://dev.to/miyamoto_musashi_11',
      'https://www.credly.com/users/dhyey-patel.e260f399/edit/badges/credly',
    ]);
    expect(contact.items.every((item) => item.placeholder !== true)).toBe(true);
    expect(contact.items.every((item) => item.icon && item.icon.length > 0)).toBe(true);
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
