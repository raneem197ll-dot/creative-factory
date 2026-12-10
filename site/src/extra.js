/** مجسّمات غرف الألوان والتصميم والتسويق. */
import * as THREE from 'three';
import { back, ease, fill, say, sparkle, star, font } from './kit.js';
import { HEROES } from './heroes.js';

const { sin, cos, PI } = Math;
const pop = (o, t, d, s = 1) => o.scale.setScalar(Math.max(0.001, back((t - d) / 0.8) * s));
const LIGHT = ['#F3E7B0', '#F5C9D8', '#FFD08A', '#F7F0E4'];
const inkOn = c => (LIGHT.includes(c) ? '#3A1223' : '#FFF6E6');

/** بطاقة مطبوعة بسماكة. */
function card(k, parent, w, h, color, draw, x = 0, y = 0, z = 0) {
  const g = k.group(parent, x, y, z);
  k.box(w, h, 0.34, color, g, 0, 0, -0.19, 0.14);
  if (draw) k.print(w - 0.12, h - 0.12, draw, g, 0, 0, 0.001, 150);
  return g;
}
const label = (text, color = '#3A1223', k = 0.5) => (c, w, h) => say(c, text, w / 2, h / 2, h * k, color, 800, w * 0.92);

const WHEEL = ['#E5383B', '#F26430', '#F7941D', '#FDB813', '#FFE135', '#A4C639', '#2E9E5B', '#1E9A9A', '#2766C4', '#4A4EB5', '#7B3FA0', '#B83280'];
HEROES.wheel = (k, g, mode) => {
  const root = k.group(g);
  const segs = WHEEL.map((c, i) => {
    const s = new THREE.Shape(), a0 = (i / 12) * PI * 2 + PI / 2 - PI / 12, a1 = a0 + PI / 6 - 0.03;
    s.absarc(0, 0, 3.45, a0, a1, false); s.absarc(0, 0, 1.45, a1, a0, true);
    const m = k.solid(s, 0.5, c, root); m.userData.mid = (a0 + a1) / 2; return m;
  });
  const hub = k.group(root); k.cyl(1.2, 1.2, 0.6, 'paper', hub).rotation.x = PI / 2;
  const names = { all: 'الألوان', warm: 'دافئ · بارد', comp: 'متقابلان', triad: 'ثلاثي' };
  k.print(2, 0.9, label(names[mode] ?? 'الألوان', '#3A1223', 0.46), hub, 0, 0, 0.32);
  return (t, a) => {
    const cycle = Math.floor(Math.max(0, a - 1) / 2.6);
    let on = null;
    if (mode === 'warm') on = cycle % 2 ? [6, 7, 8, 9, 10] : [0, 1, 2, 3, 4];
    if (mode === 'comp') { const n = (cycle * 2) % 12; on = [n, (n + 6) % 12]; }
    if (mode === 'triad') on = cycle % 2 ? [0, 4, 8] : [6, 7, 8];
    segs.forEach((m, i) => {
      const sel = !on || on.includes(i), q = m.userData.mid;
      const f = ease((a - 0.2 - i * 0.06) / 0.8), lift = on && sel ? 0.32 : 0;
      m.position.x += (cos(q) * lift - m.position.x) * 0.1; m.position.y += (sin(q) * lift - m.position.y) * 0.1;
      m.position.z += ((on ? (sel ? 0.6 : -0.35) : sin(t * 2 - i * 0.52) * 0.18) - m.position.z) * 0.1;
      m.scale.setScalar(Math.max(0.001, f * (on && !sel ? 0.88 : 1)));
    });
    root.rotation.y = sin(t * 0.5) * 0.22; pop(hub, a, 0.4);
  };
};

