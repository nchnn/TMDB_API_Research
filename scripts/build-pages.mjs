#!/usr/bin/env node
/**
 * Regenerates every endpoint explorer page from the shared shell template
 * (src/templates/page.html), the page registry (src/pages/index.mjs) and the
 * per-page control card fragments (src/pages/<slug>.controls.html).
 *
 * Page behavior lives in assets/js/pages/<slug>.js and is loaded externally.
 *
 * Usage:
 *   node scripts/build-pages.mjs           Write all pages
 *   node scripts/build-pages.mjs --check   Exit 1 if any generated page is stale
 *
 * Zero dependencies. Generated HTML stays static and works from file://.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_PATH = path.join(ROOT, 'src', 'templates', 'page.html');
const REGISTRY_PATH = path.join(ROOT, 'src', 'pages', 'index.mjs');

const CONTROL_INDENT = '      '; // controls sit inside `    <div class="control-card">`

function indentControls(fragment) {
  return fragment
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => (line.trim() ? CONTROL_INDENT + line : line))
    .join('\n')
    .replace(/\n+$/, '');
}

function renderPage(template, page, controls) {
  const values = {
    title: page.title,
    breadcrumb: page.breadcrumb,
    heading: page.heading,
    endpointUrl: page.endpointUrl,
    description: page.description,
    root: page.root,
    slug: page.slug,
    controls: indentControls(controls),
  };

  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in values)) throw new Error(`Unknown template placeholder: ${match}`);
    return values[key];
  });
}

async function main() {
  const check = process.argv.includes('--check');
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8').replace(/\r\n/g, '\n');
  const { default: pages } = await import(pathToFileURL(REGISTRY_PATH).href);

  const errors = [];
  const seenSlugs = new Set();
  const seenPaths = new Set();
  let changed = 0;
  let written = 0;

  for (const page of pages) {
    if (seenSlugs.has(page.slug)) errors.push(`Duplicate slug: ${page.slug}`);
    if (seenPaths.has(page.path)) errors.push(`Duplicate output path: ${page.path}`);
    seenSlugs.add(page.slug);
    seenPaths.add(page.path);

    const controlsPath = path.join(ROOT, 'src', 'pages', `${page.slug}.controls.html`);
    const scriptPath = path.join(ROOT, 'assets', 'js', 'pages', `${page.slug}.js`);
    if (!fs.existsSync(controlsPath)) {
      errors.push(`Missing controls fragment: ${path.relative(ROOT, controlsPath)}`);
      continue;
    }
    if (!fs.existsSync(scriptPath)) {
      errors.push(`Missing page script: ${path.relative(ROOT, scriptPath)}`);
      continue;
    }

    const controls = fs.readFileSync(controlsPath, 'utf8');
    const output = renderPage(template, page, controls);
    const outPath = path.join(ROOT, page.path);
    const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : null;

    if (current === output) continue;
    changed++;
    if (check) {
      errors.push(`Stale: ${page.path} (run: node scripts/build-pages.mjs)`);
      continue;
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output);
    written++;
    console.log(`  wrote ${page.path}`);
  }

  if (errors.length) {
    console.error(errors.map((e) => `ERROR: ${e}`).join('\n'));
    process.exit(1);
  }
  if (check) {
    console.log(`OK: all ${pages.length} generated pages are up to date.`);
  } else {
    console.log(`Done: ${pages.length} pages checked, ${written} written, ${changed - written} unchanged.`);
  }
}

main();
