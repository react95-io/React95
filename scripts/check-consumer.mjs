import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REQUIRED_ARTIFACTS = [
  'dist/index.mjs',
  'dist/index.cjs',
  'dist/index.css',
  'dist/index.d.ts',
  'dist/global.css.d.ts'
];

const EMBEDDED_RUNTIME_MARKERS = [
  'react-jsx-runtime.production',
  'react-jsx-runtime.development'
];

// Written into the temporary fixture. Kept as a string so the check owns the
// fixture end to end and does not depend on files in the repository.
const RENDER_SCRIPT = `import { createRequire } from 'node:module';
import React from 'react';
import { renderToString } from 'react-dom/server';

function assert(condition, message) {
  if (!condition) {
    console.error('Error: ' + message);
    process.exit(1);
  }
}

assert(
  React.version.startsWith('19.'),
  'expected React 19 in the fixture, got ' + React.version
);
console.log('React ' + React.version);

const require = createRequire(import.meta.url);

function renderEntry(entry, lib) {
  const { Frame, Button } = lib;

  assert(
    Frame && (typeof Frame === 'function' || typeof Frame === 'object'),
    entry + ': Frame export is missing'
  );
  assert(
    Button && (typeof Button === 'function' || typeof Button === 'object'),
    entry + ': Button export is missing'
  );

  const html = renderToString(
    React.createElement(
      Frame,
      { variant: 'window' },
      React.createElement(Button, null, 'OK')
    )
  );

  for (const needle of ['OK', 'border-window', 'border-raised']) {
    assert(
      html.includes(needle),
      entry + ': rendered HTML is missing ' + needle
    );
  }

  console.log('PASS ' + entry + ' rendered Frame and Button');
}

renderEntry('cjs', require('react95-tailwind'));
renderEntry('esm', await import('react95-tailwind/dist/index.mjs'));
`;

function fail(message) {
  throw new Error(message);
}

function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function isFile(absolutePath) {
  try {
    return fs.statSync(absolutePath).isFile();
  } catch {
    return false;
  }
}

function assertEsmImports(source, specifier, label) {
  const pattern = new RegExp(`from\\s+["']${specifier}["']`);
  if (!pattern.test(source)) {
    fail(`${label} does not import "${specifier}"`);
  }
}

function assertCjsRequires(source, specifier, label) {
  const pattern = new RegExp(`require\\(\\s*["']${specifier}["']\\s*\\)`);
  if (!pattern.test(source)) {
    fail(`${label} does not require "${specifier}"`);
  }
}

function assertNoEmbeddedRuntime(source, label) {
  for (const marker of EMBEDDED_RUNTIME_MARKERS) {
    if (source.includes(marker)) {
      fail(`${label} embeds ${marker}`);
    }
  }
}

function installedVersion(name) {
  const manifestPath = path.join(ROOT, 'node_modules', name, 'package.json');
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    fail(`cannot read ${name} version from node_modules: ${error.message}`);
  }
  if (typeof manifest.version !== 'string' || !manifest.version.startsWith('19.')) {
    fail(
      `${name} ${manifest.version} is not React 19. Apply the R95-2 dependency commit.`
    );
  }
  return manifest.version;
}

