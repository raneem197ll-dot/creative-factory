import * as THREE from 'three';
import { m3, put, box3, board, rr, tx, wrap, mark } from './kit3d.js';
import { el } from '../ui.js';
import { inkOn, ratio, mix } from '../color.js';
import { FONTS, FW } from '../fonts.js';

const all = list => list.forEach(b => b.redraw());

/* ───── الهوية ───── */
const PERSONA = { bold: ['جريئة', '#7A2E4A', '#FFD08A', '#F5C9D8', 'El Messiri', 'star'], editorial: ['تحريري فاخر', '#1F5C46', '#F3E7B0', '#B89C60', 'Amiri', 'diamond'], calm: ['هادئة', '#1F5C46', '#F3E7B0', '#F5C9D8', 'Tajawal', 'circle'], formal: ['رسمية', '#2D3C7A', '#F3E7B0', '#FFD08A', 'Amiri', 'diamond'], fun: ['مرحة', '#F4A261', '#14080E', '#2D3C7A', 'Lalezar', 'star'], tech: ['تقنية', '#14080E', '#2A9D8F', '#FFFFFF', 'Reem Kufi', 'diamond'] };
const ID = { p: 'bold', bg: '#7A2E4A', fg: '#FFD08A', ac: '#F5C9D8', font: 'El Messiri', shape: 'star', name: 'نادي الإبداع' };
function brand({ group, ui }) {
  const boards = [], t = (g, s, x, y, px, c, max) => tx(g, s, x, y, px, c, ID.font, FW[ID.font], max);
  const B = (parent, w, h, draw, x, y, z) => boards.push(board(parent, w, h, draw, x, y, z));
  const lock = (g, W, H) => { rr(g, 0, 0, W, H, Math.min(W, H) * 0.05, ID.bg); mark(g, W / 2, H * 0.34, Math.min(W, H) * 0.2, ID.shape, ID.fg); t(g, ID.name, W / 2, H * 0.68, Math.min(W * 0.12, H * 0.14), ID.fg, W * 0.9); };
  const mats = { bg: m3(ID.bg), fg: m3(ID.fg), ac: m3(ID.ac) };
  box3(group, 8.4, 2.9, 0.3, m3('#120b10', { metalness: 0.6 }), 0, 3.1, -1.6);
  B(group, 8, 2.6, (g, W, H) => { rr(g, 0, 0, W, H, 20, ID.bg); mark(g, W * 0.85, H / 2, H * 0.3, ID.shape, ID.fg); t(g, 'فكرتك تبدأ هنا', W * 0.4, H * 0.4, H * 0.24, ID.fg, W * 0.7); t(g, ID.name, W * 0.4, H * 0.74, H * 0.13, ID.ac); }, 0, 3.1, -1.4);
  const bag = box3(group, 2.4, 2.8, 1.1, mats.bg, 3.4, -2.6, 0.2, 0.08); const handle = put(group, new THREE.TorusGeometry(0.55, 0.07, 12, 40, Math.PI), mats.ac, 3.4, -1.2, 0.2); B(group, 2.1, 2.4, lock, 3.4, -2.6, 0.77);
  put(group, new THREE.CylinderGeometry(0.85, 0.62, 2.3, 48), mats.fg, -3.6, -2.85, 0.8); put(group, new THREE.CylinderGeometry(0.92, 0.92, 0.22, 48), mats.ac, -3.6, -1.6, 0.8);
  put(group, new THREE.CylinderGeometry(0.8, 0.72, 0.8, 48, 1, true), mats.bg, -3.6, -2.8, 0.8); B(group, 0.9, 0.75, (g, W, H) => mark(g, W / 2, H / 2, H * 0.4, ID.shape, ID.fg), -3.6, -2.8, 1.62);
  box3(group, 2.7, 5, 0.3, m3('#120b10', { metalness: 0.7 }), 0, -1.5, 0.2, 0.2);
  B(group, 2.45, 4.7, (g, W, H) => { rr(g, 0, 0, W, H, 24, '#F7F0E4'); g.fillStyle = ID.bg; g.beginPath(); g.arc(W * 0.8, H * 0.11, W * 0.11, 0, 7); g.fill(); mark(g, W * 0.8, H * 0.11, W * 0.06, ID.shape, ID.fg); tx(g, ID.name, W * 0.37, H * 0.11, W * 0.08, '#14080E', ID.font, FW[ID.font], W * 0.55); for (let i = 0; i < 12; i++) { const s = W / 3, x = (i % 3) * s, y = H * 0.22 + Math.floor(i / 3) * s, k = (i + Math.floor(i / 3)) % 3, bg = [ID.bg, ID.ac, ID.fg][k]; rr(g, x + 3, y + 3, s - 6, s - 6, 6, bg); if (k === 0) mark(g, x + s / 2, y + s / 2, s * 0.22, ID.shape, ID.fg); else t(g, ['فكرة', 'دعوة', 'قصة', 'معلومة'][(i * 5) % 4], x + s / 2, y + s / 2, s * 0.2, inkOn(bg), s * 0.8); } }, 0, -1.5, 0.37);
  const card = new THREE.Group(); card.position.set(-3.1, 0.55, 0.4); card.rotation.set(0, 0.3, 0.08); group.add(card); box3(card, 2.9, 1.65, 0.12, mats.ac, 0, 0, 0, 0.04);
  B(card, 2.8, 1.55, (g, W, H) => { rr(g, 0, 0, W, H, 14, ID.bg); mark(g, W * 0.84, H * 0.5, H * 0.24, ID.shape, ID.fg); t(g, 'اسم العضوة', W * 0.4, H * 0.38, H * 0.18, ID.fg, W * 0.6); t(g, 'فريق الإعلام', W * 0.4, H * 0.66, H * 0.12, ID.ac); }, 0, 0, 0.08);
  B(group, 2.4, 3, lock, 3.3, 0.55, 0);

  ui.title('مصنع الهوية', 'غيّري أي شيء، وكل التطبيقات تتحدّث معاً.');
  const warn = ui.note('');
  let sws;
  ui.pages([
    ['الاتجاه الفني', u => { u.chips(Object.entries(PERSONA).map(([k, v]) => [k, v[0]]), ID.p, k => { const [, bg, fg, ac, font, shape] = PERSONA[k]; Object.assign(ID, { p: k, bg, fg, ac, font, shape }); apply(); }); u.text('اسم الحساب', ID.name, v => { ID.name = v || ' '; apply(); }); }],
    ['الألوان', u => { u.swatches('الأساسي', ID.bg, v => { ID.bg = v; apply(); }); u.swatches('الثانوي', ID.fg, v => { ID.fg = v; apply(); }); u.swatches('المميّز', ID.ac, v => { ID.ac = v; apply(); }); }],
    ['الخط والرمز', u => { u.chips(FONTS, ID.font, v => { ID.font = v; apply(); }, 'الخط'); u.chips([['star', 'نجمة'], ['circle', 'دائرة'], ['diamond', 'معيّن']], ID.shape, v => { ID.shape = v; apply(); }, 'الرمز'); }],
  ]);
  function apply() {
    mats.bg.color.set(ID.bg); mats.fg.color.set(ID.fg); mats.ac.color.set(ID.ac); all(boards);
    const k = ratio(ID.bg, ID.fg); warn.textContent = k >= 4.5 ? `التباين ممتاز (${k.toFixed(1)}:1).` : k >= 3 ? `التباين مقبول للعناوين فقط (${k.toFixed(1)}:1).` : `انتبهي: التباين ضعيف (${k.toFixed(1)}:1)، الاسم لن يُقرأ.`;
  }
  apply();
  return { box: [10.4, 9.4], center: [0, 0.2], pitch: 0.1 };
}

