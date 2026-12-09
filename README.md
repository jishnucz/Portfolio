# Jishnu M. — Portfolio

Two ways into the same, verified content:

- **3D world** (`/` → `/world/`, the home page): built on the open-source [folio-2025](https://github.com/brunosimon/folio-2025) (MIT), its game and car, ported to show Jishnu's work. The projects board, lab, career timeline, social pedestals, landing letters and the CV in the menu are Jishnu's; the engine, art, physics and sound come from folio-2025 (licence shipped at `/world/license.txt`, linked from the in-world Credits panel).
- **Professional portfolio** (`/portfolio`): a fast, accessible single page for recruiters. It has the résumé, experience, case studies, skills, research and contact, all within 30 seconds.
- **Yuri**: a portfolio assistant on both. It answers only from the site's own content and refuses when it can't find an answer.

The recruiter site is React 18, Vite 6, Tailwind CSS v4 and Framer Motion. The world (`game/`) is its own Vite app: three.js WebGPU (WebGL 2 fallback) and Rapier physics. There is no backend, no API keys and no tracking (Bruno's analytics tag and server features are removed).

```bash
npm install && npm --prefix game ci --force
npm run dev       # one server: http://localhost:5173/ redirects to the 3D world (/world/), the portfolio is at /portfolio
npm test          # unit tests (Vitest)
npm run build     # site → dist/, Draco-compressed models + world → dist/world/, then prerendered pages
npm run e2e       # Playwright journeys + axe accessibility (needs a build; uses installed Chrome)
npm run preview   # serve dist/ on :4173
```

---

## What's where

```
src/
  data/content.js        ← THE single source of truth for every fact on the site
  components/            ← recruiter site (Hero, About, Experience, Projects, CaseStudyModal, Venture, …)
    demos/ErpEcosystem   ← interactive role graph for the College ERP
  assistant/             ← Yuri: knowledge.js (docs built from content), engine.js (BM25), YuriChat.jsx
game/                    ← the 3D world: Bruno Simon's folio-2025 (MIT, see game/license.md), ported
  sources/data/          ← Jishnu's content for the world, all derived from src/data/content.js
    portfolio.js         ← projects board + lab entries
    career.js            ← career timeline (only dates from the résumé)
    social.js            ← the 8 social pedestals (one left empty)
  sources/Game/          ← Bruno's engine (a few marked "Portfolio port" edits)
  static/                ← models, textures, sounds; areas/areas.glb has Jishnu's letters and badges
archive/world-v1/        ← the first, hand-built world (not built or tested; kept so it isn't lost)
scripts/
  game-content.mjs       ← content.js → the world's project slides, lab cards, career labels, TV screens (in the world's palette)
game/scripts/
  compress-models.mjs    ← static/**/*.glb → *-compressed.glb (Draco), run by the game build
  prerender.mjs          ← post-build: per-project HTML (title/OG/canonical), sitemap.xml, llms.txt
  optimize-media.mjs     ← source screenshots → public/media/*.webp
  generate-og.mjs        ← scripts/og-image.svg → public/og-image.png
tests/unit, tests/e2e    ← Vitest and Playwright
docs/                    ← PROGRESS.md, TEST_REPORT.md, screenshots/
```

### Architecture in one paragraph

The recruiter page is about 90 kB gzip main chunk plus a 43 kB motion chunk; it never loads the world. Case studies have real URLs (`/projects/<id>`) through `history.pushState`, and Back closes them.

The world is a separate build served from `/world/`. A first visit downloads about 7 MB (Draco models 1.2 MB, Rapier wasm 1.5 MB, JS 0.9 MB, sounds 1.9 MB) and reaches "click to start" in about 10 s on a desktop GPU. In dev, `npm run dev` runs the game's own Vite server in middleware mode inside the site's server. Its data files import `src/data/content.js`, so the world and the site can't disagree. What was changed from Bruno's original:
- **Removed:** his name letters, his dog, the boy and cat figures, his social links and icons (X, Bluesky, YouTube, Twitch, Discord), his projects, lab, career, old-portfolio TV, analytics, Discord modal, favicons and share image.
- **Added:** "JISHNU M" letters (his I, S, N, U, M meshes plus J and H generated in Arial Bold), CV / IEEE / PyPI / JM badges on the pedestals (the fifth pedestal is left empty), Jishnu's projects, lab, career, links and CV, a TV that opens the portfolio, a neutral Credits panel, a dark boot screen and a no-WebGL fallback page.
- **Removed for speed:** the PreRenderer (a cube-camera render that delayed "click to start" by 7–15 s) and `vite-plugin-restart` (its restarts on every static/ change crashed the dev server).
- **Smoothness:** shader pipelines are compiled in the background while the start screen shows (`Rendering.prewarm()`), so areas no longer stall the first time you drive into them. Integrated GPUs (Intel, AMD Radeon Graphics) start on Low quality at 75 % resolution, and if frames stay slow while driving, the game steps down by itself (Low → 75 % → 60 %). Choosing a quality in the menu turns that off.
- **Cars:** Options → Car cycles through the jeep, the old-school car (both Bruno's) and a 1965 Pontiac GTO ("1965 Pontiac GTO" by Ddiaz Design, CC BY-NC-SA 4.0). `game/scripts/convert-gto.mjs` converts the Sketchfab file into the game's car format (one wheel cloned four times; body under `chassis`; paint mesh `bodyPainted`). The GTO has true-size physics wheels and rides lower than the jeep (`KonamiCode.js`), so its low body stays level with the shared chassis collider. `visualTop` caps how far a wheel is drawn upward, so tyres stay inside the arches.
- `areas.glb` was edited with gltf-transform. Write it with `VertexLayout.SEPARATE`: the default interleaved layout makes Rapier trap ("unreachable") at load.

## Updating content

1. Edit `src/data/content.js`. Everything else is derived from it: the recruiter page, the world's data, Yuri's knowledge, the prerendered project pages, the sitemap and `llms.txt`. Then run `npm run game:content` to regenerate the world's images.
2. **New project:** add an object to `projects`. Give it an `id`, which becomes `/projects/<id>`, plus `shortName`, `description` and `links: [{ kind: 'repo' | 'live' | 'pypi' | 'docs' | 'paper', label, href }]`. Optional fields: `cover`, `gallery`, `results`, `architecture`, `decisions`, `limitations`, `future`. Projects with a cover or gallery go on the world's projects board; the rest become lab cards.
3. **Images:** put originals in `scripts/.media-src/` (gitignored), list them in `scripts/optimize-media.mjs`, and run `npm run media`.
4. **Résumé:** replace `public/Jishnu_M_Resume.pdf`. If you rename it, update `profile.resumePath`.
5. **Icons:** referenced by name, and must be registered in `src/components/ui/Icon.jsx`.
6. Run `npm test`. Yuri's routing tests will tell you if a new document is crowding out existing answers.

**Content rule:** every claim must be traceable to the résumé, a repository, a published paper or a live site. `docs/PROGRESS.md` lists the sources. GE Aerospace content is limited to what the résumé states. Comet Code is not shown in the world (lab, board signs, pedestals) at Jishnu's request; it stays on the portfolio page.

## Deployment (Vercel)

`vercel.json` sets the Vite preset, `npm run build` and the `dist` output, and installs both apps (`npm ci && npm --prefix game ci --force`). It also sets these behaviours:

- **Redirects:** `/` → `/world/` (the world is the home page) and `/world` → `/world/` (the game's asset paths are relative, so the URL needs the slash).
- **Portfolio:** `/portfolio` → the recruiter page.
- **Rewrites:** `/projects/:id` → `/projects/:id/index.html`, so shared links get the right preview card. An unknown project returns 404.
- **Headers:** long-cache for `/assets`, `/world/assets` and `/media`, plus nosniff, referrer policy, frame options and permissions policy.

Push to `main`, and Vercel rebuilds.

**Online features (race leaderboard, cookie and altar counters):** `api/world.js` is a Vercel function that the game calls at `/api/world` (set by `VITE_SERVER_URL` in `game/.env.production`). It stores data in Upstash Redis. To switch it on, once:

1. Vercel → the project → **Storage** → **Create Database** → **Upstash for Redis** (free plan) → connect it to this project. Vercel adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` variables.
2. Redeploy (Deployments → ⋯ → Redeploy, or push a commit).

Until then the function answers 503 and the game shows "Server currently offline": the race still works, but times aren't saved. The board keeps each player's best lap of the day (daily reset, top 10). Tags are three letters with a block list; laps under 10 s, out-of-order checkpoints, and more than 20 writes a minute per IP are refused. Times are still sent by the browser, so a determined cheater could post a fake one; the daily reset clears it.

**Environment variables:** only the two Upstash ones above, set by the integration. Never put them in the frontend.

**Site URL:** `site.url` is `https://jishnu-portfolio-jishnuczs-projects.vercel.app`, the project's stable Vercel address. (`jishnu-portfolio.vercel.app` belongs to someone else.)

**Visitors see a Vercel login page?** The project has Deployment Protection on. In Vercel → the project → Settings → Deployment Protection, turn **Vercel Authentication** off (or limit it to preview deployments). The site needs no login.

**Custom domain:** change `site.url` in `content.js` (used by prerender and the sitemap), the absolute URLs in `index.html`, and the `Sitemap:` line in `public/robots.txt`.

## Accessibility

- **Automated checks:** axe reports no violations at WCAG 2.2 AA on the portfolio page, a case study and the world's no-WebGL fallback. All three run in the e2e suite.
- **Keyboard:** there is a skip link, every control is focusable, and the dialogs trap focus and restore it on close. The world drives with keyboard, gamepad or touch (Bruno's controls).
- **The world is optional:** everything in it is also on the recruiter page.
- **Reduced motion:** the recruiter page honours `prefers-reduced-motion`. The world does not (it is Bruno's game), so it stays a separate, opt-in page.
- **No WebGL:** the world page shows links to the portfolio and résumé instead of a blank screen.

## Credits

- **1965 GTO:** ["1965 Pontiac GTO"](https://sketchfab.com/3d-models/1965-pontiac-gto-b70ebfcb415146c7b8442ea2877af7ad) by Ddiaz Design, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Resized, simplified and re-rigged for the game (`game/static/vehicle/gto.glb`, same licence). Non-commercial use only.
- **3D world:** [folio-2025](https://github.com/brunosimon/folio-2025) by [Bruno Simon](https://bruno-simon.com), MIT licence, © 2025 Bruno Simon (`game/license.md`). The engine, models, car, physics and sound design are his; the world's Credits panel links the licence. Music by Kounine (CC0).
- **Images:** all are Jishnu's own: figures and screenshots from his repositories, demo videos and paper.
- **Libraries:** [three.js](https://threejs.org) (MIT), [Rapier](https://rapier.rs) (Apache-2.0), React, Framer Motion, [Lucide](https://lucide.dev) icons (ISC), Tailwind CSS.
- **Fonts:** Inter and JetBrains Mono (OFL) via Google Fonts; the world uses Bruno's bundled fonts. The new J and H letters were extruded from Arial Bold.

## Known limitations

See `docs/PROGRESS.md` → *Limitations & next steps*. In short:
- The world is recognisably Bruno Simon's: anyone who knows his site will see it is his game, credited, with Jishnu's content.
- **Laptops with two GPUs:** Chrome uses the integrated GPU by default. For full speed, set Chrome to "High performance" in Windows Settings → System → Display → Graphics.
- It is heavy (about 51 MB, of which about 19 MB is music) and was only checked on a desktop GPU, not on real phones.
- Whispers (visitors' public messages) stay off: free text on a portfolio would need moderation.
- The in-world demos of the first world (neural playground, TrueGlyph lab, crop-decision game) are in `archive/world-v1/` and not shipped.
