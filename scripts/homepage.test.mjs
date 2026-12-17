import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const pages = ['index.html', 'ai/index.html', 'marketplace/index.html', 'marketplace/methodology.html',
  'marketplace/sources.html'];

test('public pages share the bronze emblem and link home', async () => {
  for (const page of pages) {
    const url = new URL(page, root);
    const html = await readFile(url, 'utf8');
    const brand = html.match(/<a class="brand" href="([^"]+)"><img class="brand-mark" src="([^"]+)" alt=""/);
    assert.ok(brand, page + ' has an accessible brand link');
    assert.equal(brand[1], '/', page + ' links home');
    assert.equal(brand[2], '/assets/garage-emblem.svg');
    await access(new URL(brand[2].slice(1), root));
  }
});

test('AI Workshop retains the headline, primary action and featured chart', async () => {
  const html = await readFile(new URL('ai/index.html', root), 'utf8');
  for (const text of ['Exploring artificial intelligence,', 'one practical question at a time.',
    'Curious about artificial intelligence but not sure where to begin?', 'What does AI really cost?',
    'Explore the AI Index', 'Open the index', 'NO SMOKE. NO MIRRORS.']) {
    assert.ok(html.includes(text), 'Missing ' + text);
  }
  assert.ok(html.includes('site-assets/market-instrument.svg'));
});

test('the main landing page retains the workshop and links to AI', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  for (const text of ['Ideas are only useful', 'id="workbench"', 'id="field-notes"',
    'id="closing"', 'data-video-id=', 'Explore the AI Workshop']) assert.ok(html.includes(text), text);
  assert.match(html, /class="button-link primary" href="#inside-garage"/);
  for (const href of ['/ai/', '/marketplace/', '#workbench']) assert.ok(html.includes('href="' + href + '"'));
});

test('cinematic entry remains usable without motion or JavaScript', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const css = await readFile(new URL('site-assets/cinematic.css', root), 'utf8');
  assert.ok(html.includes('id="inside-garage"'));
  assert.ok(html.includes('href="#inside-garage"'));
  assert.ok(!html.includes("classList.add('js')"));
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
  assert.match(css, /@supports \(animation-timeline: scroll\(\)\)/);
});
