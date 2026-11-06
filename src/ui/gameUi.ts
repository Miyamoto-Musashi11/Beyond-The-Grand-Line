import { getSection, type SectionId } from '../content/profile';
import { queueInteract, resetTouchState, touchState } from '../game/input/touchState';
import { refreshIcons } from './icons';
import { esc, renderMap, renderNav, renderSection } from './panels';

interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  onDone: () => void;
}

const TEMPLATE = `
  <div class="hud" data-ui="hud" hidden>
    <div class="hud-group hud-left">
      <span class="hud-location">
        <span class="hud-dot" aria-hidden="true"></span>
        <span data-ui="location">ORIGIN ISLAND</span>
      </span>
      <span class="hud-treasure" data-ui="treasure">
        <i data-lucide="sparkles"></i><span data-ui="treasure-text">0 / 3</span>
      </span>
    </div>
    <div class="hud-group hud-right">
      <button class="hud-btn" type="button" data-action="journal">
        <i data-lucide="book-open"></i><span>Journal</span><kbd>J</kbd>
      </button>
      <button class="hud-btn" type="button" data-action="map">
        <i data-lucide="map"></i><span>Map</span><kbd>M</kbd>
      </button>
      <button class="hud-btn hud-btn-icon" type="button" data-action="exit" aria-label="Exit the world">
        <i data-lucide="x"></i>
      </button>
    </div>
    <p class="hud-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>E</kbd> interact</p>
  </div>

  <div class="start-screen" data-ui="start">
    <div class="start-glow" aria-hidden="true"></div>
    <div class="start-panel">
      <p class="start-kicker"><span aria-hidden="true"></span>A PIXEL PIRATE ADVENTURE<span aria-hidden="true"></span></p>
      <h1 class="start-title"><span>BEYOND</span><span>THE GRAND LINE</span></h1>
      <p class="start-tagline">A Pirate's Journey to Greatness</p>
      <p class="start-lede">
        Explore six islands, meet the crew, and open the journal. Every portfolio section is
        reachable in one click — the voyage is optional.
      </p>
      <div class="start-actions">
        <button class="start-btn primary" type="button" data-action="sail">
          Set Sail <i data-lucide="anchor"></i>
        </button>
        <button class="start-btn" type="button" data-action="portfolio">Skip to portfolio</button>
      </div>
      <ul class="start-controls" aria-label="Controls">
        <li><span class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>Move</span></li>
        <li><span class="keys"><kbd>E</kbd></span><span>Interact</span></li>
        <li><span class="keys"><kbd>J</kbd></span><span>Journal</span></li>
        <li><span class="keys"><kbd>M</kbd></span><span>Map</span></li>
      </ul>
      <p class="start-disclaimer">
        Original fan-inspired artwork and characters. Not affiliated with, endorsed by, or connected
        to One Piece or its rights holders.
      </p>
    </div>
  </div>

  <div class="dialogue" data-ui="dialogue" hidden>
    <div class="dialogue-box" role="dialog" aria-live="polite" aria-label="Dialogue">
      <div class="dialogue-head">
        <span class="dialogue-speaker" data-ui="speaker"></span>
        <span class="dialogue-advance"><kbd>E</kbd> / <kbd>Space</kbd></span>
      </div>
      <p class="dialogue-text" data-ui="text"></p>
      <span class="dialogue-next" aria-hidden="true">▸</span>
    </div>
  </div>

  <div class="panel-layer" data-ui="panel" hidden>
    <div class="panel-backdrop" data-action="close-panel"></div>
    <div class="panel-window" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <header class="panel-header">
        <div class="panel-heading">
          <span class="panel-icon" data-ui="panel-icon"><i data-lucide="compass"></i></span>
          <div class="panel-heading-copy">
            <p class="panel-island" data-ui="panel-island"></p>
            <h2 class="panel-title" id="panel-title" data-ui="panel-title"></h2>
          </div>
        </div>
        <button class="panel-close" type="button" data-action="close-panel" aria-label="Close panel">
          <i data-lucide="x"></i>
        </button>
      </header>
      <div class="panel-body">
        <nav class="panel-nav" data-ui="nav" aria-label="Portfolio sections"></nav>
        <div class="panel-content parchment" data-ui="content" tabindex="0"></div>
      </div>
      <footer class="panel-footer">
        <span class="panel-footnote" data-ui="footnote">Journal · press J anywhere</span>
        <button class="panel-travel" type="button" data-action="travel" data-ui="travel">
          Travel to this island <i data-lucide="ship"></i>
        </button>
      </footer>
    </div>
  </div>

  <div class="toast-stack" data-ui="toasts" aria-live="polite"></div>

  <div class="touch-controls" data-ui="touch" hidden>
    <div class="joystick" data-ui="joystick" aria-hidden="true">
      <div class="joystick-ring"></div>
      <div class="joystick-knob"></div>
    </div>
    <button class="touch-action" type="button" data-action="interact" aria-label="Interact">E</button>
  </div>
`;

