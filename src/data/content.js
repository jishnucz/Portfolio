/**
 * Single source of truth for every piece of copy on the site — the recruiter
 * portfolio, the 3D world's district panels and Yuri's knowledge base all read
 * from here. Add a project / role / paper by adding an object.
 *
 * CONTENT RULE: every claim is traceable to one of
 *   - the resume in public/ (and the newer NIIT CV, Dec 2026)
 *   - the public README of the project's own GitHub repository
 *   - cometcode.in (rendered 9 Dec 2026)
 *   - Jishnu's own College ERP demo recordings (fictional seeded data)
 * No invented metrics, clients, testimonials, certificates or employers. Where
 * a link does not exist, the field is absent and the UI renders no button.
 */

export const site = {
  url: 'https://jishnu-portfolio-jishnuczs-projects.vercel.app',
};

export const profile = {
  name: 'Jishnu M',
  firstName: 'Jishnu',
  title: 'AI/ML Engineer · Software Developer · Technology Builder',
  headline: 'Building intelligent systems. Engineering meaningful solutions.',
  tagline:
    'M.Tech CSE graduate who ships working software end to end: calibrated forecasting for farmers, a multilingual PDF-text checker on PyPI, a rule-checked house planner, and a Python engine that cut GE Aerospace report runs from 10–30 minutes to 1–5.',
  location: 'Kerala, India',
  email: 'jishnum2017123@gmail.com',
  // Opens Gmail's compose window in the browser (mailto: opens the desktop Outlook app on Windows)
  emailHref: 'https://mail.google.com/mail/?view=cm&fs=1&to=jishnum2017123%40gmail.com',
  phone: '+91 70257 05447',
  phoneHref: '+917025705447',
  github: 'https://github.com/jishnucz',
  githubHandle: 'github.com/jishnucz',
  linkedin: 'https://www.linkedin.com/in/jishnu-m-b679082b0',
  linkedinHandle: 'linkedin.com/in/jishnu-m-b679082b0',
  resumePath: '/Jishnu_M_Resume.pdf',
  resumeFileName: 'Jishnu_M_Resume.pdf',
};

/** Nodes for the hero's abstract system graph. */
export const heroGraph = [
  { id: 'python', label: 'Python', x: 16, y: 22 },
  { id: 'ai', label: 'AI / ML', x: 50, y: 12 },
  { id: 'data', label: 'Data', x: 84, y: 26 },
  { id: 'backend', label: 'Backend', x: 22, y: 62 },
  { id: 'frontend', label: 'Frontend', x: 56, y: 52 },
  { id: 'apps', label: 'Applications', x: 82, y: 78 },
];

export const heroGraphEdges = [
  ['python', 'ai'],
  ['ai', 'data'],
  ['python', 'backend'],
  ['data', 'frontend'],
  ['ai', 'frontend'],
  ['backend', 'frontend'],
  ['frontend', 'apps'],
  ['backend', 'apps'],
  ['data', 'apps'],
];

export const about = {
  paragraphs: [
    "I'm a Computer Science engineer who works across the whole arc of a product — the data and the model, the API, and the interface a person actually uses — and I care most about whether the result can be trusted.",
    'At GE Aerospace I spent seven months as a Data Science Intern rebuilding a financial deal-evaluation desktop tool, replacing Excel-embedded formulas with a Python computation engine. Before that I spent seven months at Synnefo Solutions shipping production MERN modules.',
    'My own projects lean the same way: CropCast verifies its forecasts against weather stations before it gives farmers a go/wait call, TrueGlyph tells a RAG pipeline which PDF pages it can trust, and PlanCo names the building rule behind every check. I hold an M.Tech in CSE from Amrita Vishwa Vidyapeetham and co-founded Comet Code Innovations.',
  ],
  facts: [
    { label: 'Focus', value: 'AI/ML · Forecasting · Full-Stack' },
    { label: 'Education', value: 'M.Tech CSE, Amrita (8.2 CGPA)' },
    { label: 'Experience', value: 'GE Aerospace · Synnefo' },
    { label: 'Based in', value: 'Kerala, India' },
  ],
  builds: [
    {
      id: 'ai',
      title: 'Forecasting & Machine Learning',
      icon: 'BrainCircuit',
      summary: 'Probabilistic models that are verified against real observations, not just a validation split.',
      detail:
        'CropCast compares EMOS, LightGBM, a quantile neural network and a Transformer on 81,214 forecast–observation pairs with blocked cross-validation and a clean hold-out — and serves the simple model because it verified best.',
      tags: ['EMOS', 'LightGBM', 'Transformers', 'Verification'],
    },
    {
      id: 'agents',
      title: 'LLM, RAG & Agent Tooling',
      icon: 'Workflow',
      summary: 'Infrastructure that keeps language models honest about their inputs.',
      detail:
        'TrueGlyph ships an MCP server, LangChain and LlamaIndex loaders that drop untrusted PDF pages; PlanCo and CropCast route every LLM output through a deterministic engine or verified tools before a user sees it.',
      tags: ['MCP', 'RAG', 'LangChain', 'LlamaIndex'],
    },
    {
      id: 'fullstack',
      title: 'Full-Stack Applications',
      icon: 'Layers',
      summary: 'From schema to interface — FastAPI + React, MERN, Next.js, Electron.',
      detail:
        'PlanCo (FastAPI, React/TypeScript, three.js), CropCast (FastAPI + React in four languages), a Next.js College ERP with ten role portals, and production MERN work at Synnefo.',
      tags: ['FastAPI', 'React', 'TypeScript', 'Node.js'],
    },
    {
      id: 'data',
      title: 'Data-Driven Systems',
      icon: 'Database',
      summary: 'Turning spreadsheets and raw feeds into automated, auditable computation.',
      detail:
        'Replaced Excel-embedded financial formulas with a Python engine at GE Aerospace; built CropCast’s append-only verification database and SHA-256-gated model registry.',
      tags: ['Pandas', 'NumPy', 'SQLite', 'Reproducibility'],
    },
  ],
};