function consistency({ group, ui }) {
  let looseness = 0;
  const grid = loose => (g, W, H) => {
    rr(g, 0, 0, W, H, 24, '#F7F0E4'); tx(g, loose ? 'حساب عشوائي' : 'حساب متّسق', W / 2, H * 0.08, W * 0.09, '#14080E');
    const wild = ['#E63946', '#2A9D8F', '#FFD60A', '#7B2CBF', '#1D6FE0', '#F4A261'], fixed = [ID.bg, ID.ac, ID.fg];
    for (let i = 0; i < 12; i++) {
      const s = W / 3, x = (i % 3) * s, y = H * 0.16 + Math.floor(i / 3) * s, k = (i + Math.floor(i / 3)) % 3, bg = loose ? wild[(i * 7) % 6] : fixed[k], font = loose ? FONTS[(i * 3) % FONTS.length][0] : ID.font, shape = loose ? ['star', 'circle', 'diamond'][(i * 2) % 3] : ID.shape;
      rr(g, x + 3, y + 3, s - 6, s - 6, loose ? [0, 30, 8][i % 3] : 8, bg);
      if (i % 2 === 0) mark(g, x + s / 2, y + s / 2, s * (loose ? 0.15 + (i % 4) * 0.07 : 0.22), shape, loose ? '#fff' : bg === ID.fg ? ID.bg : ID.fg);
      else tx(g, ['سؤال', 'نصيحة', 'موعد', 'قصة'][i % 4], x + s / 2, y + s / 2, s * (loose ? 0.16 + (i % 3) * 0.07 : 0.2), loose ? '#14080E' : inkOn(bg), font, FW[font], s * 0.85);
    }
  };
  const good = board(group, 4, 6.4, grid(false), -2.4, 0, 0), bad = board(group, 4, 6.4, grid(true), 2.4, 0, 0);
  ui.title('الاتساق البصري', 'أي الحسابين ستتذكرينه؟');
  ui.chips(Object.entries(PERSONA).map(([k, v]) => [k, v[0]]), ID.p, k => { const [, bg, fg, ac, font, shape] = PERSONA[k]; Object.assign(ID, { p: k, bg, fg, ac, font, shape }); good.redraw(); });
  ui.note('الاتساق ليس تكرار التصميم نفسه: المحتوى يتغيّر، والعائلة تبقى (لون، خط، رمز).');
  return { box: [9.8, 7.4], center: [0, 0] };
}

