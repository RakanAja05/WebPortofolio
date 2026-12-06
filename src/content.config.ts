import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    eyebrow: z.string().optional(),
    timelineDate: z.string().optional(),
    summary: z.string().max(180, 'Summary must be 180 characters or less'),
    role: z.string(),
    team: z.string().optional(),
    duration: z.string(),
    status: z.string(),
    statusGroup: z.enum(['live', 'completed-api', 'prototype', 'in-development']),
    recognition: z.string().optional(),
    stack: z.array(z.string()),
    highlights: z.array(z.string()).max(4).optional().default([]),
    repos: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().url(),
        })
      )
      .min(1),
    links: z
      .object({
        repo: z.string().url().optional(),
        demo: z.string().url().optional(),
        docs: z.string().url().optional(),
      })
      .optional(),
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