export const experience = [
  {
    id: 'ge-aerospace',
    company: 'GE Aerospace',
    role: 'Data Science Intern',
    location: 'Bangalore, India',
    period: 'Jan 2026 – Jul 2026',
    start: '2026-01',
    featured: true,
    summary:
      "Rebuilt GE Aerospace's Deal Evaluation Tool (DET) — a React/Electron desktop application that replaced Excel-embedded formulas with a Python computation engine, primarily supporting the GEnx and GE90 engine programs' financial deal evaluation.",
    metric: {
      value: '90%',
      label: 'Faster report generation',
      detail: '10–30 minutes → 1–5 minutes per scenario',
    },
    highlights: [
      'Cut financial report generation time by up to 90% (10–30 minutes down to 1–5 minutes per scenario) by rebuilding the Deal Evaluation Tool, replacing Excel-embedded formulas originally from the Smart Price application with a Python computation engine.',
      'Reimplemented complex Excel-based financial logic in Python, processing pricing/purchase record (PNR) files, inflation escalation sheets, cost-adjustment (MCE adder) sheets and control sheets into automated Current Year (CY) and Prior Year (PY) income statement sheets.',
      'Automated summary financials and scenario-variance (CA) sheet generation, enabling finance stakeholders to run multiple input scenarios and compare them against Smart Price blocker files to flag variances.',
    ],
    capabilities: [
      { label: 'Python computation engine', icon: 'Cpu' },
      { label: 'React', icon: 'Component' },
      { label: 'Electron', icon: 'MonitorSmartphone' },
      { label: 'Financial data processing', icon: 'Calculator' },
      { label: 'PNR files', icon: 'FileSpreadsheet' },
      { label: 'Inflation escalation sheets', icon: 'TrendingUp' },
      { label: 'Cost-adjustment / MCE adder sheets', icon: 'SlidersHorizontal' },
      { label: 'Control sheets', icon: 'ClipboardList' },
      { label: 'Automated CY & PY income statements', icon: 'FileCheck2' },
      { label: 'Scenario variance generation', icon: 'GitCompareArrows' },
      { label: 'Reconciliation against reference files', icon: 'ScanSearch' },
    ],
    stack: ['Python', 'Pandas', 'React', 'Electron', 'Financial Modelling'],
    // What the scope was NOT — stated so the 3D hangar can't be misread.
    scopeNote:
      'The role was data-science and software work on financial deal evaluation. It did not involve engine design or aerospace engineering. No company data, screenshots or internal logic are shown on this site; the workflow demo uses synthetic numbers.',
  },
  {
    id: 'synnefo',
    company: 'Synnefo Solutions',
    role: 'Full Stack Development Intern',
    location: 'Ernakulam, India',
    period: 'Aug 2023 – Feb 2024',
    start: '2023-08',
    featured: false,
    summary:
      'Worked on multiple production projects across the full stack, building client-facing modules aligned to sprint requirements.',
    highlights: [
      'Built client-facing modules across the full stack using React.js, Node.js, Express.js and MongoDB, aligned to sprint requirements on multiple production projects.',
      'Designed and developed REST API endpoints — defining request/response contracts, handling edge cases and structuring routes for maintainability across multiple projects.',
      'Optimized MongoDB schemas for production collections, modeling relationships and reducing data redundancy.',
      'Built and maintained Postman collections and API testing sheets, and performed manual testing across UI and API layers to catch and resolve defects before client delivery.',
    ],
    capabilities: [
      { label: 'React.js', icon: 'Component' },
      { label: 'Node.js', icon: 'Hexagon' },
      { label: 'Express.js', icon: 'Route' },
      { label: 'MongoDB', icon: 'Database' },
      { label: 'REST APIs', icon: 'Webhook' },
      { label: 'Postman', icon: 'Send' },
      { label: 'API testing', icon: 'TestTube2' },
      { label: 'Database schema optimization', icon: 'Network' },
      { label: 'Manual UI/API testing', icon: 'MousePointerClick' },
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Postman'],
  },
];

/**
 * Projects, best first. Each is a full case study. Fields the UI understands:
 * links[], cover, gallery[], overview, problem, solution, architecture[],
 * decisions[], challenges[], results[], features[], limitations[], future[],
 * status, disclaimer — plus the older visual fields (pipeline, flow, roles).
 */
export const projects = [
  {
    id: 'trueglyph',
    name: 'TrueGlyph — Trustworthy multilingual PDF text',
    shortName: 'TrueGlyph',
    badge: 'Document AI · RAG infrastructure · Open source',
    period: '2026',
    status: 'Released on PyPI (v0.2.1) · MIT · CI on GitHub',
    district: 'trueglyph',
    description:
      'A Python library, CLI and MCP server that checks multilingual PDF text before it is indexed, searched or quoted — with a per-page trust rating, the issues found and the repairs made.',
    technologies: ['Python', 'PyMuPDF', 'Tesseract OCR', 'MCP', 'LangChain', 'LlamaIndex', 'Unicode'],
    links: [
      { kind: 'repo', label: 'GitHub', href: 'https://github.com/jishnucz/TrueGlyph' },
      { kind: 'pypi', label: 'PyPI', href: 'https://pypi.org/project/trueglyph/' },
      { kind: 'docs', label: 'Releases', href: 'https://github.com/jishnucz/TrueGlyph/releases' },
    ],
    cover: { src: '/media/trueglyph-demo.webp', alt: 'TrueGlyph CLI demo: plain pypdf extraction marked BAD next to TrueGlyph’s repaired text marked OK for Hindi, Urdu, Thai and vertical Japanese' },
    overview:
      'PDF extractors can return damaged text without raising an error. TrueGlyph runs locally, tries repairs it can check, compares extractors, falls back to OCR when the text layer is unusable, and reports a trust level for every page.',
    problem:
      'A font mapping can turn Urdu into presentation-form glyph codes, break vertical Japanese into single characters, or drop Hindi vowel signs — and the extractor still returns “text”. A RAG pipeline then indexes and quotes garbage with full confidence.',
    motivation:
      'Came out of a search for an unmet need in the AI-agent ecosystem across 60+ candidate areas, confirmed by open docling issues and a Smart India Hackathon 2025 problem statement on bilingual English–Malayalam documents.',
    solution:
      'For each page: measure reference-free signs of damage (vowel sign before its consonant, Arabic presentation forms, one CJK character per line…), repair only what was detected and only when the result is a known word, compare extractors, OCR when needed, then report trust high / medium / low / none.',
    architecture: [
      { name: 'Detectors', detail: '~20 issue codes: lost_glyphs, visual_order_vowels, presentation_forms, reversed_rtl, cjk_fragmented, wrap_breaks, hyphen_breaks, ligatures…' },
      { name: 'Verified repairs', detail: 'Reorder, map, rejoin or split — only into dictionary words; lost glyphs are never hidden' },
      { name: 'Extractor contest', detail: 'PyMuPDF, pypdf, pdfminer, docling-parse ranked by their own check results' },
      { name: 'OCR fallback', detail: 'Tesseract model picked by script, detection or a model contest; models fetched on demand' },
      { name: 'Document reasoning', detail: 'A typed title over a scan is OCR’d; a broken font on most pages triggers OCR on the rest' },
      { name: 'Interfaces', detail: 'Python API, CLI, MCP server (read_pdf, check_text), LangChain / LlamaIndex loaders, VS Code extension' },
    ],
    decisions: [
      'Trust levels are calibrated heuristics, reported as such — not dressed up as probabilities.',
      'A repair is applied only when it produces known words; compounds in German, Dutch or Finnish are never split.',
      'The document’s trust is its worst page, so one damaged page can’t hide behind clean ones.',
    ],
    results: [
      { value: '0.978', label: 'Mean text quality, 30 synthetic PDFs', detail: 'vs pypdf 0.673 and PyMuPDF 0.875 (29/30 ≥ 0.90)' },
      { value: '0.782', label: 'Mean quality, 29 real UN PDFs with OCR', detail: 'vs pypdf 0.349; 11 were scans with no text layer' },
      { value: '80 / 84', label: 'Damaged readings flagged', detail: 'including all 73 badly damaged ones (real set)' },
      { value: '0', label: 'False alarms on 24 arXiv papers', detail: '628 pages; the 4 flagged pages really lost characters' },
    ],
    features: [
      '30 script groups with structural checks; 64 bundled word lists (+39 with [lexicon])',
      '110 language hints mapped to Tesseract models',
      'Repairs Arabic presentation forms, Indic vowel order, CJK fragmentation, hyphen and wrap breaks',
      'MCP server for Claude Code, Claude Desktop, Cursor and other clients',
      'LangChain and LlamaIndex loaders with min_trust filtering',
      'Reproducible benchmarks in bench/ (synthetic, real OHCHR set, calibration on 388 languages)',
    ],
    limitations: [
      'OCR quality is Tesseract’s: an Urdu Nastaliq scan and a 60 dpi old-script Malayalam scan stay “low” — flagged, not recovered.',
      'Languages without a word list (incl. Chinese, Japanese, Korean) only get structural checks.',
      'Not a layout tool: reading order of columns and tables is out of scope.',
    ],
    future: ['More word lists and frequency data', 'Layout-aware checks for tables and columns'],
  },
  {
    id: 'cropcast',
    name: 'CropCast — Calibrated forecasts for paddy farmers',
    shortName: 'CropCast',
    badge: 'Probabilistic forecasting · Agri-tech · M.Tech project',
    period: '2025 – 2026',
    status: 'Research complete, manuscript for Climate Services; app runs on live data',
    district: 'cropcast',
    description:
      'Turns three free global weather models into calibrated probabilistic forecasts for 14 locations around Palakkad, Kerala, and serves verified go/wait calls for spraying, top-dressing and sun-drying in four languages.',
    technologies: ['Python', 'EMOS', 'LightGBM', 'PyTorch', 'FastAPI', 'React', 'SQLite', 'Open-Meteo'],
    links: [
      { kind: 'repo', label: 'GitHub', href: 'https://github.com/jishnucz/CropCast' },
      { kind: 'paper', label: 'Related paper (IEEE)', href: 'https://ieeexplore.ieee.org/document/11499583' },
    ],
    cover: { src: '/media/cropcast-paper_fig4_official.webp', alt: 'CropCast paper figure comparing CropCast forecast errors with the official IMD district forecast' },
    gallery: [
      { src: '/media/cropcast-paper_fig1_area.webp', alt: 'Map of the study area: 14 locations in and around Palakkad district', caption: 'Study area — 12 Palakkad blocks plus Thrissur and Coimbatore stations' },
      { src: '/media/cropcast-paper_fig3_reliability.webp', alt: 'Reliability diagrams for CropCast probability forecasts', caption: 'Reliability of the served probabilities' },
      { src: '/media/cropcast-paper_fig5_value.webp', alt: 'Relative economic value curves for field-work decisions', caption: 'Decision value across cost/loss ratios (simulation)' },
    ],
    overview:
      'M.Tech project (guided by Shanmuga Priya S, Amrita School of Computing). Research question: with a few years of archived forecasts and a handful of stations, can simple statistical post-processing beat the official district forecast — and does deep learning add anything?',
    problem:
      'Smallholder farmers decide every week whether to spray, top-dress or sun-dry — and a wrong call loses money. Official district forecasts are coarse, and raw model output is biased and over-confident at a given field.',
    motivation:
      'An earlier crop-stress-index approach was dropped after an audit: the index was a linear formula of the same weather fed to the models, so 98.6% “accuracy” was the model re-learning the formula, and with a year-blocked split naïve persistence beat every model. The project was rebuilt to forecast future observed weather instead.',
    solution:
      'Ensemble Model Output Statistics (EMOS) over GFS, ECMWF IFS and ICON, with a station calibration map, served through a FastAPI + React app. Field-work go/wait calls come from a verified cost–loss rule; an LLM advisor answers only through tools that return the verified forecast.',
    architecture: [
      { name: 'Ingest', detail: 'Open-Meteo previous-runs archive (GFS, ECMWF IFS, ICON), ERA5, IMD gridded rain, SYNOP from NOAA ISD and Ogimet' },
      { name: 'Dataset', detail: '81,214 forecast–observation pairs, 14 locations, 968 days, leads 1–6' },
      { name: 'Models', detail: 'EMOS vs LightGBM vs quantile NN vs Transformer — blocked CV, 2026 hold-out, rolling origin, Holm-corrected tests' },
      { name: 'Registry', detail: 'SHA-256-checked model registry with a promotion gate; refits are candidates, never automatic' },
      { name: 'Live verification', detail: 'Append-only SQLite of every forecast as issued, matched to station reports on the same window' },
      { name: 'App', detail: 'FastAPI + React in English, Malayalam, Tamil, Hindi; offline last forecast; Web Push alerts' },
    ],
    decisions: [
      'Served EMOS because it matched or beat the neural models at the stations — the neural models were significantly worse for Tmin (Holm p ≤ 0.003).',
      'Rain trained on IMD gauge-gridded data, not ERA5, and scored on the IMD 08:30–08:30 rain day.',
      'Refitting during 2026 made Tmax worse under every schedule tested, so retraining goes through a fixed gate.',
    ],
    results: [
      { value: '1.40 °C', label: 'Tmax MAE vs official 2.40 °C', detail: 'Against 350 KAU bulletins of the IMD district forecast' },
      { value: '0.80 °C', label: 'Tmin MAE vs official 1.78 °C', detail: 'Rain 6.39 vs 7.40 mm (Holm p = 0.003)' },
      { value: '0.51 → 0.76', label: '80% interval coverage after calibration', detail: 'Station PIT map, Tmax CRPS 1.150 → 0.903 °C' },
      { value: '13%', label: 'Heavy-rain days caught (official: 0 of 45)', detail: 'At P ≥ 0.5, false-alarm ratio 0.14' },
    ],
    features: [
      'Ranked “what to do” actions with each job’s best day and chance that rain spoils it',
      'Hazard probabilities, forecast ranges vs the usual for the date',
      'Crop water balance (Kc × ET₀) and a fertiliser calculator from KAU / TNAU doses',
      'Rice leaf check (blast / brown spot / healthy) with classifier probabilities',
      'Grounded LLM advisor with a rule-based fallback; answers naming pesticide products are rejected',
      'Public accuracy page: yesterday’s forecast vs yesterday’s station reports',
    ],
    limitations: [
      '2.7-year record and three stations; extreme rain amounts are underestimated.',
      'Heat-day chances are reliable but not better than climatology at Palakkad and Thrissur.',
      'No farmer field study yet; Malayalam, Tamil and Hindi texts await native and agronomist review.',
    ],
    future: ['EMOS on ensemble members’ own spread', 'More crops and districts', 'SMS / WhatsApp push alerts'],
  },
  {
    id: 'planco',
    name: 'PlanCo — House plans, checked before approval',
    shortName: 'PlanCo',
    badge: 'Generative layout · Rule engine · CAD / BIM',
    period: '2026',
    status: 'Live (free tier) at planco.onrender.com · AGPL-3.0',
    district: 'planco',
    description:
      'Turns a plot size or a photo of a hand sketch into an editable house plan, checks it against Kerala’s KPBR / KMBR 2019 rules, shows it in 3D and prepares the 1:100 drawing set for the engineer who signs it.',
    technologies: ['Python', 'FastAPI', 'SQLAlchemy', 'React', 'TypeScript', 'three.js', 'ezdxf', 'IfcOpenShell'],
    links: [
      { kind: 'live', label: 'Live app', href: 'https://planco.onrender.com' },
      { kind: 'repo', label: 'GitHub', href: 'https://github.com/jishnucz/PlanCo' },
    ],
    cover: { src: '/media/planco-plan.webp', alt: 'A house plan drawn by PlanCo to scale with walls, doors, windows, room sizes and furniture' },
    gallery: [
      { src: '/media/planco-sketch.webp', alt: 'A hand sketch of a 2-bedroom house, 24 by 32 feet', caption: 'Input: a hand sketch (drawn by PlanCo’s own test script)' },
      { src: '/media/planco-checks.webp', alt: 'PlanCo checks panel reporting no problems found', caption: 'Rule checks, each naming its clause' },
      { src: '/media/planco-house-3d.webp', alt: 'The generated house in 3D from above the road', caption: 'The same model in 3D' },
      { src: '/media/planco-evening.webp', alt: 'The house at dusk with its lights on', caption: 'Evening lighting' },
      { src: '/media/planco-sheet.webp', alt: 'A presentation sheet with plan, 3D picture and four elevations', caption: 'A sheet to share' },
    ],
    disclaimer:
      'PlanCo prepares drafts for a registered engineer, architect or licensee to check and sign. Nothing reports a final “Pass”, and it does not submit to K-SMART or any portal.',
    overview:
      'Built for house owners, draftsmen and contractors in Kerala. Works in English and Malayalam, runs free, and works without any AI key — generation, editing, checks and exports are ordinary code.',
    problem:
      'A draftsman charges ₹2.50–₹10 per sq ft and takes days; ready-made plans don’t fit your plot or your setbacks; home design apps don’t check building rules. Families only discover a rule problem at the permit stage.',
    solution:
      'A canonical, versioned building model (mm, stable ids) from which walls, openings, areas and drawings are derived. A seeded layout generator proposes options inside the setbacks; a rule engine reports pass / fail / needs_info / requires_review with the source clause.',
    architecture: [
      { name: 'Building model', detail: 'Versioned schema; walls are derived from room polygons, never stored — duplicates can’t exist' },
      { name: 'Geometry engine', detail: 'Validation (overlaps, gaps, reachability, setbacks) and typed edit operations shared by editor and AI' },
      { name: 'Layout generator', detail: 'Band slicing + water-fill sizing with hard circulation constraints; irregular plots from survey sides' },
      { name: 'Rule engine', detail: 'Jurisdiction packs as data (Kerala KPBR / KMBR 2019, 14 districts)' },
      { name: 'AI layer', detail: 'LLM proposes typed operations; strict preview; the engine decides; offline parser without a key' },
      { name: 'Exports', detail: 'PDF permit sheet, DXF with real DIMENSION entities, IFC4 (schema-checked), GLB, K-SMART ZIP' },
    ],
    decisions: [
      '“The LLM proposes, the engine decides” — every AI edit is compiled to a validated operation the user approves.',
      'Nothing is invented: missing setbacks become recorded assumptions; infeasible briefs are refused with the reason.',
      'Rule values quoted with clause numbers; post-2019 amendments are not consolidated, so no check claims a final pass.',
    ],
    results: [
      { value: 'Minutes', label: 'To a checked first draft', detail: 'Layout generation takes about 2–5 s' },
      { value: '6', label: 'Export formats', detail: 'PDF, DXF, DWG*, IFC4, GLB, ZIP (*with ODA converter)' },
      { value: '17,000', label: 'Real plans behind the room-size guide', detail: 'Fitted from the ResPlan dataset (CC BY 4.0)' },
    ],
    features: [
      'Plot from sizes, a sketch photo, a PDF or DXF — every read value confirmed by the user',
      'Chat edits in English and Malayalam (“make bedroom 1 12 by 12 feet”), previewed before applying',
      'SVG CAD editor with undo/redo history stored on the server',
      '3D view: walk inside, roof off, exploded floors, dusk lighting',
      'Estimate, permit fees and labour cess; optional Vastu score that never moves a room by itself',
      'Bring-your-own AI key, stored encrypted and used only for that person’s requests',
    ],
    limitations: [
      'Single-family homes of one or two storeys; a third floor must be added manually.',
      'KMBR values are unverified drafts; structural drawings are not generated.',
      'On Render’s free plan the app sleeps after 15 minutes idle (first visit waits about a minute).',
    ],
    future: ['More state rule packs (Tamil Nadu skeleton exists)', 'A background job queue'],
  },
  {
    id: 'yuri',
    name: 'YURI — Local-first desktop assistant',
    shortName: 'YURI',
    badge: 'Voice assistant · Local LLM · Desktop',
    period: '2026',
    status: 'Working Windows app · Windows CI on GitHub',
    district: 'ailab',
    description:
      'A Windows desktop assistant you can talk or type to: tasks, reminders, timers and a daily briefing that work offline, plus chat with a local Ollama model. Records stay in a local SQLite database.',
    technologies: ['Python', 'faster-whisper', 'Ollama', 'SQLite', 'Tkinter', 'Windows Credential Manager'],
    links: [{ kind: 'repo', label: 'GitHub', href: 'https://github.com/jishnucz/YURI' }],
    cover: { src: '/media/yuri-chat.webp', alt: 'YURI chat window on Windows showing a weekday reminder and a delivery estimate (sample data)' },
    gallery: [
      { src: '/media/yuri-today.webp', alt: 'YURI Today dashboard with sample meetings, weather and a daily briefing', caption: 'Today — sample data' },
      { src: '/media/yuri-tasks.webp', alt: 'YURI tasks tab with dated tasks and a snooze button', caption: 'Tasks and reminders' },
    ],
    overview:
      'Say “Hey Yuri” to bring it forward, or push-to-talk. Speech recognition runs on the computer after a one-time Whisper model download; nothing is recorded to disk.',
    problem:
      'Most assistants send every word to a cloud service and stop working offline, even for something as simple as “remind me at 9”.',
    solution:
      'Deterministic command handling for tasks, reminders and timers that needs no model, a local LLM for open chat, and optional read-only connections (mail headers, calendar) with keys kept in Windows Credential Manager.',
    architecture: [
      { name: 'Voice', detail: 'Wake phrase + push-to-talk; faster-whisper on device' },
      { name: 'Commands', detail: 'Offline parser for tasks, recurring reminders, timers, snooze, memory' },
      { name: 'Chat', detail: 'Ollama (e.g. qwen3.5:4b); “Local only” keeps requests on the PC' },
      { name: 'Storage', detail: 'SQLite in %LOCALAPPDATA%, backup / restore / export' },
      { name: 'Project tools', detail: 'Optional Hermes reads files and proposes edits shown as a diff, written only on approval' },
    ],
    decisions: [
      'Offline-first: the commands people use most never depend on a model.',
      'Read-only mail and calendar; delivery estimates from headers only.',
      'Write actions (file edits) always go through a visible diff and approval.',
    ],
    features: [
      'Hands-free “Hey Yuri” wake phrase',
      'One-time and repeating reminders, timers and snooze',
      'Today dashboard: tasks, weather, meetings, unread mail, shipments',
      'Searchable chat history and explicit memories',
      'Diagnostics for microphone, wake phrase and speaker',
    ],
    limitations: ['Windows 10/11 only', 'Model chat needs Ollama installed and a model pulled'],
  },
  {
    id: 'college-erp',
    name: 'College ERP — Comet Code Innovations',
    shortName: 'College ERP',
    badge: 'Enterprise software · Multi-role platform',
    period: '2026',
    status: 'Product demo recorded end to end on a seeded demo database',
    district: 'cometcode',
    description:
      'One platform for a whole campus — admissions, academics, exams, fees, HR, hostel, library and placements — with a dedicated portal for each of ten roles and a public website driven by the same data.',
    technologies: ['Next.js', 'TypeScript', 'Prisma', 'Playwright'],
    cover: { src: '/media/erp-02-admin.webp', alt: 'College ERP admin timetable: a weekly grid that prevents double-booking a class, teacher or room (fictional demo data)' },
    gallery: [
      { src: '/media/erp-01-website.webp', alt: 'The public college website generated from the ERP (demo data)', caption: 'Public website & online admissions' },
      { src: '/media/erp-04-student.webp', alt: 'Student portal (demo data)', caption: 'Student portal' },
      { src: '/media/erp-05-parent.webp', alt: 'Parent portal gate-pass screen (demo data)', caption: 'Parent portal — gate pass' },
      { src: '/media/erp-07-accountant.webp', alt: 'Accountant portal (demo data)', caption: 'Accountant portal' },
    ],
    disclaimer:
      'Screens come from Comet Code’s own product demo, recorded on a seeded demo database with fictional names. No client deployment is claimed here.',
    overview:
      'Built at Comet Code Innovations. The demo is produced by Playwright scripts that really submit an application, take attendance, pay a fee and approve a gate pass — so later chapters show the results of earlier ones.',
    problem:
      'Colleges run admissions, attendance, fees, library and placements in separate tools and spreadsheets, so a parent learns about an absence days late and the office re-types the same student twice.',
    solution:
      'A single data model shared by every role: an application submitted on the public site appears for the admin; an absence marked by faculty reaches the parent; a fee paid by a student appears for the accountant.',
    architecture: [
      { name: 'Portals', detail: 'Admin, faculty, student, parent, admissions counsellor, accountant, librarian, recruiter, staff + mobile' },
      { name: 'Modules', detail: 'Admissions CRM, timetable, attendance, LMS, exams, fees, HR, hostel, library, placements, gate pass' },
      { name: 'Website', detail: 'Public site with live programmes, news and events, edited from the ERP' },
      { name: 'Data', detail: 'Prisma schema, one database for every role' },
      { name: 'Demo pipeline', detail: 'Playwright chapters + ffmpeg composition into a captioned product tour' },
    ],
    features: [
      'Timetable that refuses to double-book a class, teacher or room',
      'Online admissions with a tracking number',
      'Absence alerts to parents; gate-pass approval chain (parent → warden)',
      'Online fee payment visible to the accountant',
      'AI assistant and a mobile layout',
    ],
    decisions: ['Record the product demo from automated scripts, so the tour is reproducible and doubles as an end-to-end test.'],
  },
  {
    id: 'vitaguide',
    name: 'VitaGuide — Vitamin deficiency screening',
    shortName: 'VitaGuide',
    badge: 'Full Stack · Health technology',
    period: 'Oct 2024 – Dec 2024',
    status: 'Completed prototype',
    district: 'vitaguide',
    accentType: 'health',
    description:
      'A MERN platform that helps parents spot possible vitamin deficiencies in children through an adaptive symptom questionnaire, and emails a diet plan.',
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'JWT', 'Nodemailer'],
    links: [{ kind: 'repo', label: 'GitHub', href: 'https://github.com/jishnucz/VitaGuide' }],
    disclaimer:
      'VitaGuide is a screening and educational prototype. It surfaces possible deficiency categories for discussion with a qualified clinician — it does not diagnose.',
    problem:
      'Parents notice symptoms in their children but have no structured way to connect scattered signs to a possible nutritional cause, and generic symptom checkers ask long, irrelevant question lists.',
    solution:
      'A guided questionnaire over a doctor-curated dataset, driven by a rule-based algorithm that maps symptom patterns across 10+ vitamin deficiency categories. The question flow adapts to each answer, and results become dietary suggestions rather than a raw score.',
    features: [
      'Questionnaires for different child age groups',
      'Doctor-curated dataset as the knowledge base',
      'Rule-based mapping across 10+ deficiency categories',
      'Adaptive question flow that skips irrelevant branches',
      'Diet plans delivered by email (Nodemailer)',
      'Admin panel for users, feedback and quiz content; JWT auth',
    ],
    flow: [
      { step: 'Question 1', detail: 'Guided entry point from the curated set', icon: 'CircleHelp' },
      { step: 'Parent response', detail: 'Answer recorded against the child profile', icon: 'MessageSquare' },
      { step: 'Adaptive question', detail: 'Next question chosen from prior answers', icon: 'GitBranch' },
      { step: 'Symptom pattern', detail: 'Responses assembled into a pattern', icon: 'Fingerprint' },
      { step: 'Possible deficiency category', detail: 'Rule-based mapping across 10+ categories', icon: 'ListFilter' },
      { step: 'Recommendation', detail: 'Diet suggestions + clinician follow-up', icon: 'ClipboardCheck' },
    ],
    limitations: ['Rule-based, not a validated clinical instrument', 'No clinical evaluation has been run'],
  },
  {
    id: 'learnarena',
    name: 'LearnArena — Virtual classroom',
    shortName: 'LearnArena',
    badge: 'Full Stack · Real-time systems',
    period: 'Jan 2025 – Mar 2025',
    status: 'Completed project',
    district: 'exhibition',
    accentType: 'realtime',
    description: 'A full-stack virtual classroom for real-time teacher–student interaction.',
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'WebSockets'],
    links: [{ kind: 'repo', label: 'GitHub', href: 'https://github.com/jishnucz/VCM-LearnArena' }],
    problem:
      'Remote teaching splinters across a video call, a chat app, a file drive and a separate quiz tool — with attendance and marks tracked by hand somewhere else.',
    solution:
      'One MERN platform where classroom, coursework and assessment live together. A WebSocket layer carries chat, notifications and live quiz delivery; role-based access control scopes each dashboard to a teacher or a student.',
    features: [
      'Live classroom chat and notifications over WebSockets',
      'Assignments, attendance, marks upload, resource sharing',
      'Time-bounded, auto-graded quizzes with multiple question types',
      'Per-student performance analytics',
      'Role-based access control (teacher / student)',
    ],
    roles: [
      {
        role: 'Teacher Dashboard',
        icon: 'Presentation',
        items: [
          'Create assignments & share resources',
          'Mark attendance and upload marks',
          'Author timed, auto-graded quizzes',
          'Review per-student performance analytics',
        ],
      },
      {
        role: 'Student Dashboard',
        icon: 'GraduationCap',
        items: [
          'Join live classroom chat',
          'Submit assignments and access resources',
          'Attempt time-bounded assessments',
          'Track personal performance',
        ],
      },
    ],
    realtimeChannels: ['Real-Time Chat', 'Real-Time Quiz', 'Notifications'],
  },
];