/* ───── الخطوط ───── */
const TY = { head: 'El Messiri', body: 'IBM Plex Sans Arabic', size: 100, lead: 150, width: 82, align: 'right', title: 'ليلة الإبداع' };
/** بطاقة لكل خط؛ تُضغط في المشهد نفسه. */
function fontWall({ group, pickable, cols, w, h, x, y, sample, active, pick }) {
  const rows = Math.ceil(FONTS.length / cols);
  return FONTS.map(([f, n], i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const card = board(group, w, h, (g, W, H) => {
      const on = f === active();
      rr(g, 0, 0, W, H, H * 0.14, on ? '#E5C079' : '#2a1422');
      tx(g, sample(), W / 2, H * 0.43, H * 0.34, on ? '#2a1220' : '#F7F0E4', f, FW[f], W * 0.9);
      tx(g, n, W / 2, H * 0.83, H * 0.16, on ? '#4a2638' : '#C79FB0', 'IBM Plex Sans Arabic', 600, W * 0.9);
    }, x + ((cols - 1) / 2 - col) * (w + 0.14), y + ((rows - 1) / 2 - row) * (h + 0.14), 0.1, 190);
    pickable(card, () => pick(f));
    return card;
  });
}
function typeLab({ group, ui, camera, pickable }) {
  let target = 'head';
  const tall = camera.aspect < 0.9, holder = new THREE.Group(); group.add(holder);
  const post = board(holder, 5.2, 6.6, (g, W, H) => {
    rr(g, 0, 0, W, H, 30, '#F7F0E4'); g.textAlign = TY.align; const x = TY.align === 'right' ? W * 0.92 : TY.align === 'left' ? W * 0.08 : W / 2, s = TY.size / 100;
    rr(g, W * 0.08, H * 0.07, W * 0.84, H * 0.012, 6, '#7A2E4A');
    tx(g, TY.title, x, H * 0.2, W * 0.13 * s, '#7A2E4A', TY.head, FW[TY.head], W * 0.9);
    tx(g, 'من الفكرة إلى المنشور', x, H * 0.32, W * 0.065 * s, '#1F5C46', TY.head, FW[TY.head], W * 0.9);
    g.fillStyle = '#2E1420'; g.font = `400 ${Math.round(W * 0.048 * s)}px "${TY.body}", sans-serif`;
    wrap(g, 'ساعة عملية تتعلمين فيها كيف تختارين ألوانك وخطوطك، وترتبين رسالتك، وتخرجين بمنشور جاهز للنشر يشبه هويتك.', x, H * 0.44, (W * TY.width) / 100, W * 0.048 * s * (TY.lead / 100));
  }, 0, 0, 0, 170);
  if (tall) { holder.position.set(0, 2.6, 0); holder.scale.setScalar(0.6); } else holder.position.set(-3.7, 0, 0);
  const wall = fontWall({ group, pickable, cols: tall ? 5 : 3, w: tall ? 1.42 : 2.05, h: tall ? 0.95 : 0.9, x: tall ? 0 : 2.9, y: tall ? -1.9 : 0, sample: () => 'إبداع', active: () => TY[target], pick: f => { TY[target] = f; apply(); } });
  const apply = () => { post.redraw(); all(wall); };
  ui.title('مختبر الخطوط', 'اضغطي أي خط في المشهد وشاهديه على المنشور.');
  ui.pages([
    ['الخط', u => { u.chips([['head', 'يغيّر العنوان'], ['body', 'يغيّر النص']], target, v => { target = v; apply(); }); }],
    ['الضبط', u => { u.slider('الحجم', 70, 140, TY.size, v => { TY.size = v; apply(); }, '%'); u.slider('تباعد الأسطر', 100, 230, TY.lead, v => { TY.lead = v; apply(); }, '%'); u.slider('طول السطر', 40, 90, TY.width, v => { TY.width = v; apply(); }, '%'); u.chips([['right', 'يمين'], ['center', 'وسط'], ['left', 'يسار']], TY.align, v => { TY.align = v; apply(); }, 'المحاذاة'); u.text('العنوان', TY.title, v => { TY.title = v; apply(); }); }],
  ]);
  return { box: tall ? [7.9, 9.4] : [12.8, 7.2], center: [tall ? 0 : -0.3, tall ? 0.1 : 0.2] };
}

