import * as THREE from 'three';
import { back, ease, fill, heart, rrect, say, sparkle, star, PAL } from './kit.js';

const { sin, cos, PI } = Math;
const bob = (o, t, i = 0, a = 0.14) => { o.position.y = o.userData.y0 + sin(t * 1.1 + i * 1.7) * a; };
const home = o => { o.userData.y0 = o.position.y; return o; };
const pop = (o, t, delay, s = 1) => o.scale.setScalar(Math.max(0.001, back((t - delay) / 0.9) * s));

/** منشور الورشة نفسه، يُعاد استخدامه. */
const post = (title, cta, bgRole = 'a') => (g, w, h, th) => {
  const light = bgRole !== 'paper' && ['#F3E7B0', '#F5C9D8', '#FFD08A'].includes(th[bgRole]);
  const ink = light || bgRole === 'paper' ? '#3A1223' : '#FFF6E6';
  fill(g, 0, 0, w, h, w * 0.07, th[bgRole] ?? bgRole);
  sparkle(g, w / 2, h * 0.24, w * 0.17, bgRole === 'paper' ? th.a : light ? '#7A2E4A' : '#FFD08A');
  title.forEach((line, i) => say(g, line, w / 2, h * (0.49 + i * 0.12), w * 0.125, ink, 800, w * 0.88));
  fill(g, w * 0.2, h * 0.8, w * 0.6, h * 0.095, h, light || bgRole === 'paper' ? '#3A1223' : '#FFF6E6');
  say(g, cta, w / 2, h * 0.849, w * 0.078, light || bgRole === 'paper' ? '#FFF6E6' : '#3A1223', 700);
};
function phone(k, parent, draw) {
  const p = k.group(parent);
  k.box(3.1, 6.2, 0.42, 'dark', p, 0, 0, -0.22, 0.2);
  const screen = k.print(2.8, 5.85, draw, p, 0, 0, 0.01);
  p.userData.screen = screen; return p;
}
const bubble = (k, parent, role, draw) => { const g = k.group(parent); k.ball(0.55, role, g); if (draw) draw(g); return g; };

