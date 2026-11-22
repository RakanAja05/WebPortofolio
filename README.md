# Rakan Hibrizi - Portfolio

A fast, accessible, content-driven static portfolio website built with Astro, TypeScript, and MDX. The site showcases software engineering projects with detailed case studies, engineering notes, and technical background.

## Requirements

- Node.js 26.7.0 (see `.nvmrc`)
- npm 11.19.0 or compatible

## Run Locally

```bash
# Install dependencies
npm install

# Start development server (http://localhost:4321)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
rakan-portfolio/
├── public/                 # Static assets (favicon, robots.txt, OG image, resume.pdf)
├── src/
│   ├── components/         # Reusable Astro components
│   ├── content/            # Markdown content collections (notes, projects)
│   ├── data/stack.ts       # Technology stack with project links
│   ├── layouts/            # Page layouts with header/footer/theme toggle
│   ├── pages/              # Routes (file-based routing)
│   ├── styles/             # CSS tokens and global styles
│   └── content.config.ts   # Content collections schema with zod
├── scripts/check-todos.js  # Lists TODO(owner) items
├── .github/workflows/ci.yml # CI pipeline
└── package.json            # Dependencies and scripts
```

## Dependencies

- **astro** (7.4.13): Static site generator with content collections
- **@astrojs/mdx** (8.1.6): MDX support
- **@astrojs/sitemap** (3.7.6): Sitemap generation
- **@fontsource-variable/inter**: Self-hosted variable sans-serif
- **@fontsource/jetbrains-mono**: Self-hosted monospace
- **zod**: Content schema validation
- **typescript** (7.0.2): Type checking (TS 7 incompatible with astro check)
- **prettier**, **eslint**: Code quality (ESLint disabled due to TS 7)

## Adding Content

### Add a Project

1. Create `src/content/projects/project-slug.md`
2. Required frontmatter: title, summary, role, duration, status, stack, order, draft
3. Write case study with H2 sections: Problem, My Contribution, Architecture, Engineering Decisions
4. Set `draft: false` to publish

### Add a Note

1. Create `src/content/notes/note-slug.md`
2. Required frontmatter: title, summary, tags, publishedAt, draft
3. Set `draft: false` to publish

## Scripts

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run check` - Build verification
- `npm run check:todos` - List TODO(owner) items

## TODO(owner) Before Deploy

### Configuration
- [ ] Production URL in `astro.config.mjs` and `public/robots.txt`

### Homepage
- [ ] Hero: Concrete sentence about 1-2 real projects
- [ ] About: Second paragraph on engineering approach

### Contact (3 files to update)
- [ ] Email, GitHub, LinkedIn URLs in BaseLayout.astro, index.astro, PersonSchema.astro

### Files
- [ ] Add `public/resume.pdf`

### Projects
- [ ] Complete Savelo case study (backend, database, timeline, all TODO questions)
- [ ] Complete PAD case study (auth method, other tech, timeline, all TODO questions)

### Stack
- [ ] Review/confirm technology list in `src/data/stack.ts`

## Deployment

**Vercel**: Import repo, auto-detected settings, deploy
**Cloudflare Pages**: Build `npm run build`, output `dist/`
**Manual**: Upload `dist/` to static host

## Known Issues

1. TypeScript 7.0 breaks `astro check` and `typescript-eslint` - removed from check script
2. Lighthouse not measured (no Chromium binary)

## Versions

- Node.js: 26.7.0
- Astro: 7.4.13
- TypeScript: 7.0.2
