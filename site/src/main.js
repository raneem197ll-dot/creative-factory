import * as THREE from 'three';
import './style.css';
import { createWorld, mat, glow, BAY_Z, stationX } from './world.js';
import { LABS, ICONS } from './data.js';
import { HEROES } from './heroes.js';
import './extra.js';
import { makeKit, theme, PAL } from './kit.js';
import { el, ui } from './ui.js';
import { makeOpening, makeDust, SHOTS } from './opening.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SIMS } from './sims/index.js';
import { notebook } from './notebook.js';
import { FONT_LIST } from './fonts.js';
import { click, whoosh, isMuted, toggleMute } from './sound.js';

const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const head = $('#head'), points = $('#points'), read = $('#read'), dock = $('#dock'), tabs = $('#tabs'), low = $('#low'), tiles = $('#tiles');
let world;
try { world = createWorld($('#c')); } catch { document.body.insertAdjacentHTML('beforeend', '<p class="nogl">هذا الجهاز لا يدعم العرض ثلاثي الأبعاد. افتحي الرابط من متصفح حديث.</p>'); throw new Error('webgl'); }
const { renderer, scene, sun, hemi } = world;
const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 1400);
scene.add(camera);
const opening = makeOpening(scene);
const WARM = '#7A4E2C';
const stations = LABS.map((l, i) => world.station(i, l.c === 2 ? WARM : PAL[l.c], l.accent));
const dust = makeDust(scene, 420, [60, 28, 60], [0, 9, -4]), labDust = makeDust(scene, 220, [34, 18, 24], [0, 3, 0]);
// توهّج سينمائي للافتتاحية والخريطة، والمحاكيات تبقى حادّة
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.38, 0.6, 0.87));
const MAP_Z = -26; composer.addPass(new OutputPass());

const state = { view: 'intro', intro: 0, lab: -1, mode: 'learn', step: LABS.map(() => 0), sim: {} };
let time = 0, flight = { t: 1, dur: 1, lift: 0, from: new THREE.Vector3(), look0: new THREE.Vector3() };
const look = new THREE.Vector3(), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3(), bg = new THREE.Color('#150916');
const BGS = ['#1c0a17', '#061710', '#160f0c'];

/* ───── أصوات ───── */
document.addEventListener('click', e => { if (e.target.closest('button')) click(); }, true);

let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }

/* ───── خريطة المصنع ───── */
const hub = new THREE.Group(); scene.add(hub);
const shapes = [
  () => new THREE.TorusGeometry(1, 0.36, 24, 60), () => new THREE.OctahedronGeometry(1.35), () => new THREE.TorusKnotGeometry(0.75, 0.26, 100, 14),
  () => new THREE.BoxGeometry(1.6, 2, 0.35), () => new THREE.CylinderGeometry(0.75, 1.05, 1.5, 32), () => new THREE.ConeGeometry(1.1, 1.9, 32),
  () => new THREE.IcosahedronGeometry(1.2), () => new THREE.DodecahedronGeometry(1.15), () => new THREE.SphereGeometry(1.1, 32, 20),
];
const pods = LABS.map((l, i) => {
  const g = new THREE.Group(); hub.add(g);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.9, 1.2, 6), mat(l.c === 2 ? WARM : PAL[l.c], { metalness: 0.55 })); base.receiveShadow = base.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.06, 8, 6), glow(l.accent, 1)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.66;
  const obj = new THREE.Mesh(shapes[i](), mat(l.accent, { metalness: 0.65, roughness: 0.22 })); obj.position.y = 2.4; obj.castShadow = true;
  g.add(base, ring, obj);
  const btn = el('button', 'tile', `<span>${l.name}</span>`); btn.style.setProperty('--a', l.accent);
  btn.onclick = () => enter(i); btn.onpointerenter = () => (g.userData.hot = true); btn.onpointerleave = () => (g.userData.hot = false); tiles.append(btn);
  return { g, obj, btn };
});
const lineM = glow('#FFD08A', 1.3), spine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.08, 0.2), lineM); hub.add(spine);

