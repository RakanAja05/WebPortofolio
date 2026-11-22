#!/usr/bin/env node

import { readFileSync } from 'fs';
import { join } from 'path';
import { glob } from 'glob';

const STRICT = process.env.STRICT === '1';
const projectRoot = process.cwd();

async function checkTodos() {
  const patterns = [
    'src/**/*.{astro,ts,tsx,md,mdx}',
    '!src/content/**/*.md', // Skip draft check, only check non-draft
  ];

  const files = await glob(patterns, { cwd: projectRoot });
  const todos = [];

  for (const file of files) {
    const fullPath = join(projectRoot, file);
    const content = readFileSync(fullPath, 'utf-8');
    
    // Check if file is draft
    if (content.includes('draft: true')) {
      continue;
    }

    const lines = content.split('\n');
    lines.forEach((line, index) => {
      if (line.includes('TODO(owner)')) {
        todos.push({
          file,
          line: index + 1,
          content: line.trim(),
        });
      }
    });
  }

  if (todos.length > 0) {
    console.log('\n⚠️  TODO(owner) items found in non-draft content:\n');
    todos.forEach(({ file, line, content }) => {
      console.log(`  ${file}:${line}`);
      console.log(`    ${content}\n`);
    });

    if (STRICT) {
      console.error('❌ TODO(owner) items must be resolved before publishing.');
      process.exit(1);
    } else {
      console.log('ℹ️  Run with STRICT=1 to make this a hard error.\n');
    }
  } else {
    console.log('✅ No TODO(owner) items in non-draft content.\n');
  }
}

checkTodos().catch((error) => {
  console.error('Error checking TODOs:', error);
  process.exit(1);
});
