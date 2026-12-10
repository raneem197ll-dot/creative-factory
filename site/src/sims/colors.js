import * as THREE from 'three';
import { m3, put, box3, board, rr, tx, mark, posterArt } from './kit3d.js';
import { el } from '../ui.js';
import * as C from '../color.js';

const S = { harmony: 'comp', h: 340, s: 62, l: 46, a: '#2D3C7A', b: '#FFD60A', base: '#1D6FE0', tint: 0, shade: 0, tone: 0, p1: 60, p2: 30, bg: '#7A2E4A', fg: '#FFD08A', vision: 'deutan' };
const info = c => `<span class="code" dir="ltr"><i style="background:${c}"></i><b>${c}</b><small>rgb(${C.rgb(c).join(', ')})</small><small>hsl(${C.hsl(c)[0]}°, ${C.hsl(c)[1]}%, ${C.hsl(c)[2]}%)</small></span>`;
const withCta = (get) => (g, W, H) => { posterArt(get)(g, W, H); const p = get(); tx(g, 'سجّلي الآن', W / 2, H * 0.812, W * 0.07, C.inkOn(p.cta), 'Alexandria'); };

function wheel({ group, ui, pickable }) {
  const colors = () => C.palette(S.h, S.s, S.l, S.harmony);
  const R = 3.5, disc = new THREE.Group(); disc.position.set(-3.1, 0.2, 0); group.add(disc);
  for (let i = 0; i < 36; i++) {
    const a0 = (i / 36) * Math.PI * 2 + 0.008, a1 = ((i + 1) / 36) * Math.PI * 2 - 0.008, sh = new THREE.Shape();
    sh.absarc(0, 0, R, a0, a1, false); sh.absarc(0, 0, R * 0.62, a1, a0, true);
    const seg = put(disc, new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false, curveSegments: 6 }), m3(C.fromHsl(i * 10 + 5, 85, 52)), 0, 0, -0.22);
    pickable(seg, () => setHue(i * 10 + 5));
  }
  const arms = new THREE.Group(); disc.add(arms);
  const deg = board(group, 6.4, 0.7, (g, W, H) => { const o = C.HARMONIES.find(x => x.id === S.harmony).off; tx(g, o.length > 1 ? `الزوايا: ${o.map(v => ((v % 360) + 360) % 360 + '°').join(' · ')}` : 'صبغة واحدة بفاتحيات مختلفة', W / 2, H / 2, H * 0.55, '#F6DDAE', 'IBM Plex Sans Arabic', 600); }, -3.1, -4.1, 1);
  const poster = board(group, 3.5, 4.8, withCta(() => { const p = colors(); const bg = p[0], second = p[1] ?? C.fromHsl(S.h, S.s, S.l + 25), cta = p[2] ?? p[1] ?? C.fromHsl(S.h, S.s, 85); return { bg, mid: second === bg ? C.fromHsl(S.h, S.s, 80) : second, cta: cta === bg ? '#FFF6E6' : cta, ink: C.inkOn(bg) }; }), 3, 0.9, 0.4);
  const pack = box3(group, 2, 2.4, 1.1, m3('#fff'), 2, -3.1, 1, 0.14), cup = put(group, new THREE.CylinderGeometry(0.75, 0.58, 1.9, 40), m3('#fff'), 4.4, -3.4, 1);
  const lid = put(group, new THREE.CylinderGeometry(0.8, 0.8, 0.2, 40), m3('#fff'), 4.4, -2.35, 1), band = put(group, new THREE.CylinderGeometry(0.71, 0.66, 0.6, 40, 1, true), m3('#fff'), 4.4, -3.4, 1);

  ui.title('دائرة الألوان', 'المسي أي لون في العجلة الكبيرة، أو اسحبي لتدويرها.');
  const use = ui.note(''), codes = ui.html('');
  ui.chips(C.HARMONIES.map(h => [h.id, h.n]), S.harmony, v => { S.harmony = v; apply(); }, 'النظام اللوني');
  const hs = ui.slider('الصبغة', 0, 359, S.h, v => { S.h = v; apply(); }, '°');
  ui.slider('التشبّع', 0, 100, S.s, v => { S.s = v; apply(); }, '%');
  ui.slider('الفاتحية', 15, 85, S.l, v => { S.l = v; apply(); }, '%');
  const setHue = h => { S.h = (Math.round(h) + 360) % 360; hs.value = S.h; hs.closest('label').querySelector('output').textContent = S.h + '°'; apply(); };
  function apply() {
    const p = colors(), h = C.HARMONIES.find(x => x.id === S.harmony), off = h.off;
    use.textContent = h.use; codes.innerHTML = `<div class="chipsc">${p.map(c => `<span dir="ltr"><i style="background:${c}"></i><b>${c}</b><small>${C.rgb(c).join(' ')}</small><small>${C.hsl(c)[0]}° ${C.hsl(c)[1]}% ${C.hsl(c)[2]}%</small></span>`).join('')}</div>`;
    arms.clear();
    off.forEach((o, i) => { const col = C.fromHsl(S.h + o, S.s, S.l), a = new THREE.Group(); a.rotation.z = ((S.h + o) * Math.PI) / 180; arms.add(a); box3(a, R * 0.62, 0.14, 0.14, m3('#FFF8EE'), R * 0.31, 0, 0.45); put(a, new THREE.SphereGeometry(i ? 0.34 : 0.48, 32, 20), m3(col), R * 0.72, 0, 0.55); });
    const mid = put(arms, new THREE.CylinderGeometry(0.85, 0.85, 0.3, 48), m3(p[0]), 0, 0, 0.4); mid.rotation.x = Math.PI / 2;
    deg.redraw(); poster.redraw(); pack.material.color.set(p[0]); cup.material.color.set(p[1] ?? '#FFF8EE'); lid.material.color.set(p[2] ?? p[0]); band.material.color.set(p[2] ?? p[p.length - 1]);
  }
  apply();
  return { box: [12, 9.6], center: [0, -0.3], drag: dx => setHue(S.h + dx * 0.6) };
}