export const HEROES = {
  cover(k, g) {
    const p = phone(k, g, post(['من الفكرة', 'إلى المنشور'], 'سجّلي الآن')); p.rotation.set(0, 0.28, -0.07);
    const bits = [
      home(k.torus(0.45, 0.18, 'a', g, -2.7, 1.9, 0.8)), home(k.solid(star(0.75), 0.3, 'c', g, 2.6, 2.3, 0.2)),
      home(k.torus(0.5, 0.22, 'b', g, 2.5, -1.2, 1.2)), home(k.ball(0.42, 'c', g, -2.4, -1.9, 1)), home(k.box(0.9, 0.9, 0.9, 'b', g, -2.8, 0.1, -1.4)),
      home(k.mesh(new THREE.ConeGeometry(0.5, 0.9, 40), 'a', g, 2.3, -2.7, -0.4)), home(k.ball(0.25, 'b', g, 1.9, 0.6, 1.6)),
    ];
    return (t, a) => { p.rotation.y = 0.28 + sin(t * 0.5) * 0.18; bits.forEach((b, i) => { bob(b, t, i, 0.22); b.rotation.x = t * 0.25 + i; b.rotation.y = sin(t * 0.6 + i) * 0.6; pop(b, a, 0.2 + i * 0.09); }); };
  },
  emblem(k, g) {
    const m = k.group(g);
    k.cyl(2.1, 2.1, 0.55, 'a', m).rotation.x = PI / 2; k.torus(2.15, 0.17, 'c', m, 0, 0, 0.28);
    const s = k.solid(star(1.45), 0.45, 'b', m, 0, 0, 0.55);
    const orbit = [0, 1, 2, 3, 4, 5].map(i => k.ball(0.36, ['a', 'b', 'c'][i % 3], g));
    return (t, a) => { m.rotation.y = sin(t * 0.7) * 0.55; s.rotation.z = sin(t * 0.5) * 0.25; pop(m, a, 0); orbit.forEach((o, i) => { const q = t * 0.45 + (i / 6) * PI * 2; o.position.set(cos(q) * 3.15, sin(q) * 1.3 - 0.2, sin(q) * 2.2); pop(o, a, 0.4 + i * 0.1); }); };
  },
  parts(k, g) {
    const logo = k.group(g, 1.45, 1.55); k.cyl(1.05, 1.05, 0.4, 'a', logo).rotation.x = PI / 2; k.solid(star(0.66), 0.3, 'c', logo, 0, 0, 0.35);
    const cols = k.group(g, -1.45, 1.55); ['a', 'b', 'c'].forEach((r, i) => k.ball(0.62, r, cols, cos(i * 2.09 + PI / 2) * 0.62, sin(i * 2.09 + PI / 2) * 0.62, i * 0.25));
    const type = k.group(g, 1.45, -1.45); k.box(2.3, 2.3, 0.45, 'b', type, 0, 0, -0.24, 0.2);
    k.print(2.1, 2.1, (c, w, h, th) => { const ink = ['#F3E7B0', '#F5C9D8', '#FFD08A'].includes(th.b) ? '#3A1223' : '#FFF6E6'; say(c, 'أبج', w / 2, h * 0.4, w * 0.34, ink, 800); say(c, 'Aa', w / 2, h * 0.76, w * 0.22, ink, 700); }, type, 0, 0, 0.01);
    const el = k.group(g, -1.45, -1.45); k.torus(0.62, 0.22, 'c', el); k.solid(star(0.4, 0.5, 4), 0.25, 'a', el);
    for (let i = 0; i < 6; i++) k.ball(0.15, 'b', el, cos(i) * 1.15, sin(i) * 1.15, 0);
    const all = [logo, cols, type, el];
    return (t, a) => all.forEach((o, i) => { pop(o, a, 0.15 + i * 0.28); o.rotation.y = sin(t * 0.8 + i) * 0.4; });
  },
  unify(k, g) {
    const odd = ['#C9F25B', '#35C6E8', '#FF8A3D', '#8E5BD6', '#E0559A', '#2FB57C', '#F2D13D', '#5B7CFF', '#E4533F'];
    const tiles = odd.map((col, i) => {
      const t = k.group(g, (1 - (i % 3)) * 1.95, (1 - Math.floor(i / 3)) * 1.95);
      const mats = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8 });
      const body = k.box(1.72, 1.72, 0.32, mats, t);
      const shapes = [new THREE.SphereGeometry(0.4, 24, 16), new THREE.ConeGeometry(0.45, 0.7, 4), new THREE.TorusGeometry(0.34, 0.14, 16, 40), new THREE.BoxGeometry(0.62, 0.62, 0.3)];
      const chaos = k.mesh(shapes[i % 4], i % 2 ? 'paper' : 'dark', t, 0, 0, 0.3);
      const mark = k.solid(star(0.48), 0.18, (i % 2 ? 'a' : 'paper'), t, 0, 0, 0.28);
      return { t, body, chaos, mark, col, i, home: t.position.clone(), r: (Math.sin(i * 91.7) * 0.5) };
    });
    return (t, a) => tiles.forEach(o => {
      const f = ease((a - 2.4 - o.i * 0.09) / 0.8);
      o.t.rotation.set(0, f < 1 ? f * PI * 2 : sin(t * 0.8 + o.i) * 0.12, o.r * (1 - f));
      o.t.position.set(o.home.x + o.r * 0.7 * (1 - f), o.home.y + cos(o.i * 5) * 0.35 * (1 - f), sin(o.i * 3) * 0.8 * (1 - f));
      const done = f > 0.5; o.body.material.color.set(done ? k.th[o.i % 2 ? 'b' : 'a'] : o.col); o.mark.visible = done; o.chaos.visible = !done;
      o.mark.material = k.mat(o.i % 2 ? 'a' : 'b');
      pop(o.t, a, o.i * 0.05);
    });
  },
  towers(k, g) {
    const hs = [1.6, 2.5, 3.3, 4.1, 5];
    const towers = hs.map((h, i) => {
      const t = k.group(g, (2 - i) * 1.3, -2.7);
      const col = k.box(1.04, h, 1.04, ['a', 'b', 'c'][i % 3], t, 0, h / 2, 0, 0.22);
      const top = i === 4 ? k.solid(star(0.62), 0.3, 'c', t, 0, h + 0.85, 0) : k.ball(0.38, ['b', 'c', 'a'][i % 3], t, 0, h + 0.55, 0);
      return { t, col, top, h };
    });
    k.box(7, 0.35, 2, 'paper', g, 0, -2.9, 0, 0.15);
    return (t, a) => towers.forEach((o, i) => { const f = back((a - 0.2 - i * 0.22) / 1.1); o.t.scale.y = Math.max(0.001, f); o.top.rotation.y = t + i; o.top.position.y = o.h + (i === 4 ? 0.85 : 0.55) + sin(t * 2 + i) * 0.09; });
  },
  fan(k, g) {
    const cols = [['#7A2E4A', 'عنابي'], ['#1F5C46', 'أخضر'], ['#2D3C7A', 'أزرق'], ['#C8373F', 'أحمر'], ['#6D4AA8', 'بنفسجي']];
    const root = k.group(g, 0, -2.4); root.scale.setScalar(0.9);
    const cards = cols.map(([c, n], i) => {
      const pivot = k.group(root, 0, 0, i * 0.16);
      k.box(2.1, 5, 0.14, 'paper', pivot, 0, 2.35, 0, 0.06);
      k.print(1.9, 4.8, (x, w, h) => { fill(x, 0, 0, w, h, 24, c); say(x, n, w / 2, h * 0.1, w * 0.19, '#FFF6E6', 800); }, pivot, 0, 2.35, 0.08, 120);
      return pivot;
    });
    k.cyl(0.32, 0.32, 1.1, 'c', root, 0, 0, 0.35).rotation.x = PI / 2;
    return (t, a) => { const f = ease((a - 0.3) / 1.6); cards.forEach((c, i) => (c.rotation.z = (i - 2) * 0.43 * f + sin(t * 0.6) * 0.03)); root.rotation.y = sin(t * 0.45) * 0.22; };
  },
  layout(k, g) {
    k.box(4.8, 6.4, 0.35, 'paper', g, 0, 0, -0.35, 0.2);
    const blocks = [
      { w: 4, h: 1.5, y: 2.05, r: 'a' }, { w: 4, h: 0.55, y: 0.85, r: 'dark' }, { w: 1.9, h: 1.7, y: -0.5, x: 1.05, r: 'b' }, { w: 1.9, h: 1.7, y: -0.5, x: -1.05, r: 'c' }, { w: 2.6, h: 0.75, y: -2.35, r: 'a' },
    ].map((b, i) => { const m = k.box(b.w, b.h, 0.34, b.r, g, 0, 0, 0, 0.14); return { m, b, i }; });
    return (t, a) => { blocks.forEach(({ m, b, i }) => { const f = ease((a - 0.5 - i * 0.25) / 1.1); m.position.set((b.x ?? 0) + (1 - f) * sin(i * 2.4) * 4.5, b.y + (1 - f) * cos(i * 3.1) * 3, (1 - f) * 3.5); m.rotation.z = (1 - f) * (i - 2) * 0.7; }); g.rotation.y = sin(t * 0.5) * 0.22; };
  },
  feed(k, g) {
    const p = k.group(g); k.box(5.1, 6.5, 0.45, 'dark', p, 0, 0, -0.25, 0.22);
    k.print(4.7, 6.1, (c, w, h, th) => { fill(c, 0, 0, w, h, 40, '#F7F0E4'); c.fillStyle = th.a; c.beginPath(); c.arc(w * 0.84, h * 0.11, w * 0.09, 0, 7); c.fill(); sparkle(c, w * 0.84, h * 0.11, w * 0.06, '#FFD08A'); say(c, 'نادي الإبداع', w * 0.42, h * 0.09, w * 0.085, '#24101A', 800); }, p, 0, 0, 0.01);
    const tiles = Array.from({ length: 9 }, (_, i) => {
      const m = k.group(p, (1 - (i % 3)) * 1.5, 0.95 - Math.floor(i / 3) * 1.5, 0.18);
      k.box(1.4, 1.4, 0.24, ['a', 'b', 'c'][(i + Math.floor(i / 3)) % 3], m, 0, 0, 0, 0.1); k.solid(star(0.34), 0.1, 'paper', m, 0, 0, 0.17); return m;
    });
    return (t, a) => { p.rotation.y = sin(t * 0.55) * 0.3; tiles.forEach((m, i) => { pop(m, a, 0.4 + i * 0.16); m.position.z = 0.18 + Math.max(0, sin(t * 1.6 - i * 0.5)) * 0.18; }); };
  },
  laptop(k, g) {
    const l = k.group(g, 0, -0.4);
    k.box(6.4, 0.25, 3.8, 'paper', l, 0, -2, 0.8, 0.1); k.box(1.6, 0.05, 0.9, 'c', l, 0, -1.86, 1.9, 0.02);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) k.box(0.4, 0.07, 0.34, 'dark', l, (c - 5) * 0.49, -1.85, -0.35 + r * 0.43, 0.03);
    const lid = k.group(l, 0, -1.85, -1);
    k.box(6.4, 4.1, 0.2, 'dark', lid, 0, 2.05, -0.12, 0.08);
    k.print(6.05, 3.75, (c, w, h, th) => { fill(c, 0, 0, w, h, 20, '#F7F0E4'); fill(c, 0, 0, w, h * 0.14, 0, th.a); say(c, 'تصميم جديد', w / 2, h * 0.072, h * 0.07, '#FFF6E6', 800); for (let i = 0; i < 5; i++) fill(c, w * 0.88, h * (0.2 + i * 0.15), h * 0.1, h * 0.1, 18, [th.b, th.c, th.a, '#ddd', '#ddd'][i]); fill(c, w * 0.26, h * 0.2, w * 0.42, h * 0.74, 20, th.b); sparkle(c, w * 0.47, h * 0.4, h * 0.11, '#FFD08A'); say(c, 'ليلة الإبداع', w * 0.47, h * 0.64, h * 0.085, ['#F3E7B0', '#F5C9D8', '#FFD08A'].includes(th.b) ? '#3A1223' : '#FFF6E6', 800); fill(c, w * 0.34, h * 0.76, w * 0.26, h * 0.09, 99, '#F7F0E4'); say(c, 'سجّلي الآن', w * 0.47, h * 0.808, h * 0.05, '#3A1223', 700); for (let i = 0; i < 3; i++) fill(c, w * 0.04, h * (0.2 + i * 0.255), w * 0.17, h * 0.22, 16, [th.a, th.c, th.b][i]); }, lid, 0, 2.05, 0.001);
    return (t, a) => { lid.rotation.x = THREE.MathUtils.lerp(1.5, -0.08, ease((a - 0.4) / 1.8)); l.rotation.set(0.12, -0.28 + sin(t * 0.5) * 0.18, 0); };
  },
  layers(k, g) {
    const names = ['الرئيسية', 'مساحة العمل', 'شريط الأدوات', 'القوالب'], roles = ['a', 'b', 'c', 'paper'];
    const slabs = names.map((n, i) => { const s = k.group(g); k.box(4.6, 1.2, 1.9, roles[i], s, 0, 0, 0, 0.18); k.print(3.8, 0.95, (c, w, h, th) => say(c, n, w / 2, h / 2, h * 0.52, ['#F3E7B0', '#F5C9D8', '#FFD08A', '#F7F0E4'].includes(th[roles[i]]) ? '#3A1223' : '#FFF6E6', 800), s, 0, 0, 0.96); return s; });
    return (t, a) => { const f = ease((a - 0.4) / 1.5); slabs.forEach((s, i) => { s.position.set((i % 2 ? -1 : 1) * 0.45 * f, (1.5 - i) * (1.22 + 0.55 * f) + sin(t + i) * 0.07, 0); s.rotation.y = -0.35 + sin(t * 0.5 + i * 0.4) * 0.18; pop(s, a, i * 0.12); }); g.rotation.x = 0.12; };
  },
  cards(k, g) {
    const items = [['منشور', 'a', 2.5, 2.5], ['قصة', 'b', 2.1, 3.7], ['عرض', 'c', 3.4, 1.95], ['ملصق', 'paper', 2.3, 3.2]];
    const cards = items.map(([n, r, w, h]) => { const c = k.group(g); k.box(w, h, 0.22, 'paper', c, 0, 0, -0.13, 0.1); k.print(w - 0.18, h - 0.18, post([n], 'عدّلي', r), c, 0, 0, 0.01); return c; });
    const spots = [[1.8, 1.7], [-1.5, 1.2], [1.4, -1.9], [-1.8, -1.9]];
    return (t, a) => cards.forEach((c, i) => { c.position.set(spots[i][0], spots[i][1] + sin(t * 1.1 + i * 1.7) * 0.14, 0); c.rotation.set(0, sin(t * 0.7 + i) * 0.38, (i % 2 ? 1 : -1) * 0.04); pop(c, a, i * 0.2); });
  },
  tools(k, g) {
    const T = k.group(g, 1.5, 1.2); k.box(1.9, 0.55, 0.65, 'a', T, 0, 0.8, 0); k.box(0.6, 2.2, 0.65, 'a', T, 0, -0.2, 0);
    const pal = k.group(g, -1.5, 1.3); k.cyl(1.45, 1.45, 0.35, 'paper', pal).rotation.x = PI / 2; ['#7A2E4A', '#1F5C46', '#2D3C7A', '#FFD08A', '#F5C9D8'].forEach((c, i) => k.ball(0.27, c, pal, cos(i * 1.15 + 0.5) * 0.9, sin(i * 1.15 + 0.5) * 0.9, 0.25));
    const pic = k.group(g, 1.3, -1.7); k.box(2.7, 2.1, 0.25, 'paper', pic, 0, 0, -0.14); k.print(2.45, 1.85, (c, w, h, th) => { fill(c, 0, 0, w, h, 16, th.b); c.fillStyle = '#FFD08A'; c.beginPath(); c.arc(w * 0.72, h * 0.3, h * 0.13, 0, 7); c.fill(); c.fillStyle = th.a; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.34, h * 0.38); c.lineTo(w * 0.62, h * 0.8); c.lineTo(w * 0.76, h * 0.62); c.lineTo(w, h); c.fill(); }, pic, 0, 0, 0.01);
    const sh = k.group(g, -1.55, -1.55); k.solid(star(0.85), 0.35, 'c', sh); k.torus(0.4, 0.17, 'b', sh, -0.9, -0.8, 0.3); k.ball(0.32, 'a', sh, 0.8, -0.85, 0.4);
    return (t, a) => [T, pal, pic, sh].forEach((o, i) => { pop(o, a, 0.1 + i * 0.25); o.rotation.y = sin(t * 0.8 + i * 1.5) * 0.45; o.rotation.z = sin(t * 0.5 + i) * 0.08; });
  },
  export(k, g) {
    const box = k.group(g, 0, -1.9); k.box(3.6, 1.9, 2.2, 'a', box, 0, 0, 0, 0.22); k.box(3.9, 0.35, 2.45, 'c', box, 0, 1, 0, 0.14);
    const files = ['PNG', 'JPG', 'PDF', 'LINK'].map((n, i) => { const f = k.group(g); k.box(1.45, 1.85, 0.2, 'paper', f, 0, 0, -0.11, 0.08); k.print(1.35, 1.75, (c, w, h, th) => { fill(c, w * 0.1, h * 0.55, w * 0.8, h * 0.3, 14, [th.a, th.b, th.c, th.a][i]); say(c, n, w / 2, h * 0.705, w * 0.25, i === 2 || (i === 1 && ['#F3E7B0', '#F5C9D8', '#FFD08A'].includes(th.b)) ? '#3A1223' : '#FFF6E6', 800); sparkle(c, w / 2, h * 0.28, w * 0.18, th.a); }, f, 0, 0, 0.01); return f; });
    return (t, a) => { files.forEach((f, i) => { const q = back((a - 0.4 - i * 0.28) / 1.1); const x = (1.5 - i) * 1.62; f.position.set(x * q, -1.9 + (3 + (i % 2) * 1.3) * q + sin(t * 1.4 + i) * 0.1, (i % 2) * 0.4); f.rotation.set(0, sin(t * 0.7 + i) * 0.35, -x * 0.07 * q); f.scale.setScalar(Math.max(0.001, q)); }); box.rotation.y = sin(t * 0.5) * 0.25; };
  },
  bubbles(k, g) {
    const m = k.group(g); k.solid(rrect(4.2, 2.8, 1), 0.6, 'a', m); const tail = k.mesh(new THREE.ConeGeometry(0.55, 1.2, 4), 'a', m, 1.2, -1.75); tail.rotation.z = PI + 0.4;
    [-1.1, 0, 1.1].forEach(x => k.ball(0.34, 'paper', m, x, 0, 0.45));
    const items = Array.from({ length: 11 }, (_, i) => { const o = i % 3 === 0 ? k.solid(heart(0.42), 0.22, 'c', g) : i % 3 === 1 ? k.solid(star(0.45), 0.2, 'b', g) : k.torus(0.28, 0.13, 'paper', g); return o; });
    return (t, a) => { pop(m, a, 0); m.rotation.y = sin(t * 0.6) * 0.35; m.children.slice(2).forEach((d, i) => (d.position.y = Math.max(0, sin(t * 3 - i * 0.7)) * 0.3)); items.forEach((o, i) => { const q = (t * 0.13 + i / 11) % 1; o.position.set(sin(i * 2.7) * 3.2, -3.6 + q * 7.4, cos(i * 1.9) * 1.6); o.rotation.y = t + i; o.scale.setScalar(Math.max(0.001, sin(q * PI) * ease(a))); }); };
  },
  bulb(k, g) {
    const b = k.group(g, 0, 0.3);
    const glass = new THREE.MeshPhysicalMaterial({ color: '#FFE9A8', roughness: 0.08, transmission: 0.55, thickness: 1, transparent: true, opacity: 0.8, emissive: '#FFB84D', emissiveIntensity: 0.1, clearcoat: 1 });
    const prof = [[0.7, -1.35], [0.85, -0.95], [1.35, -0.25], [1.7, 0.55], [1.65, 1.35], [1.2, 2.05], [0.6, 2.4], [0.001, 2.5]].map(p => new THREE.Vector2(...p));
    k.mesh(new THREE.LatheGeometry(prof, 56), glass, b);
    for (let i = 0; i < 3; i++) k.torus(0.72, 0.14, 'paper', b, 0, -1.5 - i * 0.27).rotation.x = PI / 2;
    k.ball(0.42, 'dark', b, 0, -2.35);
    const fil = k.solid(star(0.7), 0.15, new THREE.MeshBasicMaterial({ color: '#FFF3C4' }), b, 0, 0.55);
    const lamp = new THREE.PointLight('#FFC86B', 9, 12); lamp.position.set(0, 0.8, 1.2); b.add(lamp);
    const ideas = Array.from({ length: 7 }, (_, i) => bubble(k, g, ['a', 'c', 'b'][i % 3]));
    return (t, a) => { pop(b, a, 0, 0.95); fil.rotation.z = t * 0.5; lamp.intensity = 9 + sin(t * 3) * 2; ideas.forEach((o, i) => { const q = t * 0.35 + (i / 7) * PI * 2; o.position.set(cos(q) * 3.2, sin(q * 2 + i) * 0.6 + sin(q) * 1.4, sin(q) * 2); pop(o, a, 0.4 + i * 0.13, 0.5 + (i % 3) * 0.22); }); };
  },
  clap(k, g) {
    const c = k.group(g, 0, -0.3); k.box(5.2, 3.5, 0.55, 'dark', c, 0, -0.4, 0, 0.18);
    k.print(4.8, 3.1, (x, w, h, th) => { say(x, 'يوم في حياة', w / 2, h * 0.27, h * 0.15, '#FFF6E6', 800); say(x, 'منظِّمة فعالية', w / 2, h * 0.5, h * 0.17, '#FFD08A', 800); say(x, 'لقطة ١ · كواليس الصباح', w / 2, h * 0.8, h * 0.085, '#d8c6cf', 700); }, c, 0, -0.4, 0.29);
    const stripes = (parent) => { for (let i = 0; i < 6; i++) { const s = k.box(0.42, 0.56, 0.66, 'paper', parent, -2.15 + i * 0.86, 0, 0, 0.06); s.rotation.z = -0.5; } };
    const low = k.group(c, 0, 1.7); k.box(5.2, 0.62, 0.55, 'a', low); stripes(low);
    const hinge = k.group(c, -2.6, 2.05); const top = k.group(hinge, 2.6, 0.33); k.box(5.2, 0.62, 0.55, 'a', top); stripes(top);
    return (t, a) => { pop(c, a, 0); const cyc = (a % 3.4); hinge.rotation.z = cyc < 0.7 ? 0.5 * ease(cyc / 0.7) : cyc < 1.6 ? 0.5 : cyc < 1.75 ? 0.5 * (1 - (cyc - 1.6) / 0.15) : 0; c.rotation.set(0, sin(t * 0.55) * 0.3, -0.05); };
  },
  crowd(k, g) {
    const base = k.cyl(3.7, 3.9, 0.45, 'paper', g, 0, -2.6, 0, 72);
    const spots = [[0, 1.2], [-2.1, 0.5], [2.1, 0.5], [-1.2, -1.2], [1.2, -1.2], [0, -2.5], [-2.7, -1.2], [2.7, -1.2], [-1.7, 2.1], [1.7, 2.1]];
    const people = spots.map(([x, z], i) => {
      const p = k.group(g, x, -2.4, z), role = i === 0 ? 'c' : ['a', 'b', 'dark'][i % 3];
      k.mesh(new THREE.CapsuleGeometry(0.46, 0.75, 8, 24), role, p, 0, 0.85, 0); k.ball(0.44, i === 0 ? 'c' : role, p, 0, 2.1, 0); return p;
    });
    const ring = k.torus(0.85, 0.09, 'c', g, 0, -2.33, 1.2); ring.rotation.x = PI / 2;
    const pin = k.solid(star(0.55), 0.22, 'c', g, 0, 1.2, 1.2);
    return (t, a) => { people.forEach((p, i) => { pop(p, a, i * 0.1, i === 0 ? 1.35 : 0.95); p.position.y = -2.4 + Math.max(0, sin(t * 2.2 + i * 1.3)) * 0.14; }); pin.rotation.y = t * 1.3; pin.position.y = 1.75 + sin(t * 2) * 0.12; pop(pin, a, 1.2); ring.scale.setScalar(1 + sin(t * 3) * 0.08); g.rotation.x = 0.16; };
  },
  caption(k, g) {
    const full = 'جاهزة تحوّلين فكرتك إلى منشور؟ ورشة عملية بيدك فيها كل شيء. سجّلي الآن! #إبداع';
    const p = phone(k, g, (c, w, h, th, t) => {
      fill(c, 0, 0, w, h, 36, '#F7F0E4'); fill(c, w * 0.06, h * 0.07, w * 0.88, w * 0.88, 20, th.a); sparkle(c, w / 2, h * 0.17, w * 0.13, '#FFD08A'); say(c, 'فكرتك', w / 2, h * 0.29, w * 0.13, '#FFF6E6', 800); say(c, 'تستاهل', w / 2, h * 0.37, w * 0.13, '#FFF6E6', 800);
      const words = full.split(' ').slice(0, Math.floor(Math.max(0, t - 0.8) * 4)); let line = '', y = h * 0.6; c.font = '700 ' + w * 0.072 + 'px Tajawal'; c.fillStyle = '#24101A';
      for (const word of words) { const n = line ? line + ' ' + word : word; if (c.measureText(n).width > w * 0.84 && line) { c.fillText(line, w / 2, y); y += w * 0.12; line = word; } else line = n; } c.fillText(line, w / 2, y);
      fill(c, w * 0.18, h * 0.88, w * 0.64, h * 0.065, 99, th.b); say(c, 'سجّلي الآن', w / 2, h * 0.914, w * 0.07, ['#F3E7B0', '#F5C9D8', '#FFD08A'].includes(th.b) ? '#3A1223' : '#FFF6E6', 800);
    });
    const hearts = Array.from({ length: 6 }, (_, i) => k.solid(heart(0.34), 0.18, i % 2 ? 'a' : 'c', g));
    let last = -1;
    return (t, a) => { p.rotation.y = 0.25 + sin(t * 0.5) * 0.15; const step = Math.floor(a * 4); if (step !== last && a < 6) { last = step; p.userData.screen.userData.paint(a); } hearts.forEach((o, i) => { const q = (t * 0.2 + i / 6) % 1; o.position.set((i % 2 ? 1 : -1) * (2.1 + sin(i * 4) * 0.5), -2.5 + q * 5.5, 0.6); o.scale.setScalar(Math.max(0.001, sin(q * PI) * ease(a - 1))); o.rotation.y = sin(t + i); }); };
  },
  before(k, g) {
    const m = k.group(g, 0.2, 0); const cone = k.mesh(new THREE.CylinderGeometry(1.9, 0.55, 3.6, 56, 1, true), new THREE.MeshPhysicalMaterial({ color: '#7A2E4A', roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide }), m); cone.rotation.z = PI / 2;
    k.torus(1.9, 0.17, 'paper', m, -1.8, 0, 0).rotation.y = PI / 2; k.cyl(0.62, 0.62, 0.9, 'dark', m, 2.15, 0, 0).rotation.z = PI / 2; k.torus(0.62, 0.17, 'c', m, 0.9, -1.1, 0, PI * 1.6).rotation.z = PI;
    const waves = [0, 1, 2].map(() => { const w = k.torus(1.2, 0.11, 'b', m, -2.4, 0, 0, PI * 0.7); w.rotation.z = PI * 0.65; return w; });
    return (t, a) => { cone.material.color.set(k.th.a); pop(m, a, 0, 0.9); m.rotation.set(0, 0.35 + sin(t * 0.6) * 0.15, -0.22 + sin(t * 8) * 0.012); waves.forEach((w, i) => { const q = (t * 0.55 + i / 3) % 1; w.position.x = -2.2 - q * 1.5; w.scale.setScalar(0.5 + q * 1.3); w.visible = q < 0.92; }); };
  },
  during(k, g) {
    const cam = k.group(g); k.box(5, 3.1, 1.5, 'dark', cam, 0, 0, 0, 0.35); k.box(5.04, 0.8, 1.54, 'c', cam, 0, 0.55, 0, 0.1); k.box(1.7, 0.7, 1.1, 'dark', cam, 0.2, 1.8, 0, 0.18); k.cyl(0.3, 0.3, 0.3, 'a', cam, -1.7, 1.7, 0);
    const lens = k.group(cam, 0, -0.15, 0.9); k.cyl(1.35, 1.45, 0.8, 'paper', lens).rotation.x = PI / 2; k.cyl(1.05, 1.1, 1.1, 'dark', lens, 0, 0, 0.15).rotation.x = PI / 2;
    const glass = new THREE.MeshPhysicalMaterial({ color: '#2D3C7A', roughness: 0.02, metalness: 0.7, clearcoat: 1 }); k.ball(0.8, glass, lens, 0, 0, 0.5).scale.z = 0.35;
    const flash = k.ball(0.2, new THREE.MeshBasicMaterial({ color: '#D8D0C4' }), cam, 1.8, 0.55, 0.82);
    const shots = [0, 1, 2, 3].map(i => { const s = k.group(g); k.box(1.35, 1.6, 0.08, 'paper', s, 0, 0, -0.05, 0.03); k.print(1.15, 1.15, (c, w, h, th) => { fill(c, 0, 0, w, h, 8, [th.a, th.b, th.c, th.a][i]); sparkle(c, w / 2, h / 2, w * 0.25, '#FFF6E6'); }, s, 0, 0.14, 0.01, 90); return s; });
    return (t, a) => { pop(cam, a, 0, 0.85); cam.rotation.set(0.05, sin(t * 0.6) * 0.4, 0); flash.scale.setScalar((t % 2.2) < 0.12 ? 4 : 1); shots.forEach((s, i) => { const q = (t * 0.14 + i / 4) % 1; s.position.set((i % 2 ? 1 : -1) * (1.2 + q * 2.4), 1.2 + sin(q * PI) * 1.8 - q * 3.4, 1.4); s.rotation.z = (i % 2 ? -1 : 1) * q * 0.8; s.scale.setScalar(Math.max(0.001, sin(q * PI) * ease(a - 0.8))); }); };
  },
  after(k, g) {
    const gold = new THREE.MeshPhysicalMaterial({ color: '#E9B44C', metalness: 0.9, roughness: 0.22, clearcoat: 1 });
    const t0 = k.group(g, 0, -0.2);
    const prof = [[0.001, 0], [0.5, 0.05], [1.35, 0.9], [1.65, 2], [1.7, 2.45], [1.52, 2.45], [1.45, 2], [1.15, 1.05], [0.001, 0.4]].map(p => new THREE.Vector2(...p));
    k.mesh(new THREE.LatheGeometry(prof, 56), gold, t0);
    [-1, 1].forEach(s => { const h = k.torus(0.68, 0.14, gold, t0, s * 1.7, 1.55, 0, PI * 1.25); h.rotation.z = s > 0 ? -PI * 0.62 : PI * 0.37; });
    k.cyl(0.24, 0.4, 1, gold, t0, 0, -0.5, 0); k.box(2.2, 0.8, 1.4, 'dark', t0, 0, -1.35, 0, 0.18); k.solid(star(0.55), 0.2, 'paper', t0, 0, 1.35, 1.55);
    const conf = Array.from({ length: 60 }, (_, i) => k.box(0.18, 0.32, 0.05, ['a', 'b', 'c', 'paper'][i % 4], g, 0, 0, 0, 0.02));
    return (t, a) => { pop(t0, a, 0); t0.rotation.y = sin(t * 0.6) * 0.5; conf.forEach((c, i) => { const q = (t * (0.09 + (i % 5) * 0.012) + (i * 0.618) % 1) % 1; c.position.set(sin(i * 12.9) * 4.2, 4.5 - q * 9, sin(i * 7.3) * 2.4); c.rotation.set(t * 2 + i, t + i * 2, i); c.visible = a > 0.5; }); };
  },
  stairs(k, g) {
    const steps = Array.from({ length: 7 }, (_, i) => { const s = k.group(g, 2.7 - i * 0.9, -3, 0); const h = 0.65 + i * 0.68; k.box(0.82, h, 2, ['a', 'b', 'c'][i % 3], s, 0, h / 2, 0, 0.12); k.print(0.7, 0.55, (c, w, hh) => { c.fillStyle = '#F7F0E4'; c.beginPath(); c.arc(w / 2, hh / 2, hh * 0.46, 0, 7); c.fill(); say(c, String(i + 1), w / 2, hh * 0.54, hh * 0.56, '#3A1223', 800); }, s, 0, h - 0.34, 1.01); return { s, h }; });
    const hero = k.ball(0.38, 'paper', g);
    return (t, a) => { steps.forEach((o, i) => (o.s.scale.y = Math.max(0.001, back((a - 0.15 - i * 0.14) / 0.9)))); const q = Math.max(0, a - 1.6) % 7.5, i = Math.min(6, Math.floor(q / 0.8)), f = i >= 6 ? 0 : (q / 0.8) % 1; const y = j => -3 + steps[j].h + 0.38; hero.position.set(2.7 - (i + f) * 0.9, THREE.MathUtils.lerp(y(i), y(Math.min(6, i + 1)), f) + sin(f * PI) * 0.9, 0); hero.visible = a > 1.6; g.rotation.y = -0.25 + sin(t * 0.4) * 0.12; };
  },
  week(k, g) {
    const days = [['الأحد', 'توعوي', 'a'], ['الاثنين', 'تفاعلي', 'b'], ['الثلاثاء', 'ترويجي', 'c'], ['الأربعاء', 'ترفيهي', 'a'], ['الخميس', 'تغطية', 'b']];
    const cards = days.map(([d, kind, r]) => { const c = k.group(g); k.box(2.5, 3.5, 0.28, r, c, 0, 0, 0, 0.18); k.print(2.2, 3.2, (x, w, h, th) => { const ink = ['#F3E7B0', '#F5C9D8', '#FFD08A'].includes(th[r]) ? '#3A1223' : '#FFF6E6'; say(x, d, w / 2, h * 0.22, w * 0.19, ink, 800); sparkle(x, w / 2, h * 0.52, w * 0.18, ink); say(x, kind, w / 2, h * 0.82, w * 0.17, ink, 700); }, c, 0, 0, 0.15); [-0.6, 0.6].forEach(px => k.torus(0.2, 0.06, 'paper', c, px, 1.75, 0)); return c; });
    const spots = [[2.5, 1.75], [0, 1.75], [-2.5, 1.75], [1.3, -2], [-1.3, -2]];
    return (t, a) => { const cur = Math.floor(t / 1.4) % 5; cards.forEach((c, i) => { c.position.set(spots[i][0], spots[i][1] + sin(t * 1.1 + i) * 0.1, i === cur ? 0.8 : 0); c.rotation.y = sin(t * 0.6 + i) * 0.22; pop(c, a, i * 0.18, i === cur ? 0.98 : 0.88); }); };
  },
  poster(k, g) {
    const p = k.group(g); k.box(4.5, 6.3, 0.35, 'paper', p, 0, 0, -0.2, 0.18);
    k.print(4.15, 5.95, (c, w, h, th) => { fill(c, 0, 0, w, h, 34, th.a === '#FFD08A' ? '#7A2E4A' : th.a); sparkle(c, w / 2, h * 0.17, w * 0.14, '#FFD08A'); say(c, 'خطوتك الأولى', w / 2, h * 0.37, w * 0.12, '#FFF6E6', 800, w * 0.9); say(c, 'نحو الإبداع', w / 2, h * 0.48, w * 0.12, '#FFF6E6', 800, w * 0.9); say(c, 'تبدأ هنا!', w / 2, h * 0.59, w * 0.12, '#FFD08A', 800, w * 0.9); fill(c, w * 0.1, h * 0.72, w * 0.8, h * 0.16, 99, '#F7F0E4'); say(c, 'سجّلي الآن وكوني', w / 2, h * 0.77, w * 0.062, '#3A1223', 700); say(c, 'جزءًا من التجربة', w / 2, h * 0.83, w * 0.062, '#3A1223', 700); }, p, 0, 0, 0.01);
    const pins = [home(k.solid(star(0.6), 0.25, 'c', g, 2.5, 2.7, 0.6)), home(k.ball(0.4, 'b', g, -2.6, -2.2, 0.8)), home(k.torus(0.36, 0.15, 'paper', g, -2.4, 2.5, 0.2))];
    return (t, a) => { p.rotation.y = (1 - ease((a - 0.2) / 1.8)) * PI * 2 + sin(t * 0.55) * 0.25; pins.forEach((o, i) => { bob(o, t, i); o.rotation.y = t * 0.7 + i; pop(o, a, 1 + i * 0.2); }); };
  },
  thanks(k, g) {
    const gold = new THREE.MeshPhysicalMaterial({ color: '#C9A15F', metalness: 0.85, roughness: 0.32, clearcoat: 0.6 });
    const gate = k.group(g);
    [-3.1, 3.1].forEach(x => k.box(0.28, 6.4, 0.5, gold, gate, x, -0.5, 0, 0.1));
    k.torus(3.1, 0.14, gold, gate, 0, 2.7, 0, PI);
    k.box(7.4, 0.3, 2, 'dark', gate, 0, -3.85, 0, 0.1);
    const card = k.group(gate, 0, 0.55, 0.1);
    k.print(5.6, 3.6, (c, w, h) => {
      say(c, 'شكراً لحضوركم', w / 2, h * 0.34, h * 0.2, '#F1E4CC', 800, w * 0.94);
      fill(c, w * 0.38, h * 0.55, w * 0.24, h * 0.008, 4, '#C9A15F');
      say(c, 'دخلتنّ بفكرة', w / 2, h * 0.7, h * 0.095, '#D9C3CB', 600, w * 0.9);
      say(c, 'وخرجتنّ بمنشور', w / 2, h * 0.86, h * 0.095, '#E5C079', 600, w * 0.9);
    }, card);
    const works = [['فكرتك', 'a'], ['لونك', 'b'], ['خطّك', 'c'], ['قصّتك', 'b']].map(([n, r], i) => { const p = k.group(gate); k.print(1.15, 1.45, post([n], 'انشري', r), p); return p; });
    const dust = Array.from({ length: 46 }, (_, i) => k.box(0.07, 0.07, 0.02, gold, g, 0, 0, 0, 0.01));
    return (t, a) => {
      pop(gate, a, 0, 1); gate.rotation.y = sin(t * 0.35) * 0.12;
      pop(card, a, 0.5);
      works.forEach((p, i) => { pop(p, a, 0.9 + i * 0.18); p.position.set((i - 1.5) * 1.4, -2.55 + sin(t * 0.8 + i * 1.6) * 0.09, 0.5); p.rotation.y = (1.5 - i) * 0.16; });
      dust.forEach((c, i) => { const q = (t * (0.035 + (i % 5) * 0.006) + (i * 0.618) % 1) % 1; c.position.set(sin(i * 12.9) * 4.4, 4.8 - q * 9, sin(i * 7.3) * 1.8); c.rotation.set(t * 0.6 + i, t * 0.4 + i, i); c.visible = a > 0.8; });
    };
  },
};
