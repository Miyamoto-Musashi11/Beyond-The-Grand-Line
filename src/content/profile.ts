/**
 * SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO CONTENT.
 *
 * Edit this file to update the site. Nothing here is invented silently:
 * anything unverified is marked `placeholder: true` and rendered with a
 * visible PLACEHOLDER badge in the UI.
 */

export type SectionId = 'origin' | 'skills' | 'projects' | 'treasure' | 'dream' | 'contact';

export type SectionIcon = 'compass' | 'cpu' | 'rocket' | 'trophy' | 'sparkles' | 'mail';

export interface ProjectLink {
  label: string;
  /** null renders as a clearly marked placeholder, never a fake URL. */
  href: string | null;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  links: ProjectLink[];
}

export interface ListItem {
  title: string;
  body: string;
  badge?: string;
  placeholder?: boolean;
}

export interface LinkItem {
  label: string;
  value: string;
  href?: string;
  placeholder?: boolean;
}

export type Block =
  | { kind: 'text'; title?: string; body: string }
  | { kind: 'chips'; title: string; items: string[] }
  | { kind: 'projects'; title?: string; note?: string; items: Project[] }
  | { kind: 'list'; title: string; items: ListItem[] }
  | { kind: 'links'; title: string; items: LinkItem[] };

export interface Section {
  id: SectionId;
  island: string;
  islandSubtitle: string;
  title: string;
  icon: SectionIcon;
  guide: string;
  intro: string;
  blocks: Block[];
}

export const profile = {
  name: 'Dhyey Patel',
  role: 'B.Tech Artificial Intelligence & Machine Learning Student',
  tagline: "A pirate's journey to greatness",
  summary:
    'I turn ideas into working software — especially interfaces that feel alive. This portfolio is one of them: a playable island world built from scratch with Phaser, TypeScript and a lot of care.',
  disclaimer:
    'An original pirate adventure inspired by the spirit of classic sea-faring manga. Not affiliated with, endorsed by, or connected to One Piece or its rights holders.',
} as const;

export const SECTION_ORDER: SectionId[] = [
  'origin',
  'skills',
  'projects',
  'treasure',
  'dream',
  'contact',
];