function mixer({ group, ui, pickable }) {
  const A = m3(S.a), B = m3(S.b), M = m3('#888');
  const ballA = put(group, new THREE.SphereGeometry(1.25, 48, 32), A, -4, 2.4, 0), ballB = put(group, new THREE.SphereGeometry(1.25, 48, 32), B, 0, 2.4, 0);
  const mid = put(group, new THREE.SphereGeometry(1.5, 48, 32), M, -2, -1.2, 0);
  const label = board(group, 5.6, 0.9, (g, W, H) => { tx(g, 'كأصباغ الرسم (تقريبي)', W / 2, H / 2, H * 0.5, '#F3E7B0', 'IBM Plex Sans Arabic', 600); }, -2, -3.4, 1);
  const lights = [0, 1].map(i => { const d = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); d.position.set(-2.7 + i * 1.4, 4.6, -1); d.scale.setScalar(0.8); group.add(d); return d; });
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false })); dark.position.set(-2, 4.6, -1.2); group.add(dark);
  const poster = board(group, 3.8, 5.2, withCta(() => ({ bg: S.a, mid: C.mix(S.a, S.b, 0.35), cta: S.b, ink: C.ratio(S.a, S.b) >= 4.5 ? S.b : C.inkOn(S.a) })), 3.6, 0.4, 0.6);

  ui.title('لون مع لون: إيش يصير؟', 'المسي كرتين من صف الألوان وشاهدي المزج.');
  const out = ui.html('');
  ui.note('مزج الأصباغ تقريب تعليمي. مزج الضوء هو ما يحدث في الشاشات.');
  let slot = 'a';
  const chips = ui.chips([['a', 'أغيّر الأول (الخلفية)'], ['b', 'أغيّر الثاني (الدعوة)']], slot, v => (slot = v), 'اللمسة القادمة');
  const list = ['#E63946', '#F4A261', '#FFD60A', '#2A9D8F', '#1D6FE0', '#7B2CBF', '#7A2E4A', '#1F5C46', '#2D3C7A', '#F3E7B0', '#F5C9D8', '#FFFFFF', '#14080E'];
  const choose = c => { S[slot] = c; slot = slot === 'a' ? 'b' : 'a'; [...chips.children].forEach((x, i) => x.setAttribute('aria-pressed', i === (slot === 'a' ? 0 : 1))); apply(); };
  const orbs = list.map((c, i) => { const o = put(group, new THREE.SphereGeometry(0.42, 32, 20), m3(c, { roughness: 0.2 }), (i - (list.length - 1) / 2) * 0.93, -3.75, 2.2); pickable(o, () => choose(c)); return o; });
  const free = ui.row('free2');
  ['a', 'b'].forEach(k => { const i = el('input', 'free'); i.type = 'color'; i.value = S[k]; i.setAttribute('aria-label', 'لون حر'); i.oninput = () => { S[k] = i.value.toUpperCase(); apply(); }; free.append(el('span', 'lb', k === 'a' ? 'لون حر ١' : 'لون حر ٢'), i); });
  let t0 = 0;
  function apply() {
    const paint = C.mixPaint(S.a, S.b), light = C.mixLight(S.a, S.b), rel = C.relation(S.a, S.b), k = C.ratio(S.a, S.b);
    orbs.forEach((o, i) => o.scale.setScalar(list[i] === S.a || list[i] === S.b ? 1.3 : 1));
    A.color.set(S.a); B.color.set(S.b); M.color.set(paint); lights[0].material.color.set(S.a); lights[1].material.color.set(S.b); poster.redraw(); t0 = 0;
    out.innerHTML = `<div class="verdict"><strong>${rel.n}</strong><span dir="ltr">${rel.d}°</span><p>${rel.say}</p></div>
      <div class="verdict ${k >= 4.5 ? 'good' : k >= 3 ? 'mid' : 'bad'}"><strong>${k >= 4.5 ? 'يُقرأ بوضوح' : k >= 3 ? 'للعناوين الكبيرة فقط' : 'لا تكتبي أحدهما فوق الآخر'}</strong><span dir="ltr">${k.toFixed(2)}:1</span><p>${k >= 3 ? 'اللون الثاني صالح كزر أو عنوان فوق الأول.' : 'استخدميهما متجاورين، واكتبي بالأبيض أو الغامق.'}</p></div>
      <div class="codes">${info(paint).replace('<b>', '<em>أصباغ</em><b>')}${info(light).replace('<b>', '<em>ضوء</em><b>')}</div>`;
  }
  apply();
  return { box: [12.4, 10.4], center: [0, 0.2], update(t, dt) { t0 += dt; const k = Math.min(1, t0 / 1.4), s = 1 - (1 - k) ** 3; ballA.position.set(-4 + 0.7 * Math.sin(s * Math.PI), 2.4 - 0.5 * Math.sin(s * Math.PI), 0); ballB.position.set(-0 - 0.7 * Math.sin(s * Math.PI), ballA.position.y, 0); mid.scale.setScalar(0.3 + 0.7 * s + Math.sin(t * 1.4) * 0.02); } };
}

