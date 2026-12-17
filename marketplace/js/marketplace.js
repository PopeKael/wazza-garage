import { categories, specialistCriteria, generalScore, formatPrice, filterPlans, validateDataset, validateResearch, scoreParts, stackSegments, popupPosition } from './assessment.js';

const $ = id => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const selected = new Set();
const accessLabels = { 'recurring-free':'Recurring free', 'one-time':'One-time access', legacy:'Legacy', paid:'Paid', unconfirmed:'Unconfirmed' };
const statusLabels = { matched:'Price matched', partial:'Partial verification', conflict:'Reference differs', legacy:'Legacy access' };
let data, guides, reviews, mode = 'general', tipButton, tipTimer;
const providerFor = plan => data.providers.find(p => p.id === plan.providerId);
const planFor = id => data.plans.find(p => p.id === id);
const guideFor = plan => guides.providers[plan.providerId];
const reviewFor = plan => reviews.plans[plan.id];
const scoreText = plan => generalScore(plan) === null ? 'Unknown' : generalScore(plan).toFixed(1);

function sourceLink(url, label = 'Official source ↗') {
  const a = element('a', label);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

function scoringBars(plan) {
  const list = element('div', undefined, 'score-bars');
  for (const part of scoreParts) {
    const value = plan.scores[part.key];
    const row = element('div', undefined, 'score-row');
    const label = element('div', undefined, 'score-label');
    label.append(element('span', part.label), element('strong', (value ?? '?') + ' / ' + part.max));
    const track = element('div', undefined, 'score-track');
    track.setAttribute('aria-hidden', 'true');
    const fill = element('span', undefined, 'score-fill segment-' + part.key);
    fill.style.width = (value === null ? 0 : value / part.max * 100) + '%';
    track.append(fill);
    row.append(label, track);
    list.append(row);
  }
  return list;
}

function detailContent(plan, removable = false) {
  const provider = providerFor(plan), guide = guideFor(plan), review = reviewFor(plan);
  const box = element('div', undefined, 'detail-content');
  box.append(element('p', categories[provider.category] + ' / ' + accessLabels[review.access], 'eyebrow'));
  box.append(element('h3', plan.name + ' · ' + formatPrice(plan) + '/mo reference'));
  box.append(element('p', guide.focus + '. ' + guide.secondary.join(' · ') + '.'));
  box.append(element('p', 'For ' + guide.audience.toLowerCase() + '. Example · ' + guide.example));
  box.append(element('p', 'General usefulness ' + scoreText(plan) + ' / 10', 'detail-score'), scoringBars(plan));
  box.append(element('p', statusLabels[review.status] + ' · Checked ' + review.checkedAt, 'card-status'));
  box.append(element('p', review.finding), element('p', 'Allowance · ' + review.allowance),
    element('p', 'Reset · ' + review.reset), element('p', 'Upgrade · ' + guide.upgrade));
  if (review.observedUsd !== null && review.observedUsd !== plan.price.amount) {
    box.append(element('p', 'Observed monthly price · $' + review.observedUsd.toFixed(2) + ' USD', 'notice'));
  }
  box.append(element('p', 'Regional availability and complete terms remain unverified. Scores are provisional editorial inputs.', 'muted'));
  box.append(sourceLink(review.sourceUrl), document.createTextNode(' · '), sourceLink(guide.sourceUrl, 'Provider guide ↗'));
  if (removable) {
    const remove = element('button', 'Remove from comparison');
    remove.type = 'button';
    remove.addEventListener('click', () => toggle(plan.id));
    box.append(remove);
  }
  return box;
}

function showDetail(plan) {
  $('detail').replaceChildren(detailContent(plan));
}

function hideTip() {
  clearTimeout(tipTimer);
  if (tipButton) tipButton.removeAttribute('aria-describedby');
  tipButton = null;
  $('rollover').hidden = true;
}

function showTip(plan, button) {
  clearTimeout(tipTimer);
  const tip = $('rollover'), provider = providerFor(plan), guide = guideFor(plan);
  if (tipButton !== button) {
    hideTip();
    tipButton = button;
    tip.replaceChildren(
      element('p', provider.name + ' / ' + categories[provider.category], 'eyebrow'),
      element('h3', plan.name + ' · ' + formatPrice(plan) + '/mo'),
      element('p', guide.focus + ' · ' + provider.capability + '.', 'tip-description'),
      element('p', 'Usefulness ' + scoreText(plan) + ' / 10', 'tip-score'),
      scoringBars(plan)
    );
    button.setAttribute('aria-describedby', 'rollover');
  }
  tip.hidden = false;
  const position = popupPosition(button.querySelector('.bar-track').getBoundingClientRect(),
    tip.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight });
  tip.style.left = position.x + 'px';
  tip.style.top = position.y + 'px';
}

