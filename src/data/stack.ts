export interface StackItem {
  name: string;
  usedIn?: string[];
}

export interface StackGroup {
  slug: string;
  title: string;
  familiarOnly?: boolean;
  items: StackItem[];
}

export const stack: StackGroup[] = [
  {
    slug: 'backend',
    title: 'Backend',
    items: [
      { name: 'Laravel', usedIn: ['pad', 'savelo'] },
      { name: 'FastAPI', usedIn: ['iku-rag'] },
      { name: 'Python', usedIn: ['iku-rag'] },
    ],
  },
  {
    slug: 'database',
    title: 'Database & Data',
    items: [
      { name: 'PostgreSQL', usedIn: ['iku-rag'] },
      { name: 'MySQL', usedIn: ['pad', 'savelo'] },
      { name: 'SQL', usedIn: ['iku-rag', 'pad', 'savelo'] },
    ],
  },
  {
    slug: 'api',
    title: 'API & Integration',
    items: [
      { name: 'REST API', usedIn: ['iku-rag', 'pad', 'savelo'] },
      { name: 'Authentication', usedIn: ['pad'] },
      { name: 'Payment & Webhooks', usedIn: ['pad'] },
      { name: 'OpenAPI / Swagger YAML', usedIn: ['pad'] },
      { name: 'LLM & External API Integration', usedIn: ['iku-rag', 'savelo'] },
    ],
  },
  {
    slug: 'tools',
    title: 'Frontend & Tools',
    items: [
      { name: 'Next.js', usedIn: ['iku-rag'] },
      { name: 'Git', usedIn: ['iku-rag', 'pad', 'savelo', 'cleansweep'] },
    ],
  },
  {
    slug: 'familiar',
    title: 'Other / Familiar With',
    familiarOnly: true,
    items: [
      { name: 'Docker', usedIn: [] },
      { name: 'Prisma', usedIn: [] },
      { name: 'Linux', usedIn: [] },
      { name: 'Java', usedIn: [] },
      { name: 'C++', usedIn: [] },
      { name: 'Vue', usedIn: [] },
      { name: 'Flutter', usedIn: [] },
    ],
  },
];