function shades({ group, ui }) {
  const rows = [['أبيض (Tint)', '#FFFFFF', 'tint'], ['أسود (Shade)', '#000000', 'shade'], ['رمادي (Tone)', '#808080', 'tone']].map(([name, other, key], r) => {
    const y = 3.4 - r * 2.5, cubes = Array.from({ length: 7 }, (_, i) => box3(group, 1.15, 1.5, 1.15, m3('#fff'), (3 - i) * 1.35, y, 0));
    board(group, 4, 0.7, (g, W, H) => tx(g, name, W / 2, H / 2, H * 0.6, '#F3E7B0', 'IBM Plex Sans Arabic', 600), 0, y + 1.2, 0.5);
    return { other, key, cubes };
  });
  const hero = put(group, new THREE.TorusKnotGeometry(0.9, 0.34, 140, 20), m3('#fff'), 0, -3.5, 1.6); hero.scale.setScalar(0.6);
  ui.title('الدرجات', 'لون واحد يصنع عائلة كاملة.');
  ui.swatches('اللون الأساسي', S.base, v => { S.base = v; apply(); });
  const codes = ui.html('');
  ui.slider('أضيفي أبيض', 0, 90, S.tint, v => { S.tint = v; apply(); }, '%');
  ui.slider('أضيفي أسود', 0, 90, S.shade, v => { S.shade = v; apply(); }, '%');
  ui.slider('أضيفي رمادي', 0, 90, S.tone, v => { S.tone = v; apply(); }, '%');
  ui.note('Tint أفتح وألطف، Shade أعمق وأفخم، Tone أهدأ وأقل تشبّعاً.');
  function apply() {
    rows.forEach(r => r.cubes.forEach((c, i) => c.material.color.set(C.mix(S.base, r.other, (i / 6) * 0.85))));
    const result = C.mix(C.mix(C.mix(S.base, '#FFFFFF', S.tint / 100), '#000000', S.shade / 100), '#808080', S.tone / 100);
    hero.material.color.set(result); codes.innerHTML = `<div class="codes">${info(S.base)}${info(result)}</div>`;
  }
  apply();
  return { box: [10.6, 9.6], center: [0, 0.1], pitch: 0.14, update: t => (hero.rotation.y = t * 0.5) };
}