export const sections: Section[] = [
  {
    id: 'origin',
    island: 'ORIGIN ISLAND',
    islandSubtitle: 'Where the voyage begins',
    title: 'About Me',
    icon: 'compass',
    guide: 'Nia the Navigator',
    intro: 'Every voyage starts with a single, slightly reckless decision.',
    blocks: [
      {
        kind: 'text',
        title: 'The short version',
        body: "I'm Dhyey Patel, a B.Tech Artificial Intelligence and Machine Learning student. I like the seam between design and engineering: the place where an idea becomes a system, and a system becomes something people actually enjoy using. Most of what I build starts as a small experiment and grows until it is useful.",
      },
      {
        kind: 'list',
        title: 'Quick facts',
        items: [
          {
            title: 'Education',
            body: 'B.Tech Artificial Intelligence & Machine Learning',
            badge: 'Add your university',
            placeholder: true,
          },
          {
            title: 'Focus',
            body: 'Applied AI, front-end architecture, interactive experiences.',
          },
          {
            title: 'Currently',
            body: 'Building this playable portfolio and exploring AI-powered tools.',
          },
        ],
      },
      {
        kind: 'text',
        title: 'How I work',
        body: 'Start small. Ship something real. Then make it faster, clearer, and a little more fun. I write tests for the parts that are easy to get wrong, and I keep content separate from code so the work can grow without a rewrite.',
      },
    ],
  },
  {
    id: 'skills',
    island: 'SKILL ISLAND',
    islandSubtitle: 'The tools of the trade',
    title: 'Skills & Technologies',
    icon: 'cpu',
    guide: 'Kito the Engineer',
    intro: 'A ship is only as good as the hands that maintain it.',
    blocks: [
      {
        kind: 'text',
        body: 'A working set of tools I reach for. Edit this list in src/content/profile.ts so it always matches your real experience.',
      },
      {
        kind: 'chips',
        title: 'Languages',
        items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'SQL', 'HTML5', 'CSS3'],
      },
      {
        kind: 'chips',
        title: 'AI / Machine Learning',
        items: ['NumPy', 'pandas', 'scikit-learn', 'TensorFlow', 'PyTorch', 'Matplotlib'],
      },
      {
        kind: 'chips',
        title: 'Web & Interfaces',
        items: ['React', 'Vite', 'Phaser 3', 'Node.js', 'Responsive design', 'Accessibility'],
      },
      {
        kind: 'chips',
        title: 'Tools',
        items: ['Git', 'GitHub', 'VS Code', 'Jupyter', 'Linux', 'Figma'],
      },
    ],
  },
  {
    id: 'projects',
    island: 'PROJECT ISLAND',
    islandSubtitle: 'Ships I have built',
    title: 'Projects',
    icon: 'rocket',
    guide: 'Sora the Archivist',
    intro: 'Four ships, four different seas. Pick one and look around.',
    blocks: [
      {
        kind: 'projects',
        title: 'Selected projects',
        note: 'Descriptions are a starting draft. Replace them with your real project details in src/content/profile.ts.',
        items: [
          {
            id: 'lazyloop-ai',
            name: 'LazyLoop AI',
            tagline: 'An AI study loop that keeps revision moving.',
            description:
              'A study companion concept that turns notes into short, repeatable review loops. The goal is to remove the friction between "I should revise" and actually doing it.',
            highlights: [
              'Concept: spaced review loops generated from your own notes',
              'Focus: a calm, low-friction study workflow',
              'Explores LLM-assisted summaries and question generation',
            ],
            stack: ['TypeScript', 'Python', 'LLM APIs'],
            links: [
              { label: 'Source', href: null },
              { label: 'Live demo', href: null },
            ],
          },
          {
            id: 'echo',
            name: 'ECHO Smart Attendance Planner',
            tagline: 'Attendance planning without the last-minute panic.',
            description:
              'A planner that helps students see where their attendance stands and what it takes to stay on track, using their timetable and attendance records.',
            highlights: [
              'Timetable-aware planning and reminders',
              'Forecasts the attendance margin you have left',
              'Built around a simple, readable dashboard',
            ],
            stack: ['Python', 'React', 'SQLite'],
            links: [
              { label: 'Source', href: null },
              { label: 'Live demo', href: null },
            ],
          },
          {
            id: 'phantom-trace',
            name: 'PHANTOM-TRACE',
            tagline: 'Following a trail when the obvious clues are gone.',
            description:
              'An investigation-focused project exploring trace analysis and evidence mapping. It is about assembling small signals into a story that holds together.',
            highlights: [
              'Trace collection and relationship mapping',
              'A timeline-first view of an investigation',
              'Experiments with clear, defensible visualisations',
            ],
            stack: ['Python', 'Data visualisation'],
            links: [
              { label: 'Source', href: null },
              { label: 'Write-up', href: null },
            ],
          },
          {
            id: 'roomhue-copilot',
            name: 'RoomHue Copilot',
            tagline: 'Describe a mood. Light the room to match.',
            description:
              'A lighting copilot that turns a plain-language mood into a scene across smart lights, with sensible presets and room-aware adjustments.',
            highlights: [
              'Natural-language to lighting-scene translation',
              'Preset library with room-aware tuning',
              'Designed for quick, one-tap adjustments',
            ],
            stack: ['TypeScript', 'React', 'Smart-home APIs'],
            links: [
              { label: 'Source', href: null },
              { label: 'Live demo', href: null },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'treasure',
    island: 'TREASURE ISLAND',
    islandSubtitle: 'Proof of the journey',
    title: 'Achievements',
    icon: 'trophy',
    guide: 'Bram the Quartermaster',
    intro: 'Every chest on this island is waiting for its real story.',
    blocks: [
      {
        kind: 'text',
        body: 'This island is intentionally honest: the slots below are placeholders until you add real certificates, results and milestones in src/content/profile.ts.',
      },
      {
        kind: 'list',
        title: 'Certifications & courses',
        items: [
          {
            title: 'Add your certification',
            body: 'Provider, title, date and a verification link.',
            placeholder: true,
          },
          {
            title: 'Add your next course',
            body: 'Anything you completed or are currently working through.',
            placeholder: true,
          },
        ],
      },
      {
        kind: 'list',
        title: 'Hackathons & competitions',
        items: [
          {
            title: 'Add a hackathon result',
            body: 'Event name, project, placement or outcome.',
            placeholder: true,
          },
          {
            title: 'Add a competition',
            body: 'Contest, rank, and what you built or solved.',
            placeholder: true,
          },
        ],
      },
      {
        kind: 'list',
        title: 'Academic & community',
        items: [
          {
            title: 'Add an academic milestone',
            body: 'Scholarship, award, publication, or a grade you are proud of.',
            placeholder: true,
          },
        ],
      },
    ],
  },
  {
    id: 'dream',
    island: 'DREAM ISLAND',
    islandSubtitle: 'The horizon ahead',
    title: 'Goals & Interests',
    icon: 'sparkles',
    guide: 'Luma the Dreamer',
    intro: 'The map does not end at the edge of the paper.',
    blocks: [
      {
        kind: 'text',
        title: 'Where I am headed',
        body: 'I want to build AI products that feel human: useful without being noisy, clever without hiding how they work. Long term, that means working at the intersection of applied machine learning and interface design.',
      },
      {
        kind: 'list',
        title: 'What keeps me curious',
        items: [
          { title: 'Applied AI', body: 'Tools that remove real friction from everyday work.' },
          { title: 'Interactive software', body: 'Games and interfaces that reward exploration.' },
          { title: 'Design engineering', body: 'The craft of making complex systems feel simple.' },
          { title: 'Open source', body: 'Learning in public and leaving useful things behind.' },
        ],
      },
      {
        kind: 'text',
        title: 'Why a game?',
        body: 'A portfolio is usually a list. A world is a place. This project is an experiment in making a portfolio worth exploring, while keeping every section readable for someone who just wants the facts.',
      },
    ],
  },
  {
    id: 'contact',
    island: 'CONTACT PORT',
    islandSubtitle: 'Send a signal',
    title: 'Contact',
    icon: 'mail',
    guide: 'Rook the Harbormaster',
    intro: 'The dock is open. Bring a good problem.',
    blocks: [
      {
        kind: 'text',
        body: 'Replace every placeholder below with your real contact details in src/content/profile.ts. Nothing here is invented for you.',
      },
      {
        kind: 'links',
        title: 'Find me',
        items: [
          {
            label: 'Email',
            value: 'your.email@example.com',
            href: 'mailto:your.email@example.com',
            placeholder: true,
          },
          { label: 'GitHub', value: 'Add your GitHub URL', placeholder: true },
          { label: 'LinkedIn', value: 'Add your LinkedIn URL', placeholder: true },
          { label: 'Resume', value: 'Add a PDF link', placeholder: true },
        ],
      },
      {
        kind: 'text',
        title: 'Open to',
        body: 'Internships, collaborations, and interesting problems in AI, web engineering, and interactive experiences. Add your availability and preferred contact method here.',
      },
    ],
  },
];

const byId = new Map<SectionId, Section>(sections.map((section) => [section.id, section]));

export function getSection(id: SectionId): Section {
  const section = byId.get(id);
  if (!section) {
    throw new Error(`Unknown section: ${id}`);
  }
  return section;
}

export function isSectionId(value: string): value is SectionId {
  return byId.has(value as SectionId);
}

export const totalChests = 3;
