/**
 * Yuri's knowledge base. Built entirely from src/data/content.js, so Yuri can
 * only ever repeat what the portfolio itself states — it has no other source.
 * Each doc: { id, title, keywords, text (for retrieval), answer (shown), actions }.
 */
import {
  profile, about, experience, projects, skillGroups, education, research,
  certifications, venture, researchInterests,
} from '../data/content.js';

const caseStudy = (p) => ({ label: `${p.shortName} case study`, href: `/projects/${p.id}` });
const linksOf = (p) => (p.links ?? []).map((l) => ({ label: `${p.shortName} · ${l.label}`, href: l.href }));
const byId = (id) => projects.find((p) => p.id === id);

function projectDoc(p) {
  const best = p.results?.[0];
  return {
    id: `project-${p.id}`,
    title: p.shortName,
    keywords: [p.id, p.shortName, p.badge, ...p.technologies].join(' '),
    text: [p.name, p.description, p.overview, p.problem, p.solution, p.motivation, ...(p.features ?? []),
      ...(p.architecture ?? []).map((a) => `${a.name} ${a.detail}`), ...(p.results ?? []).map((r) => `${r.label} ${r.value}`)]
      .filter(Boolean).join(' '),
    answer: [
      `${p.name}. ${p.description}`,
      p.solution && `How it works: ${p.solution}`,
      best && `Headline result: ${best.value} — ${best.label}${best.detail ? ` (${best.detail})` : ''}.`,
      p.status && `Status: ${p.status}.`,
      p.disclaimer,
    ].filter(Boolean).join('\n\n'),
    actions: [caseStudy(p), ...linksOf(p)],
  };
}

const ge = experience.find((e) => e.id === 'ge-aerospace');
const syn = experience.find((e) => e.id === 'synnefo');
const pick = (ids) => ids.map(byId);