/* ───── العنوان بالأعلى ───── */
const words = (t, base, step) => t.split(' ').map((w, i) => `<span class="w"><span style="--d:${(base + i * step).toFixed(2)}s">${w}</span></span>`).join(' ');
function title({ eyebrow, h, s, delay = 0.1 }) {
  head.innerHTML = (eyebrow ? `<p class="k">${words(eyebrow, delay, 0.04)}</p>` : '') + `<h1${/^[A-Z ]+$/.test(h) ? ' dir="ltr" class="latin"' : ''}>${words(h, delay + 0.1, 0.1)}</h1>` + (s ? `<p class="s">${words(s, delay + 0.4, 0.03)}</p>` : '');
}
let textTimer;
const hideText = () => { head.classList.add('out'); points.classList.add('out'); };
function later(fn, ms) { hideText(); clearTimeout(textTimer); textTimer = setTimeout(() => { fn(); head.classList.remove('out'); points.classList.remove('out'); resize(); }, reduce ? 0 : ms); }

/* ───── الافتتاحية ───── */
const INTRO = [
  { cta: 'ادخلوا الاستوديو' },
  { cta: 'التالي' },
  { h: 'الفكرة الخام', s: 'تتحول إلى مشروع. ماذا تحتاج لتصير منشوراً؟', cta: 'فكّكي الفكرة' },
  { h: 'الفكرة تصير خطة', s: 'هدف وجمهور ورسالة وهوية وخطة نشر.', cta: 'إلى خريطة المصنع' },
];
function intro(i, ms = 500) {
  state.intro = i;
  later(() => { INTRO[i].h ? title(INTRO[i]) : (head.innerHTML = ''); $('#next').dataset.label = INTRO[i].cta; }, ms);
  opening.burst(i === 3);
}
function advance() {
  if (state.view !== 'intro' || flight.t < 0.45) return;
  whoosh(state.intro === 1 ? 3 : 1.8);
  if (state.intro < 3) { intro(state.intro + 1, 900); fly(state.intro === 1 ? 3 : 1.8); resize(); return; }
  toMap(true);
}

/* ───── مراحل الشرح ───── */
const cache = new Map();
function exhibit(li, si) {
  const key = `${li}:${si}`;
  if (!cache.has(key)) {
    const beat = LABS[li].beats[si], kit = makeKit(theme(LABS[li].c)), hero = new THREE.Group(), tilt = new THREE.Group();
    tilt.add(hero); stations[li].g.add(tilt); tilt.visible = false;
    const update = HEROES[beat.hero](kit, hero, beat.arg);
    hero.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true; });
    cache.set(key, { tilt, update, age: 0, show: 0, li });
  }
  return cache.get(key);
}
function writeStep() {
  const l = LABS[state.lab], si = state.step[state.lab], s = l.beats[si];
  title({ eyebrow: `${l.name} · ${si + 1} من ${l.beats.length}`, h: s.t, s: s.s });
  points.innerHTML = (s.l ? `<ul>${s.l.map((x, i) => `<li style="--d:${(0.5 + i * 0.16).toFixed(2)}s"><i>${i + 1}</i><span>${x}</span></li>`).join('')}</ul>` : '')
    + (s.tip ? `<p class="tip" style="--d:${(0.7 + (s.l?.length ?? 0) * 0.16).toFixed(2)}s">${s.tip}</p>` : '');
}
function showStep(ms = 450) {
  const li = state.lab, n = LABS[li].beats.length, si = state.step[li];
  exhibit(li, si).age = 0;
  later(writeStep, ms);
  $('#count').textContent = `${si + 1} / ${n}`; $('#bar i').style.transform = `scaleX(${(si + 1) / n})`;
}
function step(dir) {
  if (state.view !== 'lab' || state.mode !== 'learn') return;
  const li = state.lab, si = state.step[li] + dir;
  if (si < 0) { if (li > 0) enter(li - 1); else toMap(); return; }
  if (si >= LABS[li].beats.length) { setMode('play'); return; }
  state.step[li] = si; resize(); showStep(); fly(1.8); whoosh(1.2);
}

