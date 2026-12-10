"""دفتر الورشة PDF: صفحات HTML تطبعها Chromium (تشكيل عربي سليم) ثم تُضاف فوقها حقول قابلة للكتابة."""
import json, subprocess, io, html, pathlib
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color
from pypdf import PdfReader, PdfWriter

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H, K = 794, 1123, 0.75  # A4 بوحدة px ثم نقاط
(ROOT / 'workbook').mkdir(exist_ok=True)
(ROOT / 'workbook/dump.mjs').write_text(f"""import {{ LABS }} from '{ROOT}/src/data.js';
import {{ ACTIVITIES }} from '{ROOT}/src/activities.js';
process.stdout.write(JSON.stringify({{ LABS, ACTIVITIES }}));""")
D = json.loads(subprocess.check_output(['node', str(ROOT / 'workbook/dump.mjs')]))
(ROOT / 'workbook/dump.mjs').unlink()
E = lambda s: html.escape(str(s or ''))
ACCENT = ['#8a1f3d', '#7a2e4a', '#9a6a1c', '#1f5c46', '#2d3c7a', '#8a1f3d', '#1f5c46', '#7a2e4a', '#2d3c7a']

def font(fam, folder, wt):
    p = ROOT / f'node_modules/@fontsource/{folder}/files/{folder}-arabic-{wt}-normal.woff2'
    l = ROOT / f'node_modules/@fontsource/{folder}/files/{folder}-latin-{wt}-normal.woff2'
    return ''.join(f"@font-face{{font-family:'{fam}';font-weight:{wt};src:url('{x.as_uri()}');unicode-range:{r}}}" for x, r in ((p, 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF'), (l, 'U+0000-00FF,U+2000-206F,U+2190-21FF')))
CSS = ''.join(font('Kufi', 'noto-kufi-arabic', w) for w in (600, 700)) + ''.join(font('Plex', 'ibm-plex-sans-arabic', w) for w in (400, 600)) + f"""
@page{{size:{W}px {H}px;margin:0}} *{{box-sizing:border-box;margin:0;padding:0}}
body{{font:12.5px/1.75 Plex,sans-serif;color:#2b1a22;background:#fbf7ef;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{width:{W}px;height:{H}px;position:relative;overflow:hidden;padding:46px 48px 40px;background:#fbf7ef;break-after:page;display:flex;flex-direction:column}}
h1,h2,h3,h4{{font-family:Kufi,sans-serif;font-weight:600;line-height:1.5}}
header{{display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid #d9c9a8;padding-bottom:10px;margin-bottom:18px}}
header h2{{font-size:21px;color:var(--a)}} header span{{font-size:10.5px;color:#8c7a70}}
.cards{{columns:2;column-gap:14px}}
.card{{break-inside:avoid;background:#fff;border:1px solid #ecdfc6;border-radius:12px;padding:11px 14px;margin-bottom:12px}}
.card h4{{font-size:13px;color:var(--a);margin-bottom:2px}} .card ul{{list-style:none;margin-top:4px}}
.card li{{position:relative;padding-inline-start:13px}} .card li:before{{content:'';position:absolute;inset-inline-start:1px;top:9px;width:5px;height:5px;border-radius:2px;background:#c9a15f}}
.tip{{margin-top:5px;color:#8c6a30;font-size:11.5px}}
.dense .card{{padding:7px 12px;margin-bottom:8px;font-size:11px;line-height:1.6}} .dense h4{{font-size:12px}} .dense .tip{{font-size:10.5px;margin-top:2px}}
h3{{font-size:14px;margin:4px 0 8px}} .brief{{color:#6e5a62;margin-bottom:12px}}
.lbl{{display:block;font-weight:600;font-size:11.5px;margin:0 0 4px}}
.box{{border:1px solid #d9c9a8;border-radius:10px;background:#fff;height:34px;margin-bottom:11px}} .box.area{{height:78px}}
.row{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}} .box.color{{height:64px}}
.pad{{flex:1;min-height:90px;border:1px solid #ecdfc6;border-radius:12px;background:#fff repeating-linear-gradient(transparent 0 27px,#eadfca 27px 28px);background-position:0 4px}}
footer{{margin-top:auto;padding-top:10px;display:flex;justify-content:space-between;font-size:10px;color:#a08f84}}
.cover{{background:radial-gradient(circle at 50% 36%,#4a1c33,#14070f 62%);color:#fbf1e4;align-items:center;justify-content:center;text-align:center}}
.cover .gate{{width:400px;height:300px;border:12px solid #2d3c7a;border-bottom:0;border-radius:18px 18px 0 0;display:flex;flex-direction:column;justify-content:center;box-shadow:inset 0 0 40px #ffd08a33,0 0 60px #ffd08a22;margin-bottom:56px}}
.cover h1{{font-size:34px;font-weight:700}} .cover em{{font-style:normal;direction:ltr;color:#cbb7bf;letter-spacing:2px;font-size:13px}}
.cover .who{{width:420px;text-align:start}} .cover .box{{background:#ffffff12;border-color:#ffffff30}}
.cover p{{color:#e9c9a0;margin-bottom:34px;font-size:14px}}
"""
fill = lambda name, cls='', multi=False: f'<div class="box {cls}" data-name="{name}"{" data-multi" if multi else ""}></div>'
labelled = lambda name, label, cls='', multi=False: f'<div><span class="lbl">{E(label)}</span>{fill(name, cls, multi)}</div>'
total = 2 + 2 * len(D['LABS']) + 1
pages = []
def page(inner, title=None, sub='', accent='#7a2e4a'):
    n = len(pages) + 1
    head = f'<header><h2>{E(title)}</h2><span>{E(sub)}</span></header>' if title else ''
    pages.append(f'<section class="page" style="--a:{accent}">{head}{inner}<footer><span>من الفكرة إلى المنشور · قسم الإعلام والتسويق</span><span>{n} / {total}</span></footer></section>')

pages.append(f'<section class="page cover"><div class="gate"><h1>من الفكرة<br>إلى المنشور</h1><em>FROM IDEA TO POST</em></div><p>دفتر الورشة · قسم الإعلام والتسويق</p><div class="who">{labelled("name", "اسمي")}{labelled("group", "شعبتي أو مجموعتي")}{labelled("project", "حسابي أو فعاليتي")}</div></section>')
page('<div class="cards" style="columns:1">' + ''.join(f'<div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:13px 18px"><h4 style="color:{ACCENT[i]}">{E(l["name"])}</h4><span class="tip">{E(D["ACTIVITIES"][l["id"]]["title"])}</span></div>' for i, l in enumerate(D['LABS'])) + '</div><h3 style="margin-top:12px">ماذا أريد أن أخرج به من الورشة؟</h3>' + fill('expect', 'area', True) + '<div class="pad" data-name="start" data-multi></div>', 'رحلتي في المصنع', 'تسعة مختبرات')
for i, l in enumerate(D['LABS']):
    a, ac, lid = D['ACTIVITIES'][l['id']], ACCENT[i], l['id']
    cards = ''.join('<div class="card">' + f'<h4>{E(b.get("t"))}</h4>' + (f'<p>{E(b["s"])}</p>' if b.get('s') else '') + ('<ul>' + ''.join(f'<li>{E(x)}</li>' for x in b['l']) + '</ul>' if b.get('l') else '') + (f'<p class="tip">{E(b["tip"])}</p>' if b.get('tip') else '') + '</div>' for b in l['beats'])
    dense = ' dense' if len(l['beats']) > 8 else ''
    page(f'<div class="cards{dense}">{cards}</div><h3>ملاحظاتي</h3><div class="pad" data-name="{lid}.notes" data-multi></div>', l['name'], f'أهم الأفكار · {i + 1} من {len(D["LABS"])}', ac)
    colors = [f for f in a['fields'] if f['type'] == 'color']
    form = '<div class="row">' + ''.join(labelled(f'{lid}.{f["id"]}', f['label'], 'color') for f in colors) + '</div>' if colors else ''
    if lid == 'apply': form += labelled('apply.link', 'رابط تصميمي في Canva')
    form += ''.join(labelled(f'{lid}.{f["id"]}', f['label'] + (f' ({f["hint"]})' if f.get('hint') else ''), 'area' if f['type'] == 'area' else '', f['type'] == 'area') for f in a['fields'] if f['type'] != 'color')
    page(f'<p class="brief">{E(a["brief"])}</p>{form}<h3>مساحتي: ارسمي، ألصقي، خربشي</h3><div class="pad" style="background:#fff radial-gradient(#d9c9a8 1px,transparent 1.4px) 0 0/18px 18px" data-name="{lid}.free" data-multi></div>', f'تطبيقي: {a["title"]}', l['name'], ac)
page(labelled('opinion', 'رأيي في ورشة اليوم', 'area', True) + labelled('best', 'أكثر شيء أفادني', 'area', True) + labelled('hard', 'شيء كان صعباً أو غير واضح', 'area', True) + labelled('next', 'اقتراحاتي للدورات الجاية', 'area', True) + labelled('topics', 'مواضيع أتمنى أن نقدّمها', 'area', True) + '<h3>وأي شيء آخر</h3><div class="pad" data-name="more" data-multi></div>', 'رأيي واقتراحاتي', 'للدورات الجاية')
assert len(pages) == total, (len(pages), total)

src = ROOT / 'workbook/workbook.html'
src.write_text(f'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>{CSS}</style><body>{"".join(pages)}</body></html>')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': W, 'height': H})
    pg.goto(src.as_uri()); pg.emulate_media(media='print'); pg.evaluate('document.fonts.ready')
    boxes = pg.evaluate('''() => [...document.querySelectorAll('.page')].map(pg => { const o = pg.getBoundingClientRect(); return {
      over: pg.scrollHeight - pg.clientHeight, foot: pg.querySelector('footer')?.getBoundingClientRect().bottom - o.top,
      f: [...pg.querySelectorAll('[data-name]')].map(e => { const r = e.getBoundingClientRect(); return { n: e.dataset.name, x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, m: 'multi' in e.dataset }; }) }; })''')
    pdf = pg.pdf(print_background=True, prefer_css_page_size=True); b.close()
for i, bx in enumerate(boxes):
    if bx['over'] > 0 or (bx['foot'] or 0) > H: print('OVERFLOW page', i + 1, bx['over'], bx['foot'])

buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W * K, H * K))
for i, bx in enumerate(boxes):
    for f in bx['f']:
        c.acroForm.textfield(name=f['n'], x=(f['x'] + 4) * K, y=(H - f['y'] - f['h'] + 3) * K, width=(f['w'] - 8) * K, height=(f['h'] - 6) * K,
                             borderWidth=0, fillColor=None, textColor=Color(0.17, 0.1, 0.13) if i else Color(1, 0.95, 0.9), fontSize=11,
                             fieldFlags='multiline' if f['m'] else '', maxlen=2000)
    c.showPage()
c.save()
bg, w = PdfReader(io.BytesIO(pdf)), PdfWriter(clone_from=PdfReader(buf))
assert len(bg.pages) == len(w.pages), (len(bg.pages), len(w.pages))
for under, top in zip(bg.pages, w.pages):
    top.merge_page(under, over=False)
w.add_metadata({'/Title': 'من الفكرة إلى المنشور · دفتر الورشة'}); w.compress_identical_objects()
out = ROOT / 'workbook/idea-to-post-workbook.pdf'
with open(out, 'wb') as fh: w.write(fh)
for d in ('public', '../public'):
    (ROOT / d).mkdir(exist_ok=True); (ROOT / d / out.name).write_bytes(out.read_bytes())
print(out, len(w.pages), 'pages', out.stat().st_size // 1024, 'KB', len(PdfReader(out).get_fields() or {}), 'fields')
