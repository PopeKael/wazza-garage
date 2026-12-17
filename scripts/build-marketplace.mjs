import { readFile, writeFile } from 'node:fs/promises';
import { generalScore, formatPrice, sortPlans, validateDataset, validateResearch, categories } from '../marketplace/js/assessment.js';
import { readingPage, pageHeader, externalLinkAttributes } from './page-template.mjs';

// Keep the shared navigation in sync on the hand-authored public pages.
for (const [file, current] of [['index.html', 'home'], ['ai/index.html', 'ai'], ['marketplace/index.html', 'marketplace']]) {
  const url = new URL('../' + file, import.meta.url);
  const html = await readFile(url, 'utf8');
  const marked = /<!-- SITE_HEADER_START -->[\s\S]*?<!-- SITE_HEADER_END -->/;
  const previous = /<a class="skip-link"[^>]*>[\s\S]*?<\/header>/;
  if (!marked.test(html) && !previous.test(html)) throw new Error('Missing shared header in ' + file);
  await writeFile(url, html.replace(marked.test(html) ? marked : previous, pageHeader('/', current)));
}

const data = JSON.parse(await readFile(new URL('../marketplace/data/marketplace.v1.json', import.meta.url), 'utf8'));
const guides = JSON.parse(await readFile(new URL('../marketplace/data/provider-guides.v1.json', import.meta.url), 'utf8'));
const reviews = JSON.parse(await readFile(new URL('../marketplace/data/plan-reviews.v1.json', import.meta.url), 'utf8'));
const errors = [...validateDataset(data), ...validateResearch(data, guides, reviews)];
if (errors.length) throw new Error(errors.join('\n'));
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const accessLabels = { 'recurring-free':'Recurring free', 'one-time':'One-time access', legacy:'Legacy', paid:'Paid', unconfirmed:'Unconfirmed' };
const statusLabels = { matched:'Price matched', partial:'Partial verification', conflict:'Reference differs', legacy:'Legacy access' };
const rows = sortPlans(data.plans, reviews).map(p => {
  const provider = data.providers.find(x => x.id === p.providerId);
  return '<tr><th scope="row">' + escape(p.name) + '</th><td>' + escape(categories[provider.category]) +
    '</td><td>' + formatPrice(p) + '</td><td>' + escape(accessLabels[reviews.plans[p.id].access]) + '</td><td>' +
    (generalScore(p)?.toFixed(1) ?? 'Unknown') + '</td><td>' + p.scores.capacity + ' / 4</td><td>' +
    p.scores.breadth + ' / 3</td><td>' + p.scores.completion + ' / 3</td><td><a href="' +
    escape(reviews.plans[p.id].sourceUrl) + '" ' + externalLinkAttributes + '>Source</a> · ' +
    escape(statusLabels[reviews.plans[p.id].status]) + '</td></tr>';
}).join('\n');
const path = new URL('../marketplace/index.html', import.meta.url);
const html = await readFile(path, 'utf8');
const marker = /<!-- DATA_ROWS_START -->[\s\S]*?<!-- DATA_ROWS_END -->/;
if (!marker.test(html)) throw new Error('Missing table markers');
await writeFile(path, html.replace(marker, '<!-- DATA_ROWS_START -->\n' + rows + '\n<!-- DATA_ROWS_END -->'));
const sources = data.providers.map(p => {
  const guide = guides.providers[p.id];
  const plans = data.plans.filter(plan => plan.providerId === p.id).map(plan => {
    const r = reviews.plans[plan.id];
    return '<details><summary>' + escape(plan.name) + ' · ' + formatPrice(plan) + ' reference · ' + escape(statusLabels[r.status]) +
      '</summary><p>' + escape(r.finding) + '</p><p>Access · ' + escape(accessLabels[r.access]) +
      '</p><p>Allowance · ' + escape(r.allowance) + '</p><p>Reset · ' + escape(r.reset) +
      '</p><p>Observed monthly price · ' + (r.observedUsd === null ? 'Unconfirmed' : '$' + r.observedUsd.toFixed(2)) +
      '</p><a href="' + escape(r.sourceUrl) + '" ' + externalLinkAttributes + '>Official evidence ↗</a></details>';
  }).join('');
  return '<article class="panel source-card"><p class="eyebrow">' + escape(categories[p.category]) +
    '</p><h2>' + escape(p.name) + '</h2><p><strong>Focus</strong> · ' + escape(guide.focus) +
    '</p><p><strong>Also supports</strong> · ' + escape(guide.secondary.join(', ')) +
    '</p><p><strong>Audience</strong> · ' + escape(guide.audience) + '</p><p><strong>Example</strong> · ' +
    escape(guide.example) + '</p><p><strong>Upgrade</strong> · ' + escape(guide.upgrade) +
    '</p><a href="' + escape(guide.sourceUrl) + '" ' + externalLinkAttributes + '>Provider guide ↗</a>' + plans + '</article>';
}).join('\n');
const sourcePage = readingPage('Provider sources', 'Official source notes for consumer AI plans.', 'sources.html',
  '<div class="market-heading"><p class="eyebrow">Marketplace / Evidence register</p><h1>Provider sources</h1>' +
  '<p class="notice">Reviewed 17 December 2026. Source matches cover listed prices and names. ' +
  'Scores remain provisional. Regional access and complete terms require confirmation.</p>' +
  '<p><a href="methodology.html">Scoring methodology</a> · <a href="./">Return to index</a></p></div>' + sources);
