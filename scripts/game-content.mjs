/**
 * Generates the images the 3D world (game/) shows, from the same data as the
 * site: project slides from public/media, title cards for lab entries that
 * have no screenshots, and the career-timeline labels.
 *
 *   npm run game:content
 *
 * Output is committed (game/static/...), so the game build needs no sharp.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { projectEntries, labEntries } from '../game/sources/data/portfolio.js';
import { careerLines } from '../game/sources/data/career.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => resolve(root, 'game/static', ...p);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/)) {
    if ((line + ' ' + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else line = (line + ' ' + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

// Wood tones of the in-world board frame (walnut planks, cream paper, burnt-orange trim), so slides look built into the board
const PAL = { plank: '#4a2c1d', plankAlt: '#43271a', seam: '#2c1a11', paper: '#f6ead6', trim: '#c8743c', ink: '#3b2418', accent: '#9a4f24' };
const TITLE_FONT = "'Segoe Print', 'Ink Free', 'Comic Sans MS', cursive";

const backdrop = (w, h) => {
  const n = 6, ph = h / n;
  return `<defs><filter id="sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="${w / 200}" stdDeviation="${w / 300}" flood-color="#000" flood-opacity="0.45"/></filter></defs>
  ${Array.from({ length: n }, (_, i) => `<rect y="${i * ph}" width="${w}" height="${ph}" fill="${i % 2 ? PAL.plankAlt : PAL.plank}"/><rect y="${i * ph}" width="${w}" height="${Math.max(1, h / 270)}" fill="${PAL.seam}"/>`).join('')}`;
};

/** A title card in the world's style: used where no real screenshot exists (no invented imagery). */
function card({ title, subtitle }, w, h) {
  const s = w / 960;
  const sub = wrap(subtitle ?? '', 40).slice(0, 3);
  // Segoe Print is wide, capitals most of all: estimate the title's width in ems and fit it in 720 of the card's 820 px
  const ems = [...title].reduce((sum, c) => sum + (c === ' ' ? 0.32 : /[A-Z0-9]/.test(c) ? 0.74 : 0.56), 0);
  const size = Math.min(84, 720 / ems);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  ${backdrop(w, h)}
  <rect x="${70 * s}" y="${90 * s}" width="${820 * s}" height="${360 * s}" rx="${18 * s}" fill="${PAL.paper}" filter="url(#sh)"/>
  <rect x="${70 * s}" y="${90 * s}" width="${820 * s}" height="${14 * s}" rx="${7 * s}" fill="${PAL.trim}"/>
  <text x="${480 * s}" y="${(sub.length ? 230 : 290) * s}" text-anchor="middle" font-family="${TITLE_FONT}" font-weight="700" font-size="${size * s}" fill="${PAL.ink}">${esc(title)}</text>
  ${sub.map((l, i) => `<text x="${480 * s}" y="${(305 + i * 44) * s}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="600" font-size="${30 * s}" fill="${PAL.accent}">${esc(l)}</text>`).join('')}
</svg>`);
}

/** A project screenshot pinned on the world's backdrop, framed like a photo. Animated demos use their last (finished) frame. */
async function slide(file, w, h) {
  const { pages = 1, width, height } = await sharp(file).metadata();
  const pad = Math.round(w * 0.012);
  const k = Math.min((w * 0.86 - 2 * pad) / width, (h * 0.84 - 2 * pad) / height);
  const sw = Math.round(width * k), sh = Math.round(height * k);
  const shot = await sharp(file, { page: pages - 1 }).resize(sw, sh).png().toBuffer();
  const x = Math.round((w - sw) / 2) - pad, y = Math.round((h - sh) / 2) - pad;
  const frame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${backdrop(w, h)}
  <rect x="${x}" y="${y}" width="${sw + 2 * pad}" height="${sh + 2 * pad}" rx="${pad}" fill="${PAL.paper}" filter="url(#sh)"/></svg>`);
  return sharp(frame).composite([{ input: shot, left: x + pad, top: y + pad }]).png();
}

/**
 * Career label texture, in the encoding the career shader expects:
 * red channel = first line (bold), green channel = second line, 316×60.
 */
function careerLabel({ title, subtitle }) {
  // Drawn at 2× (632×120) for sharp text; squeezed only if a line would overflow, never stretched
  const fit = (text, size, ratio) => (text.length * size * ratio > 308 ? ` textLength="308" lengthAdjust="spacingAndGlyphs"` : '');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="632" height="120" viewBox="0 0 316 60">
  <rect width="100%" height="100%" fill="#000"/>
  <text x="4" y="25" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="24" fill="#ff0000"${fit(title, 24, 0.68)}>${esc(title.toUpperCase())}</text>
  <text x="4" y="54" font-family="Segoe UI, Arial, sans-serif" font-weight="600" font-size="20" fill="#00ff00"${fit(subtitle, 20, 0.62)}>${esc(subtitle.toUpperCase())}</text>
</svg>`);
}

/** Time-machine TV screen (140×124, shown with nearest filtering, so draw big and pixelate). */
function tvScreen(lines) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="496">
  <rect width="100%" height="100%" fill="#1b1528"/>
  <rect x="40" y="200" width="480" height="8" fill="#f7a823"/>
  ${lines.map((l, i) => `<text x="280" y="${150 + i * 140}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${i ? 52 : 72}" fill="${i ? '#bdb2cf' : '#fbf3e8'}">${esc(l)}</text>`).join('')}
</svg>`);
}

async function main() {
  await mkdir(out('projects/images'), { recursive: true });
  await mkdir(out('lab/images'), { recursive: true });
  await mkdir(out('career'), { recursive: true });

  for (const p of projectEntries) {
    for (const [i, src] of p.sources.entries()) {
      await (await slide(resolve(root, 'public', `.${src}`), 960, 540)).toFile(out('projects/images', p.images[i]));
    }
  }

  for (const e of labEntries) {
    await sharp(card(e, 960, 540)).png().toFile(out('lab/images', e.image));
    await sharp(card(e, 960, 540)).resize(240, 136).png().toFile(out('lab/images', e.imageMini));
  }

  for (const line of careerLines) {
    await sharp(careerLabel(line)).png().toFile(out('career', `${line.texture}.png`));
  }

  for (const [name, lines] of [['tvJishnu', ['JISHNU M.', 'AI/ML ENGINEER']], ['tvSite', ['CLASSIC', 'PORTFOLIO']]]) {
    await sharp(tvScreen(lines)).resize(140, 124, { kernel: 'nearest' }).png().toFile(out('timeMachine', `${name}.png`));
  }

  const n = projectEntries.reduce((s, p) => s + p.images.length, 0);
  console.log(`game-content: ${n} project slides, ${labEntries.length} lab cards, ${careerLines.length} career labels`);
}

await main();