/* ───── المحاكيات ───── */
let sim = null, picks = [];
function closeSim() {
  if (!sim) return;
  sim.dispose?.(); sim.group.removeFromParent();
  sim.group.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose(); }); });
  sim = null; picks = []; read.innerHTML = dock.innerHTML = tabs.innerHTML = ''; hemi.intensity = 0.75; sun.intensity = 1.65;
}
function openSim() {
  closeSim(); clearTimeout(textTimer);
  const l = LABS[state.lab], defs = SIMS[l.id], current = state.sim[l.id] ?? 0, group = new THREE.Group(); stations[state.lab].g.add(group);
  head.innerHTML = ''; head.classList.remove('out'); points.innerHTML = '';
  if (defs.length > 1) defs.forEach((d, i) => { const b = el('button', '', d.name); b.setAttribute('aria-pressed', i === current); b.onclick = () => { state.sim[l.id] = i; openSim(); resize(); }; tabs.append(b); });
  const pickable = (mesh, fn) => { mesh.userData.pick = fn; picks.push(mesh); };
  const keep = el('button', 'act keep', `${ICONS.plus}<span>أضيفي لقطة لدفتري</span>`); keep.onclick = capture;
  sim = { group, ...defs[current].make({ group, ui: ui(head, read, dock), world, camera, pickable }) };
  head.querySelector('h1')?.insertAdjacentHTML('beforebegin', `<p class="k">${l.name} · المحاكي</p>`);
  read.prepend(keep);
  low.scrollTop = 0;
  tabs.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function pickAt(x, y) {
  ptr.set((x / W) * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(ptr, camera);
  let hit = ray.intersectObjects(picks, false)[0]?.object;
  if (!hit) { // هامش للإصبع على الشاشات الصغيرة
    let best = 24; const p = new THREE.Vector3();
    picks.forEach(m => { if (m.geometry.type !== 'SphereGeometry') return; m.getWorldPosition(p).project(camera); const d = Math.hypot((p.x + 1) * W / 2 - x, (1 - p.y) * H / 2 - y); if (d < best) { best = d; hit = m; } });
  }
  if (hit) { click(); hit.userData.pick(); }
  return !!hit;
}
/** لقطة من المشهد كما تراه الطالبة، مع قراءة القيم، تُحفظ في دفترها. */
function capture() {
  sim?.update?.(time, 0); renderer.render(scene, camera);
  const src = renderer.domElement, k = src.width / W, y = free.y * k, h = Math.min(free.h * k, src.height - y);
  const out = document.createElement('canvas'); out.width = Math.min(760, Math.round(free.w * k)); out.height = Math.round(out.width * (h / (free.w * k)));
  out.getContext('2d').drawImage(src, free.x * k, y, free.w * k, h, 0, 0, out.width, out.height);
  const caption = [head.querySelector('h1')?.textContent, [...read.querySelectorAll('.block')].map(b => b.innerText.replace(/\s+/g, ' ').trim()).join(' · ')].filter(Boolean).join(': ').slice(0, 220);
  toast(book.addShot(LABS[state.lab].id, out.toDataURL('image/jpeg', 0.74), caption));
}
const book = notebook($('#book'), toast);

/* ───── التنقل: طيران واحد متصل فوق المدينة ───── */
function fly(dur, lift = 0) { flight = { t: 0, dur: reduce ? 0.01 : dur, lift: reduce ? 0 : lift, from: camera.position.clone(), look0: look.clone() }; }
function sync() {
  const inLab = state.view === 'lab';
  document.body.dataset.view = inLab ? state.mode : state.view;
  $('#modes').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === state.mode));
  quick.forEach((b, i) => b.setAttribute('aria-current', i === state.lab));
  quick[state.lab]?.scrollIntoView({ inline: 'center', block: 'nearest' });
  if (inLab) { const l = LABS[state.lab]; document.documentElement.style.setProperty('--a', l.accent); bg.set(BGS[l.c]); } else { bg.set('#150916'); document.documentElement.style.setProperty('--a', '#E9C98F'); }
  resize();
}
const travel = () => 22;
function enter(i) {
  if (state.view === 'lab' && state.lab === i && state.mode === 'learn') return;
  const was = state.view === 'lab' ? state.lab : -1; $('#next').dataset.label = '';
  closeSim(); points.innerHTML = '';
  state.view = 'lab'; state.lab = i; state.mode = 'learn'; hideText();
  cache.forEach(e => { if (e.li !== i && e.li !== was) { e.show = 0; e.tilt.visible = false; } });
  sync(); fly(3.2, travel()); whoosh(3.2); showStep(2000);
}
function toMap(fromIntro) {
  $('#next').dataset.label = ''; closeSim(); state.view = 'hub'; state.lab = -1; state.mode = 'learn'; sync(); fly(3.2, fromIntro ? 4 : travel()); whoosh(3.2);
  later(() => { title({ eyebrow: 'خريطة المصنع', h: 'اختاري مختبراً', s: 'تسعة مختبرات، من اللون إلى الإطلاق.' }); points.innerHTML = ''; }, 1100);
}
function setMode(m) {
  if (state.view !== 'lab' || state.mode === m) return;
  state.mode = m;
  if (m === 'play') { openSim(); sync(); }
  else { closeSim(); points.innerHTML = ''; head.innerHTML = ''; sync(); showStep(150); }
  fly(1.8); whoosh(1.4);
}

