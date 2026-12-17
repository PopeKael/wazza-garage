import { categories, specialistCriteria, generalScore, formatPrice, filterPlans, validateDataset } from './assessment.js';

const $ = id => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const selected = new Set();
let data, mode = 'general', activeId;
const providerFor = plan => data.providers.find(p => p.id === plan.providerId);
const planFor = id => data.plans.find(p => p.id === id);

function detailContent(plan, removable = false) {
  const provider = providerFor(plan);
  const box = element('div', undefined, 'detail-content');
  box.append(element('p', categories[provider.category] + ' / ' + plan.accessType, 'eyebrow'));
  box.append(element('h3', plan.name + ' · ' + formatPrice(plan) + '/mo'));
  box.append(element('p', provider.capability + '.'));
  box.append(element('p', 'General usefulness ' + (generalScore(plan)?.toFixed(1) ?? 'Unknown') + ' / 10'));
  const breakdown = element('ul', undefined, 'breakdown');
  for (const [label, key, max] of [['Capacity','capacity',4], ['Breadth','breadth',3], ['Completion','completion',3]]) {
    breakdown.append(element('li', label + ' ' + (plan.scores[key] ?? 'Unknown') + ' / ' + max));
  }
  box.append(breakdown, element('p', provider.sourceReview.note, 'muted'));
  box.append(element('p', 'Limitations: ' + provider.limitations, 'muted'));
  box.append(element('p', plan.sourceReview?.status === 'price-and-name-source-match'
    ? 'Name and price match a provider source. Entitlements remain unverified.'
    : 'Plan name or price still needs verification.', 'muted'));
  box.append(element('p', 'Specialist excellence, productivity and value: unmeasured. Regional availability: unverified.', 'muted'));
  const link = element('a', 'Provider source ↗');
  link.href = provider.sourceReview.evidenceUrl || provider.sourceUrl;
  link.rel = 'noopener noreferrer';
  box.append(link);
  if (removable) {
    const remove = element('button', 'Remove from comparison');
    remove.type = 'button';
    remove.addEventListener('click', () => toggle(plan.id));
    box.append(remove);
  }
  return box;
}

function showDetail(plan) {
  if (activeId === plan.id) return;
  activeId = plan.id;
  $('detail').replaceChildren(detailContent(plan));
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
    const pressed = selected.has(button.dataset.plan);
    button.setAttribute('aria-pressed', String(pressed));
    if (button.classList.contains('bar-button')) button.querySelector('.bar-action').textContent = pressed ? 'Selected' : 'Compare';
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
  const score = generalScore(plan);
  const button = element('button', undefined, 'bar-button');
  button.type = 'button';
  button.dataset.plan = plan.id;
  button.setAttribute('aria-pressed', String(selected.has(plan.id)));
  button.setAttribute('aria-label', plan.name + ', ' + formatPrice(plan) + ' per month, ' + (score ?? 'Unknown score') + ' out of 10. Toggle comparison.');
  const track = element('span', undefined, 'bar-track');
  const bar = element('span', undefined, 'bar ' + (plan.accessType === 'subscription' ? 'paid' : plan.accessType === 'free' ? 'free' : 'trial'));
  bar.style.height = (score ?? 0) * 10 + '%';
  bar.append(element('span', score?.toFixed(1) ?? '?', 'bar-score'));
  track.append(bar);
  button.append(track, element('span', plan.name, 'bar-name'), element('span', formatPrice(plan), 'bar-price'),
    element('span', selected.has(plan.id) ? 'Selected' : 'Compare', 'bar-action'));
  button.addEventListener('pointerenter', () => showDetail(plan));
  button.addEventListener('focus', () => showDetail(plan));
  button.addEventListener('click', () => { showDetail(plan); toggle(plan.id); });
  return button;
}