type DataKey =
  | 'hud'
  | 'start'
  | 'dialogue'
  | 'speaker'
  | 'text'
  | 'panel'
  | 'panel-icon'
  | 'panel-island'
  | 'panel-title'
  | 'nav'
  | 'content'
  | 'footnote'
  | 'travel'
  | 'toasts'
  | 'touch'
  | 'joystick'
  | 'location'
  | 'treasure-text';

type ElementKey =
  | 'hud'
  | 'start'
  | 'dialogue'
  | 'speaker'
  | 'text'
  | 'panel'
  | 'panelIcon'
  | 'panelIsland'
  | 'panelTitle'
  | 'nav'
  | 'content'
  | 'footnote'
  | 'travel'
  | 'toasts'
  | 'touch'
  | 'joystick'
  | 'location'
  | 'treasure';

export class GameUi {
  private root: HTMLElement | null = null;
  private els = {} as Record<ElementKey, HTMLElement>;

  private startVisible = true;
  private active = false;
  private panelOpen = false;
  private currentSection: SectionId = 'origin';

  private dialogue: DialogueState | null = null;
  private typeTimer = 0;
  private typing = false;
  private fullLine = '';

  private travelHandler: ((id: SectionId) => void) | null = null;
  private exitHandler: (() => void) | null = null;
  private startHandlers: { sail: () => void; portfolio: () => void } | null = null;

  private lastFocus: HTMLElement | null = null;
  private touchEnabled = false;
  private touchBound = false;

  init(root: HTMLElement): void {
    if (this.root === root) return;
    this.root = root;
    root.innerHTML = TEMPLATE;

    const get = (key: DataKey): HTMLElement => {
      const element = root.querySelector<HTMLElement>(`[data-ui="${key}"]`);
      if (!element) throw new Error(`Game UI element missing: ${key}`);
      return element;
    };

    this.els = {
      hud: get('hud'),
      start: get('start'),
      dialogue: get('dialogue'),
      speaker: get('speaker'),
      text: get('text'),
      panel: get('panel'),
      panelIcon: get('panel-icon'),
      panelIsland: get('panel-island'),
      panelTitle: get('panel-title'),
      nav: get('nav'),
      content: get('content'),
      footnote: get('footnote'),
      travel: get('travel'),
      toasts: get('toasts'),
      touch: get('touch'),
      joystick: get('joystick'),
      location: get('location'),
      treasure: get('treasure-text'),
    };

    this.touchEnabled = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    this.wireClicks();
    this.wireKeyboard();
    this.wireTouch();
    refreshIcons(root);
  }

  /* ------------------------------------------------------------- lifecycle */

  showStart(handlers: { sail: () => void; portfolio: () => void }): void {
    this.startHandlers = handlers;
    this.startVisible = true;
    this.active = false;
    this.els.start.hidden = false;
    this.els.start.classList.remove('is-leaving');
    this.els.hud.hidden = true;
    this.els.touch.hidden = true;
    this.els.dialogue.hidden = true;
    this.els.panel.hidden = true;
    this.panelOpen = false;
    resetTouchState();
  }

  reset(): void {
    this.clearTypeTimer();
    this.dialogue = null;
    this.startVisible = true;
    this.active = false;
    this.panelOpen = false;
    this.els.start.hidden = false;
    this.els.hud.hidden = true;
    this.els.touch.hidden = true;
    this.els.dialogue.hidden = true;
    this.els.panel.hidden = true;
    this.els.toasts.replaceChildren();
    resetTouchState();
  }

  setTravelHandler(handler: (id: SectionId) => void): void {
    this.travelHandler = handler;
  }

  setExitHandler(handler: () => void): void {
    this.exitHandler = handler;
  }

  isBlocking(): boolean {
    return !this.active || this.startVisible || this.panelOpen || this.dialogue !== null;
  }

  /* ---------------------------------------------------------------- sailing */

  private sail(): void {
    if (!this.startVisible) return;
    this.startVisible = false;
    this.active = true;
    this.els.start.classList.add('is-leaving');
    window.setTimeout(() => {
      if (this.startVisible) return;
      this.els.start.hidden = true;
    }, 420);
    this.els.hud.hidden = false;
    this.els.touch.hidden = !this.touchEnabled;
    this.els.hud.classList.remove('is-in');
    requestAnimationFrame(() => this.els.hud.classList.add('is-in'));
    this.startHandlers?.sail();
    this.focusGame();
  }

  /* ------------------------------------------------------------------- hud */

