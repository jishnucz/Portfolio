/**
 * Single source of truth for every piece of copy on the site.
 *
 * CONTENT RULE: everything here is drawn from Jishnu's resume. No invented
 * metrics, repositories, demo URLs, paper titles, certificate IDs, clients or
 * employers. Where a link does not exist yet, the field is simply absent and
 * the UI omits the button rather than rendering a dead link.
 */

export const profile = {
  name: 'Jishnu M',
  firstName: 'Jishnu',
  title: 'Software Engineer | AI & Data Science Enthusiast',
  tagline:
    'I build practical software systems, data-driven applications, and intelligent solutions that turn complex problems into usable products.',
  location: 'India',
  email: 'jishnum2017123@gmail.com',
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
    "I'm a Computer Science engineer working across the full arc of a product — from data pipelines and model training through to the API layer and the interface a person actually uses.",
    'Most recently I spent seven months at GE Aerospace as a Data Science Intern, rebuilding a financial deal-evaluation desktop tool used by finance stakeholders. Before that I spent seven months at Synnefo Solutions shipping production MERN modules across the full stack.',
    'I hold an M.Tech in Computer Science and Engineering from Amrita Vishwa Vidyapeetham and a B.Tech in Computer Science and Engineering from Jawaharlal College of Engineering and Technology, with research presented at two international conferences.',
  ],
  facts: [
    { label: 'Focus', value: 'AI/ML · Full-Stack · Data' },
    { label: 'Education', value: 'M.Tech CSE, Amrita' },
    { label: 'Experience', value: 'GE Aerospace · Synnefo' },
    { label: 'Based in', value: 'India' },
  ],
  builds: [
    {
      id: 'ai',
      title: 'AI & Machine Learning',
      icon: 'BrainCircuit',
      summary: 'Forecasting and classification models trained on real, messy, domain-specific data.',
      detail:
        'Random Forest and LSTM models for crop-stress forecasting, built on ERA5, NASA POWER and Meteostat weather data with engineered domain and crop-stage features.',
      tags: ['Random Forest', 'LSTM', 'Feature Engineering'],
    },
    {
      id: 'fullstack',
      title: 'Full-Stack Applications',
      icon: 'Layers',
      summary: 'End-to-end MERN products — schema design through to the interface.',
      detail:
        'Production client-facing modules at Synnefo Solutions, plus VitaGuide and LearnArena: React front ends on Node/Express APIs backed by MongoDB, including WebSocket real-time layers.',
      tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
    },
    {
      id: 'data',
      title: 'Data-Driven Systems',
      icon: 'Database',
      summary: 'Turning spreadsheets and raw feeds into automated, auditable computation.',
      detail:
        "Replaced Excel-embedded financial formulas with a Python computation engine at GE Aerospace, processing PNR files, escalation and cost-adjustment sheets into automated income statements.",
      tags: ['Pandas', 'NumPy', 'Schema Design'],
    },
    {
      id: 'tools',
      title: 'Developer Tools & Automation',
      icon: 'TerminalSquare',
      summary: 'Internal tooling that removes repetitive work from other people’s days.',
      detail:
        'A React/Electron cross-platform desktop tool that automated scenario generation and variance comparison, cutting report turnaround from 10–30 minutes to 1–5 minutes per scenario.',
      tags: ['Electron', 'Desktop Apps', 'Automation'],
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
      "Rebuilt GE Aerospace's Deal Evaluation Tool (DET) — a React/Electron desktop application that replaced Excel-embedded formulas with a Python computation engine, primarily supporting the GenX and GE90 engine programs.",
    metric: {
      value: '90%',
      label: 'Faster report generation',
      detail: '10–30 minutes → 1–5 minutes per scenario',
    },
    highlights: [
      'Cut financial report generation time by up to 90% (10–30 minutes down to 1–5 minutes per scenario) by rebuilding the Deal Evaluation Tool, replacing Excel-embedded formulas originally from the Smart Price application with a Python computation engine.',
      'Reimplemented complex Excel-based financial logic in Python, processing pricing/purchase record (PNR) files, inflation escalation sheets, cost-adjustment (MCE adder) sheets and control sheets into automated Current Year (CY) and Prior Year (TY) income statement sheets.',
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
      { label: 'Smart Price blocker-file comparison', icon: 'ScanSearch' },
    ],
    stack: ['Python', 'Pandas', 'React', 'Electron', 'Financial Modelling'],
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

export const projects = [
  {
    id: 'crop-stress',
    name: 'Crop Stress Forecasting & Farmer Advisory System',
    shortName: 'Crop Stress Forecasting',
    badge: 'AI / Machine Learning / Agriculture',
    period: 'Jun 2025 – Jun 2026',
    accentType: 'ai',
    description:
      'An AI-based agricultural advisory system combining weather and crop knowledge data to forecast crop stress and support agricultural decision-making.',
    technologies: ['Python', 'Pandas', 'Random Forest', 'LSTM'],
    problem:
      'Farmers face weather-driven crop stress — heat, drought, excess rainfall, humidity — that is only obvious once damage is already visible. Raw meteorological data exists in abundance, but it is not expressed in terms a grower can act on at a given crop stage.',
    solution:
      'A forecasting pipeline that fuses reanalysis and station weather data with crop knowledge datasets, trains Random Forest and LSTM models on engineered domain features, and converts stress predictions into crop-stage-aware advisories delivered with 7-day forecasts and real-time alerts.',
    features: [
      'Random Forest and LSTM models trained on historical weather and environmental data',
      'Domain-specific weather feature engineering to improve stress-prediction accuracy',
      'Crop-stage-aware features so advisories match the plant’s current growth phase',
      '7-day weather forecasts surfaced alongside predicted stress',
      'Real-time alerts when stress conditions are forecast',
      'Crop-stage-aware recommendations delivered directly to farmers',
    ],
    dataSources: [
      { name: 'ERA5', note: 'Reanalysis climate data' },
      { name: 'NASA POWER', note: 'Solar & meteorological data' },
      { name: 'Meteostat', note: 'Historical station observations' },
      { name: 'Crop knowledge datasets', note: 'Crop-stage domain data' },
    ],
    predictions: [
      { name: 'Heat stress', icon: 'Thermometer' },
      { name: 'Drought', icon: 'Sun' },
      { name: 'Excess rainfall', icon: 'CloudRain' },
      { name: 'Humidity stress', icon: 'Droplets' },
    ],
    pipeline: [
      { step: 'Weather Data', detail: 'ERA5 · NASA POWER · Meteostat', icon: 'CloudSun' },
      { step: 'Data Processing', detail: 'Cleaning, alignment, resampling with Pandas', icon: 'Filter' },
      { step: 'Feature Engineering', detail: 'Domain-specific weather + crop-stage features', icon: 'Sparkles' },
      { step: 'ML Models', detail: 'Random Forest · LSTM', icon: 'BrainCircuit' },
      { step: 'Stress Prediction', detail: 'Heat · Drought · Excess rain · Humidity', icon: 'AlertTriangle' },
      { step: 'Advisory Engine', detail: 'Crop-stage-aware rules over predictions', icon: 'Workflow' },
      { step: 'Farmer Recommendation', detail: '7-day forecast, alerts, actions', icon: 'Sprout' },
    ],
  },
  {
    id: 'vitaguide',
    name: 'VitaGuide — Vitamin Deficiency Detection',
    shortName: 'VitaGuide',
    badge: 'Full Stack / Health Technology',
    period: 'Oct 2024 – Dec 2024',
    accentType: 'health',
    description:
      'A MERN-based platform that helps parents identify potential vitamin deficiencies in children through a guided symptom questionnaire.',
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
    disclaimer:
      'VitaGuide is a decision-support and educational tool. It surfaces possible deficiency categories for discussion with a qualified clinician — it does not provide a medical diagnosis.',
    problem:
      'Parents notice symptoms in their children but have no structured way to connect scattered signs to a possible nutritional cause, and generic symptom checkers ask long, irrelevant question lists.',
    solution:
      'A guided questionnaire over a doctor-curated dataset, driven by a rule-based algorithm that maps symptom patterns across 10+ vitamin deficiency categories. The question flow adapts to each answer so irrelevant branches are skipped, and results become personalized recommendations rather than a raw score.',
    features: [
      'Guided symptom questionnaire for parents',
      'Doctor-curated medical dataset as the knowledge base',
      'Rule-based diagnostic algorithm over symptom patterns',
      '10+ vitamin deficiency categories mapped',
      'Adaptive question flow that skips irrelevant questions',
      'Personalized health recommendations',
      'MongoDB schemas modelling symptom and dietary data',
      'Admin dashboard for content management',
      'User submission tracking',
    ],
    flow: [
      { step: 'Question 1', detail: 'Guided entry point from the curated set', icon: 'CircleHelp' },
      { step: 'Parent response', detail: 'Answer recorded against the child profile', icon: 'MessageSquare' },
      { step: 'Adaptive question', detail: 'Next question chosen from prior answers', icon: 'GitBranch' },
      { step: 'Symptom pattern', detail: 'Responses assembled into a pattern', icon: 'Fingerprint' },
      { step: 'Possible deficiency category', detail: 'Rule-based mapping across 10+ categories', icon: 'ListFilter' },
      { step: 'Recommendation', detail: 'Personalized guidance + clinician follow-up', icon: 'ClipboardCheck' },
    ],
  },
  {
    id: 'learnarena',
    name: 'LearnArena — Virtual Classroom System',
    shortName: 'LearnArena',
    badge: 'Full Stack / Real-Time Systems',
    period: 'Jan 2025 – Mar 2025',
    accentType: 'realtime',
    description:
      'A full-stack virtual classroom platform designed for real-time teacher-student interaction.',
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'WebSockets'],
    problem:
      'Remote teaching splinters across a video call, a chat app, a file drive and a separate quiz tool — with attendance and marks tracked by hand in yet another place.',
    solution:
      'One MERN platform where the classroom, coursework and assessment live together. A WebSocket layer carries chat, notifications and live quiz delivery for concurrent users, while role-based access control scopes each dashboard to what a teacher or a student should actually see.',
    features: [
      'Live classroom chat',
      'Assignment creation',
      'Attendance management',
      'Marks upload',
      'Resource sharing',
      'Quiz/test engine with multiple question types',
      'Time-bounded assessments',
      'Auto-grading',
      'Per-student performance analytics',
      'WebSocket-based real-time communication',
      'Notifications',
      'Role-Based Access Control (teacher / student)',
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

export const skillGroups = [
  {
    id: 'programming',
    title: 'Programming',
    icon: 'Code2',
    skills: [
      {
        name: 'Python',
        context:
          'Built the computation engine behind GE Aerospace’s Deal Evaluation Tool, and trained the Random Forest / LSTM models for crop stress forecasting.',
      },
      {
        name: 'JavaScript',
        context:
          'The common language across every MERN project and the React/Electron desktop tool — front end, API layer and tooling.',
      },
    ],
  },
  {
    id: 'web',
    title: 'Frontend & Backend',
    icon: 'Layers',
    skills: [
      {
        name: 'React.js',
        context:
          'Front end for the DET desktop application at GE Aerospace, plus VitaGuide, LearnArena and client-facing production modules at Synnefo.',
      },
      {
        name: 'Node.js',
        context:
          'Server runtime behind every MERN project — VitaGuide, LearnArena and Synnefo production work.',
      },
      {
        name: 'Express.js',
        context:
          'Routing and middleware layer for REST endpoints, structured for maintainability across multiple projects.',
      },
      {
        name: 'REST APIs',
        context:
          'Designed endpoints at Synnefo: request/response contracts, edge-case handling and route structure across production projects.',
      },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    icon: 'Database',
    skills: [
      {
        name: 'MongoDB',
        context:
          'Optimized production schemas at Synnefo — modelling relationships and reducing redundancy; designed symptom and dietary schemas for VitaGuide.',
      },
    ],
  },
  {
    id: 'data-science',
    title: 'Data Science',
    icon: 'LineChart',
    skills: [
      {
        name: 'Pandas',
        context:
          'Processing PNR, escalation, MCE adder and control sheets into automated income statements; assembling multi-source weather datasets for model training.',
      },
      {
        name: 'NumPy',
        context: 'Numerical work underpinning the financial computation engine and model feature preparation.',
      },
    ],
  },
  {
    id: 'desktop',
    title: 'Desktop Applications',
    icon: 'MonitorSmartphone',
    skills: [
      {
        name: 'Electron',
        context:
          'Packaged the Deal Evaluation Tool as a React/Electron desktop application for finance stakeholders at GE Aerospace.',
      },
      {
        name: 'Cross-platform Desktop Development',
        context: 'Shipping a single React codebase as an installable desktop tool rather than a hosted web app.',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    icon: 'Wrench',
    skills: [
      { name: 'Git', context: 'Day-to-day version control across internship and project work.' },
      { name: 'GitHub', context: 'Repository hosting, branching and code collaboration.' },
      {
        name: 'Postman',
        context: 'Built and maintained collections and API testing sheets for production endpoints at Synnefo.',
      },
      { name: 'Docker', context: 'Containerized development environments for consistent local setups.' },
      { name: 'Linux', context: 'Primary environment for Python development and data work.' },
      {
        name: 'Jupyter Notebook',
        context: 'Exploratory analysis, feature engineering and model iteration for the crop stress models.',
      },
    ],
  },
  {
    id: 'practices',
    title: 'Engineering Practices',
    icon: 'Compass',
    skills: [
      { name: 'Agile/Scrum', context: 'Delivered client-facing modules against sprint requirements at Synnefo.' },
      { name: 'CI/CD', context: 'Automated build and delivery workflows around application code.' },
      {
        name: 'API Design',
        context: 'Defining request/response contracts, edge cases and route structure for long-term maintainability.',
      },
      {
        name: 'Database Schema Optimization',
        context: 'Remodelling production MongoDB collections to reduce redundancy and clarify relationships.',
      },
    ],
  },
];

export const process = [
  {
    number: '01',
    title: 'Understand',
    description: 'Understand the problem and requirements.',
    detail:
      'Sit with the people who will use it, learn the existing workflow — including the spreadsheet everyone quietly depends on — and agree what "working" means before any code exists.',
    icon: 'Search',
  },
  {
    number: '02',
    title: 'Design',
    description: 'Design architecture, data flow, APIs, and user experience.',
    detail:
      'Map the data as it moves, shape the schema and endpoint contracts around it, and sketch the interface that has to make it all legible.',
    icon: 'PenTool',
  },
  {
    number: '03',
    title: 'Build',
    description: 'Develop the application using appropriate technologies.',
    detail:
      'Pick the stack that fits the problem rather than the trend, and build in slices that can be shown and judged early.',
    icon: 'Hammer',
  },
  {
    number: '04',
    title: 'Test',
    description: 'Validate APIs, UI behavior, edge cases, and system functionality.',
    detail:
      'Exercise the API surface, walk the UI paths, and push on the edge cases — the empty file, the missing field, the scenario nobody planned for.',
    icon: 'TestTube2',
  },
  {
    number: '05',
    title: 'Improve',
    description: 'Optimize performance, maintainability, and usability.',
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
    icon: 'GraduationCap',
  },
  {
    id: 'btech',
    degree: 'B.Tech — Computer Science and Engineering',
    institution: 'Jawaharlal College of Engineering and Technology',
    location: 'Palakkad, India',
    period: 'Jul 2019 – May 2023',
    icon: 'School',
  },
];

export const research = [
  {
    id: 'iciiit-2026',
    venue: 'ICIIIT 2026',
    description: 'Research paper presented at ICIIIT 2026 — International Conference, IIIT Kottayam',
    host: 'IIIT Kottayam',
    year: '2026',
    // Link supplied by Jishnu. Title intentionally not reproduced here —
    // see the IEEE Xplore record for the authoritative citation.
    link: 'https://ieeexplore.ieee.org/document/11499583',
    linkLabel: 'View on IEEE Xplore',
  },
  {
    id: 'icicaepham-2023',
    venue: 'ICICAEPHAM 2023',
    description: 'Research paper presented at ICICAEPHAM 2023 — International Conference',
    year: '2023',
  },
];

export const certifications = [
  {
    id: 'responsible-ai',
    name: 'Responsible and Safe AI Systems',
    issuer: 'NPTEL',
    icon: 'ShieldCheck',
  },
  {
    id: 'hci',
    name: 'Human-Computer Interaction Design',
    issuer: 'NPTEL',
    icon: 'MousePointerClick',
  },
];

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
];