function ratio({ group, ui }) {
  const cols = () => ({ a: '#F3E7B0', b: '#7A2E4A', c: '#FFD08A' });
  const post = board(group, 3.8, 5, (g, W, H) => {
    const p = cols(); rr(g, 0, 0, W, H, 30, p.a); rr(g, 0, H * (1 - S.p2 / 100) - H * (100 - S.p1 - S.p2) / 100, W, H * S.p2 / 100, 0, p.b);
    rr(g, 0, H * (1 - (100 - S.p1 - S.p2) / 100), W, H * (100 - S.p1 - S.p2) / 100, 0, p.c); tx(g, 'ليلة الإبداع', W / 2, H * 0.14, W * 0.11, '#3A1223');
  }, 3.4, 0.9, 0);
  const bars = ['#F3E7B0', '#7A2E4A', '#FFD08A'].map(c => box3(group, 1, 1.2, 1, m3(c), 0, -3.6, 1.5));
  const labels = board(group, 8, 0.8, (g, W, H) => tx(g, `${S.p1}٪ أساسي  ·  ${S.p2}٪ ثانوي  ·  ${100 - S.p1 - S.p2}٪ مميّز`, W / 2, H / 2, H * 0.42, '#FFF6E6', 'IBM Plex Sans Arabic', 600, W * 0.94), 0, -2.3, 1.6);
  const room = new THREE.Group(); room.position.set(-2.8, 0.6, -0.4); group.add(room);
  const wall = box3(room, 5.4, 4.6, 0.2, m3('#F3E7B0', { clearcoat: 0 }), 0, 0.2, -0.6, 0.06); box3(room, 5.4, 0.25, 2.4, m3('#4a2b22'), 0, -2.2, 0.4);
  const sofa = new THREE.Group(); room.add(sofa); const sm = m3('#7A2E4A'), am = m3('#FFD08A');
  box3(sofa, 3.6, 0.8, 1.2, sm, 0, -1.6, 0.4, 0.3); box3(sofa, 3.6, 1.5, 0.4, sm, 0, -0.9, -0.1, 0.2); box3(sofa, 0.45, 1.2, 1.2, sm, -1.9, -1.4, 0.4, 0.2); box3(sofa, 0.45, 1.2, 1.2, sm, 1.9, -1.4, 0.4, 0.2);
  box3(sofa, 0.8, 0.8, 0.35, am, 1.1, -0.9, 0.35, 0.18); put(room, new THREE.SphereGeometry(0.45, 32, 20), am, -1.6, 1.3, -0.2);
  ui.title('قاعدة 60 · 30 · 10', 'غيّري النسب وشاهدي الإحساس في الملصق والغرفة.');
  const s1 = ui.slider('الأساسي', 20, 80, S.p1, v => { S.p1 = v; S.p2 = Math.min(S.p2, 100 - v); s2.value = S.p2; s2.parentElement.querySelector('output').textContent = S.p2 + '%'; apply(); }, '%');
  const s2 = ui.slider('الثانوي', 0, 60, S.p2, v => { S.p2 = Math.min(v, 100 - S.p1); apply(); }, '%');
  const say = ui.note('');
  ui.button('ارجعي إلى 60 · 30 · 10', () => { S.p1 = 60; S.p2 = 30; s1.value = 60; s2.value = 30; s1.parentElement.querySelector('output').textContent = '60%'; s2.parentElement.querySelector('output').textContent = '30%'; apply(); });
  ui.note('إرشاد مرن، وليس قانوناً.');
  function apply() {
    const p3 = 100 - S.p1 - S.p2, w = [S.p1, S.p2, p3].map(v => (v / 100) * 8); let x = 4;
    bars.forEach((b, i) => { b.scale.x = Math.max(0.02, w[i]); b.position.x = x - w[i] / 2; x -= w[i]; });
    sofa.scale.setScalar(0.55 + S.p2 / 75); sofa.position.y = (sofa.scale.x - 1) * 1.9;
    say.textContent = p3 > 22 ? 'اللون المميّز كثير: لم يعد مميّزاً.' : S.p1 < 45 ? 'لا يوجد لون قائد: العين محتارة.' : p3 < 4 ? 'هادئ جداً: الدعوة لا تُرى.' : 'متوازن: قائد واضح، وسند، ولمسة تلفت.';
    post.redraw(); labels.redraw(); wall.material.color.set('#F3E7B0');
  }
  apply();
  return { box: [11.4, 8.6], center: [0, -0.3] };
}