  setLocation(name: string): void {
    if (this.els.location.textContent !== name) {
      this.els.location.textContent = name;
    }
  }

  setTreasures(found: number, total: number): void {
    this.els.treasure.textContent = `${found} / ${total}`;
    this.els.treasure.parentElement?.classList.toggle('is-complete', found >= total);
  }

  toast(message: string): void {
    const node = document.createElement('div');
    node.className = 'toast';
    node.innerHTML = `<i data-lucide="sparkles"></i><span>${esc(message)}</span>`;
    this.els.toasts.append(node);
    refreshIcons(node);
    while (this.els.toasts.childElementCount > 4) {
      this.els.toasts.firstElementChild?.remove();
    }
    requestAnimationFrame(() => node.classList.add('is-in'));
    window.setTimeout(() => {
      node.classList.add('is-out');
      window.setTimeout(() => node.remove(), 320);
    }, 3400);
  }

  /* -------------------------------------------------------------- dialogue */

  showDialogue(speaker: string, lines: string[], onDone: () => void): void {
    this.clearTypeTimer();
    this.dialogue = { speaker, lines, index: 0, onDone };
    this.els.speaker.textContent = speaker;
    this.els.dialogue.hidden = false;
    this.els.dialogue.classList.add('is-in');
    this.renderDialogueLine();
  }

  private renderDialogueLine(): void {
    if (!this.dialogue) return;
    const line = this.dialogue.lines[this.dialogue.index] ?? '';
    this.fullLine = line;
    this.typing = true;
    this.els.text.textContent = '';
    this.clearTypeTimer();

    let visible = 0;
    this.typeTimer = window.setInterval(() => {
      visible += 1;
      this.els.text.textContent = line.slice(0, visible);
      if (visible >= line.length) {
        this.clearTypeTimer();
        this.typing = false;
      }
    }, 16);
  }

  advanceDialogue(): void {
    if (!this.dialogue) return;
    if (this.typing) {
      this.clearTypeTimer();
      this.typing = false;
      this.els.text.textContent = this.fullLine;
      return;
    }

    this.dialogue.index += 1;
    if (this.dialogue.index >= this.dialogue.lines.length) {
      const done = this.dialogue.onDone;
      this.hideDialogue();
      done();
      return;
    }
    this.renderDialogueLine();
  }

  private hideDialogue(): void {
    this.clearTypeTimer();
    this.dialogue = null;
    this.typing = false;
    this.els.dialogue.classList.remove('is-in');
    this.els.dialogue.hidden = true;
  }

