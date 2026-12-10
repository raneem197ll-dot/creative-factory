/** حساب الألوان: كل الأرقام في المحاكيات تخرج من هنا. */
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
export const hex = a => '#' + a.map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
export function hsl(h) {
  const [r, g, b] = rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, Math.round(l * 100)];
  const s = d / (1 - Math.abs(2 * l - 1));
  const H = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(H * 60) % 360, Math.round(s * 100), Math.round(l * 100)];
}
export function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360; s = cl(s / 100); l = cl(l / 100);
  const a = s * Math.min(l, 1 - l);
  return hex([0, 8, 4].map(n => { const k = (n + h / 30) % 12; return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; }));
}
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const gam = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const lum = h => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const inkOn = bg => (ratio(bg, '#FFFFFF') >= ratio(bg, '#1A0C12') ? '#FFFFFF' : '#1A0C12');
export const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
/** مزج الضوء (جمعي): تُجمع طاقة المصدرين. */
export const mixLight = (a, b) => hex(rgb(a).map((v, i) => gam(cl(lin(v) + lin(rgb(b)[i])))));
/* مزج الأصباغ (تقريبي): متوسط الزاوية على عجلة الرسامين RYB */
const MAP = [[0, 0], [30, 60], [60, 120], [120, 180], [240, 240], [285, 300], [360, 360]];
const warp = (h, from, to) => { for (let i = 1; i < MAP.length; i++) if (h <= MAP[i][from]) { const a = MAP[i - 1], b = MAP[i]; return a[to] + ((h - a[from]) / (b[from] - a[from])) * (b[to] - a[to]); } return h; };
export function mixPaint(a, b) {
  const A = hsl(a), B = hsl(b);
  if (A[1] < 8 || B[1] < 8) return mix(a, b, 0.5);
  const x = warp(A[0], 0, 1), y = warp(B[0], 0, 1), d = ((y - x + 540) % 360) - 180, apart = Math.abs(d) / 180;
  return fromHsl(warp((x + d / 2 + 360) % 360, 1, 0), ((A[1] + B[1]) / 2) * (1 - 0.82 * apart ** 2), ((A[2] + B[2]) / 2) * (1 - 0.3 * apart));
}
export const HARMONIES = [
  { id: 'mono', n: 'أحادي', off: [0], use: 'هدوء وفخامة. نوّعي بالفاتح والغامق فقط.' },
  { id: 'analog', n: 'متجاور', off: [-30, 0, 30], use: 'انسجام طبيعي، مناسب للخلفيات والصور.' },
  { id: 'comp', n: 'تكاملي', off: [0, 180], use: 'أقوى لفت للنظر. واحد يقود والثاني للدعوة.' },
  { id: 'split', n: 'تكاملي منقسم', off: [0, 150, 210], use: 'تباين قوي وأهدأ من التكاملي.' },
  { id: 'triad', n: 'ثلاثي', off: [0, 120, 240], use: 'حيوية وتنوّع. اختاري واحداً مسيطراً.' },
  { id: 'tetrad', n: 'مستطيل', off: [0, 60, 180, 240], use: 'غني، لكنه يحتاج قائداً واضحاً.' },
  { id: 'square', n: 'مربّع', off: [0, 90, 180, 270], use: 'أربعة متباعدة، للحملات المرحة.' },
];
export function palette(h, s, l, id) {
  if (id === 'mono') return [l, l + 22, l - 20, l + 38].map(v => fromHsl(h, s, cl(v, 8, 94)));
  return HARMONIES.find(x => x.id === id).off.map(o => fromHsl(h + o, s, l));
}
export function relation(a, b) {
  const A = hsl(a), B = hsl(b);
  if (A[1] < 10 || B[1] < 10) return { n: 'محايد مع لون', d: 0, say: 'المحايد يعطي اللون الآخر مساحة ليبرز.' };
  const d = Math.round(Math.abs(((B[0] - A[0] + 540) % 360) - 180));
  const t = d < 15 ? ['أحادي', 'عائلة واحدة: أناقة، وانتبهي للتباين بالفاتحية.'] : d < 50 ? ['متجاور', 'انسجام مريح، والدعوة تحتاج لوناً أبعد.'] : d < 105 ? ['متباين متوسط', 'حيوي، لكنه يحتاج لوناً محايداً يهدّئه.'] : d < 140 ? ['ثلاثي', 'طاقة ومرح. خلّي واحداً مسيطراً.'] : d < 165 ? ['تكاملي منقسم', 'لافت ومريح أكثر من المتقابل تماماً.'] : ['تكاملي', 'أقصى لفت. لا تقسّميهما بالتساوي.'];
  return { n: t[0], d, say: t[1] };
}
export const VISION = {
  normal: null,
  protan: [0.152, 1.053, -0.205, 0.115, 0.786, 0.099, -0.004, -0.048, 1.052],
  deutan: [0.367, 0.861, -0.228, 0.28, 0.673, 0.047, -0.012, 0.043, 0.969],
  tritan: [1.256, -0.077, -0.179, -0.078, 0.931, 0.148, 0.005, 0.691, 0.304],
  gray: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};
export const see = (h, mode) => { const m = VISION[mode]; if (!m) return h; const c = rgb(h).map(lin); return hex([0, 3, 6].map(i => gam(cl(m[i] * c[0] + m[i + 1] * c[1] + m[i + 2] * c[2])))); };
