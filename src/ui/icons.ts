import {
  Anchor,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Cpu,
  createIcons,
  Lock,
  Mail,
  Map,
  Rocket,
  Ship,
  Sparkles,
  Trophy,
  X,
} from 'lucide';

const ICONS = {
  Anchor,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Cpu,
  Lock,
  Mail,
  Map,
  Rocket,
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
