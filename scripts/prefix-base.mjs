import fs from 'node:fs';
import path from 'node:path';

const configText = fs.readFileSync('astro.config.mjs', 'utf8');
const match = configText.match(/base:\s*['"]([^'"]+)['"]/);
const base = match ? match[1].replace(/\/+$/, '') : '';

if (!base || base === '/') {
  process.exit(0);
}

const distDir = path.resolve('dist');
const baseName = base.slice(1); // e.g. "rtob-web"

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.html')) {
      let html = fs.readFileSync(full, 'utf8');
      const re = new RegExp(`((?:href|src)=["'])/(?!${baseName}/|/)`, 'g');
      const updated = html.replace(re, `$1${base}/`);
      if (updated !== html) {
        fs.writeFileSync(full, updated, 'utf8');
      }
    }
  }
}

walk(distDir);
console.log(`Prefixed root-relative href/src attributes with "${base}" in dist/*.html`);
