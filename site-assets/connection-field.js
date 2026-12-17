// All coordinates use the same logical space as the static illustration.
export const FIELD = { width: 440, height: 420, cx: 220, cy: 210, radius: 158 };
export const INKS = ['#a6532c', '#93651c', '#287579'];

export function createField() {
  const nodes = Array.from({ length: 36 }, (_, i) => {
    const angle = i * Math.PI * (3 - Math.sqrt(5)) + 0.3;
    const radius = FIELD.radius * Math.sqrt((i + 0.45) / 36);
    const x = FIELD.cx + Math.cos(angle) * radius;
    const y = FIELD.cy + Math.sin(angle) * radius;
    return { x, y, baseX: x, baseY: y, ink: i % 3, size: i % 7 === 0 ? 5 : 2.8, phase: i * 1.73 };
  });
  const links = new Set();
  nodes.forEach((node, i) => {
    const near = nodes.map((other, j) => ({ j, d: Math.hypot(node.x - other.x, node.y - other.y) }))
      .filter(item => item.j !== i).sort((a, b) => a.d - b.d).slice(0, 3);
    near.forEach(({ j }) => links.add([Math.min(i, j), Math.max(i, j)].join(',')));
  });
  return { nodes, links: [...links].map(pair => pair.split(',').map(Number)) };
}

export function moveNode(node, time, pointer, dt) {
  let x = node.baseX + Math.sin(time * 0.7 + node.phase) * 3;
  let y = node.baseY + Math.cos(time * 0.6 + node.phase) * 3;
  if (pointer) {
    const dx = x - pointer.x, dy = y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 82) {
      const force = (1 - distance / 82) * 30;
      x += (distance ? dx / distance : 1) * force;
      y += (distance ? dy / distance : 0) * force;
    }
  }
  const blend = 1 - Math.exp(-7 * Math.min(dt, 0.1));
  node.x += (x - node.x) * blend;
  node.y += (y - node.y) * blend;
}

function draw(ctx, field, time, ripples, animated) {
  const { width, height, cx, cy } = FIELD;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = '#a77a4e66';
  for (const radius of [174, 185]) {
    ctx.beginPath();
    ctx.setLineDash(radius === 174 ? [2, 5] : []);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24, r = i % 4 === 0 ? 193 : 189;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 185, cy + Math.sin(a) * 185);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  field.links.forEach(([a, b], i) => {
    const first = field.nodes[a], last = field.nodes[b];
    ctx.strokeStyle = INKS[i % 3] + '88';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(first.x, first.y); ctx.lineTo(last.x, last.y); ctx.stroke();
    if (animated) {
      const t = (time * 0.22 + i * 0.173) % 1;
      if (t < 0.045) {
        const f = t / 0.045;
        ctx.fillStyle = INKS[i % 3];
        ctx.beginPath();
        ctx.arc(first.x + (last.x - first.x) * f, first.y + (last.y - first.y) * f, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  field.nodes.forEach(node => {
    ctx.fillStyle = '#f5ead4';
    ctx.strokeStyle = INKS[node.ink];
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(node.x, node.y, node.size + 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INKS[node.ink];
    ctx.beginPath(); ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2); ctx.fill();
  });
  ripples.forEach(ripple => {
    const age = Math.max(0, (time - ripple.start) / 0.9);
    if (age >= 1) return;
    ctx.strokeStyle = 'rgba(40,117,121,' + (0.75 * (1 - age)) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 4 + age * 60, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.restore();
}

export function mountConnectionField(root) {
  const button = root.querySelector('.field-surface');
  const canvas = root.querySelector('canvas');
  let ctx;
  try { ctx = canvas?.getContext('2d'); } catch { return; }
  if (!button || !ctx) return;
  const field = createField();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches, visible = !('IntersectionObserver' in window);
  let frame = 0, last = 0, time = 0, pointer = null, ripples = [];
  const paint = () => draw(ctx, field, time, ripples, !reduced);
  function tick(stamp) {
    frame = 0;
    if (!visible || document.hidden || reduced) return;
    if (!last || stamp - last >= 32) {
      const dt = last ? Math.min((stamp - last) / 1000, 0.1) : 0.033;
      last = stamp;
      time += dt;
      field.nodes.forEach(node => moveNode(node, time, pointer, dt));
      ripples = ripples.filter(ripple => time - ripple.start < 0.9);
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (visible && !document.hidden && !reduced) frame = requestAnimationFrame(tick);
    else paint();
  }
  function resize() {
    const rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
    paint();
  }
  function point(event) {
    const rect = button.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * FIELD.width / rect.width,
      y: (event.clientY - rect.top) * FIELD.height / rect.height };
  }
  button.addEventListener('pointermove', event => {
    if (!reduced && event.pointerType === 'mouse') pointer = point(event);
  }, { passive: true });
  button.addEventListener('pointerleave', () => { pointer = null; }, { passive: true });
  button.addEventListener('click', event => {
    const p = event.detail ? point(event) : { x: FIELD.cx, y: FIELD.cy };
    if (reduced) {
      // A brief stationary highlight provides feedback without animated motion.
      const node = field.nodes.reduce((best, n) =>
        Math.hypot(n.x - p.x, n.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y) ? n : best);
      ctx.save(); paint(); ctx.strokeStyle = INKS[node.ink]; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(node.x, node.y, 11, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      window.setTimeout(paint, 350);
    } else {
      ripples.push({ ...p, start: time });
      ripples = ripples.slice(-4);
    }
  });
  motion.addEventListener('change', () => {
    reduced = motion.matches; pointer = null; ripples = []; update();
  });
  document.addEventListener('visibilitychange', update);
  root.classList.add('field-ready');
  button.disabled = false;
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(button);
  else window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; pointer = null; update(); }).observe(root);
  } else update();
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('.connection-field').forEach(mountConnectionField);
}