/* ───── معرض الشعار: اسمك بكل الخطوط ───── */
const LG = { look: 'stack' };
function logoWall({ group, ui, camera, pickable }) {
  const tall = camera.aspect < 0.9;
  const hero = board(group, 4.6, 4.6, (g, W, H) => {
    rr(g, 0, 0, W, H, 34, ID.bg);
    const t = (x, y, px, max) => tx(g, ID.name, x, y, px, ID.fg, ID.font, FW[ID.font], max);
    if (LG.look === 'stack') { mark(g, W / 2, H * 0.35, W * 0.17, ID.shape, ID.fg); t(W / 2, H * 0.72, H * 0.14, W * 0.86); }
    else if (LG.look === 'side') { mark(g, W * 0.82, H / 2, W * 0.11, ID.shape, ID.fg); t(W * 0.38, H / 2, H * 0.13, W * 0.6); }
    else if (LG.look === 'badge') { g.strokeStyle = ID.ac; g.lineWidth = W * 0.014; g.beginPath(); g.arc(W / 2, H / 2, W * 0.42, 0, 7); g.stroke(); mark(g, W / 2, H * 0.28, W * 0.07, ID.shape, ID.ac); t(W / 2, H * 0.53, H * 0.14, W * 0.7); tx(g, 'نادي طالبات', W / 2, H * 0.72, H * 0.055, ID.ac, ID.font, FW[ID.font]); }
    else { t(W / 2, H * 0.47, H * 0.2, W * 0.88); rr(g, W * 0.3, H * 0.66, W * 0.4, H * 0.018, 6, ID.ac); }
  }, tall ? 0 : -3.9, tall ? 2.6 : 0, 0, 180);
  if (tall) hero.scale.setScalar(0.8);

  const wall = fontWall({ group, pickable, cols: tall ? 5 : 4, w: tall ? 1.42 : 1.75, h: tall ? 0.95 : 1, x: tall ? 0 : 2.4, y: tall ? -1.9 : 0, sample: () => ID.name, active: () => ID.font, pick: f => { ID.font = f; apply(); } });
  const apply = () => { hero.redraw(); all(wall); };
  ui.title('اسمك بكل الخطوط', 'اكتبي اسم حسابك، ثم اضغطي الخط الذي يشبهه.');
  ui.pages([
    ['الاسم', u => u.text('اسم الحساب', ID.name, v => { ID.name = v || ' '; apply(); })],
    ['الشكل', u => { u.chips([['stack', 'رمز فوق'], ['side', 'رمز بجانب'], ['badge', 'ختم دائري'], ['word', 'كتابة فقط']], LG.look, v => { LG.look = v; apply(); }, 'شكل الشعار'); u.chips([['star', 'نجمة'], ['circle', 'دائرة'], ['diamond', 'معيّن']], ID.shape, v => { ID.shape = v; apply(); }, 'الرمز'); }],
  ]);
  return { box: tall ? [7.9, 9.4] : [13.4, 7], center: [tall ? 0 : -0.5, tall ? 0.1 : 0.2] };
}

