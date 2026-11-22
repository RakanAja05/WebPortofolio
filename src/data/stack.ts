export interface StackItem {
  name: string;
  usedIn?: string[];
}

export interface StackGroup {
  title: string;
  items: StackItem[];
}

export const stack: StackGroup[] = [
  {
    title: 'Backend',
    items: [
      { name: 'Laravel', usedIn: ['pad'] },
      { name: 'FastAPI', usedIn: [] },
      { name: 'REST API', usedIn: ['pad'] },
      { name: 'Authentication', usedIn: ['pad'] },
      { name: 'API Integration', usedIn: ['savelo'] },
    ],
  },
  {
    title: 'Database and Data',
    items: [
      { name: 'PostgreSQL', usedIn: [] },
      { name: 'MySQL', usedIn: ['pad'] },
      { name: 'SQL', usedIn: [] },
      { name: 'Prisma', usedIn: [] },
    ],
  },
  {
    title: 'Tools and Infrastructure',
    items: [
      { name: 'Docker', usedIn: [] },
      { name: 'Git', usedIn: [] },
      { name: 'Swagger', usedIn: [] },
      { name: 'Linux', usedIn: [] },
    ],
  },
  {
    title: 'Also',
    items: [
      { name: 'Python', usedIn: [] },
      { name: 'C++', usedIn: [] },
      { name: 'Java', usedIn: [] },
      { name: 'Flutter', usedIn: [] },
      { name: 'Vue', usedIn: ['pad'] },
    ],
  },
];