  private clearTypeTimer(): void {
    if (this.typeTimer) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = 0;
    }
  }

  /* ----------------------------------------------------------------- panel */

  /** Skip the title card and open a portfolio island directly. */
  enterSection(id: SectionId): void {
    if (this.startVisible) this.sail();
    this.openSection(id);
  }

  openSection(id: SectionId): void {
    if (this.startVisible) return;
    const section = getSection(id);
    this.currentSection = id;
    this.panelOpen = true;

    this.els.panel.dataset.mode = 'section';
    this.els.panel.hidden = false;
    this.els.nav.hidden = false;
    this.els.nav.innerHTML = renderNav(id);
    this.els.content.innerHTML = renderSection(section);
    this.els.content.scrollTop = 0;
    this.els.panelIcon.innerHTML = `<i data-lucide="${section.icon}"></i>`;
    this.els.panelIsland.textContent = `${section.island} · ${section.islandSubtitle}`;
    this.els.panelTitle.textContent = section.title;
    this.els.footnote.textContent = `Guide: ${section.guide} · press J anywhere`;
    this.els.travel.hidden = false;

    refreshIcons(this.els.panel);
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.focusPanel();
  }

  openMap(): void {
    if (this.startVisible) return;
    this.panelOpen = true;

    this.els.panel.dataset.mode = 'map';
    this.els.panel.hidden = false;
    this.els.nav.hidden = true;
    this.els.content.innerHTML = renderMap();
    this.els.content.scrollTop = 0;
    this.els.panelIcon.innerHTML = '<i data-lucide="map"></i>';
    this.els.panelIsland.textContent = 'THE ARCHIPELAGO';
    this.els.panelTitle.textContent = 'Sea Chart';
    this.els.footnote.textContent = 'Travel is instant · J for the journal';
    this.els.travel.hidden = true;

    refreshIcons(this.els.panel);
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.focusPanel();
  }

  closePanel(): void {
    if (!this.panelOpen) return;
    this.panelOpen = false;
    this.els.panel.hidden = true;
    this.focusGame();
  }

  private focusPanel(): void {
    const closeButton = this.els.panel.querySelector<HTMLElement>('.panel-close');
    closeButton?.focus();
  }

  private focusGame(): void {
    const stage = document.querySelector<HTMLElement>('#game-stage');
    stage?.focus();
    if (this.lastFocus?.isConnected && this.lastFocus !== document.body) {
      // Prefer returning to the control that opened the panel when it still exists.
      this.lastFocus.focus();
    }
    this.lastFocus = null;
  }

  /* ---------------------------------------------------------------- escape */

  handleEscape(): boolean {
    if (this.dialogue) {
      // Escape dismisses a conversation without opening the panel behind it.
      this.hideDialogue();
      this.focusGame();
      return true;
    }
    if (this.panelOpen) {
      this.closePanel();
      return true;
    }
    return false;
  }

  /* ---------------------------------------------------------------- events */

  private wireClicks(): void {
    this.root?.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const travel = target.closest<HTMLElement>('[data-travel]');
      if (travel?.dataset.travel) {
        const id = travel.dataset.travel as SectionId;
        this.travelHandler?.(id);
        this.closePanel();
        return;
      }

      const sectionButton = target.closest<HTMLElement>('[data-section]');
      if (sectionButton?.dataset.section) {
        this.openSection(sectionButton.dataset.section as SectionId);
        return;
      }

      const actionButton = target.closest<HTMLElement>('[data-action]');
      if (!actionButton) return;

      switch (actionButton.dataset.action) {
        case 'sail':
          this.sail();
          break;
        case 'portfolio':
          // Leave the world and return to the readable portfolio below.
          this.exitHandler?.();
          document
            .querySelector('#static-portfolio')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          break;
        case 'journal':
          this.openSection(this.currentSection);
          break;
        case 'map':
          this.openMap();
          break;
        case 'exit':
          this.exitHandler?.();
          break;
        case 'close-panel':
          this.closePanel();
          break;
        case 'travel':
          this.travelHandler?.(this.currentSection);
          this.closePanel();
          break;
        case 'interact':
          if (this.dialogue) {
            this.advanceDialogue();
          } else if (!this.panelOpen && !this.startVisible) {
            queueInteract();
          }
          break;
        default:
          break;
      }
    });
  }

  private wireKeyboard(): void {
    document.addEventListener('keydown', (event) => {
      if (!this.active) return;

      if (this.dialogue) {
        if (event.key === 'e' || event.key === 'E' || event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          this.advanceDialogue();
        }
        return;
      }

      if (this.panelOpen) {
        if (event.key === 'Tab') {
          this.trapFocus(event);
        }
        return;
      }

      if (this.startVisible) return;

      if (event.key === 'j' || event.key === 'J') {
        event.preventDefault();
        this.openSection(this.currentSection);
      } else if (event.key === 'm' || event.key === 'M') {
        event.preventDefault();
        this.openMap();
      }
    });
  }

  private trapFocus(event: KeyboardEvent): void {
    const focusables = Array.from(
      this.els.panel.querySelectorAll<HTMLElement>(
        'button, a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => !element.hasAttribute('hidden'));

    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private wireTouch(): void {
    if (!this.root || this.touchBound) return;
    this.touchBound = true;

    const joystick = this.els.joystick;
    const knob = joystick.querySelector<HTMLElement>('.joystick-knob');
    let pointerId: number | null = null;

    const update = (clientX: number, clientY: number): void => {
      const rect = joystick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = (clientX - cx) / (rect.width / 2);
      let dy = (clientY - cy) / (rect.height / 2);
      const length = Math.hypot(dx, dy);
      if (length > 1) {
        dx /= length;
        dy /= length;
      }
      const dead = 0.16;
      this.setTouchAxis(Math.abs(dx) < dead ? 0 : dx, Math.abs(dy) < dead ? 0 : dy);
      if (knob) {
        knob.style.transform = `translate(${dx * 20}px, ${dy * 20}px)`;
      }
    };

    joystick.addEventListener('pointerdown', (event) => {
      pointerId = event.pointerId;
      joystick.setPointerCapture(event.pointerId);
      joystick.classList.add('is-active');
      update(event.clientX, event.clientY);
      event.preventDefault();
    });

    joystick.addEventListener('pointermove', (event) => {
      if (event.pointerId !== pointerId) return;
      update(event.clientX, event.clientY);
    });

    const end = (event: PointerEvent): void => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      joystick.classList.remove('is-active');
      this.setTouchAxis(0, 0);
      if (knob) knob.style.transform = '';
    };

    joystick.addEventListener('pointerup', end);
    joystick.addEventListener('pointercancel', end);
    joystick.addEventListener('lostpointercapture', end);
  }

  private setTouchAxis(x: number, y: number): void {
    touchState.x = x;
    touchState.y = y;
  }
}

export const gameUi = new GameUi();