export const venture = {
  id: 'comet-code',
  name: 'Comet Code Innovations',
  role: 'Co-founder',
  location: 'Kochi, Kerala',
  url: 'https://cometcode.in/',
  linkedin: 'https://www.linkedin.com/company/comet-code-innovations/',
  summary:
    'A service-based technology company focused on custom software development and engineering solutions, which also runs mentor-guided internships built around live production workflows.',
  services: [
    { name: 'Custom Software Development', detail: 'Web and mobile applications built around a business’s workflows', icon: 'Code2' },
    { name: 'AI & Intelligent Solutions', detail: 'ML systems, LLM integrations, RAG and automation', icon: 'BrainCircuit' },
    { name: 'Backend & API Engineering', detail: 'Secure APIs, databases, integrations, event-driven systems', icon: 'Webhook' },
    { name: 'Cloud & DevOps', detail: 'CI/CD, containerised deployments, monitoring', icon: 'Cloud' },
    { name: 'Data & Analytics', detail: 'Analytics platforms and visualisation', icon: 'LineChart' },
    { name: 'Internships', detail: 'Learn → develop → review → deploy → showcase on a real backlog', icon: 'GraduationCap' },
  ],
  delivery: ['Discover', 'Build', 'Validate', 'Deploy'],
};

export const skillGroups = [
  {
    id: 'languages',
    title: 'Languages',
    icon: 'Code2',
    skills: [
      { name: 'Python', context: 'GE Aerospace’s DET computation engine, CropCast’s research pipeline, TrueGlyph, PlanCo’s backend and YURI.' },
      { name: 'JavaScript / TypeScript', context: 'Every MERN project, the DET desktop UI, PlanCo’s React + TypeScript front end and this site.' },
    ],
  },
  {
    id: 'ml',
    title: 'Forecasting & ML',
    icon: 'LineChart',
    skills: [
      { name: 'Probabilistic forecasting (EMOS)', context: 'CropCast’s served model: calibrated quantiles and hazard probabilities, scored by CRPS and reliability.' },
      { name: 'LightGBM · Quantile NN · Transformer', context: 'Benchmarked against EMOS in CropCast with blocked CV and Holm-corrected significance tests.' },
      { name: 'Forecast verification', context: 'Brier skill, CRPSS, PIT calibration, relative economic value; an append-only live verification record.' },
      { name: 'Pandas · NumPy', context: 'Financial sheet processing at GE Aerospace; 81k-pair forecast datasets in CropCast.' },
    ],
  },
  {
    id: 'llm',
    title: 'LLM, RAG & Agents',
    icon: 'Workflow',
    skills: [
      { name: 'Model Context Protocol', context: 'TrueGlyph’s MCP server exposes read_pdf and check_text to Claude Code, Cursor and other clients.' },
      { name: 'RAG pipelines', context: 'TrueGlyph’s LangChain / LlamaIndex loaders filter pages below a trust threshold before indexing.' },
      { name: 'Grounded LLM tools', context: 'CropCast’s advisor answers only via verified-forecast tools; PlanCo compiles LLM output to validated operations.' },
      { name: 'Local models', context: 'YURI runs Ollama chat and on-device Whisper speech recognition.' },
      { name: 'OCR', context: 'Tesseract model selection by script detection and model contest in TrueGlyph.' },
    ],
  },
  {
    id: 'web',
    title: 'Backend & Frontend',
    icon: 'Layers',
    skills: [
      { name: 'FastAPI', context: 'CropCast and PlanCo backends.' },
      { name: 'React', context: 'DET at GE Aerospace, CropCast, PlanCo, VitaGuide, LearnArena, Synnefo client modules.' },
      { name: 'Node.js · Express · REST', context: 'Production endpoints at Synnefo; VitaGuide and LearnArena APIs.' },
      { name: 'Next.js · Prisma', context: 'Comet Code’s College ERP.' },
      { name: 'three.js', context: 'PlanCo’s 3D house view and this site’s 3D world.' },
      { name: 'Electron', context: 'Packaged the DET as a cross-platform desktop application.' },
    ],
  },
  {
    id: 'data',
    title: 'Data & Storage',
    icon: 'Database',
    skills: [
      { name: 'MongoDB', context: 'Optimised production schemas at Synnefo; VitaGuide symptom and dietary schemas.' },
      { name: 'SQLite · PostgreSQL · SQLAlchemy', context: 'CropCast’s verification DB; PlanCo’s storage layer (SQLite locally, Neon Postgres hosted).' },
      { name: 'CAD / BIM formats', context: 'DXF via ezdxf and IFC4 via IfcOpenShell in PlanCo.' },
    ],
  },
  {
    id: 'practice',
    title: 'Engineering Practice',
    icon: 'Compass',
    skills: [
      { name: 'Testing', context: 'pytest, Vitest, Playwright end-to-end suites; Postman collections at Synnefo.' },
      { name: 'CI/CD · Docker', context: 'GitHub Actions on TrueGlyph and YURI; PlanCo ships a Dockerfile and render.yaml.' },
      { name: 'Reproducibility', context: 'CropCast freezes paper data with SHA-256 manifests and re-checks every number.' },
      { name: 'Git · Linux · Agile/Scrum', context: 'Daily tools; sprint delivery at Synnefo.' },
    ],
  },
];

