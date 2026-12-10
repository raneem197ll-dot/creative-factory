/** دفتر الطالبة: أهم الأفكار، ملاحظاتها، لقطات المحاكي، تطبيقها، التسليم، واستلامات المقدّمة. */
import { LABS, ICONS } from './data.js';
import { ACTIVITIES } from './activities.js';
import * as api from './submit.js';
import { el } from './ui.js';

const KEY = 'factory-notebook-v1', MAX_SHOTS = 3, MAX_PDF = 2 * 1024 * 1024, WORKBOOK = 'idea-to-post-workbook.pdf';
const CANVA = /^https:\/\/(www\.)?(canva\.com|canva\.link|[\w-]+\.my\.canva\.site)\//i;
const blank = () => ({ name: '', group: '', code: '', notes: {}, shots: {}, work: {}, sent: [], design: '', feedback: {} });
function load() { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); } }
const hex = v => /^#[0-9a-f]{6}$/i.test(v);

export function notebook(root, toast) {
  const data = load();
  let saveFailed = false, tab = 'notes', current = LABS[0].id, adminKey = '', pdf = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); saveFailed = false; } catch { saveFailed = true; } };
  const lab = id => LABS.find(l => l.id === id);
  const hasWork = id => Object.values(data.work[id] || {}).some(v => String(v).trim()) || data.shots[id]?.length;

  const node = (tag, cls, text) => { const e = el(tag, cls); if (text != null) e.textContent = text; return e; };
  const button = (cls, text, fn, icon) => { const b = el('button', cls, icon ? ICONS[icon] : ''); b.append(node('span', '', text)); b.onclick = fn; return b; };
  function field(label, value, oninput, { type = 'text', hint = '', rows = 3 } = {}) {
    const w = node('label', `f f-${type}`); w.append(node('span', '', label));
    const i = document.createElement(type === 'area' ? 'textarea' : 'input');
    if (type === 'area') i.rows = rows; else i.type = type === 'color' ? 'color' : type === 'password' ? 'password' : 'text';
    i.value = value || (type === 'color' ? '#c9c2b8' : ''); i.placeholder = hint; i.maxLength = type === 'area' ? 1500 : 200;
    i.oninput = () => oninput(type === 'color' ? i.value.toUpperCase() : i.value);
    w.append(i); return w;
  }
  function shotsRow(id) {
    const row = node('div', 'shots');
    (data.shots[id] || []).forEach((s, n) => {
      const fig = node('figure'), img = node('img'); img.src = s.img; img.alt = s.cap;
      fig.append(img, node('figcaption', '', s.cap), button('x', 'حذف', () => { data.shots[id].splice(n, 1); save(); render(); }));
      row.append(fig);
    });
    if (!row.children.length) row.append(node('p', 'empty', 'من أي محاكي اضغطي «أضيفي لقطة لدفتري» لتظهر هنا.'));
    return row;
  }

  async function workbook() {
    const downloads = window.claude?.use ? await window.claude.use('downloads') : null;
    if (!downloads) {
      const a = document.createElement('a'); a.href = WORKBOOK; a.download = WORKBOOK; document.body.append(a); a.click(); a.remove();
      return;
    }
    try {
      const r = await fetch(WORKBOOK); if (!r.ok) throw new Error();
      await downloads.save({ filename: WORKBOOK, data: await r.blob() });
    } catch (e) { if (e?.code !== 'declined') toast('تعذّر التنزيل هنا، خذي الملف من المقدّمة'); }
  }

  function notesPage(page) {
    const l = lab(current), a = ACTIVITIES[current];
    const rail = node('nav', 'rail');
    LABS.forEach(x => { const b = button('', x.name, () => { current = x.id; render(); }, x.id); b.setAttribute('aria-current', x.id === current); if (hasWork(x.id)) b.classList.add('done'); rail.append(b); });
    const sheet = node('article', 'sheet');
    const book = node('div', 'workbook'), about = node('div');
    about.append(node('b', '', 'دفتر الورشة PDF'), node('small', '', 'كل الأفكار، ومساحات تكتبين فيها'));
    book.append(about, button('primary', 'نزّليه', workbook, 'book'));
    sheet.append(book, node('h2', '', l.name));
    const keys = node('details', 'keys'); keys.open = true; keys.append(node('summary', '', 'أهم الأفكار'));
    l.beats.forEach(b => {
      const s = node('section'); s.append(node('h4', '', b.t));
      if (b.s) s.append(node('p', '', b.s));
      if (b.l) { const ul = node('ul'); b.l.forEach(x => ul.append(node('li', '', x))); s.append(ul); }
      if (b.tip) s.append(node('p', 'hint', b.tip));
      keys.append(s);
    });
    sheet.append(keys, node('h3', '', 'ملاحظاتي'), field('اكتبي ما تريدين تذكّره', data.notes[current], v => { data.notes[current] = v; save(); }, { type: 'area', rows: 6 }));
    sheet.append(node('h3', '', `تطبيقي: ${a.title}`), node('p', 'brief', a.brief));
    const w = (data.work[current] ??= {}), form = node('div', 'form');
    a.fields.forEach(f => form.append(field(f.label, w[f.id], v => { w[f.id] = v; save(); }, f)));
    sheet.append(form, node('h3', '', 'لقطاتي من المحاكي'), shotsRow(current));
    page.append(rail, sheet);
  }

  const itemsFor = ids => ids.map(id => {
    const a = ACTIVITIES[id], w = data.work[id] || {};
    return { lab: id, title: `${lab(id).name}: ${a.title}`, fields: a.fields.filter(f => w[f.id]).map(f => ({ label: f.label, value: w[f.id] })), images: (data.shots[id] || []).map(s => s.img) };
  });

  function designBlock(status) {
    const box = node('div', 'design');
    box.append(field('رابط Canva', data.design, v => { data.design = v.trim(); save(); }, { hint: 'https://www.canva.com/design/…' }));
    const drop = node('label', 'drop'), name = node('span', '', pdf ? `${pdf.name} ✓` : 'أو ارفعي تصميمك PDF (حتى 2 ميجا)'), input = node('input');
    input.type = 'file'; input.accept = 'application/pdf';
    input.onchange = () => {
      const file = input.files[0]; if (!file) return;
      if (file.type !== 'application/pdf' || file.size > MAX_PDF) { pdf = null; name.textContent = 'الملف لازم يكون PDF وأصغر من 2 ميجا'; return; }
      const reader = new FileReader();
      reader.onload = () => { pdf = { name: file.name, data: reader.result }; name.textContent = `${file.name} ✓`; status.textContent = ''; };
      reader.readAsDataURL(file);
    };
    drop.append(name, input); box.append(drop);
    return box;
  }

  function submitPage(page) {
    const sheet = node('article', 'sheet solo'), status = node('p', 'status');
    sheet.append(node('h2', '', 'التسليم'), node('p', 'brief', 'يصل للمقدّمة فقط.'));
    const who = node('div', 'form');
    who.append(field('الاسم', data.name, v => { data.name = v; save(); }), field('الشعبة أو المجموعة', data.group, v => { data.group = v; save(); }), field('رمز الورشة', data.code, v => { data.code = v; save(); }, { hint: 'تعطيك إياه المقدّمة' }));
    const ready = LABS.filter(l => hasWork(l.id)), chosen = new Set(ready.map(l => l.id)), picks = node('div', 'picks');
    ready.forEach(l => { const b = button('chip', ACTIVITIES[l.id].title, () => { chosen.has(l.id) ? chosen.delete(l.id) : chosen.add(l.id); b.setAttribute('aria-pressed', chosen.has(l.id)); }, l.id); b.setAttribute('aria-pressed', true); picks.append(b); });
    if (!ready.length) picks.append(node('p', 'empty', 'التطبيقات التي تملئينها في «دفتري» تظهر هنا.'));
    const note = (key, label) => field(label, data.feedback[key], v => { data.feedback[key] = v; save(); }, { type: 'area' });
    const go = button('primary', 'سلّمي الآن', async () => {
      const feedback = { opinion: (data.feedback.opinion || '').trim(), next: (data.feedback.next || '').trim() };
      if (!data.name.trim()) return (status.textContent = 'اكتبي اسمك أولاً.');
      if (data.design && !CANVA.test(data.design)) return (status.textContent = 'الرابط لازم يكون رابط مشاركة من Canva يبدأ بـ https://');
      if (!chosen.size && !data.design && !pdf && !feedback.opinion && !feedback.next) return (status.textContent = 'أضيفي تصميمك أو تطبيقاً أو رأيك أولاً.');
      const payload = { name: data.name.trim(), group: data.group.trim(), code: data.code.trim(), items: itemsFor([...chosen]), design: { link: data.design, pdf: pdf?.data || '' }, feedback };
      go.disabled = true; status.classList.remove('ok'); status.textContent = 'جاري الإرسال…';
      try {
        if (!(await api.connected())) { status.textContent = 'التسليم لم يُربط بالمقدّمة بعد. ما كتبتِه محفوظ على هذا الجهاز.'; return; }
        const r = await api.send(payload);
        data.sent.push({ at: new Date().toISOString(), id: r.id }); save(); status.classList.add('ok'); status.textContent = 'وصل تسليمك ✓';
      } catch (e) { status.textContent = e.message; } finally { go.disabled = false; }
    }, 'apply');
    sheet.append(who, node('h3', '', 'تصميمي'), designBlock(status), node('h3', '', 'تطبيقاتي'), picks,
      node('h3', '', 'رأيي واقتراحاتي'), note('opinion', 'رأيي في ورشة اليوم'), note('next', 'اقتراحاتي للدورات الجاية'), go, status);
    if (data.sent.length) sheet.append(node('p', 'hint', `سلّمتِ ${data.sent.length} مرة من هذا الجهاز.`));
    page.append(sheet);
  }

  function card(s, local) {
    const c = node('section', 'sub-card'), h = node('header');
    h.append(node('h4', '', s.name), node('span', '', [s.group, new Date(s.at).toLocaleString('ar-SA-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })].filter(Boolean).join(' · ')));
    c.append(h);
    const d = s.design || {}, fb = s.feedback || {};
    if (d.link || d.pdf) {
      const row = node('div', 'picks'); c.append(node('h5', '', 'تصميمي'), row);
      if (CANVA.test(d.link || '')) { const a = node('a', 'act', 'افتحي تصميم Canva'); a.href = d.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; row.append(a); }
      if (d.pdf) row.append(button('act', local ? `ملف PDF: ${pdf?.name || ''}` : 'نزّلي ملف PDF', async () => {
        if (local) return;
        const url = await api.image(adminKey, d.pdf); if (!url) return toast('تعذّر فتح الملف');
        const a = node('a'); a.href = url; a.download = `${s.name}.pdf`; document.body.append(a); a.click(); a.remove();
      }));
    }
    if (fb.opinion || fb.next) {
      const dl = node('dl');
      [['رأيي', fb.opinion], ['للدورات الجاية', fb.next]].forEach(([k, v]) => v && dl.append(node('dt', '', k), node('dd', '', v)));
      c.append(node('h5', '', 'رأيي واقتراحاتي'), dl);
    }
    (s.items || []).forEach(it => {
      c.append(node('h5', '', it.title));
      const dl = node('dl');
      (it.fields || []).forEach(f => { const dd = node('dd', '', f.value); if (hex(f.value)) { const i = node('i'); i.style.background = f.value; dd.prepend(i); } dl.append(node('dt', '', f.label), dd); });
      c.append(dl);
      const row = node('div', 'shots');
      (it.images || []).forEach(src => { const img = node('img'); img.alt = it.title; if (local) img.src = src; else api.image(adminKey, src).then(u => (img.src = u)); row.append(img); });
      c.append(row);
    });
    return c;
  }
  function inboxPage(page) {
    const sheet = node('article', 'sheet solo wide'); sheet.append(node('h2', '', 'استلامات الطالبات'));
    const list = node('div', 'inbox'), status = node('p', 'status');
    page.append(sheet);
    api.connected().then(on => {
      if (!on) {
        sheet.append(node('p', 'brief', 'معاينة من هذا الجهاز فقط: هكذا تظهر لك الاستلامات بعد ربط GitHub.'));
        const ids = LABS.filter(l => hasWork(l.id)).map(l => l.id);
        const any = ids.length || data.design || pdf || Object.values(data.feedback).some(Boolean);
        list.append(any ? card({ name: data.name || 'طالبة (مثال من دفترك)', group: data.group, at: Date.now(), items: itemsFor(ids), design: { link: data.design, pdf: pdf ? 'local' : '' }, feedback: data.feedback }, true) : node('p', 'empty', 'املئي شيئاً في دفترك لتشاهدي شكله هنا.'));
        sheet.append(list); return;
      }
      let pageNo = 1;
      const pull = async reset => {
        status.textContent = 'جاري التحميل…';
        try {
          const r = await api.list(adminKey, pageNo);
          if (reset) list.innerHTML = '';
          r.submissions.forEach(s => list.append(card(s, false)));
          status.textContent = list.children.length ? '' : 'لا توجد استلامات بعد.';
          more.hidden = !r.more;
        } catch (e) { status.textContent = e.message; }
      };
      const bar = node('div', 'form');
      bar.append(field('رمز المقدّمة', adminKey, v => (adminKey = v), { type: 'password' }), button('primary', 'اعرضي الاستلامات', () => { pageNo = 1; pull(true); }));
      const more = button('act', 'المزيد', () => { pageNo++; pull(false); }); more.hidden = true;
      sheet.append(bar, status, list, more);
      if (adminKey) pull(true);
    });
  }

  function exportHtml() {
    const doc = document.implementation.createHTMLDocument('دفتري'); doc.documentElement.dir = 'rtl'; doc.documentElement.lang = 'ar';
    const meta = doc.createElement('meta'); meta.setAttribute('charset', 'utf-8'); doc.head.prepend(meta);
    const css = doc.createElement('style'); css.textContent = 'body{font:16px/1.9 system-ui,sans-serif;max-width:720px;margin:auto;padding:24px;color:#2a1520;background:#fbf6ee}h2{border-bottom:2px solid #c9a15f}img{max-width:100%;border-radius:8px}p{white-space:pre-wrap}'; doc.head.append(css);
    const add = (tag, text) => { const e = doc.createElement(tag); e.textContent = text; doc.body.append(e); return e; };
    add('h1', `دفتري ${data.name ? '· ' + data.name : ''}`);
    LABS.forEach(l => {
      add('h2', l.name);
      l.beats.forEach(b => { add('h4', b.t); add('p', [b.s, ...(b.l || []).map(x => '• ' + x), b.tip].filter(Boolean).join('\n')); });
      if (data.notes[l.id]) { add('h3', 'ملاحظاتي'); add('p', data.notes[l.id]); }
      const a = ACTIVITIES[l.id], w = data.work[l.id] || {}, filled = a.fields.filter(f => w[f.id]);
      if (filled.length) { add('h3', a.title); filled.forEach(f => add('p', `${f.label}: ${w[f.id]}`)); }
      (data.shots[l.id] || []).forEach(s => { const i = doc.createElement('img'); i.src = s.img; doc.body.append(i); add('p', s.cap); });
    });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['<!doctype html>' + doc.documentElement.outerHTML], { type: 'text/html' })); a.download = 'دفتري.html'; document.body.append(a); a.click(); a.remove();
    toast('جاري تنزيل دفترك');
  }

  function render() {
    root.innerHTML = '';
    const bar = node('header', 'bookbar'), tabs = node('nav', 'seg');
    [['notes', 'دفتري'], ['submit', 'التسليم'], ['inbox', 'للمقدّمة']].forEach(([id, t]) => { const b = button('', t, () => { tab = id; render(); }); b.setAttribute('aria-pressed', tab === id); tabs.append(b); });
    bar.append(button('act', 'رجوع للمصنع', close, 'right'), tabs, button('act', 'ملاحظاتي', exportHtml));
    const page = node('div', `page-wrap ${tab}`);
    root.append(bar, page);
    if (saveFailed) page.append(node('p', 'status', 'ذاكرة المتصفح ممتلئة أو مقفلة: نزّلي دفترك قبل الإغلاق.'));
    ({ notes: notesPage, submit: submitPage, inbox: inboxPage })[tab](page);
    root.querySelector('.rail [aria-current=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function close() { root.hidden = true; document.body.classList.remove('booked'); }
  return {
    open(id) { if (id) current = id; tab = 'notes'; root.hidden = false; document.body.classList.add('booked'); render(); },
    close, isOpen: () => !root.hidden,
    addShot(id, img, cap) {
      const list = (data.shots[id] ??= []); list.push({ img, cap }); if (list.length > MAX_SHOTS) list.shift(); save();
      return saveFailed ? 'ذاكرة المتصفح ممتلئة: اللقطة لن تبقى بعد الإغلاق' : 'أُضيفت اللقطة إلى دفترك';
    },
  };
}
