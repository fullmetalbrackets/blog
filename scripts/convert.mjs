import { execSync } from 'child_process';
import { existsSync, statSync } from 'fs';

const input = process.argv[2];

if (!input) {
  console.error('Usage: node convert.mjs <image>');
  process.exit(1);
}

const dir = 'src/content/lifestream/_images';
const extensions = ['webp', 'png', 'avif', 'jpg', 'jpeg'];

// use the name as-is if it exists, so typing the extension still works)
let file = existsSync(`${dir}/${input}`)
  ? input
// otherwise try each extension until a file is found
  : extensions.map((ext) => `${input}.${ext}`).find((f) => existsSync(`${dir}/${f}`));
// exit if no match found
if (!file) {
  console.error(`❌ No image named "${input}" found (tried: ${extensions.join(', ')})`);
  process.exit(1);
}

const fullPath = `${dir}/${file}`;

const identify = execSync(`identify -auto-orient -format "%wx%h" "${fullPath}"`)
  .toString()
  .trim();
const [w, h] = identify.split('x').map(Number);

if (w <= 400 && h <= 600) {
  console.error(
    `❌ Image is already ${w}x${h} — at or below 400x600, skipping`
  );
  process.exit(1);
}

const ext = file.split('.').pop().toLowerCase();

const formatFlags = {
// lossless or max quality
  webp: '-define webp:lossless=true -define webp:method=6',
  png: '-define png:compression-level=9',
  jpg: '-quality 100 -sampling-factor 4:4:4',
  jpeg: '-quality 100 -sampling-factor 4:4:4',
}[ext] ?? '';

const sizeBefore = statSync(fullPath).size;
const kb = (bytes) => (bytes / 1024).toFixed(1);

try {
  execSync(
    `convert "${fullPath}" -auto-orient -filter Lanczos -resize 400x600^ -gravity center -extent 400x600 -profile /usr/share/color/icc/colord/sRGB.icc -strip ${formatFlags} "${fullPath}"`
  );
} catch (err) {
  console.error(`❌ Conversion failed for ${fullPath}`);
  console.error(err.stderr?.toString() || err.message);
  process.exit(1);
}

// re-read the output file to confirm the result rather than assuming it worked
const after = execSync(`identify -format "%wx%h" "${fullPath}"`)
  .toString()
  .trim();
const sizeAfter = statSync(fullPath).size;

if (after !== '400x600') {
  console.error(`⚠️  Expected 400x600 but got ${after}`);
  process.exit(1);
}

console.log(`✅ Converted ${fullPath}`);
console.log(`   Dimensions: ${w}x${h} → ${after}`);
console.log(`   File size:  ${kb(sizeBefore)} KB → ${kb(sizeAfter)} KB`);