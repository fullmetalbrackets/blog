import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { parseArgs } from 'util';

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');

const titlify = (str) =>
  str.replace(/^./, (c) => c.toUpperCase()).replace(/\bi\b/g, 'I');

// YYYY-MM-DD in local time
const updatedDate = new Date().toLocaleDateString('en-CA');

const { values, positionals } = parseArgs({
  options: { subdir: { type: 'string', default: '' } },
  allowPositionals: true,
});

const raw = positionals.join(' ');

if (!raw) {
  console.error('Usage: yarn mdx Some Title [--subdir=folder]');
  process.exit(1);
}

const title = titlify(raw);
const slug = slugify(raw);
const dir = path.posix.join('src/pages', values.subdir);
const file = path.posix.join(dir, `${slug}.mdx`);
const layout = path.posix.relative(dir, 'src/layouts/Page.astro');

const content = `---
layout: ${layout}
title: ${title}
description: 
toc: false
updatedDate: '${updatedDate}'
---

`;

fs.mkdirSync(dir, { recursive: true });

if (fs.existsSync(file)) {
  console.error(`❌ Already exists: ${file}`);
  process.exit(1);
}

fs.writeFileSync(file, content);
console.log(`✅ Created ${file}`);
execSync(`code "${file}"`);