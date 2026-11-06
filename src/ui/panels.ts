import {
  SECTION_ORDER,
  getSection,
  type Block,
  type Certificate,
  type Project,
  type Section,
  type SectionId,
} from '../content/profile';

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function placeholderTag(): string {
  return '<span class="tag tag-placeholder">Placeholder</span>';
}

function renderProject(project: Project): string {
  const highlights = project.highlights.map((item) => `<li>${esc(item)}</li>`).join('');

  const stack = project.stack.map((item) => `<li>${esc(item)}</li>`).join('');

  return `
    <article class="project-card">
      <img
        class="project-art"
        src="${esc(project.art)}"
        alt="${esc(project.artAlt)}"
        width="800"
        height="500"
        loading="lazy"
        decoding="async"
      />
      <div class="project-card-body">
        <header class="project-head">
          <h4>${esc(project.name)}</h4>
          <span class="project-index">${esc(project.id.slice(0, 2).toUpperCase())}</span>
        </header>
        <p class="project-tagline">${esc(project.tagline)}</p>
        <p class="project-body">${esc(project.description)}</p>
        <ul class="project-highlights">${highlights}</ul>
        <ul class="chips chips-small" aria-label="Tech stack">${stack}</ul>
      </div>
    </article>
  `;
}

function renderCertificate(certificate: Certificate): string {
  const detail = certificate.detail ? ` · ${esc(certificate.detail)}` : '';
  return `
    <li>
      <button
        class="cert-card"
        type="button"
        data-certificate
        data-title="${esc(certificate.title)}"
        data-issuer="${esc(certificate.issuer)}"
        data-date="${esc(certificate.date)}"
        data-image="${esc(certificate.image)}"
        data-alt="${esc(certificate.alt)}"
      >
        <span class="cert-frame">
          <img
            src="${esc(certificate.image)}"
            alt="${esc(certificate.alt)}"
            loading="lazy"
            decoding="async"
          />
        </span>
        <span class="cert-meta">
          <span class="cert-title">${esc(certificate.title)}</span>
          <span class="cert-issuer">${esc(certificate.issuer)}</span>
          <span class="cert-date">${esc(certificate.date)}${detail}</span>
        </span>
      </button>
    </li>
  `;
}

function renderEducation(block: Extract<Block, { kind: 'education' }>): string {
  const { education } = block;
  const rows: Array<[string, string]> = [
    ['University', education.university],
    ['Degree', education.degree],
    ['Branch', education.branch],
    ['Duration', education.duration],
    ['Current year', education.currentYear],
  ];
  return `
    <section class="block">
      <h3>${esc(block.title)}</h3>
      <dl class="education-card">
        ${rows
          .map(
            ([label, value]) => `
            <div>
              <dt>${esc(label)}</dt>
              <dd>${esc(value)}</dd>
            </div>
          `,
          )
          .join('')}
      </dl>
    </section>
  `;
}

function renderBlock(block: Block): string {
  switch (block.kind) {
    case 'text':
      return `
        <section class="block">
          ${block.title ? `<h3>${esc(block.title)}</h3>` : ''}
          <p>${esc(block.body)}</p>
        </section>
      `;
    case 'chips':
      return `
        <section class="block">
          <h3>${esc(block.title)}</h3>
          <ul class="chips">${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
        </section>
      `;
    case 'projects':
      return `
        <section class="block">
          ${block.title ? `<h3>${esc(block.title)}</h3>` : ''}
          ${block.note ? `<p class="block-note">${esc(block.note)}</p>` : ''}
          <div class="project-grid">${block.items.map(renderProject).join('')}</div>
        </section>
      `;
    case 'list':
      return `
        <section class="block">
          <h3>${esc(block.title)}</h3>
          <ul class="detail-list">
            ${block.items
              .map(
                (item) => `
                <li>
                  <div class="detail-title">
                    <span>${esc(item.title)}</span>
                    ${item.badge ? `<span class="tag">${esc(item.badge)}</span>` : ''}
                    ${item.placeholder ? placeholderTag() : ''}
                  </div>
                  <p>${esc(item.body)}</p>
                </li>
              `,
              )
              .join('')}
          </ul>
        </section>
      `;
    case 'links':
      return `
        <section class="block">
          <h3>${esc(block.title)}</h3>
          <ul class="link-list">
            ${block.items
              .map(
                (item) => `
                <li>
                  <span class="link-label">${
                    item.icon ? `<i data-lucide="${esc(item.icon)}"></i>` : ''
                  }${esc(item.label)}</span>
                  ${
                    item.href && !item.placeholder
                      ? `<a href="${esc(item.href)}"${
                          item.href.startsWith('mailto:')
                            ? ''
                            : ' target="_blank" rel="noreferrer noopener"'
                        }>${esc(item.value)}</a>`
                      : `<span class="link-value">${esc(item.value)}</span>`
                  }
                  ${item.placeholder ? placeholderTag() : ''}
                </li>
              `,
              )
              .join('')}
          </ul>
        </section>
      `;
    case 'education':
      return renderEducation(block);
    case 'certificates':
      return `
        <section class="block">
          <h3>${esc(block.title)}</h3>
          ${block.note ? `<p class="block-note">${esc(block.note)}</p>` : ''}
          <ul class="cert-grid">${block.items.map(renderCertificate).join('')}</ul>
        </section>
      `;
    default:
      return '';
  }
}

export function renderSection(section: Section): string {
  return `
    <p class="panel-intro">${esc(section.intro)}</p>
    ${section.blocks.map(renderBlock).join('')}
  `;
}

export function renderNav(active: SectionId): string {
  return SECTION_ORDER.map((id) => {
    const section = getSection(id);
    const isActive = id === active;
    return `
      <button class="nav-item${isActive ? ' is-active' : ''}" type="button" data-section="${id}"${
        isActive ? ' aria-current="true"' : ''
      }>
        <i data-lucide="${section.icon}"></i>
        <span class="nav-text">
          <span class="nav-island">${esc(section.island)}</span>
          <span class="nav-title">${esc(section.title)}</span>
        </span>
      </button>
    `;
  }).join('');
}

export function renderMap(): string {
  const cards = SECTION_ORDER.map((id) => {
    const section = getSection(id);
    return `
      <button class="map-island" type="button" data-travel="${id}">
        <span class="map-icon"><i data-lucide="${section.icon}"></i></span>
        <span class="map-copy">
          <strong>${esc(section.island)}</strong>
          <small>${esc(section.islandSubtitle)}</small>
        </span>
        <span class="map-go">Travel <i data-lucide="chevron-right"></i></span>
      </button>
    `;
  }).join('');

  return `
    <p class="panel-intro">
      Sail straight to any island. Every portfolio section is one click away — no quest required.
    </p>
    <div class="map-grid">${cards}</div>
    <p class="block-note">
      Tip: press <kbd>J</kbd> anywhere for the journal, or <kbd>M</kbd> for this map.
    </p>
  `;
}
