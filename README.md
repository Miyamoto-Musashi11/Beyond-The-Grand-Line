# BEYOND THE GRAND LINE

A playable pixel-art pirate adventure that doubles as **Dhyey Patel's portfolio**.
The site is fully readable as a normal page; the game is an optional, lazily loaded layer on top
of it. Six islands each hold one portfolio section: About Me, Skills, Projects, Achievements,
Dreams and Contact.

> **Status: playable locally and production-build verified.** The AWS Amplify deployment is
> prepared but **not deployed** — it needs the repository owner to authenticate with AWS.

---

## What is in the world

- **Six islands** on a ring, joined by plank bridges, so the whole archipelago is walkable.
- **Original procedural pixel art** — sprites, tiles, huts, palms, rocks, barrels, the ship,
  sparkles and particles are generated at runtime from ASCII maps and canvas drawing. No
  external art assets are loaded, so there is no third-party asset licence to track.
- **A playable captain** with WASD / arrow movement, four-direction walk animations, camera
  follow with a deadzone, world bounds and tile collision.
- **Proximity interactions** (`E`): talk to each island guide, open the three charted chests,
  board the ship, and enter the island's portfolio panel.
- **A hidden Secret Cove** south-west of Dream Island, reached by an unmarked plank path. It has
  its own glowing chest and a separate discovery toast.
- **Journal and sea chart** (`J` / `M`) with direct travel to every island.
- **Touch controls**: an on-screen joystick and an interact button appear on coarse-pointer
  devices.
- **A static portfolio** rendered from the same content file, so a recruiter can read everything
  without starting the game. Every section has an “Explore on the island” button.
- **Honest placeholders**: unverified achievements, contact details and project links are marked
  `PLACEHOLDER` rather than invented.

---

## Stack

| Concern              | Choice                               |
| -------------------- | ------------------------------------ |
| Bundler / dev server | Vite 8                               |
| Language             | TypeScript 6 (strict)                |
| Game engine          | Phaser 3.90                          |
| UI icons             | Lucide                               |
| Unit tests           | Vitest 5                             |
| Lint / format        | ESLint 10 (flat config) + Prettier 3 |
| Hosting              | AWS Amplify Hosting (`amplify.yml`)  |

Phaser is imported dynamically. The landing page and static portfolio load first; the engine
chunk is only requested after **Enter the world**.

---

## Run it locally

```bash
npm install        # once
npm run dev        # http://localhost:5173
```

Other commands:

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm test           # Vitest, 39 tests
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
npm run format     # Prettier
```

On Windows, if PowerShell blocks `npm.ps1`, use `npm.cmd` or run commands through `cmd /c`.

---

## Controls

| Input             | Action                                     |
| ----------------- | ------------------------------------------ |
| `W` `A` `S` `D`   | Move                                       |
| Arrow keys        | Move                                       |
| `E`               | Interact / advance dialogue                |
| `Space` / `Enter` | Advance dialogue                           |
| `J`               | Open the journal at the current island     |
| `M`               | Open the sea chart                         |
| `Esc`             | Close dialogue → close panel → leave world |
| Touch joystick    | Move (coarse-pointer devices)              |
| Touch `E` button  | Interact / advance dialogue                |

---

## Project structure

```
src/
  app/
    config.ts          fixed 320×180 internal resolution
    gate.ts            lazy game load, overlay lifecycle, entry points
    viewport.ts        integer canvas scaling and letterboxing
  content/
    profile.ts         single source of truth for all six sections + four projects
    dialogue.ts        island, chest and ship dialogue
  game/
    createGame.ts      Phaser config (dynamic import target)
    travelRequest.ts   one-shot DOM → scene travel channel
    art/               palette, ASCII sprites, procedural textures
    input/             shared touch state
    scenes/            BootScene (textures/animations) + WorldScene (gameplay)
    world/             island specs, deterministic world generation
  ui/
    gameUi.ts          start screen, HUD, dialogue, journal, map, touch controls
    panels.ts          section/map HTML renderers
    staticPortfolio.ts readable portfolio generated from the same content
    styles/main.css    landing page + in-game visual system
  main.ts              static page first, then the gate
