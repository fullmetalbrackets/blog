import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const now = new Date();
const dateSlug = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const pubDate = `${dateSlug}T12:00:00`;

const ext = process.argv.includes('--mdx') ? 'mdx' : 'md';
const filename = `${dateSlug}.${ext}`;
const dir = 'src/content/notes';
const file = path.join(dir, filename);

const existing = ['md', 'mdx'].map((e) => path.join(dir, `${dateSlug}.${e}`)).find((f) => fs.existsSync(f));

if (existing) {
	console.error(`❌ Already exists: ${existing}`);
	process.exit(1);
}

const content = `---
pubDate: ${pubDate}
---
`;

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, content);
console.log(`✅ Created ${file}`);
execSync(`code ${file}`);