HEROES.tones = (k, g) => {
  const rows = [
    ['الدرجة', ['#E5383B', '#F7941D', '#2E9E5B', '#2766C4', '#7B3FA0']],
    ['التشبّع', ['#8F8084', '#9E6B7C', '#A64F6D', '#B03560', '#C0124F']],
    ['السطوع', ['#2E0E1B', '#5A2038', '#8E3A5C', '#C27391', '#F2C4D4']],
  ];
  const all = rows.map(([n, cols], r) => {
    const y = (1 - r) * 2.1;
    const tag = card(k, g, 2, 1, 'paper', label(n), 2.8, y);
    return [tag, ...cols.map((c, i) => k.box(0.85, 1.35, 0.7, c, g, 0.9 - i * 0.98, y, 0, 0.22))];
  });
  return (t, a) => all.forEach((row, r) => row.forEach((o, i) => { pop(o, a, 0.2 + r * 0.5 + i * 0.09); o.position.z = Math.max(0, sin(t * 2.2 - i * 0.7 - r)) * 0.4; if (i) o.rotation.y = sin(t * 0.8 + i) * 0.3; }));
};

HEROES.ratio = (k, g) => {
  const parts = [[4.3, '#7A2E4A', '60٪'], [2.15, '#F5C9D8', '30٪'], [0.75, '#FFD08A', '10٪']];
  let x = 3.6;
  const blocks = parts.map(([w, c, n]) => { const b = card(k, g, w, 3, c, label(n, inkOn(c), w < 1 ? 0.12 : 0.24), x - w / 2, 1.1); x -= w; return b; });
  const demo = card(k, g, 4.4, 2.8, '#7A2E4A', (c, w, h) => { fill(c, 0, 0, w, h, 24, '#7A2E4A'); fill(c, w * 0.08, h * 0.14, w * 0.84, h * 0.44, 24, '#F5C9D8'); say(c, 'ليلة الإبداع', w / 2, h * 0.36, h * 0.15, '#3A1223', 800); fill(c, w * 0.32, h * 0.68, w * 0.36, h * 0.19, 99, '#FFD08A'); say(c, 'سجّلي', w / 2, h * 0.78, h * 0.09, '#3A1223', 800); }, 0, -2.2);
  return (t, a) => { blocks.forEach((b, i) => { pop(b, a, 0.2 + i * 0.4); b.rotation.y = sin(t * 0.7 + i) * 0.15; }); pop(demo, a, 1.6); demo.rotation.y = sin(t * 0.5) * 0.25; };
};

HEROES.contrast = (k, g) => {
  const make = (bg, ink, ratio, ok, y) => card(k, g, 5.4, 2.7, bg, (c, w, h) => { fill(c, 0, 0, w, h, 24, bg); say(c, 'سجّلي الآن', w / 2, h * 0.4, h * 0.26, ink, 800); say(c, `${ok ? '✓' : '✗'}  ${ratio}`, w / 2, h * 0.76, h * 0.14, ink, 700); }, 0, y);
  const bad = make('#F5C9D8', '#FFF6E6', 'تباين ضعيف: 1.4 : 1', false, 1.6), good = make('#2D3C7A', '#FFF6E6', 'تباين قوي: أكثر من 7 : 1', true, -1.6);
  return (t, a) => { pop(bad, a, 0.2); pop(good, a, 1.3); bad.rotation.y = sin(t * 0.7) * 0.2; good.rotation.y = sin(t * 0.7 + 1) * 0.2; };
};

HEROES.swatches = (k, g) => {
  const list = [['أساسي', '#7A2E4A'], ['ثانوي', '#1F5C46'], ['مميز', '#FFD08A'], ['فاتح', '#FFF4DE'], ['غامق', '#24101A']];
  const chips = list.map(([n, c], i) => card(k, g, 2.2, 3, c, (x, w, h) => { say(x, n, w / 2, h * 0.68, w * 0.19, inkOn(c === '#FFF4DE' ? '#F7F0E4' : c), 800); say(x, '\u200E' + c, w / 2, h * 0.86, w * 0.13, inkOn(c === '#FFF4DE' ? '#F7F0E4' : c), 700); }));
  const spots = [[2.4, 1.7], [0, 1.7], [-2.4, 1.7], [1.2, -1.7], [-1.2, -1.7]];
  return (t, a) => chips.forEach((c, i) => { const f = ease((a - 0.2 - i * 0.3) / 1); c.position.set(spots[i][0] * f, spots[i][1] * f + sin(t * 1.2 + i) * 0.1, (1 - f) * 2 + i * 0.01); c.rotation.set(0, sin(t * 0.7 + i) * 0.25, (1 - f) * (i - 2) * 0.5); pop(c, a, i * 0.1); });
};

