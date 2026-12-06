export type SkillCategory = 'backend' | 'databases' | 'ai' | 'tools';

export interface SkillGroupMeta {
  id: SkillCategory;
  label: string;
}

export interface SkillCardItem {
  id: string;
  name: string;
  category: SkillCategory;
  usedIn: string[];
  /** Minimalist monochrome 24x24 SVG body (strokes/paths on currentColor) */
  svg: string;
}

export const skillGroups: SkillGroupMeta[] = [
  { id: 'backend', label: 'Backend & APIs' },
  { id: 'databases', label: 'Databases' },
  { id: 'ai', label: 'AI & Integrations' },
  { id: 'tools', label: 'Web, Contracts & Tooling' },
];

export const coreSkills: SkillCardItem[] = [
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'backend',
    usedIn: ['e-ujian-unib', 'pad', 'savelo'],
    svg: '<path d="M4 7.5 8.5 5 13 7.5v5L8.5 15 4 12.5v-5Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M13 12.5 17.5 10 21 12v4.5L16.5 19 12 16.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M8.5 15v4L12 16.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    category: 'backend',
    usedIn: ['iku-rag'],
    svg: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M13 6.5 8.5 13h4l-1.5 4.5L15.5 11h-4l1.5-4.5Z" fill="currentColor"/>',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'backend',
    usedIn: ['iku-rag'],
    svg: '<path d="M12 4c-3.2 0-3 1.4-3 2.8V9h6v1H7.2C5.4 10 4 11.2 4 13.8c0 2.5 1.2 3.7 3 3.7h1.6v-2c0-1.5 1.2-2.7 2.8-2.7h4.2c1.4 0 2.4-1 2.4-2.4V6.8C18 5.2 16.8 4 12 4Z" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M12 20c3.2 0 3-1.4 3-2.8V15H9v-1h7.8c1.8 0 3.2-1.2 3.2-3.8 0-2.5-1.2-3.7-3-3.7h-1.6v2c0 1.5-1.2 2.7-2.8 2.7H8.4C7 11.2 6 12.2 6 13.6v3.6C6 18.8 7.2 20 12 20Z" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'databases',
    usedIn: ['e-ujian-unib', 'iku-rag'],
    svg: '<ellipse cx="12" cy="6.5" rx="7" ry="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M5 6.5v11c0 1.66 3.13 3 7 3s7-1.34 7-3v-11" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  },
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'databases',
    usedIn: ['pad', 'savelo'],
    svg: '<rect x="4" y="5" width="16" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M4 10h16M10 10v9" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="7" cy="7.5" r="0.9" fill="currentColor"/>',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'databases',
    usedIn: ['e-ujian-unib', 'iku-rag', 'pad', 'savelo'],
    svg: '<path d="M4 8h16M4 12h10M4 16h13" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="18.5" cy="15.5" r="2.5" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  },
  {
    id: 'rest-api',
    name: 'REST API',
    category: 'backend',
    usedIn: ['iku-rag', 'pad', 'savelo'],
    svg: '<path d="M7 8 3.5 12 7 16M17 8l3.5 4L17 16M13.5 6l-3 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  {
    id: 'openapi',
    name: 'OpenAPI',
    category: 'tools',
    usedIn: ['pad'],
    svg: '<path d="M9 6.5C7 6.5 6 7.5 6 9v1.5c0 1-.8 1.5-1.5 1.5.7 0 1.5.5 1.5 1.5V15c0 1.5 1 2.5 3 2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M15 6.5c2 0 3 1 3 2.5v1.5c0 1 .8 1.5 1.5 1.5-.7 0-1.5.5-1.5 1.5V15c0 1.5-1 2.5-3 2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  },
  {
    id: 'sanctum',
    name: 'Sanctum',
    category: 'backend',
    usedIn: ['pad'],
    svg: '<path d="M12 3.5 5.5 6.5v5.2c0 4.2 2.8 7.5 6.5 8.8 3.7-1.3 6.5-4.6 6.5-8.8V6.5L12 3.5Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="m9.5 12 1.8 1.8 3.4-3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  {
    id: 'xendit',
    name: 'Xendit',
    category: 'ai',
    usedIn: ['pad'],
    svg: '<rect x="3.5" y="6" width="17" height="12" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M3.5 10h17M7 14.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'tools',
    usedIn: ['iku-rag'],
    svg: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M9 15.5v-7l7.5 9.5M15 8.5v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  {
    id: 'gemini',
    name: 'Gemini AI',
    category: 'ai',
    usedIn: ['savelo'],
    svg: '<path d="M12 3.5c.8 4.4 4.1 7.7 8.5 8.5-4.4.8-7.7 4.1-8.5 8.5-.8-4.4-4.1-7.7-8.5-8.5 4.4-.8 7.7-4.1 8.5-8.5Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
  },
  {
    id: 'git',
    name: 'Git',
    category: 'tools',
    usedIn: ['e-ujian-unib', 'iku-rag', 'pad', 'savelo', 'cleansweep'],
    svg: '<circle cx="7" cy="6" r="2" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="7" cy="18" r="2" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="17" cy="9" r="2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M7 8v8M9 17c4 0 8-2 8-6" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  },
];

export const familiarSkills: string[] = [
  'Docker',
  'Prisma',
  'Linux',
  'Java',
  'C++',
  'Vue',
  'Flutter',
];
