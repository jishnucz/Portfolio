# Progress & decisions

Status as of 9 Dec 2026: **deployable.** The build, unit tests, e2e journeys and axe checks are all green. See `TEST_REPORT.md`.

## Done

### Recruiter portfolio
- **Sections:** Hero, About, Experience, Projects, Skills, Comet Code, Education + journey timeline, Research, Certifications, Contact and Résumé.
- **Hero:** shows "Explore the 3D World", "View Professional Portfolio" and "Résumé (PDF)".
- **Case studies:** each has its own URL (`/projects/<id>`). Sections cover problem, solution, results (from published result files), architecture, decisions, gallery, limitations and future work, plus Copy link and "See it in the 3D world".
- **Comet Code:** an interactive ERP ecosystem with 5 real flows taken from the demo recordings.

### 3D world (port of Bruno Simon's folio-2025)
Jishnu asked for "the exact game and exact car" of bruno-simon.com with his portfolio. Bruno published it as [folio-2025](https://github.com/brunosimon/folio-2025) under the MIT licence, so `game/` is that game, kept whole and credited, with Bruno's identity swapped for Jishnu's:

| Area | Now shows |
|---|---|
| Landing | "JISHNU M" physics letters (Bruno's I, S, N, U, M meshes, plus J and H extruded from Arial Bold; the original font is commercial and not in the repo) |
| Projects board | Slides are drawn on walnut planks with a cream paper frame to match the board's wood. TrueGlyph, CropCast, PlanCo, Yuri, College ERP with their real screenshots; role, place and stack from `content.js`; links to `/projects/<id>` |
| Lab | VitaGuide, LearnArena and the two published papers as title cards (the unpublished CropCast manuscript is not in the world; it stays on `/portfolio`) in the world's palette (no screenshots exist). Comet Code removed from the world at Jishnu's request. |
| Career | B.Tech, Synnefo internship, two papers, M.Tech, GE Aerospace internship, 2019–2026, dates from the CV. Three lanes with ground labels (Education, Work, Research); each entry is a dark groove with a glowing centre line from start to end date, and a stone with a two-line label (title, then place and dates). The year sign counts up as you drive down the track. |
| Social | 8 pedestals: Résumé (CV), IEEE paper, TrueGlyph on PyPI, mail, (empty), GitHub, LinkedIn, portfolio (JM → /portfolio) |
| TV island | "JISHNU M. / AI/ML ENGINEER"; opens the recruiter site (was Bruno's 2019 portfolio) |
| Credits | A neutral "Credits" panel (no personal names, at Jishnu's request): built on folio-2025 (MIT, links `/world/license.txt`), plus the open-source tools. The MIT notice itself must stay shipped. |

Also: Options → Car cycles jeep, old-school car and a 1965 Pontiac GTO (CC BY-NC-SA 4.0, credited in the world and the README). Email links open Gmail's compose window instead of the desktop mail app. The tab title is a fixed "Jishnu M. — AI/ML Engineer · 3D portfolio" (the game's animated 🚗🌳 title is gone). The loading text stays under the progress ring until the start prompt appears. The Options panel has plain labels and tooltips, and the dead Server row is gone. The Options preview picture is a shot of this world (it showed the original author's name).

Removed: Bruno's name, dog, the boy and cat figures, his social icons and links, projects, lab, career, old-portfolio screens, analytics tag, Discord modal, favicons and share image. Leaderboards and whispers need his server and are off. The first, hand-built world is kept in `archive/world-v1/` but is not shipped.

### Yuri
- Answers come from local BM25 retrieval over documents generated from `content.js`.
- It **refuses** below a score threshold, and shows how it found each answer.
- No LLM, no network calls and no keys. Input is sanitised and length-capped.

### SEO
- **Prerendered pages:** each project page gets its own HTML with title, description, canonical and OG tags. `/world/` is the game's own page (its own title and OG tags) and is listed in the sitemap.
- **Discovery files:** the build generates `sitemap.xml` and `llms.txt`.
- **Structured data:** Person JSON-LD, including `worksFor` Comet Code Innovations.

### Tests
- **Unit:** 22 (Yuri, plus the world's data).
- **Playwright:** 11 e2e tests covering the visitor journeys, the world booting without errors, the no-WebGL fallback, and axe at WCAG 2.2 AA.
- **Measured:** Lighthouse; the world checked visually on a real GPU.

## Verified-information sources

Every fact on the site traces to one of these:

1. **The résumé** in `public/` and the newer CV (Dec 2026). These cover education, grades, GE Aerospace and Synnefo internships, certifications and conference papers.
2. **Each project's public GitHub README.** This covers TrueGlyph (PyPI v0.2.1, benchmark figures), CropCast (result tables and the audit story), PlanCo (live URL, AGPL), Yuri, VitaGuide and LearnArena.
3. **IEEE Xplore record 11499583.** This gives the ICIIIT 2026 paper title.
4. **cometcode.in,** rendered 9 Dec 2026. This gives the services list. No clients or numbers are claimed.
5. **Jishnu's own College ERP demo recordings.** These provide the screens and flows. The data in them is fictional seed data, and the UI says so.

## Deliberate omissions

- **GE Aerospace:** no screenshots, internal names, data or algorithms. The site says only what the résumé says: he rebuilt the Deal Evaluation Tool's computation in Python, with the 10–30 min → 1–5 min runtime. A scope note states that he did not design engines. In the world, GE Aerospace appears only as a career line ("Data sci. intern, GE Aerospace 2026").
- **"ERP Builder"** (named in the brief) was not found in any repository, résumé or site, so it is not shown. The Comet Code ERP is presented as the **College ERP** project, the only ERP with evidence.
- **No testimonials, client logos, user counts or deployment claims** for Comet Code. None were verifiable.
- **CropCast** is shown as "manuscript for Climate Services", not "published".
- **VitaGuide** has a disclaimer: it is a screening prototype, not medical advice.

## Key design decisions

| Decision | Why |
|---|---|
| Recruiter page first, world on its own URL | A recruiter gets everything in under 3 s on mobile and never downloads the game. The world is a reward, not a gate. |
| One content file feeds the site, the world, Yuri, the prerender and llms.txt | They can never disagree, and updating means one edit plus `npm run game:content`. |
| Port Bruno's folio-2025 instead of improving the first world | Jishnu asked for that game and car exactly. It is MIT-licensed, so a credited port is allowed; rebuilding its physics, art and polish from scratch was not realistic. |
| Swap identity, keep the engine | Only data files, textures, `areas.glb` and a few marked lines change, so the port stays easy to compare with upstream. |
| Retrieval-only Yuri (BM25 + synonyms) | The brief says it "must not invent answers". An extractive retriever can't hallucinate, needs no server and no key, and costs nothing to run. The trade-off is answers that are less conversational. |

## Problems hit & fixes

- **Box colliders** were mirrored after site rotation, a sign error. The world transform now matches three.js `makeRotationY`.
- **"Tell me about CropCast"** fell below Yuri's threshold, because long documents get penalised by BM25 length normalisation. A title-term bonus fixed it, and a regression test now covers it.
- **The anemometer's wind vane** rotated the whole weather station. It now has its own group.
- **Mobile world:** the Yuri launcher covered panels and the enter prompt sat under the joystick. Both were found in screenshots and fixed.
- **Accessibility:** axe found three defects (card button names, `dl` structure, logo label). All three are fixed and now guarded by e2e tests.
- **Fonts:** Google Fonts was render-blocking. Loading it asynchronously took mobile Lighthouse from 87 to 93.
- **World port, `areas.glb`:** after editing with gltf-transform the world never loaded (Rapier "unreachable"). Interleaved vertex buffers were the cause; it is now written with `VertexLayout.SEPARATE`.
- **World port, career:** an unused stone showed a blank white label, because area frustum culling re-shows hidden objects. It is now removed from the scene.
- **World port, TV:** the screen was upside down when loading PNG instead of KTX. Fixed with `flipY = false`.
- **Downloaded cars:** of the files in Downloads, only `1965_pontiac_gto.glb` was usable (stated licence, 32k triangles). Its four wheels were one mesh, so `game/scripts/convert-gto.mjs` cuts out one wheel, centres it and rebuilds the body to the game's car layout. The GTO's part named "chassis" first hijacked the game's lookup of the root `chassis` node (only the underbody showed), so parts get a `gto_` prefix. Not used: `04dtwkw5.glb` (wheels baked into the body), `car.glb.glb` (1.95M triangles, no licence), the Lancer Evo zip (71 MB realistic model from a re-upload site, unclear rights) and `68-transportation-001.zip` (2015 .obj/.max pack, no licence).
- **GTO tyre through the bonnet / nose in the road:** the enlarged tyres (1.25×) didn't fit the arches, and the game raises a wheel up to 0.19 when the suspension compresses. On hard compression the chassis sinks to its collider, and the GTO body hung 0.46 below it (the jeep's hangs 0.11). Fix: true-size tyres, the GTO rides 0.34 lower, wheel rise capped at 0.05. Worst body dip below the road went from −0.45 to −0.10 (jeep −0.02).
- **Parked cars wobbling (all cars):** the vehicle controller integrated the suspension with ≤ 1/60 s while the world stepped with the frame delta (up to 1/30 s). On uneven frame rates the spring and gravity disagreed every frame, so a parked car bounced 5–15 cm, and its ride height changed with fps. Fix (`Physics.js`): equal substeps of ≤ 1/50 s, with the controller run inside each substep on the same dt; engine force and brake rescaled so driving feels the same as at 60 fps. Parked bounce with jittery 30–60 fps: 0.10 → 0.000. Steep slopes (time-machine spawn) still creep a few cm/s sideways, as in the original game.
- **GTO tyre under the road:** the old wheel cap (−0.501) sat above the GTO's real resting wheel height, so the drawn tyre was held 0.06–0.13 below the physics wheel. Now the physics wheel rests at the model's axle (`offset.y` 0.237) and the tyre may rise 0.18 into the arch (0.22 painted clearance) before it's held. Parked: tyre exactly on the road at any fps.
- **Race offline:** the circuit's leaderboard, the cookie counter and the altar counter talked to Bruno's WebSocket server, which isn't available. `api/world.js` (a Vercel function on Upstash Redis) now serves the same messages over HTTP, and `Server.js` polls it every 30 s (CDN-cached for 10 s). Whispers stay off. Tested with unit tests (validation, best-lap logic, 503 fallback) and in the browser against a mocked endpoint (online, insert, re-sort, offline fallback). Live use needs the Upstash database connected in Vercel.
- **Game-only dev server:** `npm --prefix game run dev` serves only `/world/`, so `/portfolio` showed Vite's base-URL error. It now redirects `/` to the world and explains other pages. Use `npm run dev` at the root for the full site.
- **Lag on integrated GPUs:** first-sight shader compiles caused 160–460 ms stalls when entering an area. Pipelines are now compiled in the background at start (`Rendering.prewarm()`). This first froze the canvas: `compileAsync` yields between work items and puts its own render target and MRT back each time, so frames rendered meanwhile drew into the wrong target ("Texture output … writable usage" validation errors). `render()` now resets both while prewarm runs. Integrated GPUs also start on Low at 75 % resolution, with an automatic step-down if driving stays slow.
- **Career area unreadable:** stretching stones to show durations distorted their labels. They now keep their size, and durations are drawn as separate grooves. The ground legends were upside down (canvas textures are stored flipped for billboards) and now read the right way.
- **GE runtime claim:** the hero said "30 minutes to 5". It now says "10–30 minutes to 1–5", matching the résumé's ranges.

## Benchmarks & honest comparison

The 3D world **is** bruno-simon.com's game (folio-2025), so on physics, art and playfulness it matches the reference exactly, because it is the reference. What this portfolio adds is a 30-second recruiter page, shareable case-study URLs, an axe-clean WCAG 2.2 AA site, and a grounded assistant. The cost: anyone who knows Bruno's site will recognise the world as his. The world's Credits panel and console name folio-2025 and link its MIT licence, the README credits the author, and the world doesn't claim otherwise.

## Creative directions considered

1. **A "neural network city".** Each project would be a node and the rover would travel along the edges. It was rejected because the theme is too abstract and says little about the person.
2. **A Kerala island at golden hour.** Built first (now in `archive/world-v1/`). Jishnu then asked for Bruno's actual game instead.
3. **A scroll-driven cinematic.** It was rejected because it is passive, the brief asked for exploration, and it is worse for revisits.
4. **Port folio-2025 (MIT).** **Chosen** at Jishnu's request.

## Limitations & next steps

1. **Make the world his own over time:** the world is recognisably Bruno's. New areas or models of Jishnu's own (for example a CropCast field or a TrueGlyph type case) would make it more personal.
2. **Vercel:** `site.url` is now `jishnu-portfolio-jishnuczs-projects.vercel.app`. Deployment Protection must be switched off in the Vercel project settings, or visitors get a Vercel login page. A custom domain would be better still.
3. **Weight:** a first visit downloads about 7 MB (was 10.4 MB) since the models are Draco-compressed at build time (`game/scripts/compress-models.mjs`, 4.8 → 1.2 MB). Textures are still PNG: KTX2 would need the KTX tools, which aren't installed here.
4. **Real-device testing:** profile on a mid-range Android phone and an iPhone.
5. **Screen readers:** walk through with NVDA and VoiceOver.
6. **Yuri:** optionally add a server-side LLM that may only rephrase retrieved passages, with rate limiting and keys in Vercel env vars. This is not needed for correctness.
7. **Social cards:** generate an OG image per project. Today every page shares `og-image.png`.
8. **Content:** add the CropCast paper link once Climate Services publishes it, and VitaGuide and LearnArena screenshots when available.