function contrast({ group, ui }) {
  const draw = (g, W, H) => {
    rr(g, 0, 0, W, H, W * 0.04, S.bg); tx(g, 'ليلة الإبداع', W / 2, H * 0.3, W * 0.13, S.fg);
    tx(g, 'ورشة صناعة المحتوى', W / 2, H * 0.46, W * 0.07, S.fg, 'IBM Plex Sans Arabic', 600);
    tx(g, 'الخميس 7:00 مساءً، قاعة النشاط', W / 2, H * 0.58, W * 0.045, S.fg, 'IBM Plex Sans Arabic', 400);
    rr(g, W * 0.24, H * 0.72, W * 0.52, H * 0.11, H, S.fg); tx(g, 'سجّلي الآن', W / 2, H * 0.778, W * 0.065, S.bg);
  };
  const big = board(group, 5, 6.4, draw, 1.2, 0.2, 0, 160);
  box3(group, 2.9, 5.4, 0.3, m3('#120b10', { metalness: 0.6 }), -3.6, -0.3, -0.2);
  const ph = board(group, 2.65, 5.1, draw, -3.6, -0.3, 0);
  ui.title('محلّل التباين', 'النسبة محسوبة من الإضاءة النسبية للونين.');
  ui.swatches('الخلفية', S.bg, v => { S.bg = v; apply(); });
  ui.swatches('النص', S.fg, v => { S.fg = v; apply(); });
  const out = ui.html('');
  ui.button('بدّلي اللونين', () => { [S.bg, S.fg] = [S.fg, S.bg]; apply(); });
  function apply() {
    const k = C.ratio(S.bg, S.fg), row = (n, need) => `<li class="${k >= need ? 'good' : 'bad'}"><span>${n}</span><b dir="ltr">${need}:1</b><i>${k >= need ? '✓' : '✗'}</i></li>`;
    out.innerHTML = `<div class="big" dir="ltr">${k.toFixed(2)}<small>:1</small></div><ul class="wcag">${row('AA نص عادي', 4.5)}${row('AA نص كبير', 3)}${row('AAA نص عادي', 7)}${row('AAA نص كبير', 4.5)}</ul>`;
    big.redraw(); ph.redraw();
  }
  apply();
  return { box: [10.4, 7.6], center: [-0.4, 0.1] };
}