const quick = LABS.map((l, i) => { const b = el('button', '', `${ICONS[l.id]}<span>${l.name}</span>`); b.title = l.name; b.setAttribute('aria-label', l.name); b.onclick = () => enter(i); $('#quick').append(b); return b; });
const speaker = off => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${off ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11"/>'}</svg>`;
const sound = $('#sound'), paintSound = off => { sound.innerHTML = speaker(off); sound.setAttribute('aria-label', off ? 'شغّلي الصوت' : 'اكتمي الصوت'); sound.setAttribute('aria-pressed', !off); };
paintSound(isMuted()); sound.onclick = () => { paintSound(toggleMute()); click(); };
$('#home').innerHTML = ICONS.home; $('#home').onclick = () => state.view !== 'hub' && toMap();
$('#bookbtn').innerHTML = `${ICONS.book}<span>دفتري</span>`; $('#bookbtn').onclick = () => book.open(state.lab >= 0 ? LABS[state.lab].id : undefined);
$('#modes').querySelectorAll('button').forEach(b => (b.onclick = () => setMode(b.dataset.m)));
$('#prev').innerHTML = ICONS.right; $('#next').innerHTML = `<span></span>${ICONS.left}`;
$('#prev').onclick = () => (state.view === 'intro' ? state.intro && (intro(state.intro - 1, 700), fly(1.8), resize()) : step(-1));
$('#next').onclick = () => (state.view === 'intro' ? advance() : step(1));
new MutationObserver(() => ($('#next span').textContent = $('#next').dataset.label ?? '')).observe($('#next'), { attributes: true, attributeFilter: ['data-label'] });

/* ───── التخطيط والكاميرا: العنوان فوق، المجسّم في الوسط، الشرح تحته ───── */
let W = 1, H = 1, dist = 20;
let pointerX = 0, parX = 0;
addEventListener('pointermove', e => (pointerX = (e.clientX / innerWidth) * 2 - 1));
const free = { x: 0, y: 0, w: 1, h: 1 };
function resize() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H;
  composer.setPixelRatio(dpr); composer.setSize(W, H);
  const portrait = H > W * 1.05;
  camera.fov = portrait ? 56 : 42;
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const top = Math.max(head.offsetTop + head.offsetHeight, portrait ? 150 : 120), bottom = low.offsetHeight;
  let offset = [0, 0];
  const fit = (bw, bh) => Math.max(bh / (2 * tan * (Math.max(free.h, 140) / H)), bw / (2 * tan * camera.aspect * (free.w / W)));
  Object.assign(free, { x: 0, y: top + 6, w: W, h: H - top - bottom - 12 });
  if (state.view === 'intro') {
    const shot = SHOTS[state.intro], k = Math.max(1, Math.pow((Math.tan(THREE.MathUtils.degToRad(21)) * 1.7) / (tan * camera.aspect), 0.7));
    goalLook.set(...shot.look); goalPos.set(...shot.pos).sub(goalLook).multiplyScalar(state.intro === 1 ? Math.min(k, 1.35) : state.intro === 0 ? Math.min(k, 1.3) : k).add(goalLook);
  } else if (state.view === 'hub') {
    const cols = portrait ? 3 : 5, rows = Math.ceil(pods.length / cols), gx = portrait ? 6.8 : 8.4, gz = portrait ? 10 : 11;
    pods.forEach((p, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, pods.length - row * cols), col = i - row * cols;
      p.g.position.set(((inRow - 1) / 2 - col) * gx, 0, MAP_Z + (row - (rows - 1) / 2) * gz);
    });
    spine.visible = !portrait; spine.scale.x = gx * (cols - 1); spine.position.set(0, -0.4, MAP_Z);
    dist = Math.max(portrait ? 40 : 36, fit(cols * gx + 2, rows * gz * 0.8 + 3) * 1.02);
    goalPos.set(0, dist * 0.7, MAP_Z + dist * 0.71); goalLook.set(0, 0, MAP_Z);
    offset = [0, H / 2 - (free.y + free.h / 2) - 10];
  } else {
    const box = state.mode === 'learn' ? [8.4, 7.4] : sim?.box ?? [10, 8];
    const c = state.mode === 'play' ? sim?.center ?? [0, 0] : [0, 0], si = state.step[state.lab];
    const yaw = state.mode === 'learn' ? Math.sin(si * 2.1) * 0.22 : 0, pitch = state.mode === 'play' ? sim?.pitch ?? 0.08 : 0.07 + (si % 3) * 0.05;
    dist = fit(...box);
    goalLook.set(stationX(state.lab) + c[0], c[1], BAY_Z);
    goalPos.set(goalLook.x + Math.sin(yaw) * Math.cos(pitch) * dist, c[1] + Math.sin(pitch) * dist, BAY_Z + Math.cos(yaw) * Math.cos(pitch) * dist);
    offset = [0, H / 2 - (free.y + free.h / 2)];
  }
  camera.setViewOffset(W, H, offset[0], offset[1], W, H);
}
addEventListener('resize', resize);

