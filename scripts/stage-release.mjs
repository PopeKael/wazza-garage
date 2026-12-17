import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Stage only tracked public files. A pre-existing stage is never overwritten.
const root = new URL('../', import.meta.url);
const cwd = fileURLToPath(root);
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD');
const tracked = git('ls-tree', '-r', '--name-only', '-z', 'HEAD').split('\0').filter(Boolean);
const rootFiles = new Set(['index.html', 'ai/index.html', 'workshop-archive.html', 'style.css', 'robots.txt', 'sitemap.xml',
  'marketplace/index.html', 'marketplace/methodology.html', 'marketplace/sources.html', 'marketplace/methodology.md',
  'marketplace/css/marketplace.css', 'marketplace/js/assessment.js', 'marketplace/js/marketplace.js',
  'marketplace/data/marketplace.v1.json', 'marketplace/data/provider-guides.v1.json',
  'marketplace/data/plan-reviews.v1.json', 'marketplace/data/design-reference-2026-12-17.csv']);
const publicFile = file => rootFiles.has(file) ||
  /^(assets|images|site-assets)\/[^/]+\.(svg|png|jpe?g|webp|css|js)$/i.test(file) && !file.includes('/.');
const files = tracked.filter(publicFile);
if ([...rootFiles].some(file => !files.includes(file))) throw new Error('A required public file is missing from HEAD');
await mkdir(path.join(cwd, 'build'), { recursive: true });
const stage = path.join(cwd, 'build', 'release-public');
await mkdir(stage);
const manifest = [];
for (const file of files) {
  // Read from the commit so unrelated working-tree edits cannot enter a release.
  const bytes = execFileSync('git', ['show', commit + ':' + file], { cwd, maxBuffer: 100 * 1024 * 1024 });
  const target = path.join(stage, ...file.split('/'));
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  manifest.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length });
}
await writeFile(path.join(cwd, 'build', 'release-manifest-' + commit + '.json'),
  JSON.stringify({ commit, files: manifest }, null, 2) + '\n', { flag: 'wx' });
console.log('Staged ' + files.length + ' public files from ' + commit);
