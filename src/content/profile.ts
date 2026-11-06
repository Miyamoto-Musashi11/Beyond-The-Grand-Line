/**
 * SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO CONTENT.
 *
 * Edit this file to update the site. Nothing here is invented silently:
 * anything unverified is marked `placeholder: true` and rendered with a
 * visible PLACEHOLDER badge in the UI.
 */

export type SectionId = 'origin' | 'skills' | 'projects' | 'treasure' | 'dream' | 'contact';

export type SectionIcon = 'compass' | 'cpu' | 'rocket' | 'trophy' | 'sparkles' | 'mail';

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  /** Local SVG illustration shown at the top of the project card. */
  art: string;
  artAlt: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  /** Date exactly as printed on the certificate. */
  date: string;
  /** Optional qualifier printed on the certificate, such as a percentile. */
  detail?: string;
  /** Public path to the original certificate image. */
  image: string;
  alt: string;
}

export interface EducationRecord {
  university: string;
  degree: string;
  branch: string;
  duration: string;
  currentYear: string;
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
  /** Lucide icon name rendered before the label. */
  icon?: string;
  placeholder?: boolean;
}

export type Block =
  | { kind: 'text'; title?: string; body: string }
  | { kind: 'chips'; title: string; items: string[] }
  | { kind: 'projects'; title?: string; note?: string; items: Project[] }
  | { kind: 'list'; title: string; items: ListItem[] }
  | { kind: 'links'; title: string; items: LinkItem[] }
  | { kind: 'education'; title: string; education: EducationRecord }
  | { kind: 'certificates'; title: string; note?: string; items: Certificate[] };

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

export const education: EducationRecord = {
  university: 'Parul University',
  degree: 'Bachelor of Technology (B.Tech)',
  branch: 'Artificial Intelligence and Machine Learning (AIML)',
  duration: '2025–2029',
  currentYear: 'Second Year',
};

/**
 * Verified certificates. The images are the originals supplied by the owner,
 * stored in public/assets/certificates. No verification URLs are implied.
 */
