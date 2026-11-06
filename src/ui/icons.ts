import {
  Anchor,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Compass,
  Cpu,
  createIcons,
  GitBranch,
  Lock,
  Mail,
  Map,
  Rocket,
  Rss,
  Ship,
  Sparkles,
  Trophy,
  X,
} from 'lucide';

const ICONS = {
  Anchor,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Compass,
  Cpu,
  GitBranch,
  Lock,
  Mail,
  Map,
  Rocket,
  Rss,
  Ship,
  Sparkles,
  Trophy,
  X,
};

export function refreshIcons(root: Element | DocumentFragment = document.body): void {
  createIcons({
    icons: ICONS,
    root,
    attrs: { 'stroke-width': '1.75', 'aria-hidden': 'true' },
  });
}
