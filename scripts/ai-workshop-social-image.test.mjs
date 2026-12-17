import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const pageUrl = 'https://garage.dia.net.au/ai/';
const imageUrl = 'https://garage.dia.net.au/assets/ai-workshop-social-v1.png';

test('AI Workshop has its own social card and preserves other page images', async () => {
  const html = await readFile(new URL('ai/index.html', root), 'utf8');
  const value = (attribute, key) => {
    const matches = [...html.matchAll(/<meta\b[^>]*>/g)].map(match => match[0])
      .filter(tag => tag.includes(attribute + '="' + key + '"'));
    assert.equal(matches.length, 1, key);
    return matches[0].match(/content="([^"]*)"/)?.[1];
  };
  assert.ok(html.includes('<link rel="canonical" href="' + pageUrl + '">'));
  assert.equal(value('property', 'og:url'), pageUrl);
  assert.equal(value('property', 'og:type'), 'website');
  assert.equal(value('property', 'og:title'), 'AI Workshop | Garage Alchemy');
  assert.equal(value('name', 'twitter:title'), value('property', 'og:title'));
  assert.equal(value('name', 'twitter:description'), value('property', 'og:description'));
  assert.equal(value('name', 'twitter:card'), 'summary_large_image');
  assert.equal(value('property', 'og:image'), imageUrl);
  assert.equal(value('name', 'twitter:image'), imageUrl);
  assert.equal(value('property', 'og:image:type'), 'image/png');
  assert.equal(value('property', 'og:image:width'), '1200');
  assert.equal(value('property', 'og:image:height'), '630');
  assert.ok(value('property', 'og:image:alt').includes('AI Workshop'));
  assert.equal(value('name', 'twitter:image:alt'), value('property', 'og:image:alt'));
  const png = await readFile(new URL(new URL(imageUrl).pathname.slice(1), root));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  for (const [file, image] of [
    ['index.html', 'garage-alchemy-social-v1.png'],
    ['marketplace/index.html', 'ai-marketplace-index-social-v1.png']
  ]) {
    const other = await readFile(new URL(file, root), 'utf8');
    assert.ok(other.includes('https://garage.dia.net.au/assets/' + image));
    assert.ok(!other.includes(imageUrl));
  }
});
