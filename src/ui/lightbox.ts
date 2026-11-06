/**
 * Certificate lightbox. Shared by the in-game panels and the static portfolio:
 * both render `[data-certificate]` buttons, and one document-level handler opens
 * the original image at full size.
 */

import { refreshIcons } from './icons';

const TEMPLATE = `
  <div class="lightbox" data-ui="lightbox" hidden>
    <div class="lightbox-backdrop" data-lightbox-close></div>
    <figure
      class="lightbox-figure"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
    >
      <button class="lightbox-close" type="button" data-lightbox-close aria-label="Close certificate">
        <i data-lucide="x"></i>
      </button>
      <img class="lightbox-image" alt="" decoding="async" />
      <figcaption class="lightbox-caption">
        <span class="lightbox-title" id="lightbox-title"></span>
        <span class="lightbox-meta"></span>
      </figcaption>
    </figure>
  </div>
`;

let layer: HTMLElement | null = null;
let lastFocus: HTMLElement | null = null;

function parts(): {
  layer: HTMLElement;
  image: HTMLImageElement;
  title: HTMLElement;
  meta: HTMLElement;
} | null {
  if (!layer) return null;
  const element = layer.querySelector<HTMLElement>('.lightbox');
  const image = layer.querySelector<HTMLImageElement>('.lightbox-image');
  const title = layer.querySelector<HTMLElement>('.lightbox-title');
  const meta = layer.querySelector<HTMLElement>('.lightbox-meta');
  if (!element || !image || !title || !meta) return null;
  return { layer: element, image, title, meta };
}

export function isLightboxOpen(): boolean {
  const current = parts();
  return current !== null && !current.layer.hidden;
}

export function closeLightbox(): void {
  const current = parts();
  if (!current || current.layer.hidden) return;
  current.layer.hidden = true;
  document.body.classList.remove('lightbox-open');
  current.image.removeAttribute('src');
  if (lastFocus?.isConnected) lastFocus.focus();
  lastFocus = null;
}

function openLightbox(trigger: HTMLElement): void {
  const current = parts();
  if (!current) return;
  const { image, title, meta } = current;
  const source = trigger.dataset.image;
  if (!source) return;

  image.src = source;
  image.alt = trigger.dataset.alt ?? trigger.dataset.title ?? 'Certificate';
  title.textContent = trigger.dataset.title ?? '';
  meta.textContent = [trigger.dataset.issuer, trigger.dataset.date]
    .filter((value): value is string => Boolean(value))
    .join(' · ');

  lastFocus = trigger;
  current.layer.hidden = false;
  document.body.classList.add('lightbox-open');
  current.layer.querySelector<HTMLElement>('.lightbox-close')?.focus();
}

export function initLightbox(): void {
  if (layer) return;

  layer = document.createElement('div');
  layer.className = 'lightbox-layer';
  layer.innerHTML = TEMPLATE;
  document.body.append(layer);
  refreshIcons(layer);

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.closest('[data-lightbox-close]')) {
      closeLightbox();
      return;
    }

    const trigger = target.closest<HTMLElement>('[data-certificate]');
    if (trigger) openLightbox(trigger);
  });

  // Capture phase: Escape closes the lightbox before the game UI sees it.
  window.addEventListener(
    'keydown',
    (event) => {
      if (!isLightboxOpen()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeLightbox();
      } else if (event.key === 'Tab') {
        // The close button is the only focusable control in the lightbox.
        event.preventDefault();
        layer?.querySelector<HTMLElement>('.lightbox-close')?.focus();
      }
    },
    true,
  );
}