export const certificates: Certificate[] = [
  {
    id: 'hacktoberfest-2026',
    title: 'Hacktoberfest 2026 Completionist',
    issuer: 'Hacktoberfest',
    date: 'October 31, 2026',
    image: '/assets/certificates/hacktoberfest-2026-completionist.jpg',
    alt: 'Hacktoberfest 2026 Completionist certificate',
  },
  {
    id: 'gemini-educator',
    title: 'Gemini Certified Educator',
    issuer: 'Google for Education',
    date: 'Issued 01/11/2025 · valid through 31/10/2028',
    image: '/assets/certificates/gemini-certified-educator.jpg',
    alt: 'Gemini Certified Educator certificate from Google for Education',
  },
  {
    id: 'gemini-student',
    title: 'Gemini Certified Student (University)',
    issuer: 'Google for Education',
    date: 'Issued 15/12/2025 · valid through 15/12/2028',
    image: '/assets/certificates/gemini-certified-student.jpg',
    alt: 'Gemini Certified Student (University) certificate from Google for Education',
  },
  {
    id: 'it-specialist-html-css',
    title: 'IT Specialist: HTML and CSS',
    issuer: 'Certiport / Pearson',
    date: 'December 19, 2025',
    image: '/assets/certificates/certiport-html-css.jpg',
    alt: 'IT Specialist HTML and CSS certificate from Certiport',
  },
  {
    id: 'it-specialist-javascript',
    title: 'IT Specialist: JavaScript',
    issuer: 'Certiport / Pearson',
    date: 'August 8, 2026',
    image: '/assets/certificates/certiport-javascript.jpg',
    alt: 'IT Specialist JavaScript certificate from Certiport',
  },
  {
    id: 'naukri-young-turks-2026',
    title: 'Certificate of Merit — Naukri Campus Young Turks 2026',
    issuer: 'Naukri Campus',
    date: 'October 19, 2026',
    detail: '98.29 percentile',
    image: '/assets/certificates/naukri-young-turks-2026-merit.jpg',
    alt: 'Naukri Campus Young Turks 2026 Certificate of Merit',
  },
  {
    id: 'hp-life-ai-for-beginners',
    title: 'AI for Beginners',
    issuer: 'HP LIFE',
    date: '02/06/2026',
    image: '/assets/certificates/hp-life-ai-for-beginners.png',
    alt: 'HP LIFE AI for Beginners certificate',
  },
  {
    id: 'red-hat-rh134',
    title: 'Red Hat System Administration II (RH134 - RHA), Version 10',
    issuer: 'Red Hat',
    date: 'September 23, 2026',
    image: '/assets/certificates/red-hat-system-administration-ii.png',
    alt: 'Red Hat System Administration II RH134 certificate',
  },
  {
    id: 'red-hat-rh124',
    title: 'Red Hat System Administration I (RH124 - RHA), Version 10',
    issuer: 'Red Hat',
    date: 'September 23, 2026',
    image: '/assets/certificates/red-hat-system-administration-i.png',
    alt: 'Red Hat System Administration I RH124 certificate',
  },
];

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
            title: 'Focus',
            body: 'Applied AI, front-end architecture, interactive experiences.',
          },
          {
            title: 'Currently',
            body: 'Second-year B.Tech student, building this playable portfolio and exploring AI-powered tools.',
          },
        ],
      },
      {
        kind: 'education',
        title: 'Education',
        education,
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
        note: 'Each ship has its own original illustration. Descriptions can be edited in src/content/profile.ts.',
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
            art: '/assets/projects/lazyloop-ai.svg',
            artAlt: 'Glowing AI task nodes orbiting a planning core',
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
            art: '/assets/projects/echo-smart-attendance.svg',
            artAlt: 'Classroom silhouettes beside an attendance analytics dashboard',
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
            art: '/assets/projects/phantom-trace.svg',
            artAlt: 'Terminal window, neon fingerprint trace and evidence trail',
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
            art: '/assets/projects/roomhue-copilot.svg',
            artAlt: 'Warm living room with a colour palette and design assistant panel',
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
    intro: 'Proof, not promises. Every certificate on this island is the real one.',
    blocks: [
      {
        kind: 'text',
        body: 'Nine certificates, nine chests opened. Click any certificate to view the original at full size.',
      },
      {
        kind: 'certificates',
        title: 'Certificate gallery',
        note: 'Original certificate images, shown exactly as issued.',
        items: certificates,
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
        kind: 'links',
        title: 'Find me',
        items: [
          {
            label: 'Email',
            value: 'dhyeycloud1147@gmail.com',
            href: 'mailto:dhyeycloud1147@gmail.com',
            icon: 'mail',
          },
          {
            label: 'GitHub',
            value: 'https://github.com/Miyamoto-Musashi11',
            href: 'https://github.com/Miyamoto-Musashi11',
            icon: 'git-branch',
          },
          {
            label: 'LinkedIn',
            value: 'https://www.linkedin.com/in/dhyey-patel-2ab0b537b/',
            href: 'https://www.linkedin.com/in/dhyey-patel-2ab0b537b/',
            icon: 'briefcase',
          },
          {
            label: 'DEV',
            value: 'https://dev.to/miyamoto_musashi_11',
            href: 'https://dev.to/miyamoto_musashi_11',
            icon: 'rss',
          },
          {
            label: 'Credly',
            value: 'https://www.credly.com/users/dhyey-patel.e260f399',
            href: 'https://www.credly.com/users/dhyey-patel.e260f399/edit/badges/credly',
            icon: 'badge-check',
          },
        ],
      },
      {
        kind: 'text',
        title: 'Open to',
        body: 'Internships, collaborations, and interesting problems in AI, web engineering, and interactive experiences. Email is the fastest way to reach me.',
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
