import { readFile, writeFile } from 'node:fs/promises';
import { generalScore, formatPrice, sortPlans, validateDataset, categories } from '../marketplace/js/assessment.js';

const data = JSON.parse(await readFile(new URL('../marketplace/data/marketplace.v1.json', import.meta.url), 'utf8'));
const errors = validateDataset(data);
if (errors.length) throw new Error(errors.join('\n'));
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rows = sortPlans(data.plans).map(p => {
  const provider = data.providers.find(x => x.id === p.providerId);
  return '<tr><th scope="row">' + escape(p.name) + '</th><td>' + escape(categories[provider.category]) +
    '</td><td>' + formatPrice(p) + '</td><td>' + escape(p.accessType) + '</td><td>' +
    (generalScore(p)?.toFixed(1) ?? 'Unknown') + '</td><td>' + p.scores.capacity + ' / 4</td><td>' +
    p.scores.breadth + ' / 3</td><td>' + p.scores.completion + ' / 3</td><td><a href="' +
    escape(provider.sourceReview.evidenceUrl || provider.sourceUrl) + '">Source</a> · ' +
    (p.sourceReview?.status === 'price-and-name-source-match' ? 'Name / price matched' : 'Needs verification') + '</td></tr>';
}).join('\n');
const path = new URL('../marketplace/index.html', import.meta.url);
const html = await readFile(path, 'utf8');
const marker = /<!-- DATA_ROWS_START -->[\s\S]*?<!-- DATA_ROWS_END -->/;
if (!marker.test(html)) throw new Error('Missing table markers');
await writeFile(path, html.replace(marker, '<!-- DATA_ROWS_START -->\n' + rows + '\n<!-- DATA_ROWS_END -->'));
const sources = data.providers.map(p => '<article class="compare-card"><h2>' + escape(p.name) +
  '</h2><p>' + escape(categories[p.category]) + ' · Source review ' + escape(p.sourceReview.date) +
  '</p><p>' + escape(p.sourceReview.note) + '</p><p>' + escape(p.limitations) +
  '</p><p>Regional availability and complete entitlements remain unverified.</p><a href="' +
  escape(p.sourceReview.evidenceUrl || p.sourceUrl) + '">Official evidence ↗</a> · <a href="' +
  escape(p.sourceUrl) + '">Provider page ↗</a></article>').join('\n');
const sourcePage = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Provider Sources | Garage Alchemy</title>' +
  '<meta name="description" content="Provider source notes for the AI Marketplace Index.">' +
  '<link rel="canonical" href="https://garage.dia.net.au/marketplace/sources.html">' +
  '<link rel="stylesheet" href="../site-assets/site.css"><link rel="stylesheet" href="css/marketplace.css"></head>' +
  '<body><header class="site-header shell"><a class="brand" href="../"><span class="brand-mark">GA</span>Garage Alchemy</a>' +
  '<nav><a href="./">Marketplace</a></nav></header><main class="shell"><div class="market-heading">' +
  '<p class="eyebrow">Marketplace / Evidence register</p><h1>Provider source notes</h1>' +
  '<p class="notice">Initial source review on 17 December 2026. These notes do not validate the illustrative scores. ' +
  'Check current regional prices and terms before subscribing.</p></div><div class="specialist-list">' +
  sources + '</div><p><a href="methodology.md">Methodology</a> · <a href="./">Return to index</a></p></main></body></html>\n';
await writeFile(new URL('../marketplace/sources.html', import.meta.url), sourcePage);
const previewIds = ['gemini-free', 'google-ai-plus', 'chatgpt-go', 'google-ai-pro', 'chatgpt-plus'];
const preview = previewIds.map(id => data.plans.find(p => p.id === id));
if (preview.some(p => !p)) throw new Error('Missing preview plan');
const bars = preview.map((p, i) => {
  const x = 105 + i * 92, y = 290 - generalScore(p) * 23.5;
  const face = i === 0 ? 'url(#steel)' : 'url(#face)';
  const top = i === 0 ? '#a5aaac' : '#edbd7d';
  const side = i === 0 ? '#51565c' : '#754b29';
  const label = (y, size, value) => '<text x="' + (x+26) + '" y="' + y +
    '" stroke="none" fill="#f5e2c5" font-family="Consolas,monospace" text-anchor="middle" font-size="' +
    size + '">' + value + '</text>';
  return '<path d="M' + x + ' 290V' + y + 'H' + (x+51) + 'V290Z" fill="' + face + '"/>' +
    '<path d="M' + x + ' ' + y + 'l14 -8h51l-14 8Z" fill="' + top + '"/>' +
    '<path d="M' + (x+51) + ' ' + y + 'l14 -8V282l-14 8Z" fill="' + side + '"/>' +
    (i === 0 ? '<path d="M' + x + ' ' + y + 'h51V290h-51Z" fill="url(#hatch)"/>' : '') +
    label(y-13, 12, generalScore(p).toFixed(1)) +
    label(321, 10, escape(p.name)) +
    label(337, 10, p.price.amount ? '$' + p.price.amount : 'Free');
}).join('\n');
const svgPath = new URL('../site-assets/market-instrument.svg', import.meta.url);
const svg = await readFile(svgPath, 'utf8');
const previewMarker = /<!-- PREVIEW_START -->[\s\S]*?<!-- PREVIEW_END -->/;
if (!previewMarker.test(svg)) throw new Error('Missing preview markers');
await writeFile(svgPath, svg.replace(previewMarker, '<!-- PREVIEW_START -->\n' +
  '<g stroke="#edb66f" stroke-width="1">' + bars +
  '</g><text x="315" y="362" fill="#c6b9a3" font-family="Consolas,monospace" font-size="11" text-anchor="middle" letter-spacing="2">MONTHLY PRICE / USD →</text>\n<!-- PREVIEW_END -->'));
console.log('Updated accessible table, source notes and homepage preview for ' + data.plans.length + ' reference plans.');