/* ───── جرّاحة الملصق ───── */
const BEFORE = { margin: 2, title: 55, gap: 4, contrast: 25, hero: 130, align: 0, group: 0, clutter: 8, grid: 0, eye: 0 };
const AFTER = { margin: 10, title: 130, gap: 40, contrast: 100, hero: 90, align: 1, group: 1, clutter: 0, grid: 0, eye: 0 };
const D = { ...BEFORE };
function surgery({ group, ui }) {
  const post = board(group, 6, 7.8, (g, W, H) => {
    const bg = '#2D3C7A', ink = mix(bg, '#FFF6E6', D.contrast / 100), hot = mix(bg, '#FFD08A', D.contrast / 100), gap = (D.gap / 100) * H * 0.075;
    rr(g, 0, 0, W, H, 26, bg);
    const mg = (D.margin / 100) * W;
    const off = i => (D.align ? 0 : [-0.17, 0.15, -0.09, 0.19, -0.15][i] * W), hr = W * 0.14 * (D.hero / 100);
    g.fillStyle = '#7A2E4A'; g.beginPath(); g.arc(W / 2 + off(0), H * 0.24, hr * 1.5, 0, 7); g.fill(); mark(g, W / 2 + off(0), H * 0.24, hr, 'star', hot);
    let y = H * 0.47; const ts = W * 0.1 * (D.title / 100);
    tx(g, 'ليلة الإبداع', W / 2 + off(1), y, ts, ink, 'Noto Kufi Arabic', 600, W - 2 * mg); y += ts * 0.7 + gap;
    tx(g, 'ورشة صناعة المحتوى', W / 2 + off(2), y, W * 0.052, hot, 'IBM Plex Sans Arabic', 600); y += W * 0.052 + gap;
    if (D.group) { tx(g, 'الخميس 7:00  ·  قاعة النشاط', W / 2, y, W * 0.045, ink, 'IBM Plex Sans Arabic', 600); y += W * 0.05 + gap; }
    else { tx(g, 'الخميس 7:00', mg + W * 0.14, mg + H * 0.03, W * 0.045, ink, 'IBM Plex Sans Arabic', 600); tx(g, 'قاعة النشاط', W - mg - W * 0.14, H - mg - H * 0.02, W * 0.045, ink, 'IBM Plex Sans Arabic', 600); }
    const by = Math.min(H * 0.86, y + H * 0.01); rr(g, W * 0.26 + off(3), by, W * 0.48, H * 0.08, H, mix(bg, '#F3E7B0', D.contrast / 100)); tx(g, 'سجّلي الآن', W / 2 + off(3), by + H * 0.042, W * 0.056, D.contrast > 55 ? '#22102A' : ink);
    for (let i = 0; i < D.clutter; i++) { const x = ((Math.sin(i * 12.9) + 1) / 2) * W * 0.8 + W * 0.1, yy = ((Math.cos(i * 7.7) + 1) / 2) * H * 0.84 + H * 0.08; g.save(); g.translate(x, yy); g.rotate(Math.sin(i * 3)); rr(g, -W * 0.09, -H * 0.025, W * 0.18, H * 0.05, i % 2 ? H : 4, ['#E0559A', '#C9F25B', '#35C6E8', '#FF8A3D'][i % 4]); tx(g, ['جديد!', 'عرض', 'لا تفوت', '!!!'][i % 4], 0, 0, W * 0.04, '#111'); g.restore(); }
    if (D.margin > 0 && D.grid) { g.strokeStyle = '#F5C9D8aa'; g.lineWidth = 2; g.strokeRect(mg, mg, W - 2 * mg, H - 2 * mg); }
    if (D.grid) { g.strokeStyle = '#7FE0B0aa'; g.lineWidth = 2; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo((W * i) / 3, 0); g.lineTo((W * i) / 3, H); g.moveTo(0, (H * i) / 3); g.lineTo(W, (H * i) / 3); g.stroke(); } g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }
    if (D.eye) { const pts = D.align && !D.clutter && D.title > 90 ? [[0.5, 0.47], [0.5, 0.24], [0.5, 0.66], [0.5, 0.78]] : [[0.5, 0.24], [0.2, 0.06], [0.75, 0.6], [0.25, 0.5], [0.8, 0.95]]; g.strokeStyle = '#F5C9D8'; g.lineWidth = 5; g.setLineDash([14, 12]); g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * W, b * H)); g.stroke(); g.setLineDash([]); pts.forEach(([a, b], i) => { g.fillStyle = '#F5C9D8'; g.beginPath(); g.arc(a * W, b * H, W * 0.035, 0, 7); g.fill(); tx(g, String(i + 1), a * W, b * H, W * 0.04, '#2a1220'); }); }
  }, 0, 0, 0, 160);
  box3(group, 6.3, 8.1, 0.3, m3('#120b10', { metalness: 0.7 }), 0, 0, -0.2, 0.06);
  const sliders = {};
  ui.title('جرّاحة الملصق', 'ابدئي من الملصق المزدحم، وأصلحيه قدام الحضور.');
  const go = p => { Object.assign(D, p); Object.entries(sliders).forEach(([k, r]) => { r.value = D[k]; r.parentElement.querySelector('output').textContent = D[k]; }); post.redraw(); sync(); };
  ui.button('قبل ✗', () => go(BEFORE)); ui.button('بعد ✓', () => go(AFTER));
  const sl = (k, label, min, max) => (sliders[k] = ui.slider(label, min, max, D[k], v => { D[k] = v; post.redraw(); }));
  sl('title', 'حجم العنوان', 40, 150); sl('contrast', 'التباين', 10, 100); sl('gap', 'المسافات', 0, 80); sl('margin', 'الهوامش', 0, 18); sl('hero', 'حجم الصورة', 50, 170); sl('clutter', 'الزحمة', 0, 12);
  const rows = ui.row();
  function sync() {
    rows.innerHTML = '';
    [['align', 'المحاذاة'], ['group', 'القرب'], ['grid', 'الشبكة'], ['eye', 'مسار العين (تقديري)']].forEach(([k, n]) => { const b = el('button', 'chip', n); b.setAttribute('aria-pressed', !!D[k]); b.onclick = () => { D[k] = D[k] ? 0 : 1; b.setAttribute('aria-pressed', !!D[k]); post.redraw(); }; rows.append(b); });
    rows.className = 'chips';
  }
  sync();
  ui.note('مسار العين رسم توضيحي، وليس قياساً حقيقياً.');
  return { box: [7, 8.6], center: [0, 0] };
}

