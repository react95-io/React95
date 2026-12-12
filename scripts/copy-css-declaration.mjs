import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'src', 'global.css.d.ts');
const DIST = path.join(ROOT, 'dist');
const TARGET = path.join(DIST, 'global.css.d.ts');

if (!fs.existsSync(SOURCE)) {
  console.error(`Error: ${path.relative(ROOT, SOURCE)} not found`);
  process.exit(1);
}

if (!fs.existsSync(DIST) || !fs.statSync(DIST).isDirectory()) {
  console.error('Error: dist/ not found; run the build first');
  process.exit(1);
}

fs.copyFileSync(SOURCE, TARGET);
console.log('Copied global.css declaration.');
