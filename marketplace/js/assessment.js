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

export function formatPrice(plan) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: plan.price.currency,
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(plan.price.amount);
}

export function sortPlans(plans) {
  const accessOrder = { free: 0, trial: 1, legacy: 1, subscription: 2 };
  return [...plans].sort((a, b) =>
    a.price.amount - b.price.amount ||
    (accessOrder[a.accessType] ?? 3) - (accessOrder[b.accessType] ?? 3) ||
    (generalScore(a) ?? -1) - (generalScore(b) ?? -1) ||
    a.name.localeCompare(b.name));
}

export function filterPlans(plans, providers, { category = 'all', budget = Infinity, query = '', access = 'all' } = {}) {
  const needle = query.trim().toLowerCase();
  return sortPlans(plans.filter(plan => {
    const provider = providers.find(p => p.id === plan.providerId);
    return provider && (category === 'all' || provider.category === category) &&
      plan.price.amount <= budget &&
      (access === 'all' || plan.accessType === access) &&
      (!needle || [plan.name, provider.name, provider.capability, categories[provider.category]].join(' ').toLowerCase().includes(needle));
  }));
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
