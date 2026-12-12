import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY_FIELDS = ['main', 'module', 'types'];
const ARTIFACTS = [
  'dist/index.mjs',
  'dist/index.cjs',
  'dist/index.css',
  'dist/index.d.ts'
];

let failed = false;

function fail(message) {
  failed = true;
  console.error(`Error: ${message}`);
}

function isNonEmptyFile(relativePath) {
  try {
    const stat = fs.statSync(path.resolve(ROOT, relativePath));
    return stat.isFile() && stat.size > 0;
  } catch {
    return false;
  }
}

let packageJson = null;
try {
  packageJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')
  );
} catch (error) {
  fail(`cannot read package.json: ${error.message}`);
}

if (packageJson) {
  for (const field of ENTRY_FIELDS) {
    const entry = packageJson[field];
    if (typeof entry !== 'string' || entry.length === 0) {
      fail(`package.json "${field}" is missing`);
    } else if (!isNonEmptyFile(entry)) {
      fail(
        `package.json "${field}" points at ${entry}, which is missing or empty`
      );
    } else {
      console.log(`PASS package.json "${field}" -> ${entry}`);
    }
  }
}

for (const artifact of ARTIFACTS) {
  if (isNonEmptyFile(artifact)) {
    console.log(`PASS ${artifact}`);
  } else {
    fail(`${artifact} is missing or empty`);
  }
}

const result = spawnSync(
  process.execPath,
  [
    'node_modules/typescript/bin/tsc',
    '-p',
    'scripts/consumer/tsconfig.json'
  ],
  { cwd: ROOT, encoding: 'utf8' }
);

if (result.error) {
  fail(`could not run tsc: ${result.error.message}`);
} else {
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) {
    fail(`consumer type check failed with exit code ${result.status}`);
  }
}

if (failed) {
  process.exit(1);
}

console.log('Consumer types: OK');