HEROES.logos = (k, g) => {
  const mark = (x, w, h, y, s, color) => { x.fillStyle = color; x.beginPath(); x.arc(w, y, s, 0, 7); x.fill(); sparkle(x, w, y, s * 0.68, color === '#7A2E4A' ? '#FFD08A' : '#7A2E4A'); };
  const a1 = card(k, g, 5.6, 2.4, 'paper', (c, w, h) => { mark(c, w * 0.8, h, h / 2, h * 0.28, '#7A2E4A'); say(c, 'نادي الإبداع', w * 0.37, h / 2, h * 0.24, '#3A1223', 800, w * 0.6); }, 0, 2);
  const a2 = card(k, g, 2.6, 2.6, 'paper', (c, w, h) => { mark(c, w / 2, h, h * 0.4, h * 0.24, '#7A2E4A'); say(c, 'إبداع', w / 2, h * 0.8, h * 0.17, '#3A1223', 800); }, 1.5, -1.2);
  const a3 = card(k, g, 2.6, 2.6, '#7A2E4A', (c, w, h) => mark(c, w / 2, h, h / 2, h * 0.34, '#FFD08A'), -1.5, -1.2);
  return (t, a) => [a1, a2, a3].forEach((o, i) => { pop(o, a, 0.2 + i * 0.45); o.rotation.y = sin(t * 0.7 + i * 1.4) * 0.28; });
};

HEROES.type = (k, g) => {
  const faces = [['مريح للقراءة', '"Times New Roman", serif', 700, 'paper', '#3A1223'], ['قوي للعنوان', 'Alexandria', 800, 'a', null], ['ناعم وهادئ', 'Tajawal', 400, 'c', null]];
  const cards = faces.map(([tx, fam, wt, role, ink], i) => card(k, g, 5.8, 1.75, role, (c, w, h, th) => { c.font = `${wt} ${h * 0.4}px ${fam}`; c.fillStyle = ink ?? inkOn(th[role]); c.fillText(tx, w / 2, h / 2); }, 0, (1 - i) * 2.15));
  return (t, a) => cards.forEach((c, i) => { pop(c, a, 0.2 + i * 0.4); c.rotation.y = sin(t * 0.7 + i) * 0.28; c.position.x = sin(t * 0.5 + i * 2) * 0.25; });
};

HEROES.scale = (k, g) => {
  const rows = [['ليلة الإبداع', 2.3, 0.62, 1.7], ['ورشة صناعة المحتوى', 1.2, 0.5, -0.45], ['الخميس · 7 مساءً · قاعة النشاط', 0.8, 0.42, -1.95]];
  const els = rows.map(([tx, h, s, y]) => card(k, g, 6.2, h, 'paper', label(tx, '#3A1223', s), 0, y));
  return (t, a) => { els.forEach((e, i) => { pop(e, a, 0.3 + i * 0.6); e.position.z = (2 - i) * 0.35 + sin(t * 1.2 - i) * 0.08; }); g.rotation.y = sin(t * 0.5) * 0.25; };
};

