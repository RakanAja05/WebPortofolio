import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(180, 'Summary must be 180 characters or less'),
    role: z.string(),
    team: z.string().optional(),
    duration: z.string(),
    status: z.enum(['live', 'archived', 'in-progress']),
    stack: z.array(z.string()),
    highlights: z.array(z.string()).max(4).optional().default([]),
    links: z.object({
      repo: z.string().url().optional(),
      demo: z.string().url().optional(),
      docs: z.string().url().optional(),
    }).optional(),
    cover: z.string().optional(),
    order: z.number(),
    draft: z.boolean().default(true),
    publishedAt: z.date().optional(),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()),
    publishedAt: z.date(),
    draft: z.boolean().default(true),
  }),
});

export const collections = {
  projects,
  notes,
};
