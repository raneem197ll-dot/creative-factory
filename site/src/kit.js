import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const PAL = ['#7A2E4A', '#1F5C46', '#2D3C7A', '#F3E7B0', '#F5C9D8', '#FFD08A'];
export const NAMES = ['عنابي', 'أخضر', 'نيلي', 'كريمي', 'وردي', 'خوخي'];
const SETS = [
  { ink: '#FFF6E6', hi: 3 + 2, m: [5, 4, 3] }, { ink: '#FFF6E6', hi: 5, m: [3, 5, 4] }, { ink: '#FFF6E6', hi: 5, m: [4, 5, 3] },
  { ink: '#3A1223', hi: 0, m: [0, 1, 2] }, { ink: '#3A1223', hi: 0, m: [0, 2, 1] }, { ink: '#2E1420', hi: 0, m: [0, 1, 2] },
];
export const theme = i => ({ bg: PAL[i], ink: SETS[i].ink, hi: PAL[SETS[i].hi], a: PAL[SETS[i].m[0]], b: PAL[SETS[i].m[1]], c: PAL[SETS[i].m[2]], paper: '#F7F0E4', dark: '#24101A' });

export const ease = x => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);
export const back = x => { x = THREE.MathUtils.clamp(x, 0, 1) - 1; return 1 + x * x * (2.6 * x + 1.6); };

/** كل مرحلة لها خاماتها، وتتلوّن مع اختيار اللون. */
export function makeKit(th) {
  const mats = {}, painted = [];
  const mat = role => mats[role] ??= new THREE.MeshPhysicalMaterial({ color: th[role] ?? role, roughness: 0.34, metalness: 0.04, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const mesh = (geo, role, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, typeof role === 'string' ? mat(role) : role); m.position.set(x, y, z); parent?.add(m); return m; };
  const box = (w, h, d, role, parent, x, y, z, r = Math.min(w, h, d) * 0.3) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), role, parent, x, y, z);
  const ball = (r, role, parent, x, y, z) => mesh(new THREE.SphereGeometry(r, 40, 28), role, parent, x, y, z);
  const cyl = (r1, r2, h, role, parent, x, y, z, seg = 48) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), role, parent, x, y, z);
  const torus = (r, t, role, parent, x, y, z, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(r, t, 24, 80, arc), role, parent, x, y, z);
  const solid = (shape, depth, role, parent, x, y, z) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 5, curveSegments: 32 });
    g.translate(0, 0, -depth / 2); return mesh(g, role, parent, x, y, z);
  };
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
  /** سطح مطبوع (منشور، شاشة). draw(g, w, h, theme, t) */
  const print = (w, h, draw, parent, x, y, z, res = 190) => {
    const cv = document.createElement('canvas'); cv.width = Math.round(w * res); cv.height = Math.round(h * res);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const paint = t => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, cv.width, cv.height, th, t); tex.needsUpdate = true; };
    paint(99); painted.push(paint);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    m.position.set(x ?? 0, y ?? 0, z ?? 0); m.userData.paint = paint; parent?.add(m); return m;
  };
  const retheme = next => { Object.assign(th, next); for (const [role, m] of Object.entries(mats)) if (th[role]) m.color.set(th[role]); painted.forEach(p => p(99)); };
  return { th, mat, mesh, box, ball, cyl, torus, solid, group, print, retheme };
}

export const star = (r, inner = 0.46, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = (i * Math.PI) / n + Math.PI / 2, q = i % 2 ? r * inner : r; s[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); } return s; };
export const heart = r => { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.5, -r * 0.1, -r, r * 1.1, 0, r * 0.4); s.bezierCurveTo(r, r * 1.1, r * 1.5, -r * 0.1, 0, -r); return s; };
export const rrect = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };

export const font = (px, weight = 800) => `${weight === 800 ? 600 : weight} ${Math.round(px)}px ${weight === 800 ? '"Thmanyah", "Noto Kufi Arabic"' : '"Thmanyah", "IBM Plex Sans Arabic"'}, sans-serif`;
export const fill = (g, x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const say = (g, text, x, y, px, color, weight, max) => { g.fillStyle = color; g.font = font(px, weight); g.fillText(text, x, y, max); };
export function sparkle(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); }
