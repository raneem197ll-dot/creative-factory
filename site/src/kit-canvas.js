import { font, rrect, star, heart } from './kit.js';
export { font };
export const round = (g, x, y, w, h, r, c) => { rrect(g, x, y, w, h, r); g.fillStyle = c; g.fill(); };
export const emblem = (g, x, y, r, kind, c) => {
  g.fillStyle = c; g.beginPath();
  if (kind === 'circle') g.arc(x, y, r, 0, Math.PI * 2);
  else for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
  g.fill();
};
