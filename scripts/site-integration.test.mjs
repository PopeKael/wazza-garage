import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const origin = 'https://garage.dia.net.au';
const pages = ['/', '/ai/', '/marketplace/', '/marketplace/methodology.html', '/marketplace/sources.html'];

test('public page links, assets and section destinations resolve locally', async () => {
  for (const page of pages) {
    const pageFile = page.endsWith('/') ? page.slice(1) + 'index.html' : page.slice(1);
    const html = await readFile(new URL(pageFile, root), 'utf8');
    for (const [, value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(value.replaceAll('&amp;', '&'), origin + page);
      if (url.origin !== origin) continue;
      const path = decodeURIComponent(url.pathname).slice(1);
      let file = new URL(path || './', root);
      const info = await stat(file);
      if (info.isDirectory()) file = new URL('index.html', file.href.endsWith('/') ? file : file.href + '/');
      assert.ok((await stat(file)).isFile(), page + ' → ' + value);
      if (url.hash && file.pathname.endsWith('.html')) {
        const destination = await readFile(file, 'utf8');
        assert.ok(destination.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), page + ' → ' + value);
      }
    }
  }
});
