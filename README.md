# Muhammad Rakan Hibrizi - Portfolio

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

ROLE
You are a senior front-end engineer joining an existing codebase in a fresh session. You have no prior context, so start by reading the code. Goal: make the homepage feel fuller and more alive through layout, atmosphere and tasteful motion, without hurting performance or accessibility.

PROJECT OVERVIEW (verify against the code)

- Owner: Muhammad Rakan Hibrizi, Software Engineering student at Universitas Gadjah Mada. On the site he is displayed as "Rakan Hibrizi"; do NOT change the displayed name or any copy. The site shows backend engineering ability to recruiters and senior engineers. English-first.
- Stack: Astro (7.x at the time of writing; check the official docs for current APIs instead of memory), TypeScript strict, MDX content collections with zod, plain CSS with design tokens as CSS custom properties, Fontsource fonts (Inter Variable, JetBrains Mono), static output, light/dark theme via data-theme on <html>.
- Development on Windows (Laragon, Node 24): use cross-platform commands.
- Design direction: editorial minimalism plus technical minimalism: typography-driven, one accent color, mono for labels and meta, restrained motion. No stock illustrations, no 3D, no animation libraries (no GSAP), no skill bars.
- Current homepage sections: hero (label, status pill "Open to internships", H1, intro, tags, CTAs, links, location), Selected Work (project cards), Stack, About, Contact. The global CSS already holds the design tokens and an earlier motion pass (hero fade-in, .reveal/.revealed, status pill pulse, card hover).

HOW TO START
Read package.json (real script names), BaseLayout, global.css, index.astro, ProjectCard.astro and the layout scripts. Print a short plan, then implement in the phases below, committing after each phase.

SCOPE
Homepage, layout, global styles and small scripts. Do not edit text content, case study MDX bodies or schemas. No new npm dependencies. Total added client JavaScript must stay tiny (observers, pointer handler, theme toggle).

OBSERVED PROBLEMS (fix them)
A. Emptiness

1. The hero is a single left column; the right half is empty.
2. About and Contact use class="container prose" on the same element, so .prose { max-width: 65ch } overrides .container: those sections are narrow, centered and misaligned with the others. Put .prose on an inner element instead.
3. Flat black background; section padding (6rem) is large compared with the short content.
   B. Motion feels weak and has bugs
4. .reveal is applied to whole <section> elements AND to the cards inside them, so sections move as one block and cards do not stagger. Travel (12px) and duration (400ms) are too subtle.
5. In the hero, the status pill is second in the DOM but has the last animation delay.
6. The status dot only blinks opacity 1 to 0.5.
7. `html:not(.first-paint) *` puts a transition on every element; its specificity overrides lower-specificity transitions (for example .tag and .theme-icon). The theme icon only rotates while :active.
8. Anchor links land under the sticky header (no scroll-margin-top).

PHASE 1 - Layout

- Hero: two-column grid from 960px (minmax(0,1.1fr) / minmax(0,0.9fr), generous gap, vertically centered); single column below. Left: existing content. Right: a "profile.json" card (see Phase 2).
- Fix the .container/.prose conflict. About: two columns from 900px (prose on the left, the Background / Achievements / Current interests blocks on the right as a bordered panel). Contact: bordered panel with the existing sentence set larger and the buttons beside it; stacked on mobile.
- Section headers: add a mono eyebrow before each H2, such as "01 / Work", "02 / Stack", "03 / About", "04 / Contact" (decoration only; keep the H2 text unchanged), plus a hairline under it.
- Reduce vertical section padding (about 4.5rem desktop, 3rem mobile). All sections share the same container edges.
- Add scroll-margin-top to anchored sections equal to the sticky header height, and html { scroll-behavior: smooth } only inside @media (prefers-reduced-motion: no-preference).

PHASE 2 - Atmosphere and the profile card

- Hero background (CSS only, static): a subtle dot grid with a radial mask that fades out, plus a very faint accent radial glow (at most about 8-10% accent). Use color-mix with tokens so it works in both themes. Hero gets position: relative and isolation: isolate; decorations go behind content with pointer-events: none.
- "profile.json" card: a <figure> with a header showing the filename "profile.json" (no fake window dots, no shell prompt), and a <pre><code> body using small token colors from the design tokens (keys in accent, strings in text, punctuation muted). Use ONLY facts already on the site, built from the same data/constants (display name, role "Software Engineering Student", school, location, focus areas, a few stack items, status "Open to internships"). No numbers, no new claims. Reveal it line by line with CSS only (animation-delay from a --line variable, about 90ms apart) and a blinking caret on the last line. Real selectable text with an aria-label; fully visible without JavaScript and under prefers-reduced-motion. On mobile it sits below the CTAs at a smaller size without horizontal overflow.