/** بوستر واحد يتحرك من الخطأ إلى الصواب لكل مبدأ. */
HEROES.rules = (k, g, rule) => {
  const root = k.group(g);
  k.box(5.2, 7, 0.3, 'dark', root, 0, 0, -0.35, 0.14);
  const back_ = k.mesh(new THREE.PlaneGeometry(4.9, 6.7), new THREE.MeshBasicMaterial({ color: '#2D3C7A', toneMapped: false }), root, 0, 0, -0.18);
  const el = (w, h, draw) => k.print(w, h, draw, root, 0, 0, 0, 150);
  const text = (tx, color, s, wt = 800) => (c, w, h) => say(c, tx, w / 2, h / 2, h * s, color, wt, w);
  const hero = el(2.2, 2.2, (c, w) => { c.fillStyle = '#7A2E4A'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.47, 0, 7); c.fill(); sparkle(c, w / 2, w / 2, w * 0.32, '#FFD08A'); });
  const title = el(4.4, 1, text('ليلة الإبداع', '#FFF6E6', 0.66));
  const sub = el(4, 0.55, text('ورشة صناعة المحتوى', '#FFD08A', 0.6, 700));
  const date = el(1.7, 0.45, text('الخميس 7:00', '#FFF6E6', 0.6, 700));
  const place = el(1.7, 0.45, text('قاعة النشاط', '#FFF6E6', 0.6, 700));
  const tags = ['تعلّمي', 'طبّقي', 'شاركي'].map(tx => el(1.4, 0.55, (c, w, h) => { fill(c, 2, 2, w - 4, h - 4, h / 2, '#FFF6E6'); say(c, tx, w / 2, h / 2, h * 0.5, '#2D3C7A', 700); }));
  const cta = el(2.6, 0.7, (c, w, h) => { fill(c, 0, 0, w, h, h / 2, '#FFD08A'); say(c, 'سجّلي الآن', w / 2, h / 2, h * 0.5, '#3A1223', 800); });
  const noise = Array.from({ length: 9 }, (_, i) => el(1.1, 0.55, (c, w, h) => { fill(c, 0, 0, w, h, i % 2 ? h / 2 : 6, ['#E0559A', '#C9F25B', '#35C6E8', '#FF8A3D'][i % 4]); say(c, ['جديد!', 'عرض', 'لا تفوت', '!!!'][i % 4], w / 2, h / 2, h * 0.48, '#111', 800); }));
  const grid = k.group(root, 0, 0, 0.2);
  const line = (w, h, x, y) => k.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#7FE0B0' }), grid, x, y, 0);
  [-0.82, 0.82].forEach(x => line(0.025, 6.7, x, 0)); [-1.12, 1.12].forEach(y => line(4.9, 0.025, 0, y));
  const curve = new THREE.CatmullRomCurve3([[1.6, 2.7, 0.4], [-0.4, 1.9, 0.5], [0.6, 0.2, 0.4], [0.3, -1.4, 0.5], [0, -2.6, 0.4]].map(p => new THREE.Vector3(...p)));
  const path = k.mesh(new THREE.TubeGeometry(curve, 90, 0.035, 8), new THREE.MeshBasicMaterial({ color: '#F5C9D8' }), root);
  const dot = k.ball(0.17, new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), root);
  const badge = (tx, col) => { const m = k.print(2.6, 0.75, (c, w, h) => { fill(c, 0, 0, w, h, h / 2, col); say(c, tx, w / 2, h / 2, h * 0.52, '#fff', 800); }, g, 0, -3.35, 0.9); return m; };
  const no = badge('✗ قبل', '#C8373F'), yes = badge('✓ بعد', '#1F8A5C');
  const put = (o, x, y, s = 1, z = 0, r = 0, f) => { o.position.x += (x - o.position.x) * f; o.position.y += (y - o.position.y) * f; o.position.z += (z - o.position.z) * f; o.scale.setScalar(o.scale.x + (s - o.scale.x) * f); o.rotation.z += (r - o.rotation.z) * f; };
  const bg = new THREE.Color();
  root.position.y = 0.35;
  return (t, a) => {
    const good = rule === 'all' || (a % 7) > 2.8, f = a < 0.3 ? 1 : 0.09;
    const bad = r => !good && rule === r;
    back_.material.color.lerp(bg.set(bad('contrast') ? '#B9A7C9' : '#2D3C7A'), f);
    const heroS = bad('hierarchy') ? 1.35 : 1;
    put(hero, rule === 'thirds' ? (good ? 0.82 : 0) : 0, rule === 'thirds' ? (good ? 1.12 : 0) : bad('hierarchy') ? -0.4 : 1.75, rule === 'thirds' ? (good ? 0.8 : 1) : heroS, 0.02, 0, f);
    put(title, bad('align') ? -0.55 : 0, rule === 'thirds' ? -0.5 : bad('hierarchy') ? 2.6 : 0.2, bad('hierarchy') ? 0.45 : 1, 0.03, 0, f);
    put(sub, bad('align') ? 0.45 : 0, rule === 'thirds' ? -1.15 : bad('space') ? -0.35 : -0.5, 1, 0.04, 0, f);
    put(date, bad('proximity') ? 1.45 : bad('align') ? 0.2 : 0.95, bad('proximity') ? 3.0 : bad('space') ? -0.7 : -1.2, 1, 0.05, 0, f);
    put(place, bad('proximity') ? -1.45 : bad('align') ? -1.3 : -0.95, bad('proximity') ? -3.05 : bad('space') ? -0.7 : -1.2, 1, 0.05, 0, f);
    tags.forEach((o, i) => put(o, (1 - i) * 1.55 + (bad('align') ? [0.3, -0.4, 0.2][i] : 0), (bad('space') ? -1.1 : -1.95) + (bad('repetition') ? [0.35, -0.3, 0.15][i] : 0), bad('repetition') ? [1.25, 0.7, 1.05][i] : 1, 0.06, bad('repetition') ? [0.3, -0.25, 0.5][i] : 0, f));
    put(cta, bad('align') ? 0.8 : 0, bad('space') ? -1.55 : -2.7, 1, 0.07, 0, f);
    noise.forEach((o, i) => put(o, sin(i * 12.9) * 1.8, cos(i * 7.7) * 2.8, bad('space') ? 1 : 0.001, 0.1 + i * 0.004, i, f));
    grid.visible = rule === 'thirds' || (good && rule === 'align');
    path.visible = dot.visible = rule === 'eye' && good;
    if (path.visible) dot.position.copy(curve.getPointAt((t * 0.28) % 1));
    no.visible = !good; yes.visible = good && rule !== 'all' && rule !== 'eye';
    root.rotation.y = sin(t * 0.5) * 0.12; root.scale.setScalar(Math.max(0.001, back(a / 0.9) * 0.9));
  };
};

