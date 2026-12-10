import { PAL } from './kit.js';
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const BRAND = [...PAL, '#E63946', '#F4A261', '#FFD60A', '#2A9D8F', '#1D6FE0', '#7B2CBF', '#FFFFFF', '#14080E'];
/** head: العنوان بالأعلى. read: النتائج. dock: الخيارات. */
export function ui(head, read, dock) {
  const out = e => (read.append(e), e);
  const cell = (cls, label) => { const c = el('div', 'cell ' + cls, label ? `<span class="lb">${label}</span>` : ''); dock.append(c); return c; };
  return {
    title(t, s) { head.append(el('h1', '', t)); if (s) head.append(el('p', 's', s)); },
    note: t => out(el('p', 'note', t)),
    html: h => out(el('div', 'block', h)),
    row: (cls = '') => { const r = el('div', cls); cell('wide').append(r); return r; },
    chips(list, value, pick, label) {
      const row = el('div', 'chips'); cell('c-chips', label).append(row);
      list.forEach(([id, text]) => { const b = el('button', 'chip', text); b.setAttribute('aria-pressed', id === value); b.onclick = () => { [...row.children].forEach(c => c.setAttribute('aria-pressed', c === b)); pick(id); }; row.append(b); });
      return row;
    },
    slider(label, min, max, value, input, unit = '') {
      const w = el('label', 'range', `<span>${label}</span><output dir="ltr">${value}${unit}</output>`), r = el('input');
      Object.assign(r, { type: 'range', min, max, value }); r.oninput = () => { w.querySelector('output').textContent = r.value + unit; input(+r.value); }; w.append(r); cell('c-range').append(w); return r;
    },
    swatches(label, value, pick, list = BRAND) {
      const w = el('div', 'sws'); cell('c-sws', label).append(w);
      const set = v => w.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === v));
      list.forEach(c => { const b = el('button', 'sw'); b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', c); b.onclick = () => { set(c); pick(c); }; w.append(b); });
      const free = el('input', 'free'); free.type = 'color'; free.value = /^#[0-9a-f]{6}$/i.test(value) ? value : '#7A2E4A'; free.setAttribute('aria-label', 'لون حر'); free.oninput = () => { const v = free.value.toUpperCase(); set(v); pick(v); }; w.append(free);
      set(value); return w;
    },
    text(label, value, input) { const w = el('label', 'field', `<span>${label}</span>`), i = el('input'); i.value = value; i.maxLength = 40; i.oninput = () => input(i.value); w.append(i); cell('c-field').append(w); return i; },
    number(label, value, input) { const w = el('label', 'field', `<span>${label}</span>`), i = el('input'); i.type = 'number'; i.min = 0; i.value = value; i.dir = 'ltr'; i.oninput = () => input(Math.max(0, +i.value || 0)); w.append(i); cell('c-num').append(w); return i; },
    button(label, fn) { const b = el('button', 'act', label); b.onclick = () => fn(b); cell('c-act').append(b); return b; },
    /** مجموعات خيارات: تظهر مجموعة واحدة كل مرة حتى لا يزدحم المشهد. */
    pages(list) {
      const nav = el('div', 'pages'); dock.append(nav);
      const boxes = list.map(([name, build], i) => {
        const box = el('div', 'page'); dock.append(box); box.hidden = i > 0;
        const b = el('button', '', name); b.setAttribute('aria-pressed', i === 0); nav.append(b);
        b.onclick = () => { boxes.forEach((x, j) => (x.hidden = j !== i)); [...nav.children].forEach(c => c.setAttribute('aria-pressed', c === b)); dispatchEvent(new Event('resize')); };
        build(ui(head, read, box)); return box;
      });
    },
  };
}