function main() {
  // 1. Build artifacts must exist.
  const missing = REQUIRED_ARTIFACTS.filter(
    (artifact) => !isFile(path.join(ROOT, artifact))
  );
  if (missing.length > 0) {
    fail(`missing build artifacts: ${missing.join(', ')}. Run npm run build first.`);
  }

  // 2. Static runtime assertions on the built files.
  const esm = readRepoFile('dist/index.mjs');
  const cjs = readRepoFile('dist/index.cjs');

  assertEsmImports(esm, 'react', 'dist/index.mjs');
  assertEsmImports(esm, 'react/jsx-runtime', 'dist/index.mjs');
  assertNoEmbeddedRuntime(esm, 'dist/index.mjs');

  assertCjsRequires(cjs, 'react', 'dist/index.cjs');
  assertCjsRequires(cjs, 'react/jsx-runtime', 'dist/index.cjs');
  assertNoEmbeddedRuntime(cjs, 'dist/index.cjs');

  console.log('PASS bundle uses the consumer React runtime (esm, cjs)');

  // 3. The repository itself must be installed against React 19.
  const reactVersion = installedVersion('react');
  const reactDomVersion = installedVersion('react-dom');

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r95-consumer-'));
  try {
    // 4. Pack the library.
    const packDir = path.join(tempDir, 'pack');
    fs.mkdirSync(packDir);

    let packOutput;
    try {
      packOutput = execFileSync(
        'npm',
        ['pack', '--json', '--pack-destination', packDir],
        { cwd: ROOT, encoding: 'utf8', timeout: 180000 }
      );
    } catch (error) {
      fail(`npm pack failed: ${error.message}`);
    }

    let tarball = null;
    try {
      const parsed = JSON.parse(packOutput);
      if (Array.isArray(parsed) && parsed[0] && typeof parsed[0].filename === 'string') {
        tarball = path.join(packDir, parsed[0].filename);
      }
    } catch {
      // Fall through to scanning the pack directory.
    }
    if (!tarball || !fs.existsSync(tarball)) {
      const produced = fs.readdirSync(packDir).find((entry) => entry.endsWith('.tgz'));
      tarball = produced ? path.join(packDir, produced) : null;
    }
    if (!tarball) {
      fail('npm pack did not produce a tarball');
    }
    console.log(`PASS packed ${path.basename(tarball)}`);

    // 5. Write the React 19 fixture and install the tarball into it.
    const fixtureDir = path.join(tempDir, 'fixture');
    fs.mkdirSync(fixtureDir);

    const fixtureManifest = {
      name: 'r95-consumer-fixture',
      private: true,
      type: 'module',
      dependencies: {
        react: reactVersion,
        'react-dom': reactDomVersion,
        'react95-tailwind': `file:${tarball}`
      }
    };
    fs.writeFileSync(
      path.join(fixtureDir, 'package.json'),
      `${JSON.stringify(fixtureManifest, null, 2)}\n`
    );
    fs.writeFileSync(path.join(fixtureDir, 'render.mjs'), RENDER_SCRIPT);

    try {
      execFileSync(
        'npm',
        ['install', '--no-audit', '--no-fund', '--loglevel=error'],
        {
          cwd: fixtureDir,
          encoding: 'utf8',
          timeout: 300000,
          stdio: ['ignore', 'pipe', 'pipe']
        }
      );
    } catch (error) {
      const detail = error.stderr ? `\n${error.stderr.trim()}` : '';
      fail(`npm install in the fixture failed: ${error.message}${detail}`);
    }
    console.log(`PASS installed react95-tailwind into a React ${reactVersion} fixture`);

    // 7. The installed tarball must use the consumer React runtime too.
    const installedEsm = fs.readFileSync(
      path.join(fixtureDir, 'node_modules', 'react95-tailwind', 'dist', 'index.mjs'),
      'utf8'
    );
    assertEsmImports(installedEsm, 'react/jsx-runtime', 'installed dist/index.mjs');
    assertNoEmbeddedRuntime(installedEsm, 'installed dist/index.mjs');
    console.log('PASS installed tarball imports the consumer React runtime');

    // 6. Render Frame and Button through both entry points.
    let renderOutput;
    try {
      renderOutput = execFileSync(process.execPath, ['render.mjs'], {
        cwd: fixtureDir,
        encoding: 'utf8',
        timeout: 120000,
        stdio: ['ignore', 'pipe', 'pipe']
      });
    } catch (error) {
      if (error.stdout) process.stdout.write(error.stdout);
      if (error.stderr) process.stderr.write(error.stderr);
      fail(`fixture render failed: ${error.message}`);
    }
    process.stdout.write(renderOutput);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  console.log('Consumer smoke test PASSED');
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