function vision({ group, ui }) {
  const names = ['مفتوح', 'ممتلئ', 'مغلق'], cols = ['#2A9D8F', '#F4A261', '#E63946'], shapes = ['circle', 'diamond', 'star'];
  const draw = (mode, shapesOn, title) => (g, W, H) => {
    const see = c => C.see(c, mode); rr(g, 0, 0, W, H, 34, see('#F7F0E4')); tx(g, title, W / 2, H * 0.09, W * 0.085, see('#3A1223'));
    cols.forEach((c, i) => { const y = H * (0.28 + i * 0.22); rr(g, W * 0.07, y - H * 0.085, W * 0.86, H * 0.17, 24, see(c)); if (shapesOn) { mark(g, W * 0.8, y, H * 0.045, shapes[i], '#fff'); tx(g, names[i], W * 0.4, y, W * 0.09, '#fff'); } });
  };
  const one = board(group, 3.8, 5.6, (g, W, H) => draw(S.vision === 'normal' ? null : S.vision, false, 'لون فقط')(g, W, H), 2.2, 0.2, 0);
  const two = board(group, 3.8, 5.6, (g, W, H) => draw(S.vision === 'normal' ? null : S.vision, true, 'لون وشكل ونص')(g, W, H), -2.2, 0.2, 0);
  ui.title('كيف يرى غيرنا؟', 'حالة الأركان بالألوان: هل تبقى مفهومة؟');
  ui.chips([['normal', 'الرؤية المعتادة'], ['protan', 'Protanopia'], ['deutan', 'Deuteranopia'], ['tritan', 'Tritanopia'], ['gray', 'رمادي']], S.vision, v => { S.vision = v; one.redraw(); two.redraw(); });
  ui.note('المحاكاة تقريبية. القاعدة: لا تجعلي اللون وحده يحمل المعنى، أضيفي شكلاً أو كلمة.');
  return { box: [9, 6.8], center: [0, 0.2] };
}

function illusion({ group, ui }) {
  const T = { l: '#1F5C46', r: '#F5C9D8', c: '#BFA25E', near: 0, same: false };
  const wallL = m3(T.l, { clearcoat: 0 }), wallR = m3(T.r, { clearcoat: 0 }), sq = new THREE.MeshBasicMaterial({ color: T.c, toneMapped: false });
  box3(group, 5.4, 6.4, 0.3, wallL, -2.75, 0, 0, 0.1); box3(group, 5.4, 6.4, 0.3, wallR, 2.75, 0, 0, 0.1);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), sq), b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), sq); group.add(a, b);
  const bridge = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.55), sq); group.add(bridge);
  ui.title('العين تخدعك', 'المربّعان بلون واحد تماماً. هل ترينه كذلك؟');
  const code = ui.html('');
  ui.swatches('الخلفية اليمنى', T.l, v => { T.l = v; T.same = false; apply(); });
  ui.swatches('الخلفية اليسرى', T.r, v => { T.r = v; T.same = false; apply(); });
  ui.swatches('لون المربّعين', T.c, v => { T.c = v; apply(); });
  ui.slider('قرّبي المربّعين', 0, 100, T.near, v => { T.near = v; apply(); }, '%');
  ui.button('وحّدي / استعيدي الخلفيات', () => { T.same = !T.same; apply(); });
  ui.note('إدراك اللون يتأثر بما حوله، فاحكمي على اللون في مكانه لا وحده.');
  function apply() {
    wallL.color.set(T.same ? '#8a8a8a' : T.l); wallR.color.set(T.same ? '#8a8a8a' : T.r); sq.color.set(T.c);
    const x = 2.75 - (T.near / 100) * 2; a.position.set(-x, 0, 0.2); b.position.set(x, 0, 0.2);
    bridge.visible = T.near >= 100; bridge.position.set(0, 0, 0.21);
    code.innerHTML = `<div class="chipsc">${[0, 1].map(i => `<span dir="ltr"><i style="background:${T.c}"></i><b>${T.c}</b><small>المربّع ${i + 1}</small></span>`).join('')}</div>`;
  }
  apply();
  return { box: [11.4, 7.4], center: [0, 0] };
}

export const COLOR_SIMS = [
  { name: 'الدائرة', make: wheel }, { name: 'لون مع لون', make: mixer }, { name: 'العين تخدعك', make: illusion }, { name: 'الدرجات', make: shades },
  { name: '60·30·10', make: ratio }, { name: 'التباين', make: contrast }, { name: 'رؤية الألوان', make: vision },
];
