/** الاتصال بخادم التسليم (Cloudflare Worker) الذي يكتب في مستودع GitHub خاص. */
let online;
export async function connected() {
  if (online !== undefined) return online;
  if (!location.protocol.startsWith('http')) return (online = false);
  try { const r = await fetch('/api/health'); online = r.ok && (await r.json()).app === 'creative-factory'; } catch { online = false; }
  return online;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function send(payload) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.ok) return r.json();
    if (r.status !== 503) throw new Error((await r.json().catch(() => ({}))).error || 'تعذّر الإرسال');
    await wait(2000 * (i + 1) + Math.random() * 1500); // ضغط: كثيرات يسلّمن في اللحظة نفسها
  }
  throw new Error('الخادم مشغول، أعيدي المحاولة بعد دقيقة.');
}
export async function list(key, page = 1) {
  const r = await fetch(`/api/list?page=${page}`, { headers: { Authorization: `Bearer ${encodeURIComponent(key)}` } });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'تعذّر التحميل');
  return r.json();
}
export async function image(key, path) {
  const r = await fetch(`/api/image?path=${encodeURIComponent(path)}`, { headers: { Authorization: `Bearer ${encodeURIComponent(key)}` } });
  return r.ok ? URL.createObjectURL(await r.blob()) : '';
}
