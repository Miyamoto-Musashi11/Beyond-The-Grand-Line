import type { SectionId } from './profile';

/** Short in-world lines spoken by each island guide before a panel opens. */
export const islandDialogues: Record<SectionId, string[]> = {
  origin: [
    'Ahoy! You must be the one who answered the call.',
    'This is where every voyage starts — including yours.',
    'Come. Let me show you the captain’s story.',
  ],
  skills: [
    'Careful on the deck. Everything here is load-bearing.',
    'These are the tools the crew actually uses.',
    'Have a look. Take what you need.',
  ],
  projects: [
    'Four ships, all built by hand.',
    'A couple are still in dry dock, but the hulls are sound.',
    'Which one do you want to inspect first?',
  ],
  treasure: [
    'This island keeps the proof, not the promises.',
    'The chests are yours to open.',
    'A verified certificate is worth more than a tall tale.',
  ],
  dream: ['The map ends here. The voyage does not.', 'Tell me what you are sailing toward.'],
  contact: ['The dock is open, and the tide is patient.', 'Leave a signal and we will find you.'],
};

export const chestMessages = [
  'The First Log — a page from the very first notebook.',
  'A Captain’s Coin — saved for the next big idea.',
  'A Star Chart — the route to what comes next.',
] as const;

export const shipLines = ['The ship is ready whenever you are.', 'Where to, captain?'] as const;