await writeFile(new URL('../marketplace/sources.html', import.meta.url), sourcePage);
const methodPage = readingPage('Scoring methodology', 'How the AI Marketplace Index calculates and reviews scores.', 'methodology.html',
  '<div class="market-heading"><p class="eyebrow">Marketplace / Open methodology</p><h1>Scoring methodology</h1>' +
  '<p class="lede">Version 1.0.0 · Reference assessment 17 December 2026</p></div>' +
  '<section class="panel"><h2>General usefulness</h2><p>Capacity contributes up to 4 points, breadth up to 3 and task completion up to 3. ' +
  'The score is the sum of these contributions on a fixed 0–10 scale.</p>' +
  '<p><strong>Score = capacity + breadth + task completion</strong></p>' +
  '<p>For raw ratings on a 0–10 scale, the equivalent formula is 0.4 × capacity + 0.3 × breadth + 0.3 × completion. ' +
  'The reference values already include these weights.</p></section>' +
  '<section class="panel"><h2>Reading the chart</h2><p>Bars use a fixed scale. Recurring free plans appear first in ascending score order. ' +
  'One-time and legacy access are identified separately. Paid plans follow their reference monthly USD price, then ascending score within each price group.</p>' +
  '<p>Patterns identify the three score contributions. Reference prices can differ from current provider prices. ' +
  'The plan detail and source register record observed differences.</p></section>' +
  '<section class="panel"><h2>Evidence and uncertainty</h2><p>The 47 supplied scores are provisional editorial inputs. ' +
  'Provider documentation supports plan facts and allowances where stated. It does not establish the scores. ' +
  'A price match covers the named monthly price in the reviewed source. Regional eligibility, taxes and terms can vary.</p>' +
  '<p>Specialist excellence, measured productivity and subscription value remain unmeasured. ' +
  'Specialist tests should use category-specific criteria and repeatable tasks.</p>' +
  '<p><a href="sources.html">Provider evidence register</a> · <a href="data/marketplace.v1.json">Reference dataset</a> · ' +
  '<a href="data/provider-guides.v1.json">Provider guides</a> · <a href="data/plan-reviews.v1.json">Plan reviews</a> · ' +
  '<a href="data/design-reference-2026-12-17.csv">Original CSV</a> · <a href="methodology.md">Markdown method</a></p></section>' +
  '<section class="panel"><h2>Propose an improvement</h2><p>Suggest a change with the plan, region, date, official source and a reproducible task. ' +
  'Include the proposed scoring rule and explain how it applies consistently.</p>' +
  '<p><a href="https://github.com/PopeKael/wazza-garage/issues" ' + externalLinkAttributes + '>Open the project issue tracker ↗</a></p></section>');
await writeFile(new URL('../marketplace/methodology.html', import.meta.url), methodPage);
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