/* ───── إدخال ───── */
let down = null;
$('#c').addEventListener('pointerdown', e => (down = { x: e.clientX, y: e.clientY, last: e.clientX }));
addEventListener('pointermove', e => {
  if (!down || !sim?.drag || Math.abs(e.clientX - down.x) < 8) return;
  sim.drag(e.clientX - down.last); down.last = e.clientX;
});
addEventListener('pointercancel', () => (down = null));
addEventListener('pointerup', e => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y, tap = Math.abs(dx) < 10 && Math.abs(dy) < 10; down = null;
  if (state.view === 'intro') return advance();
  if (state.view !== 'lab') return;
  if (state.mode === 'play') { if (tap) pickAt(e.clientX, e.clientY); return; }
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 1 : -1);
});
addEventListener('keydown', e => {
  if (e.target.matches('input, textarea, select') || book.isOpen()) { if (e.code === 'Escape') book.close(); return; }
  const go = ['ArrowLeft', 'PageDown', 'Space', 'Enter'].includes(e.code);
  if (e.target.tagName === 'BUTTON' && ['Space', 'Enter'].includes(e.code)) return;
  if (go) state.view === 'intro' ? advance() : step(1);
  else if (['ArrowRight', 'PageUp'].includes(e.code)) $('#prev').click();
  else if (e.code === 'Escape') toMap();
  else if (e.code === 'KeyF') (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => {});
  else if (/^Digit[1-9]$/.test(e.code)) enter(+e.code.slice(5) - 1);
  else return;
  e.preventDefault();
});

