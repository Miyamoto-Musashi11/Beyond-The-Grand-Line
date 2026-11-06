import { profile, sections, SECTION_ORDER, getSection } from '../content/profile';
import { refreshIcons } from './icons';
import { esc, renderSection } from './panels';

/**
 * The readable portfolio. It is generated from the same content file as the
 * game panels, so recruiters can read everything without starting the game.
 */
export function renderStaticPortfolio(root: HTMLElement): void {
  const nav = SECTION_ORDER.map((id) => {
    const section = getSection(id);
    return `
      <a class="static-nav-item" href="#section-${id}">
        <i data-lucide="${section.icon}"></i>
        <span>
          <strong>${esc(section.island)}</strong>
          <small>${esc(section.title)}</small>
        </span>
      </a>
    `;
  }).join('');

  const articles = sections
    .map(
      (section) => `
        <article class="static-section" id="section-${section.id}">
          <header class="static-head">
            <span class="static-icon"><i data-lucide="${section.icon}"></i></span>
            <div class="static-heading">
              <p class="static-island">${esc(section.island)} <span aria-hidden="true">·</span> ${esc(section.islandSubtitle)}</p>
              <h2>${esc(section.title)}</h2>
            </div>
            <button class="static-open" type="button" data-open-section="${section.id}">
              Explore on the island <i data-lucide="ship"></i>
            </button>
          </header>
          <div class="static-body parchment">${renderSection(section)}</div>
        </article>
      `,
    )
    .join('');

  root.innerHTML = `
    <nav class="static-nav" aria-label="Portfolio sections">${nav}</nav>
    <div class="static-sections">${articles}</div>
    <p class="static-disclaimer">${esc(profile.disclaimer)}</p>
  `;

  refreshIcons(root);
}
