/**
 * خادم تسليم المصنع الإبداعي (Cloudflare Worker).
 * يكتب كل تسليم في مستودع GitHub خاص: مشكلة (Issue) مقروءة + صور اللقطات كملفات.
 * الأسرار تبقى في Cloudflare ولا تصل إلى متصفح الطالبة:
 *   GITHUB_TOKEN · SUBMISSIONS_REPO (owner/repo) · ADMIN_KEY · CLASS_CODE (اختياري)
 */
const MAX_BODY = 5_500_000, MAX_IMAGES = 8, MAX_PDF64 = 2_800_000, LABEL = 'submission';
const CANVA = /^https:\/\/(www\.)?(canva\.com|canva\.link|[\w-]+\.my\.canva\.site)\//i;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const wait = ms => new Promise(r => setTimeout(r, ms));
const clean = (v, n) => String(v ?? '').replace(/\u0000/g, '').slice(0, n).trim();
/** داخل كتلة كود لا تعمل الإشارات @ ولا HTML. */
const fence = v => '```text\n' + v.replace(/`{3,}/g, "'''") + '\n```';
const oneLine = v => v.replace(/[\r\n@#<>`*_\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
const b64 = s => { const bytes = new TextEncoder().encode(s); let out = ''; for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(out); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));

async function gh(env, path, init = {}, accept = 'application/vnd.github+json') {
  return fetch(`https://api.github.com/repos/${env.SUBMISSIONS_REPO}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: accept, 'User-Agent': 'creative-factory', 'X-GitHub-Api-Version': '2022-11-28', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
  });
}
/** كثيرات يسلّمن معاً: GitHub يرفض مؤقتاً، فنعيد المحاولة. */
async function ghRetry(env, path, init) {
  let r;
  for (let i = 0; i < 5; i++) {
    r = await gh(env, path, init);
    if (![403, 409, 429, 502, 503].includes(r.status)) return r;
    await wait(400 * 2 ** i + Math.random() * 400);
  }
  return r;
}

async function same(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
}
async function admin(request, env) {
  let key = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  try { key = decodeURIComponent(key); } catch { return false; }
  return Boolean(env.ADMIN_KEY) && same(key, env.ADMIN_KEY);
}

async function submit(request, env) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: 'التسليم كبير. صغّري ملف PDF أو احذفي بعض اللقطات.' }, 413);
  let body; try { body = JSON.parse(raw); } catch { return json({ error: 'طلب غير مفهوم' }, 400); }
  if (env.CLASS_CODE && !(await same(clean(body.code, 60), env.CLASS_CODE))) return json({ error: 'رمز الورشة غير صحيح' }, 403);
  const name = clean(body.name, 60), group = clean(body.group, 60);
  const link = clean(body.design?.link, 500), pdf = String(body.design?.pdf || '');
  const feedback = { opinion: clean(body.feedback?.opinion, 1500), next: clean(body.feedback?.next, 1500) };
  const list = Array.isArray(body.items) ? body.items : [];
  if (!name || !(list.length || link || pdf || feedback.opinion || feedback.next)) return json({ error: 'الاسم ومحتوى التسليم مطلوبان' }, 400);
  if (link && !CANVA.test(link)) return json({ error: 'الرابط ليس رابط Canva' }, 400);
  // JVBERi = «%PDF-» بترميز base64
  const pdfData = pdf.startsWith('data:application/pdf;base64,JVBERi') ? pdf.slice(28) : '';
  if (pdf && (!pdfData || pdfData.length > MAX_PDF64)) return json({ error: 'ملف PDF غير صالح أو أكبر من 2 ميجا' }, 400);

  const id = `${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}-${crypto.randomUUID().slice(0, 6)}`;
  const items = [];
  let count = 0;
  for (const [i, it] of list.slice(0, 9).entries()) {
    const item = { title: clean(it?.title, 120), fields: (Array.isArray(it?.fields) ? it.fields : []).slice(0, 10).map(f => ({ label: clean(f?.label, 120), value: clean(f?.value, 1500) })), images: [] };
    for (const [n, src] of (Array.isArray(it?.images) ? it.images : []).slice(0, 3).entries()) {
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(String(src));
      if (!m || !m[1].startsWith('/9j/') || count >= MAX_IMAGES) continue;
      const path = `submissions/${id}/${i + 1}-${n + 1}.jpg`;
      const r = await ghRetry(env, `/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: `لقطة ${id}`, content: m[1] }) });
      if (!r.ok) return json({ error: r.status === 401 || r.status === 404 ? 'إعداد GitHub غير صحيح' : 'الخادم مشغول' }, r.status === 401 || r.status === 404 ? 500 : 503);
      item.images.push(path); count++;
    }
    items.push(item);
  }

  const design = { link, pdf: '' };
  if (pdfData) {
    const path = `submissions/${id}/design.pdf`;
    const r = await ghRetry(env, `/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: `تصميم ${id}`, content: pdfData }) });
    if (!r.ok) return json({ error: r.status === 401 || r.status === 404 ? 'إعداد GitHub غير صحيح' : 'الخادم مشغول' }, r.status === 401 || r.status === 404 ? 500 : 503);
    design.pdf = path;
  }

  const record = { id, name, group, at: new Date().toISOString(), design, feedback, items };
  const md = [`**الشعبة:** ${oneLine(group) || '—'}`, ''];
  if (link || design.pdf) {
    md.push('## تصميمي');
    if (link) md.push(`- [تصميم Canva](${encodeURI(link).replace(/\(/g, '%28').replace(/\)/g, '%29')})`);
    if (design.pdf) md.push(`- [ملف PDF](https://github.com/${env.SUBMISSIONS_REPO}/blob/HEAD/${design.pdf})`);
  }
  if (feedback.opinion) md.push('## رأيي', fence(feedback.opinion));
  if (feedback.next) md.push('## اقتراحاتي للدورات الجاية', fence(feedback.next));
  for (const it of items) {
    md.push(`## ${oneLine(it.title)}`);
    it.fields.forEach(f => md.push(`**${oneLine(f.label)}**`, fence(f.value)));
    it.images.forEach(p => md.push(`[![لقطة](https://github.com/${env.SUBMISSIONS_REPO}/blob/HEAD/${p}?raw=true)](https://github.com/${env.SUBMISSIONS_REPO}/blob/HEAD/${p})`));
  }
  md.push('', `<!--data:${b64(JSON.stringify(record))}-->`);
  const r = await ghRetry(env, '/issues', { method: 'POST', body: JSON.stringify({ title: `تسليم: ${oneLine(name)}${group ? ' · ' + oneLine(group) : ''}`, body: md.join('\n'), labels: [LABEL] }) });
  if (!r.ok) return json({ error: r.status === 401 || r.status === 404 ? 'إعداد GitHub غير صحيح' : 'الخادم مشغول' }, r.status === 401 || r.status === 404 ? 500 : 503);
  return json({ ok: true, id });
}

async function list(url, env) {
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const r = await gh(env, `/issues?labels=${LABEL}&state=all&per_page=30&page=${page}`);
  if (!r.ok) return json({ error: `GitHub: ${r.status}` }, 502);
  const issues = await r.json();
  const submissions = issues.flatMap(i => {
    const m = /<!--data:([A-Za-z0-9+/=]+)-->\s*$/.exec(i.body || '');
    try { return m ? [JSON.parse(unb64(m[1]))] : []; } catch { return []; }
  });
  return json({ submissions, more: issues.length === 30 });
}

async function image(url, env) {
  const path = url.searchParams.get('path') || '';
  if (!/^submissions\/[\w-]+\/(\d-\d\.jpg|design\.pdf)$/.test(path)) return json({ error: 'مسار غير صالح' }, 400);
  const r = await gh(env, `/contents/${path}`, {}, 'application/vnd.github.raw+json');
  return r.ok ? new Response(r.body, { headers: { 'Content-Type': path.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' } }) : json({ error: 'غير موجود' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (url.pathname === '/api/health') return json({ app: env.GITHUB_TOKEN && env.SUBMISSIONS_REPO ? 'creative-factory' : 'unconfigured' });
    if (url.pathname === '/api/submit' && request.method === 'POST') {
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) return json({ error: 'مصدر غير مسموح' }, 403);
      return submit(request, env);
    }
    if (url.pathname === '/api/list' || url.pathname === '/api/image') {
      if (!(await admin(request, env))) { await wait(600); return json({ error: 'رمز المقدّمة غير صحيح' }, 401); }
      return url.pathname === '/api/list' ? list(url, env) : image(url, env);
    }
    return json({ error: 'غير موجود' }, 404);
  },
};