export const process = [
  {
    number: '01',
    title: 'Understand',
    description: 'Understand the problem and requirements.',
    detail:
      'Learn the existing workflow — including the spreadsheet everyone quietly depends on — and agree what "working" means before any code exists.',
    icon: 'Search',
  },
  {
    number: '02',
    title: 'Measure',
    description: 'Find a baseline and decide how success will be scored.',
    detail:
      'CropCast is scored against the official forecast and climatology; TrueGlyph against plain extractors on 30 synthetic and 29 real PDFs.',
    icon: 'Gauge',
  },
  {
    number: '03',
    title: 'Build',
    description: 'Develop with the simplest technology that fits.',
    detail:
      'EMOS over a Transformer when it verifies better; deterministic engines that an LLM can only propose changes to.',
    icon: 'Hammer',
  },
  {
    number: '04',
    title: 'Audit',
    description: 'Try to break it, then say plainly what is still broken.',
    detail:
      'CropCast’s first approach was dropped after an audit found label leakage. Every project here lists its known limitations.',
    icon: 'TestTube2',
  },
  {
    number: '05',
    title: 'Improve',
    description: 'Optimise performance, maintainability, and usability.',
    detail:
      'Cut the waiting, simplify what the next engineer has to read, and remove the friction the first version left behind.',
    icon: 'TrendingUp',
  },
];

