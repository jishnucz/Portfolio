# Test report — 9 Dec 2026 (after the folio-2025 port)

Run on Windows 11 with the locally installed Chrome. The e2e suite uses **SwiftShader** (CPU software WebGL). The world was checked visually on the real GPU (`--use-angle=d3d11 --enable-unsafe-webgpu`). Real phones are not tested yet.

## Summary

| Suite | Command | Result |
|---|---|---|
| Unit (Vitest) | `npm test` | **23 / 23 pass** (9 Dec 2026) |
| End-to-end + accessibility (Playwright) | `npm run build && npm run e2e` | **11 / 11 pass** |
| Lighthouse, home, mobile | `lighthouse http://localhost:4173/` | Before the port: Performance **93** · Accessibility **100** · Best practices **100** · SEO **100**. After the port: Accessibility, Best practices and SEO are still **100**. Performance re-runs were unusable (55–59, total blocking time swinging from 2.1 s to 8.2 s between identical runs, mostly "unattributable"), so treat them as machine load. The recruiter bundles are byte-for-byte the same size as before. |
| Lighthouse, home, desktop | `--preset=desktop` | **99** before the port (not re-run) |

## Unit tests (`tests/unit`)

### yuri.test.js

- **Routing:** 13 questions must route to the right document. For example, "GE Aerospace" goes to `ge-aerospace` and "Comet Code" goes to `venture`.
- **Refusals:** 4 questions must be refused: the capital of France, a PhD from MIT, gibberish, and his salary expectation.
- **Grounding:** answers must be verbatim content.
- **Sanitisation:** input sanitisation is tested.

### game-data.test.js (the 3D world's data)

- **Social:** exactly 8 links, one per pedestal, all real URLs, none of Bruno's.
- **Career:** every line fits the timeline, no two lines overlap in the same lane, and titles fit the 316×60 label texture.
- **Projects:** every project on the board is a real case study from `content.js`.

The first world's `physics.test.js` and `demos.test.js` moved to `archive/world-v1/tests/` with the code they test.

## End-to-end journeys (`tests/e2e/journeys.spec.js`)

| # | Visitor journey | What is asserted |
|---|---|---|
| 1 | Recruiter, 30 s (desktop **and** Pixel 7) | The H1 is visible, the résumé link is `/Jishnu_M_Resume.pdf` and it returns 200 `application/pdf`, the contact section and LinkedIn are visible, and the whole flow takes under 30 s. |
| 1b | Recruiter page weight | The home page never requests anything under `/world/`. |
| 2 | Shared project link | `/projects/trueglyph` opens the case study and sets the page title. Close goes to `/#projects`. |
| 2b | Card → Back | Clicking a card pushes `/projects/cropcast`, and browser Back closes the dialog. |
| 3 | Ask Yuri | "What did he do at GE Aerospace?" answers with the Deal Evaluation Tool. "What is his favourite food?" is refused. |
| 4 | Explore the world | `/` redirects to `/world/`, and the portfolio links to it. The world's title is Jishnu's, the Credits panel links `license.txt` and `/world/license.txt` serves the MIT licence, and resources and Rapier physics finish loading with no page errors (about 23 s under SwiftShader). |
| 5 | No WebGL | WebGL and WebGPU are both disabled. The world page shows links to the portfolio and résumé, and axe finds nothing. |
| A11y | axe, WCAG 2.0/2.1/2.2 A+AA | No violations on the portfolio page (`/portfolio`) or a case-study dialog. |
| A11y | Keyboard | The first Tab lands on the skip link. |

### Defects found and fixed

- **Project buttons** were all named "View Case Study", which fails WCAG 2.4.4 (link purpose). They now include the project name for screen readers.
- **About facts** used `<dt>`/`<dd>` outside a `<dl>`, failing the axe `dlitem` rule.
- **The navbar logo's** accessible name didn't match its visible text (axe `label-content-name-mismatch`).
- **World would not load after editing `areas.glb`:** Rapier trapped with "unreachable". gltf-transform writes interleaved vertex buffers by default, which the game's collider code reads wrongly. The file is now written with `VertexLayout.SEPARATE`. Journey 4 catches this.
- **Career area:** the unused sixth stone showed a blank white label, because area frustum culling turns `visible` back on. It is now removed from the scene.
- **TV screen** was upside down in PNG mode (`flipY`), and the social links opened the modal code path on every click (`else(link.modal)` in the original).

## World check on the real GPU (1280×800)

Screenshots of landing, projects, lab, career, social and the TV island after a production build: the "JISHNU M" letters, the projects board (TrueGlyph, CropCast, College ERP), lab cards, career lines from 2019, the CV, IEEE, PyPI and JM badges and the TV all render correctly. The console showed no errors, only Chrome's `powerPreference` notice on Windows.

## Smoothness (production build, 1280×800)

| GPU | Before | After |
|---|---|---|
| RTX 3050 (forced high-performance) | Stalls of 164–460 ms when entering an area | Worst frame 37 ms; driving 55–63 fps |
| AMD Radeon integrated (Chrome's default) | 8–15 fps | Areas 25–41 fps on auto quality. The first 15–20 s are rougher while pipelines compile in the background. |

The start-up race (canvas frozen on the intro ring, "Texture output … writable usage" errors) was run 3 times per GPU after the fix: 0 errors, and the world rendered every time. Background compile finished about 12 s after entering on the integrated GPU and about 5 s on the RTX. The Vehicle switch (Jeep → Old school → Jeep) ran with no errors.

**Links:** every external link answers 200, except IEEE Xplore (202) and LinkedIn (999). Both are anti-bot responses to scripts and open normally in a browser.

### Second round (9 Dec 2026, evening)

- Unit 23/23 and e2e 11/11 pass after the changes.
- Production build, start-up run twice on each GPU: 0 console errors, and the world renders.
- Car cycle Jeep → Old school → 1965 GTO → Jeep: 0 errors. With the GTO the chassis rests at the same height as with the jeep (1.088), wheels at −0.84, and the jeep's wheel settings come back after switching.
- The game-only dev server: `/` gives 302 to `/world/`, `/portfolio` gives the explanation page, `/world/` gives 200.
- Lab cards were regenerated; "ICICAEPHAM 2023" now fits its card.

## Bundle (production build)

| Chunk | Min | Gzip | Loaded by |
|---|---|---|---|
| `index` (app + recruiter page) | 296 KB | 90 KB | everyone |
| `motion` (framer-motion) | 130 KB | 43 KB | everyone |
| `CaseStudyModal` | 14 KB | 4 KB | on first case study |
| World JS (`/world/assets/index-*.js`) | 3.8 MB | 968 KB | `/world/` only |
| World total on disk (models, textures, about 19 MB of music) | 51 MB | | `/world/` only, streamed as needed |

## Lighthouse detail (home, mobile emulation, before the port)

FCP 0.8 s · LCP 2.2 s · TBT 260 ms · CLS 0.004.

Fixed during testing: the Google Fonts stylesheet was render-blocking, and loading it asynchronously took performance from 87 to 93 and FCP from 2.0 s to 0.8 s. `llms.txt` was also added.

## Not yet tested

- Real iOS Safari and Android Chrome on physical devices (touch feel, thermal FPS).
- Screen-reader walk-through with NVDA or VoiceOver. axe covers the markup rules but not the overall experience.
- Gamepad input and touch controls in the world (Bruno's code, not exercised in CI).
- World frame rate and memory over a long session. The first world's leak test does not apply to the port.
- Firefox and Safari engines. Playwright ran Chrome only, because the bundled browsers were not installed.
