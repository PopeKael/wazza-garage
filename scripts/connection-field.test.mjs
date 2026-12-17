import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { FIELD, createField, moveNode, mountConnectionField } from '../site-assets/connection-field.js';

test('field is deterministic, connected and within the illustration', () => {
  const field = createField();
  assert.deepEqual(field, createField());
  const reached = new Set([0]);
  for (let i = 0; i < field.nodes.length; i++) {
    for (const [a, b] of field.links) {
      if (reached.has(a) || reached.has(b)) { reached.add(a); reached.add(b); }
    }
  }
  assert.equal(reached.size, field.nodes.length);
  for (const node of field.nodes) {
    assert.ok(Math.hypot(node.x - FIELD.cx, node.y - FIELD.cy) <= FIELD.radius);
  }
});

test('nodes repel a pointer and return toward their resting position', () => {
  const node = createField().nodes[0];
  const pointer = { x: node.x - 10, y: node.y };
  const initial = Math.hypot(node.x - pointer.x, node.y - pointer.y);
  for (let i = 0; i < 15; i++) moveNode(node, 0, pointer, 0.033);
  assert.ok(Math.hypot(node.x - pointer.x, node.y - pointer.y) > initial + 10);
  for (let i = 0; i < 100; i++) moveNode(node, 0, null, 0.033);
  assert.ok(Math.hypot(node.x - node.baseX, node.y - node.baseY) < 4);
});

test('homepage retains accessible public source links and a static fallback', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const cards = [...html.matchAll(/<article class="project-card[\s\S]*?<\/article>/g)].map(match => match[0]);
  const repos = ['MachineGlass', 'Ariadne', 'wazza-garage', 'wazzas-qcam', 'PhasaForge'];
  assert.equal(cards.length, repos.length);
  cards.forEach((card, i) => {
    const link = card.match(/<a class="github-source"[^>]*>/)?.[0] ?? '';
    assert.ok(link.includes('href="https://github.com/PopeKael/' + repos[i] + '"'));
    assert.ok(link.includes('target="_blank"') && link.includes('rel="noopener noreferrer"'));
    assert.ok(link.includes('aria-label='));
  });
  assert.match(html, /class="field-surface"[^>]*disabled/);
  assert.match(html, /src="\/site-assets\/connection-field.svg"/);
  const svg = await readFile(new URL('../site-assets/connection-field.svg', import.meta.url), 'utf8');
  assert.match(svg, /viewBox="0 0 440 420"/);
});

test('mount leaves the static fallback intact when canvas is unavailable', () => {
  let touched = false;
  mountConnectionField({ querySelector: selector => selector === 'canvas'
    ? { getContext: () => null } : { set disabled(value) { touched = true; } } });
  assert.equal(touched, false);
});

test('animation pauses offscreen and for reduced motion, while touch and keyboard remain usable', () => {
  const saved = Object.fromEntries(['window', 'document', 'requestAnimationFrame', 'cancelAnimationFrame',
    'IntersectionObserver', 'ResizeObserver'].map(key => [key, globalThis[key]]));
  const events = {}, motionEvents = {}, frames = new Map();
  let observer, next = 0, arcs = 0, enabled = false, highlighted = 0;
  const motion = { matches: false, addEventListener: (_, fn) => { motionEvents.change = fn; } };
  const context = new Proxy({}, { get: (_, key) => key === 'arc' ? () => { arcs++; } : () => {} });
  const button = { disabled: true, getBoundingClientRect: () => ({ left: 0, top: 0, width: 440, height: 420 }),
    addEventListener: (name, fn) => { events[name] = fn; } };
  const canvas = { getContext: () => context };
  const root = { querySelector: selector => selector === 'canvas' ? canvas : button,
    classList: { add: () => { enabled = true; } } };
  try {
    globalThis.IntersectionObserver = class { constructor(fn) { observer = fn; } observe() {} };
    globalThis.ResizeObserver = class { observe() {} };
    globalThis.window = { devicePixelRatio: 3, matchMedia: () => motion, IntersectionObserver: true,
      ResizeObserver: true, setTimeout: fn => { highlighted++; fn(); } };
    globalThis.document = { hidden: false, addEventListener() {} };
    globalThis.requestAnimationFrame = fn => { const id = ++next; frames.set(id, fn); return id; };
    globalThis.cancelAnimationFrame = id => frames.delete(id);
    mountConnectionField(root);
    assert.ok(enabled && !button.disabled);
    assert.equal(canvas.width, 660);
    assert.equal(frames.size, 0);
    observer([{ isIntersecting: true }]);
    assert.equal(frames.size, 1);
    const [id, tick] = frames.entries().next().value;
    frames.delete(id);
    tick(100);
    events.pointermove({ pointerType: 'mouse', clientX: 100, clientY: 100 });
    events.pointerleave();
    events.pointermove({ pointerType: 'touch', clientX: 100, clientY: 100,
      preventDefault() { throw new Error('Touch scrolling must remain available'); } });
    events.click({ detail: 1, clientX: 100, clientY: 100 });
    observer([{ isIntersecting: false }]);
    assert.equal(frames.size, 0);
    motion.matches = true;
    motionEvents.change();
    observer([{ isIntersecting: true }]);
    assert.equal(frames.size, 0);
    const before = arcs;
    events.click({ detail: 0 });
    assert.ok(arcs > before && highlighted === 1);
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
