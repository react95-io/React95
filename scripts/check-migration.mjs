import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const SRC_DIR = 'src';
const CONFIG_FILE = 'scripts/component-status.json';
const FAMILY_TOTAL = 28;
const LIST_NAMES = ['migrated', 'pending', 'shared', 'legacy'];
const DIST_FILES = ['dist/index.mjs', 'dist/index.cjs', 'dist/index.css'];

let failed = false;

function fail(message) {
  failed = true;
  console.error(`Error: ${message}`);
}

function exists(p) {
  return fs.existsSync(p);
}

function isDirectory(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function listDirectories(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function walkFiles(dir) {
  if (!isDirectory(dir)) {
    return [];
  }

  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(entryPath));
    } else if (entry.isFile()) {
      files.push(entryPath);
    }
  }
  return files;
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function isStoryOrSpec(file) {
  return file.includes('.stories.') || file.includes('.spec.');
}

function isImplementation(file) {
  return (file.endsWith('.ts') || file.endsWith('.tsx')) && !isStoryOrSpec(file);
}

function usesStyledComponents(file) {
  return fs.readFileSync(file, 'utf8').includes('styled-components');
}

function implementationFiles(dir) {
  return walkFiles(dir).filter(isImplementation).sort();
}

// (a) Classification source of truth
const classificationFailures = [];
let classification = {};

if (!exists(CONFIG_FILE)) {
  fail(`Classification file not found: ${CONFIG_FILE}`);
} else {
  try {
    classification = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch (error) {
    fail(`Invalid JSON in ${CONFIG_FILE}: ${error.message}`);
    classification = {};
  }
}

if (!failed) {
  for (const name of LIST_NAMES) {
    if (!Array.isArray(classification[name])) {
      classificationFailures.push(`"${name}" must be an array`);
    }
  }

  if (classificationFailures.length === 0) {
    const seen = new Map();
    for (const name of LIST_NAMES) {
      for (const entry of classification[name]) {
        seen.set(entry, (seen.get(entry) ?? 0) + 1);
      }
    }
    for (const [entry, count] of [...seen.entries()].sort()) {
      if (count > 1) {
        classificationFailures.push(`Name in more than one list: ${entry}`);
      }
    }

    const srcDirs = listDirectories(SRC_DIR);
    for (const dir of srcDirs) {
      if (!seen.has(dir)) {
        classificationFailures.push(`Unclassified family: ${dir}`);
      }
    }
    for (const entry of [...seen.keys()].sort()) {
      if (!isDirectory(path.join(SRC_DIR, entry))) {
        classificationFailures.push(`Classified name is not a directory: ${entry}`);
      }
    }

    const familyCount = classification.migrated.length + classification.pending.length;
    if (familyCount !== FAMILY_TOTAL) {
      classificationFailures.push(
        `Expected ${FAMILY_TOTAL} migrated+pending families, found ${familyCount}`,
      );
    }
  }

  for (const message of classificationFailures) {
    fail(message);
  }
}

const migratedList = Array.isArray(classification.migrated) ? classification.migrated : [];
const pendingList = Array.isArray(classification.pending) ? classification.pending : [];
const legacyList = Array.isArray(classification.legacy) ? classification.legacy : [];

// (b) Family report from implementation files only
console.log('--- Migration report ---');

let migratedCount = 0;
const families = [...migratedList, ...pendingList];

for (const family of families) {
  const dir = path.join(SRC_DIR, family);
  const files = implementationFiles(dir);
  const stillStyled = files.filter(usesStyledComponents);

  if (stillStyled.length === 0) {
    console.log(`[x] ${family}: Migrated to Tailwind`);
    migratedCount += 1;
    if (pendingList.includes(family)) {
      fail(
        `Pending family ${family} has no styled-components; move it to "migrated" and remove "src/${family}" from the tsconfig exclude list`,
      );
    }
  } else {
    console.log(`[ ] ${family}: Still uses styled-components`);
    if (migratedList.includes(family)) {
      fail(`${family} is listed as migrated but ${toPosix(stillStyled[0])} uses styled-components`);
    }
  }
}

if (migratedCount !== migratedList.length) {
  fail(
    `Report says ${migratedCount} migrated families but ${CONFIG_FILE} lists ${migratedList.length} under "migrated"`,
  );
}

console.log(`Progress: ${migratedCount}/${FAMILY_TOTAL} families migrated`);

// (c) Stories and specs are reported separately and never counted above
const allSrcFiles = walkFiles(SRC_DIR);
const stories = allSrcFiles.filter((file) => file.includes('.stories.'));
const specs = allSrcFiles.filter((file) => file.includes('.spec.'));
const storiesWithStyled = stories.filter(usesStyledComponents).length;
const specsWithStyled = specs.filter(usesStyledComponents).length;

console.log(
  `Stories (reported separately): ${stories.length} files, ${storiesWithStyled} mention styled-components`,
);
console.log(
  `Specs (reported separately): ${specs.length} files, ${specsWithStyled} mention styled-components`,
);

// (d) Compiler-scope sync
const tsc = spawnSync(
  process.execPath,
  ['node_modules/typescript/bin/tsc', '--listFilesOnly', '-p', 'tsconfig.json'],
  { encoding: 'utf8' },
);

let compilerInSync = true;

if (tsc.error) {
  compilerInSync = false;
  fail(`Could not run the TypeScript compiler: ${tsc.error.message}`);
} else if (tsc.status !== 0) {
  compilerInSync = false;
  if (tsc.stderr) {
    process.stderr.write(tsc.stderr);
  }
  fail(`TypeScript compiler exited with code ${tsc.status}`);
} else {
  const listedFiles = new Set(
    tsc.stdout
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((file) => toPosix(path.isAbsolute(file) ? path.relative(process.cwd(), file) : file)),
  );
  const srcFiles = [...listedFiles].filter((file) => file === SRC_DIR || file.startsWith(`${SRC_DIR}/`));

  const migratedImpl = migratedList
    .flatMap((family) => implementationFiles(path.join(SRC_DIR, family)))
    .map(toPosix)
    .sort();
  const pendingImpl = [...pendingList, ...legacyList]
    .flatMap((family) => implementationFiles(path.join(SRC_DIR, family)))
    .map(toPosix)
    .sort();

  for (const file of migratedImpl) {
    if (!listedFiles.has(file)) {
      compilerInSync = false;
      fail(`Compiler scope is missing migrated implementation file: ${file}`);
    }
  }

  for (const file of pendingImpl) {
    if (listedFiles.has(file)) {
      compilerInSync = false;
      fail(`Compiler scope wrongly includes pending/legacy implementation file: ${file}`);
    }
  }

  for (const file of [...listedFiles].sort()) {
    if (isStoryOrSpec(file)) {
      compilerInSync = false;
      fail(`Compiler scope wrongly includes stories/spec file: ${file}`);
    }
  }

  if (compilerInSync) {
    console.log(`Compiler scope: in sync (${srcFiles.length} src files covered)`);
  }
}

// (e) Built library leakage
const missingDist = DIST_FILES.filter((file) => !exists(file));

if (missingDist.length > 0) {
  for (const file of missingDist) {
    fail(`Missing built file: ${file}`);
  }
  fail('Run npm run build first.');
} else {
  let leaked = false;
  for (const file of DIST_FILES) {
    if (usesStyledComponents(file)) {
      leaked = true;
      fail(`styled-components found in ${file}`);
    }
  }
  if (!leaked) {
    console.log('Leakage check PASSED.');
  }
}

if (failed) {
  process.exit(1);
}
