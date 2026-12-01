# 🏴‍☠️ BEYOND THE GRAND LINE

<p align="center">
  <img src="docs/images/ship.webp" alt="Yonko Luffy enjoying the adventure aboard the Thousand Sunny" width="80%">
</p>

<h3 align="center">THE ADVENTURE BEGINS WHERE THE MAP ENDS.</h3>

<p align="center">
  A pixel-art pirate adventure and interactive developer portfolio.
</p>

<p align="center">
  <a href="https://miyamoto-musashi11.github.io/Beyond-The-Grand-Line/">
    🚀 PLAY LIVE DEMO
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Playable-success?style=for-the-badge">
  <img src="https://img.shields.io/badge/Engine-Phaser%203.90-blue?style=for-the-badge">
  <img src="https://img.shields.io/badge/Language-TypeScript-blue?style=for-the-badge">
  <img src="https://img.shields.io/badge/Tests-42%20Passing-success?style=for-the-badge">
</p>

---

## 🌊 THE WORLD AWAITS

What if exploring a developer's portfolio felt like setting sail on a pirate adventure?

**Beyond the Grand Line** transforms a traditional portfolio into an interactive pixel-art world. Explore six connected islands, meet their guides, discover hidden treasure and uncover the story behind each portfolio section.

And if you prefer the traditional experience, the entire portfolio is also available as a readable static webpage.

## ☠️ THE SPIRIT OF ADVENTURE

<p align="center">
  <img src="docs/images/luffy-thousand-sunny.jpg" alt="Yonko Luffy aboard the Thousand Sunny" width="50%">
</p>

<p align="center">
  <i>"I'm gonna be King of the Pirates!"</i>
</p>

## 🎮 GAMEPLAY

<p align="center">
  <img src="docs/images/gameplay.png" alt="Beyond the Grand Line Gameplay" width="100%">
</p>

Explore a connected archipelago, interact with characters, open treasure chests and discover hidden locations.

### 🗺️ Six Islands. Six Stories.

| Island | Portfolio Section |
|---|---|
| Origin Island | About Me & Education |
| Skills Island | Technical Skills |
| Projects Island | Featured Projects |
| Achievements Island | Certificates & Achievements |
| Dream Island | Future Goals |
| Contact Island | Get in Touch |

### ✨ Discoveries Along the Journey

- Six walkable islands connected by plank bridges.
- Original procedural pixel art generated at runtime.
- Playable captain with four-direction movement and animations.
- NPC interactions, dialogue and treasure chests.
- Hidden Secret Cove with a separate discovery notification.
- Journal and sea chart for direct island travel.
- Touch controls for coarse-pointer devices.
- Interactive portfolio panels and certificate gallery.
- Four original project illustrations.

## 🖥️ THE LANDING EXPERIENCE

<p align="center">
  <img src="docs/images/hero-section.png.png" alt="Main Landing Page" width="100%">
</p>

The experience is designed to work even without entering the game. Visitors can read the portfolio normally and choose to explore it interactively.

## 📸 MORE THAN A PORTFOLIO

<p align="center">
  <img src="docs/images/welcome-screen.png.png" alt="Welcome Screen" width="85%">
</p>

A pirate-themed welcome experience sets the stage before the adventure begins.

## 🕹️ CONTROLS

| Key | Action |
|---|---|
| `W` `A` `S` `D` | Move |
| Arrow Keys | Move |
| `E` | Interact / Advance dialogue |
| `Space` / `Enter` | Advance dialogue |
| `J` | Open journal |
| `M` | Open sea chart |
| `Esc` | Close dialogue / panel / exit world |
| Touch Joystick | Move on touch devices |
| Touch E Button | Interact |

## ⚙️ TECH STACK

| Technology | Purpose |
|---|---|
| TypeScript 6 | Application language |
| Phaser 3.90 | 2D game engine |
| Vite 8 | Bundler and development server |
| Lucide | UI icons |
| Vitest 5 | Unit testing |
| ESLint 10 | Code linting |
| Prettier 3 | Code formatting |
| GitHub Pages | Hosting and deployment |
| GitHub Actions | Automated deployment |

**Performance detail:** Phaser is dynamically imported. The landing page and static portfolio load first; the game engine is requested only when the visitor enters the world.

## 🚀 GETTING STARTED

Want to run the project locally?

### Prerequisites

- Node.js
- npm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Miyamoto-Musashi11/beyond-the-grand-line.git

# Navigate into the project
cd beyond-the-grand-line

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Available Commands

```bash
npm run dev        # Start development server
npm run typecheck  # TypeScript type checking
npm run lint       # Run ESLint
npm test           # Run test suite
npm run build      # Production build
npm run preview    # Preview production build
npm run format     # Format with Prettier
```

## 🧪 VERIFICATION

The current project verification records:

| Check | Result |
|---|---|
| TypeScript typecheck | ✅ Pass |
| ESLint | ✅ Pass |
| Vitest | ✅ 42 tests across 5 files |
| Production build | ✅ Pass |
| Landing page browser check | ✅ Pass |
| Six portfolio panels | ✅ Pass |
| Certificate gallery and lightbox | ✅ Pass |
| Secret Cove discovery | ✅ Pass |
| GitHub Pages deployment | ✅ Pass |

## 📁 PROJECT STRUCTURE

```text
src/
├── app/          # Application configuration and game loading
├── content/      # Portfolio content and dialogue
├── game/
│   ├── art/      # Procedural pixel art
│   ├── input/    # Touch input
│   ├── scenes/   # Phaser game scenes
│   └── world/    # Island and world generation
├── ui/           # Landing page, panels and game UI
└── main.ts       # Application entry point

public/
├── assets/
│   ├── certificates/
│   └── projects/

tests/            # Unit tests
docs/
└── images/       # README screenshots
```

## 🌐 DEPLOYMENT

The project is deployed using **GitHub Pages** and GitHub Actions.

Every push to the `main` branch triggers the deployment workflow:

1. Install dependencies.
2. Run the production build.
3. Upload the `dist/` artifact.
4. Deploy to GitHub Pages.

### 🔗 Explore the Live Project

<p align="center">
  <a href="https://miyamoto-musashi11.github.io/beyond-the-grand-line/">
    <strong>⚓ SET SAIL — PLAY NOW</strong>
  </a>
</p>

## 🏴‍☠️ PROJECT DISCLAIMER

This is an original fan-inspired pirate adventure project. It is not affiliated with, endorsed by, or connected to One Piece or its rights holders.

All pixel art, ship artwork, UI ornamentation and project illustrations are original assets generated within this repository.

## 👨‍💻 BUILT BY

**Dhyey Patel**

B.Tech Artificial Intelligence & Machine Learning Student

- GitHub: [@Miyamoto-Musashi11](https://github.com/Miyamoto-Musashi11)
- LinkedIn: [Connect with me](https://linkedin.com/in/dhyey-patel-2ab0b537b)
- DEV Community: [Read my posts](https://dev.to/miyamoto_musashi_11)

---

<p align="center">
  <strong>THE GRAND LINE IS WAITING.</strong>
  <br>
  ⚓ Thanks for exploring my world!
</p>