HEROES.studio = (k, g) => {
  k.cyl(2, 2.2, 0.7, 'paper', g, 0, -2.4, 0);
  const prof = [[0.001, 0], [0.9, 0], [0.95, 0.2], [0.95, 2.2], [0.7, 2.6], [0.32, 2.85], [0.32, 3.3], [0.001, 3.3]].map(p => new THREE.Vector2(...p));
  const bottle = k.mesh(new THREE.LatheGeometry(prof, 48), 'b', g, 0, -2.05, 0);
  k.cyl(0.38, 0.38, 0.4, 'c', g, 0, 1.4, 0);
  const lights = [['الرئيسي', 3, 0.8, 0.9, '#FFF1DC'], ['التعبئة', -3, -0.2, 1.1, '#DCE6FF'], ['الخلفي', -1.4, 2.6, -1.6, '#FFC46B']].map(([n, x, y, z, col]) => {
    const l = k.group(g, x, y, z); const face = new THREE.MeshBasicMaterial({ color: col }); k.box(1.2, 0.9, 0.35, 'dark', l, 0, 0, 0, 0.1); k.mesh(new THREE.PlaneGeometry(1, 0.7), face, l, 0, 0, 0.19);
    l.lookAt(0, -0.2, 0); const tag = k.print(1.8, 0.6, (c, w, h) => { fill(c, 0, 0, w, h, h / 2, '#F7F0E4'); say(c, n, w / 2, h / 2, h * 0.55, '#3A1223', 800); }, g, x, y - 1, z + 0.4);
    const spot = new THREE.PointLight(col, 0, 9); spot.position.set(x * 0.65, y, z * 0.8 + 0.4); g.add(spot); return { l, tag, face, spot, col };
  });
  return (t, a) => { pop(bottle, a, 0.1); lights.forEach((o, i) => { const on = a > 0.8 + i * 1.3; o.spot.intensity += ((on ? 22 : 0) - o.spot.intensity) * 0.06; o.face.color.set(on ? o.col : '#333333'); pop(o.l, a, 0.2 + i * 0.2); o.tag.visible = on; }); g.rotation.y = sin(t * 0.45) * 0.18; };
};

