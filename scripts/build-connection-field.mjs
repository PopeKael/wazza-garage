import { writeFile } from 'node:fs/promises';
import { FIELD, INKS, createField } from '../site-assets/connection-field.js';

const { nodes, links } = createField();
const { width, height, cx, cy } = FIELD;
const n = value => Number(value.toFixed(2));
const ticks = Array.from({ length: 48 }, (_, i) => {
  const a = i * Math.PI / 24, r = i % 4 === 0 ? 193 : 189;
  return `<path d="M${n(cx + Math.cos(a) * 185)} ${n(cy + Math.sin(a) * 185)}L${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}"/>`;
}).join('');
const lines = links.map(([a, b], i) => `<path stroke="${INKS[i % 3]}" stroke-opacity=".55" d="M${n(nodes[a].x)} ${n(nodes[a].y)}L${n(nodes[b].x)} ${n(nodes[b].y)}"/>`).join('');
const dots = nodes.map(node => `<circle cx="${n(node.x)}" cy="${n(node.y)}" r="${node.size + 2}" fill="#f5ead4" stroke="${INKS[node.ink]}" stroke-width="1.5"/><circle cx="${n(node.x)}" cy="${n(node.y)}" r="${node.size}" fill="${INKS[node.ink]}"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<g fill="none" stroke="#a77a4e" stroke-opacity=".55" stroke-width=".8">
<circle cx="${cx}" cy="${cy}" r="174" stroke-dasharray="2 5"/><circle cx="${cx}" cy="${cy}" r="185"/>${ticks}</g>
<g fill="none" stroke-width="1.2">${lines}</g><g>${dots}</g>
</svg>
`;
await writeFile(new URL('../site-assets/connection-field.svg', import.meta.url), svg);
