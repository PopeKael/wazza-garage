import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const pages = ['index.html', 'ai/index.html', 'marketplace/index.html', 'marketplace/methodology.html',
  'marketplace/sources.html'];
const read = file => readFile(new URL(file, root), 'utf8');

test('public pages provide document landmarks, a skip link and image alternatives', async () => {
  for (const page of pages) {
    const html = await read(page);
    assert.match(html, /<html\s[^>]*lang="[^"]+"/i, page);
    assert.equal((html.match(/<h1\b/gi) ?? []).length, 1, page + ' has one main heading');
    assert.match(html, /<main\b[^>]*id="main"/i, page + ' has a skip destination');
    assert.match(html, /class="skip-link"\s+href="#main"/i, page + ' has a skip link');
    for (const [image] of html.matchAll(/<img\b[^>]*>/gi)) assert.match(image, /\balt="/i, page + ' image alternative');
    for (const [, id] of html.matchAll(/aria-controls="([^"]+)"/gi)) {
      assert.ok(html.includes('id="' + id + '"'), page + ' missing controlled element ' + id);
    }
  }
});

test('motion, focus and provisional data have explicit safeguards', async () => {
  const css = await read('site-assets/cinematic.css');
  const site = await read('site-assets/site.css');
  const index = await read('marketplace/index.html');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(site, /:focus-visible/);
  assert.match(await read('marketplace/index.html'), /site-assets\/site.css/);
  assert.match(index, /Provisional ratings and reference prices/);
  assert.match(index, /unverified/);
  assert.match(index, /type="search"/);
});