export const education = [
  {
    id: 'mtech',
    degree: 'M.Tech — Computer Science and Engineering',
    institution: 'Amrita Vishwa Vidyapeetham',
    location: 'Coimbatore, India',
    period: 'Jul 2024 – May 2026',
    grade: 'CGPA 8.2 / 10',
    note: 'Thesis project: CropCast, guided by Shanmuga Priya S (Amrita School of Computing).',
    icon: 'GraduationCap',
  },
  {
    id: 'btech',
    degree: 'B.Tech — Computer Science and Engineering',
    institution: 'Jawaharlal College of Engineering and Technology',
    location: 'Palakkad, India',
    period: 'Jul 2019 – May 2023',
    grade: 'CGPA 7.3 / 10',
    icon: 'School',
  },
];

export const research = [
  {
    id: 'iciiit-2026',
    venue: 'ICIIIT 2026 (IEEE)',
    title: 'Machine learning-based bias correction and probabilistic forecasting for precision agriculture',
    description: 'Presented at ICIIIT 2026 — International Conference, IIIT Kottayam. Published on IEEE Xplore.',
    host: 'IIIT Kottayam',
    year: '2026',
    link: 'https://ieeexplore.ieee.org/document/11499583',
    linkLabel: 'View on IEEE Xplore',
  },
  {
    id: 'cropcast-manuscript',
    venue: 'Manuscript for Climate Services (Elsevier)',
    title: 'CropCast: calibrated forecasts and verified field-work decisions for paddy farmers',
    description:
      'Journal manuscript written up from the M.Tech study. Status: manuscript — not yet published. Source, data and frozen results are public.',
    year: '2026',
    link: 'https://github.com/jishnucz/CropCast/tree/main/docs/paper',
    linkLabel: 'Manuscript & reproduction files',
  },
  {
    id: 'icicaepham-2023',
    venue: 'ICICAEPHAM 2023',
    description: 'Research paper presented at ICICAEPHAM 2023 — International Conference.',
    year: '2023',
  },
];

