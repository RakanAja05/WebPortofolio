import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';

/**
 * Get visible projects based on environment.
 * In dev: all projects (including drafts with badge).
 * In production: only non-draft projects.
 */
export async function getVisibleProjects() {
  const isDev = import.meta.env.DEV;
  const projects = await getCollection('projects');
  
  if (isDev) {
    return projects.sort((a, b) => a.data.order - b.data.order);
  }
  
  return projects
    .filter(({ data }) => !data.draft)
    .sort((a, b) => a.data.order - b.data.order);
}

/**
 * Get visible notes based on environment.
 * In dev: all notes (including drafts with badge).
 * In production: only non-draft notes.
 */
export async function getVisibleNotes() {
  const isDev = import.meta.env.DEV;
  const notes = await getCollection('notes');
  
  if (isDev) {
    return notes.sort((a, b) => 
      new Date(b.data.publishedAt).getTime() - new Date(a.data.publishedAt).getTime()
    );
  }
  
  return notes
    .filter(({ data }) => !data.draft)
    .sort((a, b) => 
      new Date(b.data.publishedAt).getTime() - new Date(a.data.publishedAt).getTime()
    );
}

/**
 * Check if a project is visible in the current environment.
 */
export function isProjectVisible(project: CollectionEntry<'projects'>) {
  const isDev = import.meta.env.DEV;
  return isDev || !project.data.draft;
}

/**
 * Check if a note is visible in the current environment.
 */
export function isNoteVisible(note: CollectionEntry<'notes'>) {
  const isDev = import.meta.env.DEV;
  return isDev || !note.data.draft;
}
