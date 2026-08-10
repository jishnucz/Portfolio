# Jishnu M — Developer Portfolio

A dark-first, single-page portfolio for **Jishnu M** — Software Engineer, AI & Data Science.

Built with React 18, Vite 6, Tailwind CSS v4, Framer Motion and Lucide icons.

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the production build locally
```

## Project structure

```
public/
  Jishnu_M_Resume.pdf     ← the file the "Download Resume" buttons serve
  og-image.png            ← 1200×630 link preview (generated, see below)
  favicon.svg, site.webmanifest, robots.txt, sitemap.xml
scripts/
  og-image.svg            ← source artwork for the link preview
  generate-og.mjs         ← renders the SVG to public/og-image.png
src/
  data/content.js         ← ALL site copy lives here
  hooks/index.js          ← scroll spy, focus trap, body lock, smooth scroll
  components/
    ui/                   ← Section, Reveal, Button, Tag, Icon registry
    diagrams/             ← StepFlow, ArchitectureDiagram
    Navbar, Hero, HeroGraph, About, Experience, Projects, ProjectCard,
    CaseStudyModal, Skills, Process, Education, Research, ResumeCTA,
    Contact, Footer
```

### Editing content

Everything a recruiter reads comes from [`src/data/content.js`](src/data/content.js) —
experience, projects, skills, education, research, certifications, contact
details. Components render from those objects, so adding a project means adding
an object, not writing markup.

Two conventions worth keeping:

- **Links only exist if they're real.** A project renders a "Code" or "Live demo"
  button only when you add a `repo` or `demo` field. No dead links.
- **Icons are referenced by name** (e.g. `icon: 'Database'`) and resolved through
  [`src/components/ui/Icon.jsx`](src/components/ui/Icon.jsx). Add the import there
  before using a new name, so tree-shaking keeps working.

### Updating the resume

Replace `public/Jishnu_M_Resume.pdf`. If you rename it, update `resumePath` and
`resumeFileName` in `src/data/content.js`.

### Regenerating the link preview image

Edit `scripts/og-image.svg`, then:

```bash
npm run og
```

---

## Deployment

Live at **https://jishnu-portfolio.vercel.app** · source at
**https://github.com/jishnucz/jishnu_portfolio**

Vercel builds from the repo on every push to `main`. Settings come from
[`vercel.json`](vercel.json): Vite preset, `npm run build`, output `dist`, plus
long-lived caching for fingerprinted assets and a few security headers.

```bash
git add -A
git commit -m "Update content"
git push          # Vercel redeploys automatically
```

### If you attach a custom domain

The absolute URLs in the metadata must match, or link previews break. Update the
domain in all three places:

1. `index.html` — `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`
   and the JSON-LD `url`
2. `public/robots.txt` — the `Sitemap:` line
3. `public/sitemap.xml` — the `<loc>`

---

## Design and accessibility notes

- **One accent colour** (amber `#e5a93c`) over a near-black slate palette; tokens
  are defined once in [`src/index.css`](src/index.css) under `@theme`.
- **Motion is centralised** in `ui/Reveal.jsx` and every animation is disabled
  under `prefers-reduced-motion: reduce`, including scroll behaviour.
- **Reveal thresholds are deliberately low** — a tall card on a phone can exceed
  the viewport, and a high `whileInView` ratio would leave it permanently invisible.
- Text colours clear WCAG AA on panel backgrounds; the case-study dialog traps
  focus, closes on Escape, and restores the previously focused element.
- Verified with no horizontal overflow from 320px to 1440px.

## Content policy

Every claim on the site is traceable to the resume in `public/`. There are no
invented metrics, repositories, demo URLs, paper titles, certificate IDs,
testimonials or user numbers. The one external link — the IEEE Xplore record on
the research card — was supplied directly by Jishnu; the paper title is not
reproduced, since the authoritative citation lives at that URL.