/* ───── الجمهور ───── */
const AUD = {
  students: ['طالبات الجامعة', 'تصاميمك ما تعجبك؟', 'ساعة وحدة وتطلعين بمنشور من يدك', 'سجّلي الآن', '#7A2E4A', '#FFD08A', 'قريبة وخفيفة', 'القصص والفيديو القصير'],
  faculty: ['أعضاء هيئة التدريس', 'مهارة تخدم أنشطة المقررات', 'ورشة تطبيقية في التصميم والمحتوى للطالبات', 'رشّحي طالباتك', '#2D3C7A', '#F3E7B0', 'رسمية ومحترمة', 'البريد والمنصة الجامعية'],
  sponsors: ['الرعاة', 'علامتكم أمام صانعات المحتوى', 'رعاية بحضور واضح في المكان والتغطية', 'اطلبوا ملف الرعاية', '#14080E', '#2A9D8F', 'مهنية ومختصرة', 'البريد ولينكدإن'],
  public: ['المجتمع العام', 'طالباتنا يصنعن الفكرة', 'تابعوا أعمال الورشة ومعرضها', 'شاهدوا الأعمال', '#1F5C46', '#F5C9D8', 'ترحيبية وبسيطة', 'إنستغرام وX'],
};
let aud = 'students';
function audience({ group, ui }) {
  const post = board(group, 5, 6.4, (g, W, H) => {
    const [, head, sub, cta, bg, hi] = AUD[aud]; rr(g, 0, 0, W, H, 34, bg); mark(g, W / 2, H * 0.17, W * 0.12, 'star', hi);
    g.fillStyle = '#FFF6E6'; g.font = `800 ${Math.round(W * 0.095)}px "Noto Kufi Arabic"`; const n = wrap(g, head, W / 2, H * 0.37, W * 0.86, W * 0.14);
    g.fillStyle = hi; g.font = `700 ${Math.round(W * 0.055)}px "IBM Plex Sans Arabic"`; wrap(g, sub, W / 2, H * 0.37 + n * W * 0.14 + H * 0.04, W * 0.8, W * 0.085);
    rr(g, W * 0.18, H * 0.81, W * 0.64, H * 0.1, H, hi); tx(g, cta, W / 2, H * 0.862, W * 0.062, inkOn(hi), 'Noto Kufi Arabic', 600, W * 0.58);
  }, -1.6, 0, 0);
  const people = new THREE.Group(); people.position.set(3.2, -1.4, 0); group.add(people);
  const pm = m3('#FFD08A');
  for (let i = 0; i < 9; i++) { const p = new THREE.Group(); p.position.set((i % 3 - 1) * 1.25, Math.floor(i / 3) * 0.35, -Math.floor(i / 3) * 1.1); people.add(p); put(p, new THREE.CapsuleGeometry(0.34, 0.8, 8, 20), pm, 0, 0, 0); put(p, new THREE.SphereGeometry(0.32, 24, 16), pm, 0, 1.15, 0); }
  ui.title('غيّري الجمهور', 'الفعالية نفسها، والرسالة تتغيّر.');
  ui.chips(Object.entries(AUD).map(([k, v]) => [k, v[0]]), aud, k => { aud = k; apply(); });
  const out = ui.html('');
  function apply() { const [, , , cta, , hi, tone, where] = AUD[aud]; pm.color.set(hi); post.redraw(); out.innerHTML = `<dl><dt>النبرة</dt><dd>${tone}</dd><dt>أين نصل لهم</dt><dd>${where}</dd><dt>الدعوة</dt><dd>${cta}</dd></dl>`; }
  apply();
  return { box: [10.2, 7.4], center: [0.2, 0], pitch: 0.1 };
}

/* ───── المقاييس ───── */
const M = { reach: 800, imp: 1500, eng: 96, clicks: 60, signs: 18 };
const pct = (a, b) => (b > 0 ? (a / b) * 100 : 0);
function metrics({ group, ui }) {
  const names = [['الظهور', 'imp', '#2D3C7A'], ['الوصول', 'reach', '#1F5C46'], ['التفاعل', 'eng', '#7A2E4A'], ['النقرات', 'clicks', '#F5C9D8'], ['التسجيل', 'signs', '#FFD08A']];
  const discs = names.map(([, , c], i) => put(group, new THREE.CylinderGeometry(1, 0.9, 1.1, 48), m3(c), -1.4, 2.8 - i * 1.4, 0));
  const tags = names.map(([n, k], i) => board(group, 3, 1, (g, W, H) => { tx(g, n, W / 2, H * 0.3, H * 0.34, '#F3E7B0', 'IBM Plex Sans Arabic', 600); tx(g, String(M[k]), W / 2, H * 0.72, H * 0.42, '#FFF6E6'); }, 3.8, 2.8 - i * 1.4, 0));
  ui.title('قمع الأداء', 'أدخلي أرقام منشورك، والمؤشرات تُحسب.');
  ui.note('الأرقام الظاهرة مثال تعليمي مفترض، وليست نتائج حقيقية.');
  names.forEach(([n, k]) => ui.number(n, M[k], v => { M[k] = v; apply(); }));
  const out = ui.html('');
  function apply() {
    const max = Math.max(1, ...names.map(([, k]) => M[k]));
    names.forEach(([, k], i) => { const s = 0.25 + 2.3 * Math.sqrt(M[k] / max); discs[i].scale.set(s, 1, s * 0.6); tags[i].redraw(); });
    out.innerHTML = `<dl class="num"><dt>التفاعل (من الوصول)</dt><dd>${pct(M.eng, M.reach).toFixed(1)}%</dd><dt>CTR (من الظهور)</dt><dd>${pct(M.clicks, M.imp).toFixed(1)}%</dd><dt>التحويل (من النقرات)</dt><dd>${pct(M.signs, M.clicks).toFixed(1)}%</dd><dt>تكرار الظهور</dt><dd>${(M.reach ? M.imp / M.reach : 0).toFixed(1)}</dd></dl>`;
  }
  apply();
  return { box: [10.4, 8], center: [0.4, 0], pitch: 0.2 };
}