PHASE 3 - Motion upgrade
Rules: animate only transform and opacity (plus color, border-color, background-size and shadows on interactions); one-shot entrance animations; durations 150-700ms; easing cubic-bezier(0.22, 1, 0.36, 1); no layout shift; protect LCP (the H1 must never wait for JavaScript).

1. Reveal architecture: remove .reveal from <section> containers. Reveal individual blocks (section header, each card, stack groups, about blocks, the contact panel) with translateY(20-24px) and a stagger from an inline --i index (80ms steps, capped around 6). IntersectionObserver with threshold about 0.15 and rootMargin "0px 0px -8% 0px"; unobserve after reveal. Keep the .js guard so content is visible without JavaScript.
2. Hero: fix the order so each element's delay matches DOM order; slightly larger travel (16-20px). Add a one-time highlight sweep under "backend systems" in the H1 (wrap those words in a span, animate background-size from 0 to 100% after the intro).
3. Status dot: replace the blink with a ping ring (pseudo-element scale 1 to about 2.4 with opacity fading to 0, about 2s, infinite).
4. Project cards (hover-capable devices only, via @media (hover: hover) and (pointer: fine)): lift 4px, soft accent-tinted shadow, a cursor-following spotlight (radial-gradient driven by --mx/--my set from a small pointermove handler, kept behind the text with pointer-events: none), arrow slide. Keep the stretched-link accessibility pattern intact.
5. Header: add a blurred translucent background and stronger border once the page is scrolled (class toggled by an IntersectionObserver sentinel or a passive rAF scroll listener). Add scrollspy that highlights the nav link of the section in view (IntersectionObserver). Keep the animated underline on nav links.
6. Section hairlines: draw in (scaleX from 0, transform-origin left) when revealed.
7. Theme toggle: delete the `html:not(.first-paint) *` rule. Instead add a temporary class on <html> only while toggling (remove it after about 300ms) that enables color/background/border transitions. Rotate or swap the icon on click (not on :active), via a data attribute or class.
8. Optional, last, progressive enhancement only: CSS cross-document view transitions (@view-transition { navigation: auto; }) with a shared view-transition-name between each card title and the matching case study H1 (unique per slug). No JavaScript router. Disable it under prefers-reduced-motion. Skip this item if it causes flicker or conflicts with the reveal states, and say so in the report.
9. prefers-reduced-motion: no movement, no pulses, no typing or sweep; everything shows its final state instantly. Keep the existing global reduced-motion rule working.

PHASE 4 - QA

- Check at 360, 768, 1280 and 1440px: no horizontal overflow, consistent left edges across sections, tags wrap cleanly.
- Contrast at least 4.5:1 for text in both themes (muted text, the new eyebrows, the JSON card, nav links).
- Keyboard: focus-visible on cards, nav, buttons. JavaScript disabled: all content visible. Reduced motion: final states. CLS 0.
- Run the project's typecheck/lint/check scripts and a production build. Run Lighthouse (mobile) if Chrome is available, target at least 95 in every category; otherwise say "not measured".

RULES

- Never invent facts, metrics or claims. Do not change any text content.
- Report-only findings (do NOT fix, just list them in the report): the numeric claims in the hero intro (300+, 100+), the generic second About paragraph, example.com placeholders (canonical, og:url, og:image, JSON-LD), og:image pointing to an SVG (social platforms need a 1200x630 PNG or JPG), and <title> saying "Software Engineer" for a student.
- Git: branch feat/visual-polish, small Conventional Commits, one logical change per commit, no WIP commits, no force-push, no push.

DEFINITION OF DONE

- Hero fills both columns on desktop; About and Contact align with the other sections; the background has subtle structure.
- Entrance and interaction motion is clearly visible but restrained, staggered per element, and fully disabled under reduced motion.
- No horizontal overflow, no layout shift, build and checks pass, no new dependencies.

FINAL REPORT
Files changed per phase, anything skipped and why, measured contrast and Lighthouse values (or "not measured"), and the report-only findings list.
