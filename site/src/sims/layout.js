import { m3, box3, board, rr, tx, wrap, mark } from './kit3d.js';
import { el } from '../ui.js';

/* ───── بسيط أم مزدحم؟ كل مبدأ زر، وترين أثره فوراً ───── */
const RULES = [
  ['margin', 'الهوامش', 'اتركي إطاراً فارغاً حول المحتوى، فلا يختنق النص عند الحواف.'],
  ['space', 'مساحة للتنفّس', 'المسافة تفصل المجموعات، فتفهم العين ما يتبع ماذا.'],
  ['order', 'تسلسل واضح', 'عنوان كبير، ثم تفصيل أصغر، ثم زر. ثلاثة أحجام تكفي.'],
  ['calm', 'راحة العين', 'ألوان أقل وتباين هادئ وواضح، بدل ألوان تتصارع.'],
  ['align', 'محاذاة واحدة', 'كل العناصر على خط واحد، فيبدو التصميم مرتّباً.'],
  ['lines', 'تباعد الأسطر', 'سطور متنفّسة تُقرأ أسرع على الجوال.'],
  ['less', 'احذفي الزائد', 'كل عنصر لا يخدم الرسالة يسرق الانتباه منها.'],
];
export function simplicity({ group, ui }) {
  const on = new Set();
  const draw = get => (g, W, H) => {
    const has = k => get().has(k), calm = has('calm'), m = has('margin') ? W * 0.1 : W * 0.015;
    rr(g, 0, 0, W, H, 28, calm ? '#E9DFD0' : '#2418C8');
    if (!calm) { rr(g, 0, H * 0.3, W, H * 0.22, 0, '#C6E534'); rr(g, 0, H * 0.7, W, H * 0.14, 0, '#E23C7A'); }
    const right = has('align'), x = i => (right ? W - m : W / 2 + [-0.09, 0.12, -0.14, 0.1, -0.06][i] * W);
    g.textAlign = right ? 'right' : 'center';
    const big = has('order'), gap = has('space') ? H * 0.055 : 0, ink = calm ? '#2a1220' : '#FFFFFF';
    let y = m + H * 0.07;
    tx(g, 'ليلة الإبداع', x(0), y, W * (big ? 0.135 : 0.074), calm ? '#7A2E4A' : '#FFE600', 'Noto Kufi Arabic', 600, W - 2 * m);
    y += H * (big ? 0.085 : 0.06) + gap;
    tx(g, 'ورشة صناعة المحتوى', x(1), y, W * (big ? 0.058 : 0.07), calm ? '#1F5C46' : '#00F0FF', 'IBM Plex Sans Arabic', 600, W - 2 * m);
    y += H * 0.06 + gap;
    g.fillStyle = ink; g.font = `400 ${Math.round(W * 0.045)}px "IBM Plex Sans Arabic"`;
    const lh = W * 0.045 * (has('lines') ? 1.85 : 1.05), n = wrap(g, 'تعلّمي كيف تختارين ألوانك وترتبين رسالتك وتخرجين بمنشور جاهز للنشر من يدك.', x(2), y, W - 2 * m, lh);
    y += n * lh + gap;
    tx(g, 'الخميس 7:00 · قاعة النشاط', x(3), y + H * 0.01, W * 0.047, ink, 'IBM Plex Sans Arabic', 600, W - 2 * m);
    const bw = W * 0.46, by = has('space') ? H - m - H * 0.09 : y + H * 0.045, bx = right ? W - m - bw : x(4) - bw / 2;
    rr(g, bx, by, bw, H * 0.08, H, calm ? '#7A2E4A' : '#FF7A00'); g.textAlign = 'center'; tx(g, 'سجّلي الآن', bx + bw / 2, by + H * 0.043, W * 0.056, '#FFF6E6');
    if (!has('less')) [['خصم!', 0.14, 0.62, '#FF2D2D'], ['جديد', 0.8, 0.27, '#00C27A'], ['لا يفوتك', 0.3, 0.92, '#9B3DFF'], ['!!!', 0.78, 0.66, '#FF9500']].forEach(([t, a, b, c], i) => { g.save(); g.translate(a * W, b * H); g.rotate((i % 2 ? 1 : -1) * 0.28); rr(g, -W * 0.13, -H * 0.03, W * 0.26, H * 0.06, 8, c); g.textAlign = 'center'; tx(g, t, 0, 0, W * 0.048, '#fff'); g.restore(); mark(g, (1 - a) * W, (b - 0.12) * H, W * 0.04, 'star', '#FFE600'); });
  };
  const none = new Set();
  const after = board(group, 4.6, 6.2, draw(() => on), -2.55, 0, 0, 160), before = board(group, 4.6, 6.2, draw(() => none), 2.55, 0, 0, 160);
  [-2.55, 2.55].forEach(x => box3(group, 4.85, 6.45, 0.24, m3('#120b10', { metalness: 0.7 }), x, 0, -0.18, 0.05));
  board(group, 4.4, 0.6, (g, W, H) => tx(g, 'تصميمك بعد المبادئ', W / 2, H / 2, H * 0.55, '#E5C079'), -2.55, -3.75, 0);
  board(group, 4.4, 0.6, (g, W, H) => tx(g, 'المزدحم', W / 2, H / 2, H * 0.55, '#C79FB0'), 2.55, -3.75, 0);
  ui.title('بسيط أم مزدحم؟', 'فعّلي المبادئ واحداً واحداً، وقارني.');
  const row = ui.row('chips'), note = ui.note('ابدئي بالهوامش.');
  const paint = () => { after.redraw(); row.innerHTML = ''; RULES.forEach(([k, name, why]) => { const b = el('button', 'chip', name); b.setAttribute('aria-pressed', on.has(k)); b.onclick = () => { on.has(k) ? on.delete(k) : on.add(k); note.textContent = why; paint(); }; row.append(b); }); const all = el('button', 'chip', on.size === RULES.length ? 'ابدئي من جديد' : 'طبّقي الكل'); all.onclick = () => { if (on.size === RULES.length) on.clear(); else RULES.forEach(([k]) => on.add(k)); paint(); }; row.append(all); };
  paint();
  return { box: [10.4, 8.2], center: [0, -0.3] };
}

