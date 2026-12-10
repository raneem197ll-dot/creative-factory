/** استوديو تصوير حقيقي: مشهد مستقل تلتقطه كاميرا وتظهر نتيجتها على الشاشة. */
import * as THREE from 'three';
import { m3, put, box3, board, rr, tx, mark } from './kit3d.js';

const S = { az: 0, h: 3, d: 10, f: 50, key: 75, keyAz: -40, fill: 30, back: 45, bg: '#7A2E4A', comp: 'thirds', soft: 40, aspect: '16:9', view: 1, hero: 'bottle', surface: 'plain' };
const RAD = Math.PI / 180;
const ASPECT = { '16:9': 16 / 9, '4:5': 4 / 5, '1:1': 1, '9:16': 9 / 16 };

export function photo({ group, ui, world, camera }) {
  // على الشاشة العريضة: المعاينة كبيرة، والاستوديو المصغّر بجانبها
  const wide = camera.aspect > 1.2, sx = wide ? 2.5 : 0;
  const set = new THREE.Scene(); set.environment = world.env; set.environmentIntensity = 0.12;
  const bgM = m3(S.bg, { clearcoat: 0 });
  const props = new THREE.Group(); set.add(props);
  box3(set, 18, 0.3, 14, bgM, 0, -0.15, 0, 0.05); box3(set, 18, 11, 0.3, bgM, 0, 5.4, -5, 0.05);
  const profile = [[0, 0], [0.85, 0], [0.9, 0.15], [0.9, 2.1], [0.7, 2.5], [0.3, 2.75], [0.3, 3.2], [0, 3.2]].map(p => new THREE.Vector2(...p));
  put(props, new THREE.LatheGeometry(profile, 48), m3('#1F5C46', { roughness: 0.12, clearcoat: 1 }), 0, 0, 0);
  put(props, new THREE.CylinderGeometry(0.36, 0.36, 0.35, 32), m3('#F3E7B0', { metalness: 0.8 }), 0, 3.35, 0);
  put(props, new THREE.CylinderGeometry(0.92, 0.92, 1.1, 48, 1, true), m3('#F3E7B0'), 0, 1.3, 0);
  board(props, 1.1, 0.9, (g, W, H) => { mark(g, W / 2, H * 0.3, H * 0.2, 'star', '#7A2E4A'); tx(g, 'إبداع', W / 2, H * 0.72, H * 0.24, '#1F5C46'); }, 0, 1.3, 0.93);
  const bottle = props.children.slice(-4);
  const gift = box3(props, 1.5, 1.4, 1.1, m3('#F5C9D8'), 2.1, 0.7, -0.3, 0.08); gift.rotation.y = -0.4; box3(gift, 1.54, 0.22, 1.14, m3('#7A2E4A'), 0, 0.2, 0, 0.02);
  const cup = put(props, new THREE.CylinderGeometry(0.55, 0.42, 1.3, 36), m3('#F7F0E4'), -1.9, 0.65, 0.6); put(cup, new THREE.TorusGeometry(0.34, 0.09, 12, 32), m3('#F7F0E4'), -0.55, 0, 0);
  const orb = put(props, new THREE.SphereGeometry(0.42, 32, 20), m3('#FFD08A', { metalness: 0.5 }), 1.2, 0.42, 1.4);
  set.add(new THREE.HemisphereLight('#fff', '#222', 0.12));
  const spot = (c, angle) => { const s = new THREE.SpotLight(c, 1, 0, angle, 0.7, 1.4); s.target.position.set(0, 1.4, 0); set.add(s, s.target); return s; };
  const key = spot('#FFF1DC', 0.6), fill = spot('#DCE6FF', 0.9), back = spot('#FFD08A', 0.8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005;
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 80);
  const target = new THREE.WebGLRenderTarget(1280, 720, { samples: 4 });

  // ما تراه القاعة: شاشة المعاينة + نموذج مصغر للاستوديو
  const screenW = 9.6;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: target.texture, fog: false })); screen.position.set(sx, 1.5, 0); group.add(screen);
  const frame = box3(group, 1, 1, 0.3, m3('#120b10', { metalness: 0.7 }), sx, 1.5, -0.2, 0.05);
  const grid = new THREE.Group(); group.add(grid);
  const lineM = new THREE.LineBasicMaterial({ color: '#F6DDAE' });
  // لوالب ومثلثات مرسومة بنقاط داخل إطار من -0.5 إلى 0.5
  const spiral = []; for (let i = 0; i <= 90; i++) { const q = i / 90, a = q * Math.PI * 3.4, r = 0.62 * Math.pow(1 - q, 1.7); spiral.push([0.12 - Math.cos(a) * r, -0.08 + Math.sin(a) * r * 0.9].map(v => Math.max(-0.5, Math.min(0.5, v)))); }
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  const guides = {
    golden: [spiral, [[0.118, -0.5], [0.118, 0.5]], [[-0.5, -0.118], [0.5, -0.118]]],
    diagonal: [[[-0.5, -0.5], [0.5, 0.5]]],
    goldtri: [[[-0.5, -0.5], [0.5, 0.5]], [[-0.5, 0.5], [-0.14, -0.14]], [[0.5, -0.5], [0.14, 0.14]]],
    leading: [[[-0.5, -0.5], [0, 0.02]], [[0.5, -0.5], [0, 0.02]]],
    frame: [box(-0.3, -0.4, 0.3, 0.4)],
    odd: [box(-0.4, -0.3, -0.18, 0.12), box(-0.11, -0.34, 0.11, 0.34), box(0.18, -0.3, 0.4, 0.12)],
    depth: [[[-0.5, -0.22], [0.5, -0.22]], [[-0.5, 0.16], [0.5, 0.16]]],
    fill: [box(-0.47, -0.47, 0.47, 0.47)],
    flat: [box(-0.36, -0.36, 0.36, 0.36)],
    thirds: [[[-1 / 6, -0.5], [-1 / 6, 0.5]], [[1 / 6, -0.5], [1 / 6, 0.5]], [[-0.5, -1 / 6], [0.5, -1 / 6]], [[-0.5, 1 / 6], [0.5, 1 / 6]]],
    center: [[[0, -0.5], [0, 0.5]], [[-0.5, 0], [0.5, 0]], [[-0.18, -0.3], [0.18, -0.3], [0.18, 0.3], [-0.18, 0.3], [-0.18, -0.3]]],
    triangle: [[[-0.34, -0.34], [0, 0.38], [0.34, -0.34], [-0.34, -0.34]]],
    negative: [[[0.04, -0.46], [0.46, -0.46], [0.46, 0.46], [0.04, 0.46], [0.04, -0.46]]],
    symmetry: [[[0, -0.5], [0, 0.5]]],
    none: [],
  };
  const say = {
    thirds: 'البطل على تقاطع، والمساحة الباقية للنص.', center: 'قوة ووضوح لمنتج واحد.', triangle: 'ثلاثة عناصر تقود العين في حلقة.',
    negative: 'فراغ مقصود يعطي المنتج هيبة، ومكاناً للعنوان.', symmetry: 'رسمية وهدوء: ما على اليمين يقابله ما على اليسار.',
    golden: 'النسبة الذهبية: العين تلتف حتى تصل البطل.', diagonal: 'القطر يعطي حركة وطاقة للقطة.', goldtri: 'قطر وعمودان عليه: ثلاث مناطق طبيعية لعناصرك.',
    leading: 'خطوط في المشهد تمشي بالعين إلى المنتج.', frame: 'إطار داخل الإطار يعزل البطل ويلفت إليه.', odd: 'ثلاثة عناصر أحيا من اثنين، وأوسطها البطل.',
    depth: 'أمامي وأوسط وخلفي: الصورة تصير لها عمق.', fill: 'املئي الكادر لتظهر التفاصيل والملمس.', flat: 'من الأعلى (Flat Lay): للأدوات والأكل والهدايا.', none: 'احكمي بعينك أولاً، ثم فعّلي الخطوط.',
  };
  // ترتيب المنتجات لكل تكوين: [x, z] للزجاجة والعلبة والكوب والكرة، وإزاحة نظر الكاميرا
  const layouts = {
    thirds: [[0, 0], [2.1, -0.3], [-1.9, 0.6], [1.2, 1.4], 0], center: [[0, 0], [3.4, -1.5], [-3.4, -1.2], [0, 1.9], 0],
    triangle: [[0, -1], [2, 1], [-2, 1], [0, 1.5], 0], negative: [[0, 0], [1.4, -0.6], [-0.9, 0.9], [0.9, 1.2], 2.4], symmetry: [[0, 0], [2.3, 0], [-2.3, 0], [0, 1.6], 0],
    golden: [[0.9, 0], [2.4, 0.8], [-1.8, -0.8], [0, 1.6], 0], diagonal: [[0, 0], [2.4, -2.2], [-2.2, 1.9], [1.1, -1.1], 0], goldtri: [[0.9, -0.6], [-2.2, 0.6], [2.6, 1.2], [-1.4, -1.4], 0],
    leading: [[0, -1.2], [3.8, -2], [-3.8, -2], [0, -2.6], 0], frame: [[0, -0.6], [3.9, -2], [-3.9, -2], [0.8, 0.8], 0], odd: [[0, -0.2], [2.1, 0], [-2.1, 0.2], [0, 3.8], 0],
    depth: [[0, 0], [2.4, -2.6], [-1.9, 2.6], [1.6, 1.2], 0], fill: [[0, 0], [3.6, -2], [-3.6, -2], [3, 1], 0], flat: [[-0.6, -1], [1.9, -0.4], [-1.7, 1.2], [0.8, 1.5], 0],
  };
  let bottleAt = [0, 0], look = 0;
  const lanes = new THREE.Group(); set.add(lanes);
  [-1, 1].forEach(s => { const l = box3(lanes, 0.16, 0.06, 9, m3('#F3E7B0', { metalness: 0.5 }), s * 2.1, 0.04, 1.6, 0.02); l.rotation.y = s * 0.34; });
  const doorway = new THREE.Group(); set.add(doorway);
  const wood = m3('#1c1016', { metalness: 0.3 });
  [-2.7, 2.7].forEach(x => box3(doorway, 0.55, 6, 0.4, wood, x, 3, 2.4, 0.08)); box3(doorway, 5.95, 0.55, 0.4, wood, 0, 5.7, 2.4, 0.08);
  const skin = kind => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let n = 3; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    g.fillStyle = kind === 'marble' ? '#cfc8bf' : '#7a4a2c'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < (kind === 'marble' ? 26 : 60); i++) { g.strokeStyle = kind === 'marble' ? `rgba(90,80,85,${0.08 + r() * 0.2})` : `rgba(40,18,8,${0.15 + r() * 0.3})`; g.lineWidth = kind === 'marble' ? 1 + r() * 4 : 1 + r() * 3; let x = r() * 512, y = kind === 'marble' ? 0 : r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { if (kind === 'marble') { x += (r() - 0.5) * 130; y += 70; } else { x += 70; y += (r() - 0.5) * 8; } g.lineTo(x, y); } g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const skins = { marble: skin('marble'), wood: skin('wood') };
  const tableM = m3(S.bg, { clearcoat: 0.3, roughness: 0.45 }), table = box3(set, 17.8, 0.04, 13.8, tableM, 0, 0.012, 0, 0.01);
  table.receiveShadow = true;
  const drawGuides = (w, h) => { grid.clear(); guides[S.comp].forEach(path => grid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.map(([x, y]) => new THREE.Vector3(sx + x * w, 1.5 + y * h, 0.04))), lineM))); };
  const mini = new THREE.Group(); if (wide) { mini.position.set(-6.3, -1.1, 1.2); mini.scale.setScalar(0.46); } else { mini.position.set(0, -4, 2.2); mini.scale.setScalar(0.42); } group.add(mini);
  const miniFloor = box3(mini, 12, 0.3, 9, bgM, 0, -0.2, 0, 0.1); miniFloor.castShadow = false;
  box3(mini, 1.1, 2.6, 1.1, m3('#1F5C46'), 0, 1.3, -1);
  const cm = new THREE.Group(); mini.add(cm); box3(cm, 1.4, 0.95, 0.9, m3('#18141c', { metalness: 0.7 }), 0, 0, 0); const lens = put(cm, new THREE.CylinderGeometry(0.34, 0.4, 0.7, 32), m3('#2D3C7A', { metalness: 0.8 }), 0, 0, -0.75); lens.rotation.x = Math.PI / 2;
  const lamps = ['#FFF1DC', '#DCE6FF', '#FFD08A'].map(c => { const g = new THREE.Group(); mini.add(g); const panel = box3(g, 1.5, 1.5, 0.3, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6 }), 0, 0, 0); return { g, panel }; });
  const names = board(group, 9.6, 0.6, (g, W, H) => tx(g, `${S.f}mm · زاوية ${S.az}° · ارتفاع ${S.h.toFixed(1)} · ${S.aspect}`, W / 2, H / 2, H * 0.55, '#F3E7B0', 'IBM Plex Sans Arabic', 600), sx, -1.9, 0.4);

  ui.title('استوديو التصوير', 'الشاشة هي ما تلتقطه الكاميرا الآن. اسحبي لتدوير الكاميرا.');
  const note = ui.note('');
  const sliders = {};
  const presets = { 'أمامية': { keyAz: 0, key: 70, fill: 45, back: 10 }, 'جانبية': { keyAz: -85, key: 85, fill: 10, back: 10 }, 'خلفية': { keyAz: 170, key: 30, fill: 10, back: 100 }, 'ثلاثية': { keyAz: -40, key: 75, fill: 30, back: 55 }, 'رمبرانت': { keyAz: -55, key: 90, fill: 14, back: 20 } };
  const angles = { 'مستوى العين': { h: 2, d: 10 }, '45°': { h: 6.5, d: 8 }, 'من الأعلى': { h: 11, d: 1.2 }, 'منخفضة': { h: 0.4, d: 9 } };
  const preset = p => { Object.assign(S, p); Object.entries(p).forEach(([k, v]) => { if (sliders[k]) { sliders[k].value = v; sliders[k].closest('label').querySelector('output').textContent = sliders[k].value; } }); apply(); };
  const sl = (u, k, label, min, max, unit = '') => (sliders[k] = u.slider(label, min, max, S[k], v => { S[k] = v; apply(); }, unit));
  const looks = {
    'صباح ناعم': { keyAz: -70, key: 55, fill: 55, back: 20, soft: 90, bg: '#C9B59C' }, 'سينمائي': { keyAz: -80, key: 90, fill: 6, back: 75, soft: 25, bg: '#14080E' },
    'متجر نظيف': { keyAz: -25, key: 60, fill: 70, back: 30, soft: 80, bg: '#D8D0C4' }, 'غروب دافئ': { keyAz: 125, key: 85, fill: 18, back: 60, soft: 45, bg: '#8A4524' },
    'فاخر': { keyAz: -55, key: 75, fill: 12, back: 90, soft: 55, bg: '#1F5C46' },
  };
  // لقطات من أعلى أو قريبة تحرّك الكاميرا معها
  const camFor = { fill: { d: 6, h: 1.6, f: 70, az: 0 }, flat: { d: 1, h: 11, f: 45, az: 0 }, frame: { d: 11, h: 2.4, f: 45, az: 0 }, leading: { d: 10, h: 4.5, f: 40, az: 0 }, depth: { d: 9, h: 1.8, f: 55, az: 0 } };
  let moved = false;
  ui.pages([
    ['التكوين', u => { u.chips([['thirds', 'الأثلاث'], ['golden', 'النسبة الذهبية'], ['center', 'المركز'], ['symmetry', 'التماثل'], ['triangle', 'المثلث'], ['odd', 'قاعدة الثلاثة'], ['diagonal', 'القطري'], ['goldtri', 'المثلث الذهبي'], ['leading', 'خطوط قائدة'], ['frame', 'إطار داخل إطار'], ['depth', 'طبقات العمق'], ['negative', 'الفراغ السلبي'], ['fill', 'ملء الكادر'], ['flat', 'من الأعلى'], ['none', 'بدون خطوط']], S.comp, v => { S.comp = v; const c = camFor[v]; if (c) { moved = true; preset(c); } else if (moved) { moved = false; preset({ d: 10, h: 3, f: 50, az: 0 }); } else apply(); }); u.chips(Object.keys(ASPECT).map(k => [k, k]), S.aspect, v => { S.aspect = v; apply(); }, 'المقاس'); }],
    ['المشهد', u => { u.chips(Object.keys(looks).map(k => [k, k]), '', k => preset(looks[k]), 'جو جاهز'); u.chips([['bottle', 'عطر'], ['gift', 'هدية'], ['cup', 'كوب'], ['orb', 'كرة']], S.hero, v => { S.hero = v; apply(); }, 'بطل الصورة'); u.chips([['plain', 'سادة'], ['marble', 'رخام'], ['wood', 'خشب']], S.surface, v => { S.surface = v; apply(); }, 'السطح'); }],
    ['الإضاءة', u => { u.chips(Object.keys(presets).map(k => [k, k]), '', k => preset(presets[k]), 'إضاءة جاهزة'); sl(u, 'keyAz', 'اتجاه الرئيسي', -180, 180, '°'); sl(u, 'key', 'الشدة', 0, 100); sl(u, 'soft', 'نعومة الظل', 0, 100); sl(u, 'fill', 'التعبئة', 0, 100); sl(u, 'back', 'الخلفي', 0, 100); }],
    ['الكاميرا', u => { u.chips(Object.keys(angles).map(k => [k, k]), '', k => preset(angles[k]), 'زاوية جاهزة'); sl(u, 'az', 'دوران الكاميرا', -80, 80, '°'); sl(u, 'h', 'ارتفاعها', 0, 11); sl(u, 'd', 'بُعدها', 1, 18); sl(u, 'f', 'العدسة', 24, 135, 'mm'); u.button('ثبّتي حجم المنتج', () => preset({ d: Math.min(18, Math.max(4, Math.round((S.f / 50) * 10))) })); }],
    ['الخلفية', u => u.swatches('', S.bg, v => { S.bg = v; apply(); })],
  ]);

  const pos = (az, d, y) => [Math.sin(az * RAD) * d, y, Math.cos(az * RAD) * d];
  function apply() {
    const a = ASPECT[S.aspect], w = a >= 1.2 ? screenW : 6 * a, h = w / a;
    screen.scale.set(w, h, 1); frame.scale.set(w + 0.35, h + 0.35, 1);
    target.setSize(Math.round(a >= 1 ? 1280 : 1280 * a), Math.round(a >= 1 ? 1280 / a : 1280));
    cam.aspect = a; cam.fov = (2 * Math.atan(12 / S.f)) / RAD; cam.position.set(...pos(S.az, Math.max(0.6, S.d), S.h + 0.2)); const lay = layouts[S.comp] ?? layouts.thirds;
    // المنتج المختار يأخذ مكان البطل، والباقي يتبادلون
    const order = ['bottle', 'gift', 'cup', 'orb'], slot = Object.fromEntries(order.map((k, i) => [k, lay[i]]));
    [slot.bottle, slot[S.hero]] = [slot[S.hero], slot.bottle];
    const dx = slot.bottle[0] - bottleAt[0], dz = slot.bottle[1] - bottleAt[1]; bottle.forEach(o => { o.position.x += dx; o.position.z += dz; }); bottleAt = slot.bottle;
    gift.position.set(slot.gift[0], 0.7, slot.gift[1]); cup.position.set(slot.cup[0], 0.65, slot.cup[1]); orb.position.set(slot.orb[0], 0.42, slot.orb[1]); look = lay[4];
    lanes.visible = S.comp === 'leading'; doorway.visible = S.comp === 'frame';
    tableM.map = skins[S.surface] ?? null; tableM.color.set(S.surface === 'plain' ? S.bg : '#ffffff'); tableM.needsUpdate = true;
    const side = [Math.cos(S.az * RAD) * look, -Math.sin(S.az * RAD) * look];
    cam.lookAt(side[0], 1.5, side[1]); cam.updateProjectionMatrix();
    key.penumbra = 0.15 + (S.soft / 100) * 0.85; key.shadow.radius = 1 + S.soft / 10; note.textContent = say[S.comp];
    key.position.set(...pos(S.keyAz, 7, 6)); key.intensity = S.key * 3; fill.position.set(...pos(S.keyAz + 100, 8, 2.5)); fill.intensity = S.fill * 1.8; back.position.set(1.5, 6, -4.2); back.intensity = S.back * 3.2;
    bgM.color.set(S.bg);
    cm.position.set(...pos(S.az, Math.min(S.d, 9) * 0.75 + 1.6, S.h * 0.55 + 0.8)); cm.lookAt(mini.localToWorld(new THREE.Vector3(0, 1.4, -1))); cm.rotateY(Math.PI);
    [[S.keyAz, 4.8, 4, S.key], [S.keyAz + 100, 5, 2, S.fill], [165, 4.4, 4, S.back]].forEach(([az, d, y, k], i) => { const l = lamps[i]; l.g.position.set(...pos(az, d, y)); l.g.lookAt(mini.localToWorld(new THREE.Vector3(0, 1.4, -1))); l.panel.material.emissiveIntensity = 0.05 + k / 70; });
    drawGuides(w, h); names.position.y = 1.5 - h / 2 - 0.55; names.redraw();
  }
  group.updateMatrixWorld(true); apply();
  return {
    box: wide ? [17, 8.6] : [10.4, 11], center: wide ? [-0.4, 1.3] : [0, -0.2], pitch: 0.08, still: true,
    drag: dx => preset({ az: Math.max(-80, Math.min(80, Math.round(S.az - dx * 0.4))) }),
    update() { const r = world.renderer, old = r.getRenderTarget(); r.setRenderTarget(target); r.render(set, cam); r.setRenderTarget(old); },
    dispose() { target.dispose(); Object.values(skins).forEach(t => t.dispose()); set.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose()); }); },
  };
}