function toggle(id) {
  if (selected.has(id)) selected.delete(id);
  else if (selected.size < 3) selected.add(id);
  else {
    $('selection-message').textContent = 'Three plans selected. Remove one to add another.';
    return;
  }
  $('selection-message').textContent = selected.size + ' of 3 plans selected.';
  document.querySelectorAll('[data-plan]').forEach(button => {
    button.setAttribute('aria-pressed', String(selected.has(button.dataset.plan)));
    const action = button.querySelector('.bar-action');
    if (action) action.textContent = selected.has(button.dataset.plan) ? 'Selected' : 'Compare';
  });
  renderComparison();
}

function renderComparison() {
  const target = $('comparison');
  target.replaceChildren();
  $('clear-selection').hidden = !selected.size;
  if (!selected.size) {
    target.append(element('p', 'Select up to three plans to retain their details here.', 'muted'));
    return;
  }
  const grid = element('div', undefined, 'comparison-grid');
  for (const id of selected) {
    const card = element('article', undefined, 'compare-card');
    card.append(detailContent(planFor(id), true));
    grid.append(card);
  }
  target.append(grid);
}

function makeBar(plan) {
  const button = element('button', undefined, 'bar-button');
  button.type = 'button';
  button.dataset.plan = plan.id;
  button.setAttribute('aria-pressed', String(selected.has(plan.id)));
  button.setAttribute('aria-label', plan.name + ', ' + formatPrice(plan) + ' per month, ' + scoreText(plan) +
    ' out of 10. ' + scoreParts.map(p => p.label + ' ' + plan.scores[p.key] + ' of ' + p.max).join(', ') + '. Toggle comparison.');
  const track = element('span', undefined, 'bar-track');
  track.setAttribute('aria-hidden', 'true');
  const stack = element('span', undefined, 'bar-stack');
  for (const segment of stackSegments(plan)) {
    const piece = element('span', undefined, 'stack-segment segment-' + segment.key);
    piece.style.bottom = segment.bottom + '%';
    piece.style.height = segment.height + '%';
    stack.append(piece);
  }
  const score = element('span', scoreText(plan), 'bar-score');
  score.style.bottom = (generalScore(plan) ?? 0) * 10 + '%';
  track.append(stack, score);
  button.append(track, element('span', plan.name, 'bar-name'), element('span', formatPrice(plan), 'bar-price'),
    element('span', accessLabels[reviewFor(plan).access], 'bar-access'),
    element('span', selected.has(plan.id) ? 'Selected' : 'Compare', 'bar-action'));
  button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') showTip(plan, button); });
  button.addEventListener('pointerleave', () => {
    if (tipButton === button && !button.matches(':focus-visible')) {
      clearTimeout(tipTimer);
      tipTimer = setTimeout(hideTip, 180);
    }
  });
  button.addEventListener('focus', () => { if (button.matches(':focus-visible')) showTip(plan, button); });
  button.addEventListener('blur', () => { if (tipButton === button) hideTip(); });
  button.addEventListener('keydown', event => { if (event.key === 'Escape') hideTip(); });
  button.addEventListener('click', () => { showDetail(plan); toggle(plan.id); });
  return button;
}

function render() {
  hideTip();
  const budget = $('budget').value === '' ? Infinity : Math.max(0, Number($('budget').value));
  const category = $('category').value;
  const plans = filterPlans(data.plans, data.providers, {
    category, budget, query: $('search').value, access: $('access').value, reviews
  });
  $('result-count').textContent = plans.length + ' matching plans';
  $('chart').replaceChildren(...plans.map(makeBar));
  $('chart-scroll').scrollLeft = 0;
  $('specialist-list').replaceChildren();
  $('specialist-note').textContent = (category === 'all' ? 'Choose a category above to compare specialists within that field.' :
    'Suggested criteria · ' + specialistCriteria[category].join(' · ') + '.') +
    ' Specialist excellence is unmeasured for these reference plans.';
  for (const plan of category === 'all' ? [] : plans) {
    const provider = providerFor(plan), guide = guideFor(plan);
    const card = element('article', undefined, 'specialist-card');
    card.append(element('p', categories[provider.category], 'eyebrow'), element('h3', plan.name),
      element('p', formatPrice(plan) + '/mo reference · ' + accessLabels[reviewFor(plan).access]),
      element('p', guide.focus + ' · ' + guide.example), element('p', 'Specialist score · unmeasured', 'muted'));
    const button = element('button', 'Toggle comparison');
    button.type = 'button';
    button.dataset.plan = plan.id;
    button.setAttribute('aria-pressed', String(selected.has(plan.id)));
    button.addEventListener('click', () => { showDetail(plan); toggle(plan.id); });
    card.append(button);
    $('specialist-list').append(card);
  }
  if (plans.length) showDetail(plans[0]);
  else $('detail').replaceChildren(element('p', 'No matching plans. Try a higher budget or fewer filters.'));
}

