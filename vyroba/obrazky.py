"""Obrázky pro vyhledávače a sdílení: python3 obrazky.py id...
Ke každé lekci uloží krok-1.webp až krok-6.webp (nákres) a og.jpg (náhled odkazu). Bez id udělá všechny a k nim og.jpg webu."""
import sys, json, io, html
from playwright.sync_api import sync_playwright as P
from PIL import Image
from spolecne import *
IDS = sys.argv[1:] or [f.parent.name for f in sorted((K / 'lekce').glob('*/lekce.json'))]
LOGO = '<div class="hl" style="position:static;box-shadow:none;background:none;padding:0"><span class="zn" style="font-size:46px"><i>jak</i><i>to</i><i>že</i><b>…?</b></span></div>'
def og(b, titul, obraz, kam):
    g = b.new_page(viewport={'width': 1200, 'height': 630})
    (K / '_g.html').write_text(f'''<!doctype html><meta charset=utf-8><link rel=stylesheet href=vzhled.css><style>{PISMO}body{{margin:0;width:1200px;height:630px;background:#fdfdfb;display:grid;grid-template-columns:600px 600px;overflow:hidden}}.l{{padding:56px 0 56px 64px;display:flex;flex-direction:column;justify-content:space-between}}h1{{font-size:76px;line-height:1.02}}img{{width:600px;height:630px;object-fit:cover}}</style><div class=l>{LOGO}<h1>{html.escape(titul)}</h1><div style="font-size:28px;color:#4b5583">jaktoze.cz</div></div>{f'<img src="{obraz}">'}''')
    g.goto(U + '_g.html'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300); Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(kam, quality=86); g.close()
PISMO = '\n'.join(x for x in open(K / 'index.html', encoding='utf-8') if x.startswith('<style>@font-face')).replace('<style>', '').split('</style>')[0]
with P() as p:
    b = p.chromium.launch(args=ARG)
    for id in IDS:
        L = json.load(open(K / f'lekce/{id}/lekce.json')); g = b.new_page(viewport={'width': 900, 'height': 620})
        (K / '_g.html').write_text(f'''<!doctype html><meta charset=utf-8><link rel=stylesheet href=vzhled.css><style>{PISMO}body{{margin:0}}#e{{position:relative;width:900px;height:620px;background:#fff}}</style><div id=e></div><script src=d3-array.min.js></script><script src=d3-geo.min.js></script><script type=module>import {{Obraz}} from './obraz.js';const J=new Obraz(document.getElementById('e'));J.jazyk='cs';const L=await fetch('./lekce/{id}/lekce.json').then(r=>r.json());L.id='{id}';await J.nahraj(L,L.barvy);window.J=J;window.ok=1</script>''')
        g.goto(U + '_g.html'); g.wait_for_function('window.ok', timeout=40000); g.evaluate('document.fonts.ready')
        for n in range(len(L['nakres']['kroky'])):
            g.evaluate('n=>J.krok(n,1)', n); g.wait_for_timeout(3500); Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(K / f'lekce/{id}/krok-{n + 1}.webp', quality=80, method=6)
        g.close(); og(b, L['titul']['cs'], f'lekce/{id}/obal.jpg', K / f'lekce/{id}/og.jpg'); print(id, 'ok')
    if not sys.argv[1:]: og(b, 'Každý den jedna věc, která tě překvapí', 'lekce/slepa-skvrna/obal.jpg', K / 'og.jpg')
(K / '_g.html').unlink(missing_ok=True)