function render() {
  const budget = $('budget').value === '' ? Infinity : Math.max(0, Number($('budget').value));
  const category = $('category').value;
  const plans = filterPlans(data.plans, data.providers, {
    category, budget, query: $('search').value, access: $('access').value
  });
  $('result-count').textContent = plans.length + ' matching plans';
  $('chart').replaceChildren(...plans.map(makeBar));
  $('chart-scroll').scrollLeft = 0;
  $('specialist-list').replaceChildren();
  const criteria = category === 'all' ? 'Choose a category above to compare specialists within that field.' :
    'Suggested criteria: ' + specialistCriteria[category].join(' · ') + '.';
  $('specialist-note').textContent = criteria + ' Specialist excellence is unmeasured for these reference plans. Compare the stated capabilities and source notes within a category.';
  for (const plan of category === 'all' ? [] : plans) {
    const provider = providerFor(plan);
    const card = element('article', undefined, 'specialist-card');
    card.append(element('p', categories[provider.category], 'eyebrow'), element('h3', plan.name),
      element('p', formatPrice(plan) + '/mo · ' + plan.accessType),
      element('p', provider.capability + '.'), element('p', provider.limitations, 'muted'),
      element('p', 'Specialist score: unmeasured', 'muted'));
    const button = element('button', 'Toggle comparison');
    button.type = 'button';
    button.dataset.plan = plan.id;
    button.setAttribute('aria-pressed', String(selected.has(plan.id)));
    button.addEventListener('click', () => { showDetail(plan); toggle(plan.id); });
    card.append(button);
    $('specialist-list').append(card);
  }
  if (plans.length) showDetail(plans[0]);
  else {
    activeId = undefined;
    $('detail').replaceChildren(element('p', 'No matching plans. Try a higher budget or fewer filters.'));
  }
}

function setMode(next) {
  mode = next;
  $('general-view').setAttribute('aria-pressed', String(mode === 'general'));
  $('specialist-view').setAttribute('aria-pressed', String(mode === 'specialist'));
  $('general-chart').hidden = mode !== 'general';
  $('specialists').hidden = mode !== 'specialist';
}

async function start() {
  const response = await fetch(new URL('../data/marketplace.v1.json', import.meta.url));
  if (!response.ok) throw new Error('Dataset could not be loaded.');
  data = await response.json();
  const errors = validateDataset(data);
  if (errors.length) throw new Error(errors.join('; '));
  for (const [id, label] of Object.entries(categories)) {
    const option = element('option', label);
    option.value = id;
    $('category').append(option);
  }
  const params = new URLSearchParams(location.search);
  if (Object.hasOwn(categories, params.get('category'))) $('category').value = params.get('category');
  if (['free', 'subscription', 'trial', 'legacy'].includes(params.get('access'))) $('access').value = params.get('access');
  if (params.get('budget') !== null && Number.isFinite(Number(params.get('budget'))) && Number(params.get('budget')) >= 0) $('budget').value = params.get('budget');
  $('controls').hidden = false;
  $('general-view').addEventListener('click', () => setMode('general'));
  $('specialist-view').addEventListener('click', () => setMode('specialist'));
  if (params.get('view') === 'specialist') setMode('specialist');
  for (const id of ['search','budget','category','access']) $(id).addEventListener('input', render);
  $('previous').addEventListener('click', () => $('chart-scroll').scrollBy({ left: -$('chart-scroll').clientWidth * 0.8, behavior: 'smooth' }));
  $('next').addEventListener('click', () => $('chart-scroll').scrollBy({ left: $('chart-scroll').clientWidth * 0.8, behavior: 'smooth' }));
  $('price-jump').addEventListener('change', event => {
    if (event.target.value === '') return;
    const min = Number(event.target.value);
    const max = min === 0 ? 0 : min === 0.01 ? 9.99 : min === 10 ? 19.99 : min === 20 ? 49.99 : Infinity;
    const button = [...document.querySelectorAll('.bar-button')].find(b => {
      const price = planFor(b.dataset.plan).price.amount;
      return price >= min && price <= max;
    });
    if (button) $('chart-scroll').scrollTo({ left: button.offsetLeft, behavior: 'smooth' });
    else $('selection-message').textContent = 'No plans in that price range with the current filters.';
    event.target.value = '';
  });
  $('clear-selection').addEventListener('click', () => { selected.clear(); renderComparison(); render(); $('selection-message').textContent = 'Selection cleared.'; });
  render();
}
start().catch(error => {
  $('result-count').textContent = 'Interactive view unavailable. Use the full table below. ' + error.message;
  $('general-chart').hidden = true;
});