HEROES.angles = (k, g) => {
  const shots = [['عامة', 0.35], ['متوسطة', 0.75], ['قريبة', 1.7], ['من الأعلى', 0]];
  const frames = shots.map(([n, z], i) => card(k, g, 3, 3.3, 'paper', (c, w, h) => {
    c.save(); c.beginPath(); c.roundRect(w * 0.07, w * 0.07, w * 0.86, h * 0.7, 16); c.clip(); fill(c, 0, 0, w, h, 0, '#7A2E4A');
    if (z) { const cx = w / 2, cy = h * 0.43; for (const [dx, col] of [[-0.3, '#F5C9D8'], [0, '#FFD08A'], [0.3, '#F3E7B0']]) { const x = cx + dx * w * z, r = w * 0.09 * z; c.fillStyle = col; c.beginPath(); c.arc(x, cy - r * 1.2, r, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - r, cy, r * 2, r * 3, r); c.fill(); } }
    else for (const [x, y, r, col] of [[0.35, 0.3, 0.16, '#F3E7B0'], [0.68, 0.45, 0.11, '#FFD08A'], [0.4, 0.62, 0.09, '#F5C9D8']]) { c.fillStyle = col; c.beginPath(); c.arc(w * x, h * y, w * r, 0, 7); c.fill(); }
    c.restore(); say(c, n, w / 2, h * 0.89, w * 0.12, '#3A1223', 800);
  }, (i % 2 ? -1 : 1) * 1.65, i < 2 ? 1.8 : -1.8));
  return (t, a) => frames.forEach((f, i) => { pop(f, a, 0.2 + i * 0.45); f.rotation.y = sin(t * 0.7 + i) * 0.28; f.position.z = Math.floor(t / 1.6) % 4 === i ? 0.6 : 0; });
};

HEROES.target = (k, g) => {
  const board = k.group(g);
  ['a', 'paper', 'b', 'paper', 'c'].forEach((r, i) => { k.cyl(3.2 - i * 0.62, 3.2 - i * 0.62, 0.35, r, board, 0, 0, i * 0.14).rotation.x = PI / 2; });
  const arrow = k.group(g); const shaft = k.cyl(0.09, 0.09, 2.6, 'dark', arrow, 0, 0, 1.3); shaft.rotation.x = PI / 2;
  const tip = k.mesh(new THREE.ConeGeometry(0.24, 0.55, 24), 'c', arrow, 0, 0, 0.1); tip.rotation.x = -PI / 2;
  [0, PI / 2].forEach(r => { const f = k.box(0.7, 0.06, 0.5, 'a', arrow, 0, 0, 2.45, 0.02); f.rotation.z = r + PI / 4; });
  return (t, a) => { pop(board, a, 0); board.rotation.y = sin(t * 0.6) * 0.22; const c = a % 4.5, f = ease((c - 0.9) / 0.5); arrow.position.set((1 - f) * 5, (1 - f) * 2, 0.7 + (1 - f) * 7); arrow.rotation.set(-(1 - f) * 0.25, (1 - f) * 0.55, 0); arrow.visible = a > 0.9; };
};

