import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const pages = ['index.html', 'marketplace/index.html', 'marketplace/methodology.html',
  'marketplace/sources.html', 'workshop-archive.html'];

test('public pages share the bronze emblem and link home', async () => {
  for (const page of pages) {
    const url = new URL(page, root);
    const html = await readFile(url, 'utf8');
    const brand = html.match(/<a class="brand" href="([^"]+)"><img class="brand-mark" src="([^"]+)" alt=""/);
    assert.ok(brand, page + ' has an accessible brand link');
    assert.equal(new URL(brand[1], url).href, root.href, page + ' links home');
    assert.equal(new URL(brand[2], url).href, new URL('assets/garage-emblem.svg', root).href);
    await access(new URL(brand[2], url));
  }
});

test('homepage retains the headline, primary action and featured chart', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  for (const text of ['Exploring artificial intelligence,', 'one practical question at a time.',
    'Curious about artificial intelligence but not sure where to begin?', 'What does AI really cost?',
    'Explore the AI Index', 'Open the index', 'NO SMOKE. NO MIRRORS.']) {
    assert.ok(html.includes(text), 'Missing ' + text);
  }
  assert.ok(html.includes('site-assets/market-instrument.svg'));
});
