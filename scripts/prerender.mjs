/**
 * Post-build step (runs after `vite build`).
 *
 * The app is a single-page app, but every case study has its own URL. This writes a copy of dist/index.html for each of them with
 * the right <title>, description, canonical and Open Graph tags, so links
 * shared on LinkedIn/Slack preview correctly and crawlers see distinct pages.
 * It also writes dist/sitemap.xml and dist/llms.txt. All text comes from src/data/content.js.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, profile, projects } from '../src/data/content.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const base = site.url.replace(/\/$/, '');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Replace the content of one meta tag / the canonical link; fail loudly if the template changed. */
function setTag(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`prerender: tag not found ${pattern}`);
  return html.replace(pattern, (_, pre, post) => `${pre}${esc(value)}${post}`);
}

export function pageFor(template, { path, title, description }) {
  const url = `${base}${path}`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = setTag(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, description);
  html = setTag(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  html = setTag(html, /(<meta property="og:title" content=")[^"]*(")/, title);
  html = setTag(html, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, description);
  html = setTag(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  html = setTag(html, /(<meta name="twitter:title" content=")[^"]*(")/, title);
  html = setTag(html, /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, description);
  return html;
}

export const pages = [
  ...projects.map((p) => ({
    path: `/projects/${p.id}`,
    title: `${p.shortName} — case study | Jishnu M.`,
    description: p.description,
  })),
];

async function main() {
  const template = await readFile(resolve(dist, 'index.html'), 'utf8');
  for (const page of pages) {
    const dir = resolve(dist, `.${page.path}`);
    await mkdir(dir, { recursive: true });
    await writeFile(resolve(dir, 'index.html'), pageFor(template, page));
  }

  const today = new Date().toISOString().slice(0, 10);
  // "/" redirects to the 3D world (/world/, built by game/); the recruiter page is /portfolio.
  const urls = ['/world/', '/portfolio', ...pages.map((p) => p.path)]
    .map((p) => `  <url><loc>${base}${p}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n');
  await writeFile(
    resolve(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
  // llms.txt (llmstxt.org): a plain-text map of the site for AI agents and assistants.
  const llms = [
    `# ${profile.name}`,
    '',
    `> ${profile.title}. ${profile.tagline}`,
    '',
    '## Case studies',
    ...projects.map((p) => `- [${p.shortName}](${base}/projects/${p.id}): ${p.description}`),
    '',
    '## Links',
    `- [Résumé (PDF)](${base}${profile.resumePath})`,
    `- [GitHub](${profile.github})`,
    `- [LinkedIn](${profile.linkedin})`,
    `- [Interactive 3D world (home)](${base}/world/)`,
    `- [Professional portfolio](${base}/portfolio)`,
    '',
  ].join('\n');
  await writeFile(resolve(dist, 'llms.txt'), llms);
  console.log(`prerender: wrote ${pages.length} pages + sitemap.xml + llms.txt`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