/* ───── الخطّاف والمنصات ───── */
const HOOKS = { q: ['سؤال', 'تصاميمك ما تعجبك؟'], twist: ['مفارقة', 'المشكلة مو في ذوقك'], fact: ['معلومة', 'العين تقرأ اللون قبل الكلمة'], story: ['قصة', 'أول منشور لي ما شافه أحد'], pain: ['مشكلة', 'تتعبين على المنشور ويمر بصمت'], value: ['وعد بقيمة', 'ثلاث خطوات لمنشور مرتّب'] };
const PLAT = { post: ['منشور 1:1', 1080, 1080, 'نص قصير، والفكرة في الصورة.'], feed: ['عمودي 4:5', 1080, 1350, 'يأخذ مساحة أكبر في التصفّح.'], story: ['قصة 9:16', 1080, 1920, 'اتركي الأعلى والأسفل خاليين من النص.'], reel: ['ريلز وتيك توك', 1080, 1920, 'أول ثانيتين هي الخطّاف، والأطراف تغطيها الأزرار.'], wide: ['عرضي 16:9', 1920, 1080, 'للشاشات واليوتيوب.'] };
const HK = { hook: 'q', plat: 'feed' };
function hooks({ group, ui }) {
  let post, frame;
  const holder = new THREE.Group(); group.add(holder);
  const draw = (g, W, H) => {
    const m = Math.min(W, H), p = HK.plat; rr(g, 0, 0, W, H, m * 0.04, '#7A2E4A');
    g.fillStyle = '#1F5C4655'; g.beginPath(); g.arc(W * 0.12, H * 0.9, m * 0.4, 0, 7); g.fill(); mark(g, W / 2, H * 0.22, m * 0.11, 'star', '#FFD08A');
    g.fillStyle = '#FFF6E6'; g.font = `800 ${Math.round(m * 0.1)}px "Noto Kufi Arabic"`; const lines = wrap(g, HOOKS[HK.hook][1], W / 2, H * 0.46, W * 0.82, m * 0.14);
    tx(g, 'ورشة صناعة المحتوى', W / 2, H * 0.46 + lines * m * 0.14 + m * 0.03, m * 0.055, '#F5C9D8', 'IBM Plex Sans Arabic', 600);
    rr(g, W / 2 - m * 0.24, H * 0.79, m * 0.48, m * 0.11, m, '#FFD08A'); tx(g, 'سجّلي الآن', W / 2, H * 0.79 + m * 0.058, m * 0.058, '#3A1223');
    if (p === 'reel' || p === 'story') { g.fillStyle = '#00000066'; g.fillRect(0, 0, W, H * 0.1); g.fillRect(0, H * 0.9, W, H * 0.1); tx(g, 'منطقة تغطيها الواجهة', W / 2, H * 0.95, m * 0.04, '#fff', 'IBM Plex Sans Arabic', 600); if (p === 'reel') for (let i = 0; i < 4; i++) { g.fillStyle = '#ffffffcc'; g.beginPath(); g.arc(W * 0.08, H * (0.58 + i * 0.075), m * 0.04, 0, 7); g.fill(); } }
  };
  function rebuild() {
    holder.clear();
    const [, w, h] = PLAT[HK.plat], a = w / h, bw = a > 1 ? 9 : Math.min(6.4, 7.6 * a), bh = bw / a;
    frame = box3(holder, bw + 0.35, bh + 0.35, 0.3, m3('#120b10', { metalness: 0.7 }), 0, 0, -0.2, 0.2);
    post = board(holder, bw, bh, draw, 0, 0, 0, 140);
  }
  ui.title('الخطّاف والمنصّات', 'المحتوى نفسه، بافتتاحية ومقاس مختلفين.');
  ui.chips(Object.entries(HOOKS).map(([k, v]) => [k, v[0]]), HK.hook, k => { HK.hook = k; post.redraw(); }, 'نوع الخطّاف');
  ui.chips(Object.entries(PLAT).map(([k, v]) => [k, v[0]]), HK.plat, k => { HK.plat = k; rebuild(); note.textContent = PLAT[k][3]; }, 'المنصّة');
  const note = ui.note(PLAT[HK.plat][3]);
  rebuild();
  return { box: [9.8, 8.2], center: [0, 0] };
}

