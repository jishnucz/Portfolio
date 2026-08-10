/**
 * Renders scripts/og-image.svg to public/og-image.png (1200x630).
 *
 * Run with `npm run og` after editing the SVG. Social platforms do not render
 * SVG link previews reliably, so the PNG is what actually gets shared.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, 'og-image.svg');
const target = resolve(here, '..', 'public', 'og-image.png');

let sharp;
try {
  ({ default: sharp } = await import('sharp'));
} catch {
  console.error(
    'sharp is not installed. Run `npm i -D sharp`, then `npm run og`.\n' +
      'The committed public/og-image.png stays valid until you change the SVG.'
  );
  process.exit(1);
}

const svg = await readFile(source);
const png = await sharp(svg, { density: 192 }).resize(1200, 630).png({ compressionLevel: 9 }).toBuffer();

await writeFile(target, png);
console.log(`Wrote ${target} (${(png.length / 1024).toFixed(1)} KB)`);
