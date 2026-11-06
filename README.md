# Pixel Portfolio

A pixel-art adventure game that doubles as a developer portfolio. The site is readable as a
normal page; the game is an optional, lazily loaded layer on top of it.

**Status: M0 — Foundation complete.**

---

## Stack

| Concern              | Choice                               |
| -------------------- | ------------------------------------ |
| Bundler / dev server | Vite 8                               |
| Language             | TypeScript 6 (strict)                |
| Game engine          | Phaser 3.90                          |
| Unit tests           | Vitest 5                             |
| Lint / format        | ESLint 10 (flat config) + Prettier 3 |
| Hosting              | AWS Amplify Hosting (`amplify.yml`)  |

## Commands

```bash
npm install        # once
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ locally
npm test           # unit tests (Vitest, node environment)
npm run lint
npm run format
```

On Windows, if PowerShell blocks `npm.ps1`, use `npm.cmd` or run commands through `cmd /c`.

---

## Architecture

The governing rule is **engine at the edges, domain in the center**:

```
app/      bootstrap, lazy-load gate, viewport scaling, routing
ui/       DOM overlays: dialogue, inventory, journal, project panels
game/     Phaser scenes, camera, input, tilemap, entities (thin adapters)
domain/   pure TypeScript: inventory, quests, dialogue, save  (no Phaser imports)
content/  typed data: maps, dialogue, quests, projects
platform/ storage, audio, device detection
```

Scenes emit typed domain events; the domain decides what they mean; the UI renders domain
state. Game rules never import Phaser, so they can be unit-tested without a canvas.

### Rendering contract

- Internal resolution is **320×180** (16:9). All game coordinates live in that space.
- The canvas is scaled with an **integer factor** whenever the viewport allows it, and only
  shrunk fractionally on screens smaller than 320×180. Letterboxing is centred.
- The canvas is sized in CSS pixels by `src/app/viewport.ts`; the stage is **never**
  transformed, so future touch controls and HUD keep their real size and tap targets.
- Phaser is imported **dynamically** from `src/game/createGame.ts`. The entry chunk is ~2 kB
  gzip; the ~320 kB gzip engine chunk loads only after "Enter the world".

---

## Milestones

| #      | Milestone                                                                                    | Status  |
| ------ | -------------------------------------------------------------------------------------------- | ------- |
| **M0** | Foundation: toolchain, fixed-resolution canvas, static portfolio entry, tests, deploy config | ✅ done |
| M1     | World: Tiled map, tile cache, camera follow/deadzone/bounds                                  | next    |
| M2     | Player: 4-dir movement, animation, AABB tile collision                                       |         |
| M3     | Interaction: proximity prompts, interactable registry                                        |         |
| M4     | Dialogue: data-driven graph, choices, conditions                                             |         |
| M5     | Inventory: pure reducer, pickups, grid UI                                                    |         |
| M6     | Quests: objectives, chains, journal                                                          |         |
| M7     | Portfolio content: projects, achievements, skills, contact                                   |         |
| M8     | Persistence: versioned save, settings, migrations                                            |         |
| M9     | Responsive touch controls, safe areas                                                        |         |
| M10    | Polish, a11y, Lighthouse, Playwright e2e, deploy                                             |         |

Each milestone must pass its own acceptance gate before the next begins.

### M0 acceptance evidence

- `npm run build` — clean; entry `index-*.js` 2.1 kB gzip, Phaser chunk 319.7 kB gzip.
- `npm test` — 16/16 passing (scale math, invalid input, symmetry, custom base).
- Canvas verified in-browser at three viewport sizes:
  - 1440×900 → 1280×720 (4×), offsets 80 / 90
  - 768×1024 → 640×360 (2×), offsets 64 / 332
  - 360×640 → 320×180 (1×), offsets 20 / 230
- Canvas internal size 320×180, `image-rendering: pixelated`, no console errors.
- Enter / Escape / Exit all work; the game is destroyed and recreated cleanly.

---

## Deployment (AWS Amplify Hosting)

`amplify.yml` is committed and uses `npm ci` + `npm run build`, publishing `dist/`.

1. Push this repository to GitHub (or connect Amplify to it).
2. Amplify Console → **New app → Host web app** → select the repo and branch.
3. Accept the detected build settings (they come from `amplify.yml`).
4. Deploy.

Notes:

- Node 22 is requested in the build spec because the local toolchain is Node 24.
- Routing is hash-based (`#/project/slug` in M7), so no SPA rewrite rule is required.
- `dist/` and `node_modules/` are git-ignored; Amplify builds from source.

---

## Content (M7 preview)

Portfolio content will live in `src/content/` as typed data:

- `projects.ts` — name, summary, stack, links, case-study body, map location
- `profile.ts` — about, skills, achievements, contact links
- `quests.ts`, `dialogue/`, `items.ts` — game-facing content

Sample entries are in `index.html` for now and will be replaced by this data layer.

---

## Conventions

- Never import Phaser from `src/domain/` or `src/content/`.
- Every new rule gets a Vitest test before it is wired into a scene.
- One commit per milestone, only after its gate is green.
- Keep changes additive; do not rewrite working code without a failing test that justifies it.