HEROES.value = (k, g) => {
  const rows = [['الميزة', 'ساعتان', 'paper', '#3A1223'], ['الفائدة', 'تصممين بنفسك', 'c', null], ['الأثر', 'ملف أعمال تفخرين به', 'a', null]];
  const els = rows.map(([h1, tx, role, ink], i) => card(k, g, 3.8 + i * 1.1, 1.8, role, (c, w, h, th) => { const col = ink ?? inkOn(th[role]); say(c, h1, w / 2, h * 0.28, h * 0.17, col, 700); say(c, tx, w / 2, h * 0.65, h * 0.27, col, 800, w * 0.92); }, 0, (i - 1) * 2.1));
  return (t, a) => els.forEach((e, i) => { pop(e, a, 0.2 + i * 0.8); e.rotation.y = sin(t * 0.6 + i) * 0.2; });
};

const stack = (items, widths) => (k, g) => {
  const h = Math.min(1.25, 6.6 / items.length);
  const els = items.map((tx, i) => card(k, g, widths(i), h - 0.14, ['a', 'b', 'c', 'paper', 'a'][i % 5], (c, w, hh, th) => { const role = ['a', 'b', 'c', 'paper', 'a'][i % 5]; say(c, tx, w / 2, hh / 2, hh * 0.46, inkOn(role === 'paper' ? '#F7F0E4' : th[role]), 800, w * 0.9); }, 0, ((items.length - 1) / 2 - i) * h));
  return (t, a) => { const cur = Math.floor(Math.max(0, a - 2) / 1.3) % items.length; els.forEach((e, i) => { const f = ease((a - 0.2 - i * 0.3) / 0.9); e.position.x = (1 - f) * (i % 2 ? -6 : 6); e.position.z += ((i === cur && a > 2 ? 0.7 : 0) - e.position.z) * 0.1; pop(e, a, i * 0.2); }); g.rotation.y = sin(t * 0.5) * 0.22; };
};
HEROES.funnel = stack(['الوعي', 'الاهتمام', 'القرار', 'الفعل', 'الولاء'], i => 6.6 - i * 1.05);
HEROES.aida = stack(['A · انتباه', 'I · اهتمام', 'D · رغبة', 'A · فعل'], () => 5.4);
HEROES.pas = stack(['المشكلة', 'التعميق', 'الحل'], i => 4.4 + i * 0.7);
HEROES.pillars = stack(['تعليمي', 'ملهم', 'تفاعلي', 'ترويجي'], () => 4.8);
HEROES.hook = stack(['سؤال؟', 'مفاجأة!', 'وعد', 'قصة'], i => (i % 2 ? 4.2 : 5.4));
HEROES.proof = stack(['دليل حقيقي', 'جهة معروفة', 'تفاصيل واضحة', 'صدق'], () => 5.2);
HEROES.metrics = (k, g) => {
  k.box(7, 0.35, 2, 'paper', g, 0, -2.9, 0, 0.15);
  const bars = [['الوصول', 5], ['التفاعل', 3.6], ['النقر', 2.4], ['التسجيل', 1.5]].map(([n, h], i) => {
    const b = k.group(g, (1.5 - i) * 1.65, -2.7); k.box(1.2, h, 1.2, ['a', 'b', 'c', 'a'][i], b, 0, h / 2, 0, 0.2);
    const tag = k.print(1.6, 0.65, (c, w, hh) => { fill(c, 0, 0, w, hh, hh / 2, '#F7F0E4'); say(c, n, w / 2, hh / 2, hh * 0.52, '#3A1223', 800); }, g, (1.5 - i) * 1.65, -2.7 + h + 0.6, 0.7); return { b, tag };
  });
  return (t, a) => bars.forEach((o, i) => { o.b.scale.y = Math.max(0.001, back((a - 0.2 - i * 0.45) / 1)); o.tag.visible = a > 0.9 + i * 0.45; });
};