tests/                 viewport, world generation, content, sprites, travel channel
```

The game and the static page share `src/content/profile.ts`. Editing one project or one contact
link updates both.

---

## Editing the portfolio content

Everything recruiter-facing lives in **`src/content/profile.ts`**:

- `profile` — name, role, tagline, disclaimer.
- `sections` — the six sections (`origin`, `skills`, `projects`, `treasure`, `dream`,
  `contact`), each with its island name, guide, intro and typed content blocks.
- `projects` — **LazyLoop AI**, **ECHO Smart Attendance Planner**, **PHANTOM-TRACE** and
  **RoomHue Copilot**.

Project descriptions are intentionally marked as drafts. Replace them with real case-study copy.
Links, achievements and contact details are `null` / `PLACEHOLDER` on purpose:

- Add a real URL to a project's `links` array to turn its placeholder into a link.
- Replace the education, certification, hackathon and academic entries under `treasure`.
- Replace the email, GitHub, LinkedIn and résumé entries under `contact`.

Do not add invented statistics, awards, employers or URLs. The placeholder badges are there to
make missing proof obvious.

Dialogue and chest flavour text live in **`src/content/dialogue.ts`**. World layout (island
positions, radii, which islands have chests) lives in **`src/game/world/islands.ts`**.

---

## Assets and attribution

- All pixel art, the landing-page ship SVG, the moon, waves and UI ornamentation are original
  and generated in this repository.
- The project is a **fan-inspired original pirate adventure**. It is not affiliated with,
  endorsed by, or connected to _One Piece_ or its rights holders. This disclaimer appears on the
  landing page, in the start screen and in the footer.
- No official logos, character art, music or other copyrighted assets are used.

---

## Verification evidence

Run on the current workspace:

| Check               | Result                                                                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck` | Pass                                                                                                                                      |
| `npm run lint`      | Pass                                                                                                                                      |
| `npm test`          | **39 tests / 5 files passing**                                                                                                            |
| `npm run build`     | Pass — `dist/index.html` 13.21 kB, CSS 37.34 kB (8.28 kB gzip), entry 37.95 kB (13.21 kB gzip), Phaser chunk 1,224.37 kB (328.36 kB gzip) |

Browser checks performed against `http://localhost:5173/`:

- Landing page renders with no console errors.
- “Enter the world” opens the loading screen, then the start screen.
- “Set Sail” reveals the world, HUD, guide, hut, chest and camera follow.
- NPC dialogue advances and opens the matching portfolio panel.
- All six panels render; placeholders are visible where expected.
- The sea chart travels to all six islands and updates the HUD location.
- All three charted chests open and update `n / 3`.
- The Secret Cove is reachable, announces itself, and opens its own chest.
- `Esc` closes dialogue, then a panel, then the world.
- Direct entry from an island card opens the world on that island with the right panel.
- The 800 px-wide layout switches to the compact panel navigation.

---

## Deployment (AWS Amplify Hosting)

`amplify.yml` is committed and uses Node 22, `npm ci` and `npm run build`, publishing `dist/`.

1. Push the repository to GitHub (or connect Amplify to it).
2. AWS Console → **Amplify** → **New app → Host web app**.
3. Select the repository and branch.
4. Accept the build settings detected from `amplify.yml`.
5. Deploy.

**AWS authentication is required and has not been performed.** Nothing in this workspace holds
AWS credentials, and no Amplify app or live URL has been created. To finish deployment, the
repository owner must either connect the repo in the Amplify Console or provide an authenticated
AWS CLI profile and app ID. Do not claim a deployment until that step succeeds.

The site is a single-page app with no client-side router, so no SPA rewrite rule is required.
`dist/` and `node_modules/` are git-ignored; Amplify builds from source.

---

## Known limitations

- Project copy is a first draft; real links, achievements and contact details still need to be
  filled in.
- Touch controls are implemented and the layout is responsive, but they were exercised with
  synthetic pointer events rather than on a physical phone.
- The game uses a single deterministic overworld; there is no sailing mechanic or save system.
  Progress lasts for the current session.
- Lighthouse and Playwright end-to-end suites are not part of this milestone.

---

## Milestones

| #      | Milestone                                                           | Status            |
| ------ | ------------------------------------------------------------------- | ----------------- |
| **M0** | Foundation: toolchain, fixed-resolution canvas, static entry, tests | ✅ done           |
| **M1** | Playable world: six islands, tile collision, camera, interactions   | ✅ done           |
| **M2** | Dialogue, journal, sea chart, direct travel                         | ✅ done           |
| **M3** | Portfolio content, project cards, honest placeholders               | ✅ done           |
| **M4** | Touch controls, responsive layout, secret cove, polish              | ✅ done           |
| **M5** | AWS Amplify deployment                                              | ⏳ needs AWS auth |
