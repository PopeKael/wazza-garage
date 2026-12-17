export const categories = {
  general: 'General AI', research: 'Research', coding: 'Coding',
  image: 'Image', video: 'Video', audio: 'Audio', music: 'Music',
  design: 'Design', productivity: 'Productivity'
};

export const specialistCriteria = {
  general: ['Reasoning across tasks', 'Everyday assistance', 'Multimodal support'],
  research: ['Source traceability', 'Coverage of sources', 'Research workflow'],
  coding: ['Code correctness', 'Editor workflow', 'Repository context'],
  image: ['Prompt adherence', 'Image editing', 'Output control'],
  video: ['Motion consistency', 'Editing control', 'Export options'],
  audio: ['Voice quality', 'Control of delivery', 'Audio export'],
  music: ['Musical coherence', 'Arrangement control', 'Export and licensing'],
  design: ['Layout control', 'Asset editing', 'Export options'],
  productivity: ['Document workflow', 'App integration', 'Sharing controls']
};

export function generalScore(plan) {
  const { capacity, breadth, completion } = plan.scores;
  if (![capacity, breadth, completion].every(Number.isFinite)) return null;
  // Each input already represents its weighted contribution out of 4, 3 and 3.
  return Math.round((capacity + breadth + completion) * 100) / 100;
}

export const scoreParts = [
  { key: 'capacity', label: 'Capacity', max: 4 },
  { key: 'breadth', label: 'Breadth', max: 3 },
  { key: 'completion', label: 'Task completion', max: 3 }
];

export function stackSegments(plan) {
  if (generalScore(plan) === null) return [];
  let bottom = 0;
  return scoreParts.map(({ key }) => {
    const value = plan.scores[key];
    const segment = { key, bottom: bottom * 10, height: value * 10 };
    bottom += value;
    return segment;
  });
}

export function popupPosition(anchor, popup, viewport, gap = 10) {
  const clamp = (value, max) => Math.max(gap, Math.min(value, Math.max(gap, max - gap)));
  const x = clamp(anchor.left + anchor.width / 2 - popup.width / 2, viewport.width - popup.width);
  let y;
  if (anchor.top - popup.height - gap >= gap) y = anchor.top - popup.height - gap;
  else if (anchor.bottom + popup.height + gap <= viewport.height - gap) y = anchor.bottom + gap;
  else y = clamp(anchor.top + anchor.height / 2 - popup.height / 2, viewport.height - popup.height);
  return { x, y };
}

export function validateResearch(data, guides, reviews) {
  const errors = [];
  if (!guides.schemaVersion || !reviews.schemaVersion) errors.push('Missing research version');
  for (const provider of data.providers) {
    const guide = guides.providers[provider.id];
    if (!guide || !guide.focus || !guide.secondary?.length || !guide.audience ||
        !guide.example || !guide.upgrade || !/^https:\/\//.test(guide.sourceUrl)) {
      errors.push('Incomplete provider guide: ' + provider.id);
    }
  }
  for (const plan of data.plans) {
    const review = reviews.plans[plan.id];
    if (!review || !['matched','partial','conflict','legacy'].includes(review.status) ||
        !['recurring-free','one-time','legacy','paid','unconfirmed'].includes(review.access) ||
        !review.allowance || !review.reset || !review.finding || !/^https:\/\//.test(review.sourceUrl)) {
      errors.push('Incomplete plan review: ' + plan.id);
    }
  }
  return errors;
}

export function formatPrice(plan) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: plan.price.currency,
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(plan.price.amount);
}

export function sortPlans(plans, reviews) {
  const accessOrder = { free: 0, trial: 1, legacy: 1, subscription: 2 };
  const reviewedOrder = { 'recurring-free': 0, 'one-time': 1, legacy: 1, unconfirmed: 1, paid: 2 };
  const rank = plan => reviews ? reviewedOrder[reviews.plans[plan.id]?.access] ?? 3 : accessOrder[plan.accessType] ?? 3;
  return [...plans].sort((a, b) =>
    a.price.amount - b.price.amount ||
    rank(a) - rank(b) ||
    (generalScore(a) ?? -1) - (generalScore(b) ?? -1) ||
    a.name.localeCompare(b.name));
}

export function filterPlans(plans, providers, { category = 'all', budget = Infinity, query = '', access = 'all', reviews } = {}) {
  const needle = query.trim().toLowerCase();
  return sortPlans(plans.filter(plan => {
    const provider = providers.find(p => p.id === plan.providerId);
    const accessType = reviews?.plans[plan.id]?.access ?? plan.accessType;
    return provider && (category === 'all' || provider.category === category) &&
      plan.price.amount <= budget &&
      (access === 'all' || accessType === access) &&
      (!needle || [plan.name, provider.name, provider.capability, categories[provider.category]].join(' ').toLowerCase().includes(needle));
  }), reviews);
}

export function validateDataset(data) {
  const errors = [];
  if (!data.schemaVersion || !data.methodologyVersion) errors.push('Missing version');
  const providers = new Set();
  for (const p of data.providers) {
    if (!p.id || providers.has(p.id)) errors.push('Duplicate or missing provider: ' + p.id);
    providers.add(p.id);
    if (!categories[p.category]) errors.push('Unknown category: ' + p.id);
    if (!/^https:\/\//.test(p.sourceUrl)) errors.push('Invalid source URL: ' + p.id);
  }
  const plans = new Set();
  for (const p of data.plans) {
    if (!p.id || plans.has(p.id)) errors.push('Duplicate or missing plan: ' + p.id);
    plans.add(p.id);
    if (!providers.has(p.providerId)) errors.push('Unknown provider: ' + p.id);
    if (!Number.isFinite(p.price?.amount) || p.price.amount < 0 || p.price.currency !== 'USD' || p.price.period !== 'month') errors.push('Invalid price: ' + p.id);
    for (const [key, max] of Object.entries({ capacity: 4, breadth: 3, completion: 3 })) {
      const value = p.scores?.[key];
      if (value !== null && (!Number.isFinite(value) || value < 0 || value > max)) errors.push('Invalid ' + key + ': ' + p.id);
    }
    if (!['free', 'subscription', 'trial', 'legacy'].includes(p.accessType)) errors.push('Invalid access type: ' + p.id);
  }
  return errors;
}