const clock = new THREE.Clock(), inOut = x => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), v = new THREE.Vector3();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05); time += dt;
  flight.t = Math.min(1, flight.t + dt / flight.dur);
  const k = inOut(flight.t);
  camera.position.lerpVectors(flight.from, goalPos, k); look.lerpVectors(flight.look0, goalLook, k);
  camera.position.y += Math.sin(Math.PI * flight.t) ** 2 * flight.lift;
  // ميل خفيف مع حركة المؤشر، كما في الأصل
  if (!reduce && !sim?.still && state.view !== 'hub') {
    parX += (pointerX - parX) * Math.min(1, dt * 2.5);
    const a = parX * 0.04 + Math.sin(time * 0.22) * 0.008, dx = camera.position.x - look.x, dz = camera.position.z - look.z;
    camera.position.x = look.x + dx * Math.cos(a) + dz * Math.sin(a); camera.position.z = look.z - dx * Math.sin(a) + dz * Math.cos(a);
  }
  camera.lookAt(look);
  const reach = camera.position.distanceTo(look);
  scene.background.lerp(bg, Math.min(1, dt * 1.6)); scene.fog.color.copy(scene.background);
  scene.fog.near = Math.max(60, reach + 8) + (flight.t < 1 ? flight.lift * 2 : 0); scene.fog.far = scene.fog.near + 130;
  sun.position.set(look.x + 8, 16, look.z + 14); sun.target.position.set(look.x, 0, look.z);
  labDust.position.set(state.lab >= 0 ? stationX(state.lab) : 0, Math.sin(time * 0.3) * 0.4, state.lab >= 0 ? BAY_Z : 0); labDust.visible = state.view === 'lab';
  dust.visible = state.view !== 'lab' || flight.t < 1; dust.position.y = Math.sin(time * 0.3) * 0.4;
  hub.visible = state.view === 'hub' || (state.view === 'lab' && flight.t < 0.6);
  opening.update(time, dt, state.view === 'intro' ? state.intro : 9, camera.aspect, state.view !== 'intro');
  pods.forEach((p, i) => {
    p.obj.rotation.y = time * 0.5 + i; p.obj.position.y = 2.4 + Math.sin(time * 1.2 + i) * 0.18;
    const s = p.g.userData.hot ? 1.16 : 1; p.g.scale.setScalar(p.g.scale.x + (s - p.g.scale.x) * 0.12);
    if (state.view === 'hub') { v.copy(p.g.position).setY(-0.4).add({ x: 0, y: 0, z: 2.9 }).project(camera); p.btn.style.transform = `translate(${Math.round(((v.x + 1) / 2) * W)}px, ${Math.round(((1 - v.y) / 2) * H)}px) translate(-50%, 0)`; }
  });
  cache.forEach((e, key) => {
    const goal = state.view === 'lab' && state.mode === 'learn' && key === `${state.lab}:${state.step[state.lab]}` ? 1 : 0;
    // عند الانتقال لمختبر آخر يبقى المعروض السابق حتى تبتعد الكاميرا
    const leaving = state.view === 'lab' && e.li !== state.lab && flight.t < 0.5;
    if (!leaving) e.show += Math.sign(goal - e.show) * Math.min(Math.abs(goal - e.show), dt / (reduce ? 0.01 : 0.6));
    e.tilt.visible = e.show > 0.01;
    if (!e.tilt.visible) return;
    if (goal && flight.t > 0.55) e.age += dt * 1.1;
    e.tilt.scale.setScalar(Math.max(0.001, 1 - (1 - e.show) * 0.6)); e.tilt.position.y = -(1 - e.show) * 2.4;
    e.update(time, reduce ? 20 : e.age);
  });
  sim?.update?.(time, dt);
  if (state.view === 'lab' && state.mode === 'play') renderer.render(scene, camera); else composer.render();
}

Promise.race([
  Promise.all(['600 60px "Noto Kufi Arabic"', '500 40px "Noto Kufi Arabic"', '600 40px "IBM Plex Sans Arabic"', '400 40px "IBM Plex Sans Arabic"', '700 40px "El Messiri"', '800 40px Alexandria', '700 40px Tajawal', ...FONT_LIST.map(([f, , w]) => `${w} 40px "${f}"`)].map(f => document.fonts.load(f, 'ابج'))),
  new Promise(r => setTimeout(r, 3000)),
]).catch(() => {}).then(() => {
  opening.redraw(); sync(); intro(0, 100);
  camera.position.set(0, 60, 110); look.set(0, 0, -5); resize(); fly(4.2);
  document.body.classList.add('ready');
  renderer.setAnimationLoop(frame);
});
window.__app = { advance, enter, setMode, step, toMap, capture, book, sim: i => { state.sim[LABS[state.lab].id] = i; openSim(); resize(); }, go: i => { state.step[state.lab] = i; showStep(); fly(1.8); }, state, busy: () => flight.t < 1 };