/* ───── رتّبي حسابك: البايو، القصص المثبتة، وشبكة المنشورات ───── */
const KIND = { teach: ['تعليمي', '#2D3C7A'], story: ['قصة', '#B5651D'], ask: ['سؤال', '#1F5C46'], promo: ['إعلان', '#7A2E4A'], quote: ['اقتباس', '#E9DFD0'] };
const PATTERN = {
  random: ['عشوائي', 'promo promo teach story promo ask quote promo story teach ask promo', 'إعلانات متلاصقة، والزائرة لا تعرف ماذا ستستفيد.'],
  chess: ['شطرنج', 'teach quote story quote ask quote promo quote teach quote story quote', 'منشور مليان ثم هادئ بالتبادل. مرتّب وسهل التخطيط.'],
  columns: ['أعمدة', 'teach story ask teach story ask teach story ask teach story promo', 'كل عمود له نوع، فتعرف الزائرة أين تجد ما تريد.'],
  rows: ['صفوف', 'teach teach teach story story story ask ask ask promo promo promo', 'كل ثلاثة منشورات سلسلة واحدة. انشري الصف كاملاً.'],
  mix: ['3 قيمة و1 إعلان', 'teach ask story promo teach quote ask promo story teach ask promo', 'ثلاثة تفيد ثم إعلان واحد. المتابعة تبقى ولا تملّ.'],
};
const AC = { pattern: 'random', bio: false, high: true, order: false, grid: PATTERN.random[1].split(' '), pick: -1 };
export function account({ group, ui, pickable, camera }) {
  const wide = camera.aspect > 1.2, gx = wide ? -2.9 : 0, gy = wide ? 1.8 : 0, dark = m3('#120b10', { metalness: 0.7 });
  if (wide) { box3(group, 5.5, 5.8, 0.28, dark, gx, 0, -0.2, 0.2); box3(group, 5.5, 3.7, 0.28, dark, 2.9, 0, -0.2, 0.2); }
  else box3(group, 5.5, 9.2, 0.28, dark, 0, 0, -0.2, 0.2);
  const top = board(group, 5.2, 3.4, (g, W, H) => {
    rr(g, 0, 0, W, H, 26, '#E9DFD0');
    g.fillStyle = '#7A2E4A'; g.beginPath(); g.arc(W * 0.86, H * 0.2, W * 0.085, 0, 7); g.fill(); mark(g, W * 0.86, H * 0.2, W * 0.045, 'star', '#E5C079');
    g.textAlign = 'right'; tx(g, 'نادي الإبداع', W * 0.74, H * 0.13, W * 0.062, '#2a1220');
    const bio = AC.bio ? ['طالبات يصنعن محتوى يُرى', 'ورش تصميم وتسويق كل أسبوع', 'التسجيل من الرابط 👇'] : ['✨🌸 أهلاً بكم 🌸✨', 'حسابنا الرسمي', '.'];
    bio.forEach((t, i) => tx(g, t, W * (i === 0 ? 0.74 : 0.95), H * (i === 0 ? 0.25 : 0.36 + i * 0.11), W * 0.043, '#4a2a3a', 'IBM Plex Sans Arabic', 600, W * 0.9));
    if (AC.high) ['من نحن', 'الورش', 'أعمالنا', 'التسجيل'].forEach((t, i) => { const x = W * (0.86 - i * 0.235); g.strokeStyle = '#B89C60'; g.lineWidth = W * 0.008; g.beginPath(); g.arc(x, H * 0.76, W * 0.07, 0, 7); g.stroke(); mark(g, x, H * 0.76, W * 0.032, ['circle', 'diamond', 'star', 'circle'][i], '#7A2E4A'); g.textAlign = 'center'; tx(g, t, x, H * 0.94, W * 0.037, '#2a1220', 'IBM Plex Sans Arabic', 600); });
  }, wide ? 2.9 : 0, wide ? 0 : 2.75, 0, 170);
  const cells = AC.grid.map((_, i) => {
    const c = board(group, 1.71, 1.34, (g, W, H) => {
      const [name, bg] = KIND[AC.grid[i]], pale = AC.grid[i] === 'quote';
      rr(g, 0, 0, W, H, 8, bg); mark(g, W / 2, H * 0.36, H * 0.16, pale ? 'diamond' : 'circle', pale ? '#7A2E4A' : '#E9DFD0'); tx(g, name, W / 2, H * 0.74, H * 0.18, pale ? '#2a1220' : '#FFF6E6');
      if (AC.order) { g.fillStyle = '#000a'; g.beginPath(); g.arc(W * 0.14, H * 0.17, H * 0.14, 0, 7); g.fill(); tx(g, String(AC.grid.length - i), W * 0.14, H * 0.18, H * 0.16, '#E5C079', 'IBM Plex Sans Arabic', 600); }
      if (AC.pick === i) { g.strokeStyle = '#E5C079'; g.lineWidth = H * 0.09; g.strokeRect(0, 0, W, H); }
    }, gx + (1 - (i % 3)) * 1.76, gy + 0.27 - Math.floor(i / 3) * 1.39, 0.02, 130);
    pickable(c, () => { if (AC.pick < 0) AC.pick = i; else { [AC.grid[i], AC.grid[AC.pick]] = [AC.grid[AC.pick], AC.grid[i]]; AC.pick = -1; } paint(); });
    return c;
  });
  const paint = () => { top.redraw(); cells.forEach(c => c.redraw()); };
  ui.title('رتّبي حسابك', 'اختاري ترتيباً، أو اضغطي منشورين لتبديلهما.');
  ui.chips(Object.entries(PATTERN).map(([k, v]) => [k, v[0]]), AC.pattern, k => { AC.pattern = k; AC.grid = PATTERN[k][1].split(' '); AC.pick = -1; note.textContent = PATTERN[k][2]; paint(); });
  const row = ui.row('chips');
  const toggles = () => { row.innerHTML = ''; [['bio', 'بايو واضح'], ['high', 'القصص المثبّتة'], ['order', 'ترتيب النشر']].forEach(([k, n]) => { const b = el('button', 'chip', n); b.setAttribute('aria-pressed', AC[k]); b.onclick = () => { AC[k] = !AC[k]; if (k === 'order' && AC.order) note.textContent = 'الرقم 1 يُنشر أولاً. الأحدث يظهر أعلى الشبكة.'; if (k === 'bio') note.textContent = 'البايو الواضح: من أنتم، ماذا تقدمون، وماذا تفعل الزائرة الآن.'; toggles(); paint(); }; row.append(b); }); };
  toggles();
  const note = ui.note(PATTERN[AC.pattern][2]);
  return { box: wide ? [11.8, 6] : [6.2, 9.4], center: [0, 0] };
}