/* ───── التقويم ───── */
const TYPES = [['—', '#2a1b26'], ['تعليمي', '#2D3C7A'], ['تفاعلي', '#1F5C46'], ['ملهم', '#B5651D'], ['ترويجي', '#7A2E4A'], ['تغطية', '#9B3D77']];
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const week = [1, 2, 4, 3, 5, 0, 0];
function calendar({ group, ui }) {
  const cubes = DAYS.map((d, i) => { const x = (3 - i) * 1.45, b = box3(group, 1.3, 1, 1.3, m3('#fff'), x, 0, 0); const tag = board(group, 1.35, 1.1, (g, W, H) => { tx(g, d, W / 2, H * 0.3, H * 0.22, '#FFF6E6', 'IBM Plex Sans Arabic', 600); tx(g, TYPES[week[i]][0], W / 2, H * 0.68, H * 0.25, '#FFF6E6'); }, x, -3, 1); return { b, tag }; });
  ui.title('تقويم المحتوى', 'اضغطي اليوم ليتغيّر نوع المنشور.');
  const row = ui.row(), say = ui.note('');
  function apply() {
    row.className = 'days'; row.innerHTML = '';
    DAYS.forEach((d, i) => { const b = el('button', '', `<span>${d}</span><b>${TYPES[week[i]][0]}</b>`); b.style.background = TYPES[week[i]][1]; b.onclick = () => { week[i] = (week[i] + 1) % TYPES.length; apply(); }; row.append(b); });
    cubes.forEach(({ b, tag }, i) => { const h = week[i] ? 1.5 + week[i] * 0.55 : 0.25; b.scale.y = h; b.position.y = -2.3 + h / 2; b.material.color.set(TYPES[week[i]][1]); tag.redraw(); });
    const n = week.filter(Boolean).length, ads = week.filter(v => v === 4).length;
    say.textContent = !n ? 'التقويم فارغ.' : ads / n > 0.4 ? 'الترويج كثير: الجمهور سيمرّر.' : n < 3 ? 'النشر قليل، والانتظام أهم.' : n === 7 ? 'كل يوم؟ تأكدي أن الفريق يقدر.' : 'توزيع متوازن: قيمة أكثر من الترويج.';
  }
  apply();
  return { box: [11, 7], center: [0, -0.5], pitch: 0.22 };
}

/* ───── منشورك ───── */
const MY = { title: 'ليلة الإبداع', when: 'الخميس 7:00 · قاعة النشاط', cta: 'سجّلي الآن', bg: '#1F5C46', hi: '#F3E7B0', layout: 'center', shape: 'star' };
function studioPost({ group, ui }) {
  const post = board(group, 6, 7.5, (g, W, H) => {
    const right = MY.layout === 'right', big = MY.layout === 'big'; rr(g, 0, 0, W, H, 30, MY.bg); const ink = inkOn(MY.bg), x = right ? W * 0.91 : W / 2;
    mark(g, right ? W * 0.24 : W / 2, H * (big ? 0.5 : 0.22), W * (big ? 0.46 : 0.14), MY.shape, big ? mix(MY.bg, MY.hi, 0.18) : MY.hi);
    g.textAlign = right ? 'right' : 'center';
    tx(g, MY.title, x, H * (big ? 0.34 : 0.47), W * (big ? 0.15 : 0.11), ink, 'Noto Kufi Arabic', 600, W * 0.86);
    tx(g, MY.when, x, H * (big ? 0.46 : 0.58), W * 0.05, MY.hi, 'IBM Plex Sans Arabic', 600, W * 0.84);
    const bw = W * 0.5, bx = right ? W * 0.91 - bw : W / 2 - bw / 2; rr(g, bx, H * 0.77, bw, H * 0.09, H, MY.hi); g.textAlign = 'center'; tx(g, MY.cta, bx + bw / 2, H * 0.817, W * 0.058, inkOn(MY.hi), 'Noto Kufi Arabic', 600, bw * 0.9);
  }, 0, 0, 0, 170);
  box3(group, 6.3, 7.8, 0.3, m3('#120b10', { metalness: 0.7 }), 0, 0, -0.2, 0.06);
  ui.title('صمّمي منشورك', 'اجمعي كل ما تعلّمتِه في منشور واحد.');
  const redraw = () => { post.redraw(); const k = ratio(MY.bg, MY.hi); warn.textContent = k >= 4.5 ? `التباين ممتاز (${k.toFixed(1)}:1)` : `ارفعي التباين (${k.toFixed(1)}:1)`; };
  ui.text('العنوان', MY.title, v => { MY.title = v; redraw(); });
  ui.text('الموعد والمكان', MY.when, v => { MY.when = v; redraw(); });
  ui.text('زر الدعوة', MY.cta, v => { MY.cta = v; redraw(); });
  ui.swatches('الخلفية', MY.bg, v => { MY.bg = v; redraw(); });
  ui.swatches('المميّز', MY.hi, v => { MY.hi = v; redraw(); });
  ui.chips([['center', 'متمركز'], ['right', 'محاذاة يمين'], ['big', 'رمز ضخم']], MY.layout, v => { MY.layout = v; redraw(); });
  ui.chips([['star', 'نجمة'], ['circle', 'دائرة'], ['diamond', 'معيّن']], MY.shape, v => { MY.shape = v; redraw(); });
  const warn = ui.note('');
  ui.row().innerHTML = '<a class="act" href="https://www.canva.com/" target="_blank" rel="noopener">افتحي Canva للتطبيق</a>';
  redraw();
  return { box: [7, 8.4], center: [0, 0] };
}

export { logoWall, brand, consistency, typeLab, surgery, audience, metrics, hooks, calendar, studioPost };
