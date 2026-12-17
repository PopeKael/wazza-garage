import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const imageUrl = 'https://garage.dia.net.au/assets/garage-alchemy-social-v1.png';

test('homepage social cards describe the versioned 1200 × 630 PNG', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const value = (attribute, key) => {
    const tag = [...html.matchAll(/<meta\b[^>]*>/g)].map(match => match[0])
      .find(tag => tag.includes(attribute + '="' + key + '"'));
    assert.ok(tag, 'Missing ' + key);
    return tag.match(/content="([^"]*)"/)?.[1];
  };
  assert.equal(value('property', 'og:image'), imageUrl);
  assert.equal(value('name', 'twitter:image'), imageUrl);
  assert.equal(value('property', 'og:image:type'), 'image/png');
  assert.equal(value('property', 'og:image:width'), '1200');
  assert.equal(value('property', 'og:image:height'), '630');
  const alt = value('property', 'og:image:alt');
  assert.ok(alt && alt.includes('Garage Alchemy'));
  assert.equal(value('name', 'twitter:image:alt'), alt);
  const png = await readFile(new URL(new URL(imageUrl).pathname.slice(1), root));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
