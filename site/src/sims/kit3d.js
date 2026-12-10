import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const m3 = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.3, ...o });
export const put = (parent, geo, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
export const box3 = (parent, w, h, d, material, x, y, z, r = 0.12) => put(parent, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), material, x, y, z);
/** سطح مطبوع يعاد رسمه عند كل تغيير. */
export function board(parent, w, h, draw, x = 0, y = 0, z = 0, res = 150) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * res); cv.height = Math.round(h * res);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  mesh.position.set(x, y, z); parent.add(mesh);
  mesh.redraw = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, cv.width, cv.height); tex.needsUpdate = true; };
  mesh.redraw();
  return mesh;
}
export const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const tx = (g, t, x, y, px, c, face = 'Noto Kufi Arabic', weight = 600, max) => { g.fillStyle = c; g.font = `${weight} ${Math.round(px)}px "${face}", "IBM Plex Sans Arabic", sans-serif`; g.fillText(t, x, y, max); };
export const wrap = (g, text, x, y, max, lh) => { const out = []; let line = ''; for (const w of text.split(' ')) { const n = line ? `${line} ${w}` : w; if (g.measureText(n).width > max && line) { out.push(line); line = w; } else line = n; } out.push(line); out.forEach((l, i) => g.fillText(l, x, y + i * lh)); return out.length; };
export function mark(g, x, y, r, kind, c) {
  g.fillStyle = c; g.beginPath();
  if (kind === 'circle') g.arc(x, y, r, 0, 7);
  else if (kind === 'diamond') { g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); }
  else for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); }
  g.fill();
}
/** ملصق الورشة بثلاثة ألوان: خلفية، ثانوي، دعوة. */
export const posterArt = (get) => (g, W, H) => {
  const { bg, mid, cta, ink, title = 'ليلة الإبداع', sub = 'ورشة صناعة المحتوى' } = get();
  rr(g, 0, 0, W, H, W * 0.05, bg);
  g.fillStyle = mid; g.beginPath(); g.arc(W / 2, H * 0.26, W * 0.24, 0, 7); g.fill(); mark(g, W / 2, H * 0.26, W * 0.13, 'star', cta);
  tx(g, title, W / 2, H * 0.53, W * 0.12, ink, 'Noto Kufi Arabic', 600, W * 0.9);
  tx(g, sub, W / 2, H * 0.63, W * 0.062, ink, 'IBM Plex Sans Arabic', 600, W * 0.86);
  rr(g, W * 0.22, H * 0.76, W * 0.56, H * 0.1, H, cta);
};
