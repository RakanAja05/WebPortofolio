#!/usr/bin/env node

/**
 * Build assertion: verify production build has no routes for draft content.
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const distDir = 'dist';

if (!existsSync(distDir)) {
  console.error('❌ dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

// Read content config to get draft entries
const projectsDir = 'src/content/projects';
const notesDir = 'src/content/notes';

const draftSlugs = [];

// Check projects
if (existsSync(projectsDir)) {
  const projectFiles = readdirSync(projectsDir).filter((f) => f.endsWith('.md'));
  for (const file of projectFiles) {
    const content = readFileSync(join(projectsDir, file), 'utf-8');
    const draftMatch = content.match(/^draft:\s*(true|false)/m);
    if (draftMatch && draftMatch[1] === 'true') {
      const slug = file.replace('.md', '');
      draftSlugs.push({ type: 'project', slug, path: `/work/${slug}` });
    }
  }
}

// Check notes
if (existsSync(notesDir)) {
  const noteFiles = readdirSync(notesDir).filter((f) => f.endsWith('.md'));
  for (const file of noteFiles) {
    const content = readFileSync(join(notesDir, file), 'utf-8');
    const draftMatch = content.match(/^draft:\s*(true|false)/m);
    if (draftMatch && draftMatch[1] === 'true') {
      const slug = file.replace('.md', '');
      draftSlugs.push({ type: 'note', slug, path: `/notes/${slug}` });
    }
  }
}

console.log(`\n📋 Found ${draftSlugs.length} draft entries:`);
draftSlugs.forEach(({ type, slug }) => {
  console.log(`   - ${type}: ${slug}`);
});

// Check if draft routes exist in dist
let failed = false;
for (const { type, slug, path } of draftSlugs) {
  const htmlPath = join(distDir, path, 'index.html');
  if (existsSync(htmlPath)) {
    console.error(`\n❌ FAIL: Draft ${type} "${slug}" has a generated route at ${htmlPath}`);
    failed = true;
  }
}

if (failed) {
  console.error('\n❌ Production build contains draft routes. Fix getStaticPaths filtering.\n');
  process.exit(1);
}

console.log('\n✅ PASS: No draft routes in production build.\n');
process.exit(0);
