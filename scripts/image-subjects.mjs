// Fills in how each photo is framed, from where its subject sits in it.
//   node scripts/image-subjects.mjs <site-folder>
// Reads and rewrites sites/<site>/image-subjects.json:
//   { "frame": 1.333, "images": { "/images/x.webp": { "box": [left, top, right, bottom] } } }
// box is the subject, as fractions of the photo, marked by eye. "whole": true
// forces the full photo (product cut-outs). For each image it works out:
//   position  l/(1-w) and t/(1-h). With object-fit: cover this keeps the whole
//             box in view in ANY frame that is big enough to hold it.
//   fit       cover, or contain when the site's frame shape cannot hold the box.
//   bg        the photo's own edge colour, for the bands contain leaves.
// The build step (shared-ui/utils/responsive-images.mjs) puts them on every <img>.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require('sharp');
} catch {
  sharp = createRequire(require.resolve('astro/package.json'))('sharp'); // Astro ships it
}
const dir = join(new URL('..', import.meta.url).pathname, 'sites', process.argv[2]);
const file = join(dir, 'image-subjects.json');
const reg = JSON.parse(readFileSync(file, 'utf8'));
const pct = (a, size) => (size >= 0.995 ? 50 : Math.min(100, Math.max(0, Math.round((1000 * a) / (1 - size)) / 10)));
for (const [src, e] of Object.entries(reg.images)) {
  const { data, info } = await sharp(join(dir, 'public', src)).flatten({ background: '#fff' }).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const [l, t, r, b] = e.box ?? [0, 0, 1, 1];
  const ar = W / H, tall = ar < reg.frame;
  const window = tall ? ar / reg.frame : reg.frame / ar;
  const fits = !e.whole && window >= (tall ? b - t : r - l) - 0.015;
  const sum = [0, 0, 0]; let n = 0;
  const edge = Math.max(2, Math.round((tall ? W : H) * 0.02));
  for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += tall && x === edge ? W - 2 * edge : 1) {
    if (!(tall ? x < edge || x >= W - edge : y < edge || y >= H - edge)) continue;
    const o = (y * W + x) * C; for (let k = 0; k < 3; k++) sum[k] += data[o + k]; n++;
  }
  e.fit = fits ? 'cover' : 'contain';
  e.position = fits ? `${pct(l, r - l)}% ${pct(t, b - t)}%` : '50% 50%';
  if (fits) delete e.bg; else e.bg = '#' + sum.map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
}
const rows = Object.entries(reg.images).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
writeFileSync(file, `{\n  "frame": ${reg.frame},\n  "images": {\n${rows.join(',\n')}\n  }\n}\n`);
const l = Object.values(reg.images);
console.log(`${process.argv[2]}: ${l.length} photos, ${l.filter((e) => e.fit === 'cover').length} framed on the subject, ${l.filter((e) => e.fit === 'contain').length} shown whole`);