export const researchInterests = [
  'Probabilistic forecasting and forecast verification',
  'Trustworthy inputs for LLM and RAG systems',
  'Multilingual and Indic-script document processing',
  'Decision support for agriculture and the built environment',
];

export const certifications = [
  { id: 'responsible-ai', name: 'Responsible and Safe AI Systems', issuer: 'NPTEL', icon: 'ShieldCheck' },
  { id: 'hci', name: 'Human-Computer Interaction Design', issuer: 'NPTEL', icon: 'MousePointerClick' },
];

/** Engineering journey, oldest first — used by the timeline in both modes. */
export const timeline = [
  { year: '2019', title: 'B.Tech CSE begins', detail: 'Jawaharlal College of Engineering and Technology, Palakkad', kind: 'education' },
  { year: '2023', title: 'Paper at ICICAEPHAM 2023', detail: 'First international conference presentation', kind: 'research' },
  { year: '2023', title: 'B.Tech complete · Synnefo Solutions', detail: 'Full Stack Development Intern, production MERN modules', kind: 'work' },
  { year: '2024', title: 'M.Tech CSE at Amrita · VitaGuide', detail: 'Coimbatore; MERN health-screening prototype', kind: 'education' },
  { year: '2025', title: 'LearnArena · CropCast begins', detail: 'Real-time classroom; M.Tech forecasting research', kind: 'project' },
  { year: '2026', title: 'GE Aerospace', detail: 'Data Science Intern — Deal Evaluation Tool rebuild', kind: 'work' },
  { year: '2026', title: 'ICIIIT 2026 (IEEE) · M.Tech complete', detail: 'Bias correction and probabilistic forecasting paper', kind: 'research' },
  { year: '2026', title: 'PlanCo · TrueGlyph · YURI', detail: 'Live house planner; PyPI release; local-first assistant', kind: 'project' },
];

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'venture', label: 'Comet Code' },
  { id: 'education', label: 'Education' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
];
