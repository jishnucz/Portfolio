// Converts the raw project media in scripts/.media-src (downloaded from Jishnu's
// own public repos / demo recordings) into web-sized WebP files in public/media.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const src = 'scripts/.media-src';
const out = 'public/media';
fs.mkdirSync(out, { recursive: true });

for (const file of fs.readdirSync(src)) {
  const name = path.parse(file).name;
  const input = path.join(src, file);
  const animated = file.endsWith('.gif');
  let img = sharp(input, { animated });
  // ERP frames: keep only the browser window, drop the branded backdrop.
  if (name.startsWith('erp-')) img = img.extract({ left: 192, top: 40, width: 1536, height: 1000 });
  await img
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: animated ? 70 : 78, effort: 5 })
    .toFile(path.join(out, `${name}.webp`));
  const meta = await sharp(path.join(out, `${name}.webp`)).metadata();
  console.log(name, `${meta.width}x${meta.pageHeight ?? meta.height}`, `${(fs.statSync(path.join(out, `${name}.webp`)).size / 1024).toFixed(0)} KB`);
}
