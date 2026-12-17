import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pageHeader, pageFooter } from './page-template.mjs';

const pages = ['index.html', 'ai/index.html', 'marketplace/index.html', 'marketplace/methodology.html',
  'marketplace/sources.html', 'workshop-archive.html'];
const root = new URL('../', import.meta.url);
const attr = (tag, name) => tag.match(new RegExp('\\s' + name + '="([^"]*)"', 'i'))?.[1];

function checkLinks(html, label) {
  for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(tag, 'href');
    if (!href) continue;
    const external = /^(?:https?:)?\/\//i.test(href) && new URL(href, 'https://garage.dia.net.au/').hostname !== 'garage.dia.net.au';
    if (external) {
      assert.equal(attr(tag, 'target'), '_blank', label + ' ' + href);
      assert.deepEqual(new Set((attr(tag, 'rel') ?? '').split(/\s+/)), new Set(['noopener', 'noreferrer']), label + ' ' + href);
    } else {
      assert.ok(!attr(tag, 'target') || attr(tag, 'target') === '_self', label + ' internal link ' + href);
    }
    if (attr(tag, 'class') === 'brand') assert.equal(href, '/', label + ' brand destination');
  }
}

test('public pages and shared templates follow navigation rules', async () => {
  for (const page of pages) checkLinks(await readFile(new URL(page, root), 'utf8'), page);
  checkLinks(pageHeader('../', 'marketplace'), 'header template');
  checkLinks(pageFooter('../'), 'footer template');
});