function setMode(next) {
  hideTip();
  mode = next;
  $('general-view').setAttribute('aria-pressed', String(mode === 'general'));
  $('specialist-view').setAttribute('aria-pressed', String(mode === 'specialist'));
  $('general-chart').hidden = mode !== 'general';
  $('specialists').hidden = mode !== 'specialist';
}

async function start() {
  const files = ['marketplace.v1.json', 'provider-guides.v1.json', 'plan-reviews.v1.json'];
  const loaded = await Promise.all(files.map(async file => {
    const response = await fetch(new URL('../data/' + file, import.meta.url));
    if (!response.ok) throw new Error('Could not load ' + file);
    return response.json();
  }));
  [data, guides, reviews] = loaded;
  const errors = [...validateDataset(data), ...validateResearch(data, guides, reviews)];
  if (errors.length) throw new Error(errors.join(' · '));
  for (const [id, label] of Object.entries(categories)) {
    const option = element('option', label);
    option.value = id;
    $('category').append(option);
  }
  const params = new URLSearchParams(location.search);
  if (Object.hasOwn(categories, params.get('category'))) $('category').value = params.get('category');
  const accessParam = { free:'recurring-free', subscription:'paid', trial:'one-time', legacy:'legacy' }[params.get('access')] || params.get('access');
  if (['recurring-free','paid','one-time','legacy','unconfirmed'].includes(accessParam)) $('access').value = accessParam;
  if (params.get('budget') !== null && Number.isFinite(Number(params.get('budget'))) && Number(params.get('budget')) >= 0) $('budget').value = params.get('budget');
  $('controls').hidden = false;
  $('general-view').addEventListener('click', () => setMode('general'));
  $('specialist-view').addEventListener('click', () => setMode('specialist'));
  if (params.get('view') === 'specialist') setMode('specialist');
  for (const id of ['search','budget','category','access']) $(id).addEventListener('input', render);
  $('previous').addEventListener('click', () => $('chart-scroll').scrollBy({ left: -$('chart-scroll').clientWidth * .8, behavior: 'smooth' }));
  $('next').addEventListener('click', () => $('chart-scroll').scrollBy({ left: $('chart-scroll').clientWidth * .8, behavior: 'smooth' }));
  $('price-jump').addEventListener('change', event => {
    if (event.target.value === '') return;
    const min = Number(event.target.value);
    const max = min === 0 ? 0 : min === .01 ? 9.99 : min === 10 ? 19.99 : min === 20 ? 49.99 : Infinity;
    const button = [...document.querySelectorAll('.bar-button')].find(b => {
      const price = planFor(b.dataset.plan).price.amount;
      return price >= min && price <= max;
    });
    if (button) $('chart-scroll').scrollTo({ left: button.offsetLeft, behavior: 'smooth' });
    else $('selection-message').textContent = 'No plans in that price range with the current filters.';
    event.target.value = '';
  });
  $('clear-selection').addEventListener('click', () => { selected.clear(); renderComparison(); render(); $('selection-message').textContent = 'Selection cleared.'; });
  window.addEventListener('scroll', hideTip, true);
  window.addEventListener('resize', hideTip);
  $('rollover').addEventListener('pointerenter', () => clearTimeout(tipTimer));
  $('rollover').addEventListener('pointerleave', () => {
    if (tipButton && !tipButton.matches(':focus-visible')) hideTip();
  });
  window.addEventListener('keydown', event => { if (event.key === 'Escape') hideTip(); });
  render();
}
start().catch(error => {
  $('result-count').textContent = 'Interactive view unavailable. Use the full table below. ' + error.message;
  $('general-chart').hidden = true;
});