export const documents = [
  {
    id: 'profile',
    title: 'About Jishnu',
    keywords: 'who is jishnu about summary introduction background profile overview himself',
    text: [profile.title, profile.headline, profile.tagline, ...about.paragraphs].join(' '),
    answer: `${profile.name} — ${profile.title}.\n\n${about.paragraphs.join('\n\n')}`,
    actions: [{ label: 'About section', href: '/portfolio#about' }],
  },
  {
    id: 'ge-aerospace',
    title: 'GE Aerospace internship',
    keywords: 'ge aerospace general electric internship intern data science det deal evaluation tool financial excel electron report job work did',
    text: [ge.summary, ...ge.highlights, ge.scopeNote].join(' '),
    answer: `${ge.role} at ${ge.company}, ${ge.location} (${ge.period}).\n\n${ge.summary}\n\n• ${ge.highlights.join('\n• ')}\n\nScope: ${ge.scopeNote}`,
    actions: [{ label: 'Experience section', href: '/portfolio#experience' }],
  },
  {
    id: 'synnefo',
    title: 'Synnefo Solutions internship',
    keywords: 'synnefo internship intern full stack mern production rest api mongodb postman',
    text: [syn.summary, ...syn.highlights].join(' '),
    answer: `${syn.role} at ${syn.company}, ${syn.location} (${syn.period}).\n\n• ${syn.highlights.join('\n• ')}`,
    actions: [{ label: 'Experience section', href: '/portfolio#experience' }],
  },
  {
    id: 'experience',
    title: 'Work experience overview',
    keywords: 'experience work history jobs employment internships companies worked career',
    text: experience.map((e) => `${e.company} ${e.role} ${e.summary}`).join(' '),
    answer: `Two internships, about fourteen months in total:\n\n${experience.map((e) => `• ${e.role}, ${e.company} (${e.period}) — ${e.summary}`).join('\n')}\n\nHe is also co-founder of ${venture.name}.`,
    actions: [{ label: 'Experience section', href: '/portfolio#experience' }],
  },
  ...projects.map(projectDoc),
  {
    id: 'ai-projects',
    title: 'Best AI / ML projects',
    keywords: 'best ai ml machine learning artificial intelligence projects strongest top deep learning forecasting llm rag agents',
    text: 'AI machine learning projects forecasting LLM RAG MCP agents OCR document AI',
    answer: `The strongest AI work, with evidence:\n\n${pick(['cropcast', 'trueglyph', 'planco', 'yuri']).map((p) => `• ${p.shortName} — ${p.description}`).join('\n')}`,
    actions: pick(['cropcast', 'trueglyph', 'planco']).map(caseStudy),
  },
  {
    id: 'fullstack-projects',
    title: 'Full-stack projects',
    keywords: 'full stack fullstack full-stack web app frontend backend mern react node fastapi end to end projects demonstrate',
    text: 'full stack web applications frontend backend database API React FastAPI Node MongoDB Next.js',
    answer: `Projects that show full-stack work, front end to database:\n\n${pick(['planco', 'cropcast', 'college-erp', 'vitaguide', 'learnarena']).map((p) => `• ${p.shortName} — ${p.technologies.join(', ')}`).join('\n')}\n\nPlus production MERN modules at Synnefo Solutions and the React/Electron DET at GE Aerospace.`,
    actions: pick(['planco', 'college-erp']).map(caseStudy),
  },
  {
    id: 'strongest-skills',
    title: 'Strongest technical skills',
    keywords: 'strongest skills best good at strengths expertise technical stack technologies tech know proficient',
    text: skillGroups.flatMap((g) => g.skills.map((s) => s.name)).join(' '),
    answer:
      'Judged by what he has actually shipped:\n\n• Python — GE Aerospace’s computation engine, CropCast, TrueGlyph, PlanCo, YURI\n• Probabilistic forecasting and verification — CropCast (EMOS, CRPS, reliability, blocked CV)\n• LLM tooling done carefully — MCP server and RAG loaders (TrueGlyph); LLM output gated by deterministic engines (PlanCo, CropCast)\n• Full-stack web — FastAPI / Node back ends with React front ends\n• Testing and reproducibility — pytest, Vitest, Playwright, frozen SHA-256 result sets',
    actions: [{ label: 'Skills section', href: '/portfolio#skills' }],
  },
  ...skillGroups.map((g) => ({
    id: `skills-${g.id}`,
    title: `Skills · ${g.title}`,
    keywords: `skills ${g.title} ${g.skills.map((s) => s.name).join(' ')}`,
    text: g.skills.map((s) => `${s.name} ${s.context}`).join(' '),
    answer: `${g.title}:\n\n${g.skills.map((s) => `• ${s.name} — ${s.context}`).join('\n')}`,
    actions: [{ label: 'Skills section', href: '/portfolio#skills' }],
  })),
  {
    id: 'education',
    title: 'Education',
    keywords: 'education degree university college mtech m.tech btech b.tech amrita jawaharlal cgpa gpa grades study studied qualification',
    text: education.map((e) => `${e.degree} ${e.institution} ${e.location} ${e.grade ?? ''} ${e.note ?? ''}`).join(' '),
    answer: education.map((e) => `• ${e.degree}, ${e.institution}, ${e.location} (${e.period})${e.grade ? ` — ${e.grade}` : ''}${e.note ? `. ${e.note}` : ''}`).join('\n'),
    actions: [{ label: 'Education section', href: '/portfolio#education' }],
  },
  {
    id: 'research',
    title: 'Research & publications',
    keywords: 'research publications published paper papers conference journal ieee iciiit icicaepham manuscript climate services',
    text: research.map((r) => `${r.venue} ${r.title ?? ''} ${r.description}`).join(' ') + ' ' + researchInterests.join(' '),
    answer: `${research.map((r) => `• ${r.venue}${r.title ? ` — “${r.title}”` : ''}. ${r.description}`).join('\n')}\n\nResearch interests: ${researchInterests.join('; ')}.`,
    actions: research.filter((r) => r.link).map((r) => ({ label: r.linkLabel, href: r.link })),
  },
  {
    id: 'certifications',
    title: 'Certifications',
    keywords: 'certifications certificates certified courses nptel',
    text: certifications.map((c) => `${c.name} ${c.issuer}`).join(' '),
    answer: certifications.map((c) => `• ${c.name} — ${c.issuer}`).join('\n'),
    actions: [{ label: 'Certifications', href: '/portfolio#research' }],
  },
  {
    id: 'venture',
    title: venture.name,
    keywords: 'comet code innovations company startup founder cofounder co-founder business services erp kochi',
    text: [venture.summary, ...venture.services.map((s) => `${s.name} ${s.detail}`)].join(' '),
    answer: `${profile.name} is ${venture.role.toLowerCase()} of ${venture.name} (${venture.location}). ${venture.summary}\n\nServices: ${venture.services.map((s) => s.name).join(', ')}.\n\nEngineering project: the College ERP — ten role portals on one data model.`,
    actions: [{ label: 'cometcode.in', href: venture.url }, caseStudy(byId('college-erp'))],
  },
  {
    id: 'resume',
    title: 'Résumé',
    keywords: 'resume résumé cv curriculum vitae download pdf',
    text: 'resume cv download pdf',
    answer: 'You can download Jishnu’s résumé as a PDF — the button below, or “Résumé” in the top bar on any page.',
    actions: [{ label: 'Download résumé (PDF)', href: profile.resumePath, download: true }],
  },
  {
    id: 'contact',
    title: 'Contact',
    keywords: 'contact email phone reach hire hiring linkedin github get in touch call message available',
    text: 'contact email phone linkedin github',
    answer: `Email: ${profile.email}\nPhone: ${profile.phone}\nLinkedIn: ${profile.linkedinHandle}\nGitHub: ${profile.githubHandle}`,
    actions: [
      { label: 'Email Jishnu', href: profile.emailHref },
      { label: 'LinkedIn', href: profile.linkedin },
      { label: 'GitHub', href: profile.github },
    ],
  },
];

/** Shown when nothing relevant is found, and as starter chips. */
export const suggestions = [
  'What did Jishnu do at GE Aerospace?',
  'Explain TrueGlyph',
  'Tell me about CropCast',
  'Show his best AI projects',
  'What research has he published?',
  'Where can I download his résumé?',
];
