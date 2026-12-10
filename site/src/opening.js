/** الافتتاحية الأصلية للمصنع: مدينة ← بوابة والعنوان داخلها ← الفكرة ← تفكيكها. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mat, glow } from './world.js';
import { font } from './kit.js';

/** كاميرا كل لقطة بمقاساتها في النسخة الأولى. */
export const SHOTS = [
  { pos: [0, 38, 70], look: [0, 0, -5] },
  { pos: [0, 5, 30], look: [0, 4.6, 0] },
  { pos: [0, 5, 13], look: [0, 3.8, -4] },
  { pos: [0, 5.5, 15], look: [0, 4.4, -4] },
];
const sign = ({ text, sub, color = '#FFF8EE', size }) => {
  const res = 110, c = document.createElement('canvas'); c.width = size[0] * res; c.height = size[1] * res;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
  m.redraw = () => {
    const g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h);
    g.direction = /[a-z]/i.test(text) ? 'ltr' : 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#000'; g.shadowBlur = 20;
    g.fillStyle = color; g.font = font(h * (sub ? 0.34 : 0.46)); g.fillText(text, w / 2, h * (sub ? 0.36 : 0.5), w * 0.94);
    if (sub) { g.fillStyle = '#EBDCE2'; g.font = font(h * 0.17, 500); g.fillText(sub, w / 2, h * 0.77, w * 0.96); }
    t.needsUpdate = true;
  };
  m.redraw(); return m;
};

export function makeOpening(scene) {
  const root = new THREE.Group(); scene.add(root);
  const add = (geo, m, x, y, z, parent = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
  add(new THREE.BoxGeometry(30, 1, 34), mat('#1B0D18', { metalness: 0.7, roughness: 0.25 }), 0, -0.6, 4).receiveShadow = true;
  const column = mat('#7A2E4A', { metalness: 0.6 }), strip = glow('#FFD08A', 2), beam = mat('#2D3C7A', { metalness: 0.6 });
  const gate = [column, strip, beam]; gate.forEach(m => (m.transparent = true));
  for (const x of [-7.5, 7.5]) add(new RoundedBoxGeometry(1.6, 12, 1.6, 4, 0.25), column, x, 5, 10).castShadow = true;
  add(new RoundedBoxGeometry(17, 1.6, 1.8, 4, 0.25), beam, 0, 11.4, 10);
  for (const x of [-6.6, 6.6]) add(new THREE.BoxGeometry(0.1, 11, 0.1), strip, x, 5, 10.2);

  const brand = sign({ text: 'THE CREATIVE FACTORY', color: '#F3E7B0', size: [26, 4] }); brand.position.set(0, 17, 6); root.add(brand);
  const titles = new THREE.Group(); root.add(titles);
  const main = sign({ text: 'من الفكرة إلى المنشور', sub: 'From Idea to Post', size: [13, 4] }); main.position.set(0, 7.4, 3); titles.add(main);
  const by = sign({ text: 'قسم الإعلام والتسويق', sub: 'ورشة الهوية البصرية وصناعة المحتوى', color: '#F5C9D8', size: [9, 2.4] }); by.position.set(0, 2.3, 4); titles.add(by);

  const idea = new THREE.Group(); idea.position.set(0, 3.6, -4); root.add(idea);
  const core = new THREE.Group(); idea.add(core);
  add(new THREE.IcosahedronGeometry(1.5, 0), glow('#F6E8B8', 0.85), 0, 0, 0, core);
  add(new THREE.IcosahedronGeometry(2.2, 1), new THREE.MeshBasicMaterial({ color: '#FFD08A', wireframe: true, transparent: true, opacity: 0.35 }), 0, 0, 0, core);
  core.add(new THREE.PointLight('#FFF4DC', 32, 17));
  const parts = [['هدف', '#FFD08A', -5.4, 2.6, 0], ['جمهور', '#F5C9D8', -6, -1, 1], ['رسالة', '#F3E7B0', 5.4, 2.6, 0], ['هوية', '#7FE0B0', 6, -1, 1], ['خطة', '#9DB4FF', 0, 3.8, -1]].map(([label, color, x, y, z]) => {
    const g = new THREE.Group(); idea.add(g);
    const gem = add(new THREE.OctahedronGeometry(0.65), mat(color, { emissive: color, emissiveIntensity: 0.25 }), 0, 0, 0, g);
    const tag = sign({ text: label, color, size: [3, 1] }); tag.position.y = -1.2; g.add(tag);
    return { g, gem, tag, at: new THREE.Vector3(x, y, z) };
  });

  let open = 0, goal = 0;
  const zero = new THREE.Vector3();
  return {
    group: root,
    redraw() { [brand, main, by, ...parts.map(p => p.tag)].forEach(m => m.redraw()); },
    burst(on) { goal = on ? 1 : 0; },
    update(time, dt, shot, aspect, onMap) {
      open += (goal - open) * (1 - Math.exp(-3 * dt));
      // على الشاشة الطولية تذوب البوابة بعد تجاوزها حتى لا تغطي العنوان
      const solid = shot >= 2 && shot < 9 && aspect < 1 ? 0 : 1;
      gate.forEach(m => { m.opacity += (solid - m.opacity) * (1 - Math.exp(-2.2 * dt)); m.visible = m.opacity > 0.02; });
      core.rotation.y = time * 0.8; core.rotation.x = time * 0.2;
      idea.position.y = 3.6 + Math.sin(time * 1.3) * 0.3; idea.visible = !onMap;
      core.scale.setScalar(Math.max(0.001, (shot < 2 ? 0.6 : 1) - open * 0.45));
      // على الشاشة الطولية تصغر اللافتات لتبقى داخل الإطار
      brand.scale.setScalar(Math.min(1, aspect * 1.7)); main.scale.setScalar(Math.min(1, aspect * 1.5)); by.scale.copy(main.scale);
      brand.visible = shot === 0; titles.visible = shot < 2 && !onMap;
      parts.forEach((p, i) => {
        p.g.position.lerpVectors(zero, p.at, open); p.g.position.x *= Math.min(1, aspect * 1.2);
        p.g.scale.setScalar(Math.max(0.001, open)); p.gem.rotation.y = time * 0.8 + i;
      });
    },
  };
}

/** غبار ذهبي عائم. */
export function makeDust(scene, count, box, center) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#ffd9a088'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = center[k] + (Math.random() - 0.5) * box[k];
  const pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 0.36, transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(pts); return pts;
}
