"""Stránky lekcí pro vyhledávače: python3 vyroba/stranky.py
Každá lekce, která už vyšla, dostane vlastní adresu /lekce/<id>/ a /lekce/<id>/en/. Budoucí a vypnuté lekce stránku nemají.
Spouští se samo každý den a po každé změně lekcí (.github/workflows/stranky.yml). Nepoužívá žádnou AI ani knihovny navíc."""
import json, os, pathlib, datetime, zoneinfo, re
from html import escape as e
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
WEB = 'https://jaktoze.cz'; DNES = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Prague')).date().isoformat()
T = {'cs': dict(cta='Projít lekci s pohyblivými obrázky', krok='Krok za krokem', pohled='Jiný pohled', zdroje='Odkud to víme', vic='Další lekce', vse='Všechny lekce', cely='Knihovna', dnl='Dnešní lekce', vysl='Moje výsledky', oweb='O webu a právech', lic='Text a obrázky můžeš použít, upravit a šířit. Uveď zdroj jaktoze.cz.', jiny='English', ai='Text i obrázky vyrábí AI a fakta porovnává s těmito zdroji.', popis='Krátké kreslené lekce o tom, jak věci opravdu fungují. S ověřenými zdroji, zdarma a bez reklam.'),
     'en': dict(cta='Open the lesson with moving pictures', krok='Step by step', pohled='Another view', zdroje='How we know', vic='More lessons', vse='All lessons', cely='Library', dnl='Today’s lesson', vysl='My results', oweb='About and rights', lic='You can use, change and share the text and pictures. Please credit jaktoze.cz.', jiny='Česky', ai='An AI makes the text and pictures and checks the facts against these sources.', popis='Short drawn lessons about how things really work. With checked sources, free and without ads.')}
MES = 'ledna února března dubna května června července srpna září října listopadu prosince'.split()
MEN = 'January February March April May June July August September October November December'.split()
def den(x, l): r, m, d = map(int, x.split('-')); return f'{d}. {MES[m-1]} {r}' if l == 'cs' else f'{d} {MEN[m-1]} {r}'
def kratky(x, n=155): return x if len(x) <= n else x[:n].rsplit(' ', 1)[0].rstrip(',.;: ') + '…'
def adresa(id, l): return f'/lekce/{id}/' + ('en/' if l == 'en' else '')
try: GC = json.load(open(K / 'nastaveni.json')).get('goatcounter', '')
except Exception: GC = ''
try: MAIL = bool(json.load(open(K / 'nastaveni.json')).get('email'))
except Exception: MAIL = False
GC = GC if re.fullmatch(r'[a-z0-9-]{2,50}', GC or '') else ''
POCET = f'''<script>(()=>{{const n=navigator;if(n.webdriver||n.globalPrivacyControl||n.doNotTrack==='1')return;try{{if(localStorage.getItem('spravce'))return}}catch{{}}let r='';try{{const u=new URL(document.referrer);if(u.host!==location.host)r=u.origin}}catch{{}}fetch('https://{GC}.goatcounter.com/count?p='+encodeURIComponent(location.pathname)+(r?'&r='+encodeURIComponent(r):'')+'&rnd='+Math.random().toString(36).slice(2),{{mode:'no-cors',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}}).catch(()=>{{}})}})()</script>''' if GC else ''
OBB = dict(re.findall(r"'([^']+)':'(#[0-9a-f]{6})'", re.search(r'const OBB=\{(.*?)\}', open(K / 'index.html', encoding='utf-8').read())[1])) # barvy oborů jako v knihovně
TM = re.search(r'<script>/\* vzhled podle.*?</script>', open(K / 'index.html', encoding='utf-8').read(), re.S)[0]
STYL = re.search(r'href="((?:styl|vzhled)[^"]*\.css)"', open(K / 'index.html', encoding='utf-8').read())[1]
PISMO = re.search(r'<style>(@font-face.*?)</style>', open(K / 'index.html', encoding='utf-8').read(), re.S)[1].replace('url(pisma/', 'url(/pisma/')
def stranka(l, titul, popis, cesta, telo, obr='/og.jpg', druha=None, ld=None, typ='article'):
    return f'''<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(titul)}</title><meta name="description" content="{e(kratky(popis))}"><link rel="canonical" href="{WEB}{cesta}">
{''.join(f'<link rel="alternate" hreflang="{h}" href="{WEB}{a}">' for h, a in (druha or []))}
<meta property="og:site_name" content="Jaktože…?"><meta property="og:type" content="{typ}"><meta property="og:url" content="{WEB}{cesta}"><meta property="og:title" content="{e(titul)}"><meta property="og:description" content="{e(kratky(popis))}"><meta property="og:image" content="{WEB}{obr}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/ikona-180.png" type="image/png"><link rel="apple-touch-icon" href="/ikona-180.png"><meta name="theme-color" content="#fdfdfb">
{f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>' if ld else ''}
<style>{PISMO}</style>{TM}<link rel="stylesheet" href="/{STYL}"></head><body class="ctu">
<header class="hl"><a class="zn" href="/" aria-label="Jaktože…?"><i>jak</i><i>to</i><i>že</i><b>…?</b></a><nav><a href="/lekce/{'en/' if l == 'en' else ''}">{T[l]['cely']}</a>{f'<a href="{druha[1 if l == "cs" else 0][1]}" hreflang="{"en" if l == "cs" else "cs"}">{T[l]["jiny"]}</a>' if druha else ''}</nav>
<details class="smn"><summary aria-label="Menu"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg></summary><div><a href="/">{T[l]['dnl']}</a><a href="/#temata">{T[l]['cely']}</a><a href="/#postup">{T[l]['vysl']}</a>{f'<a href="{druha[1 if l == "cs" else 0][1]}">{T[l]["jiny"]}</a>' if druha else ''}<a href="/#o">{T[l]['oweb']}</a></div></details></header>
{telo}{POCET}
</body></html>
'''
def zapis(p, x):
    p.parent.mkdir(parents=True, exist_ok=True)
    if not p.exists() or p.read_text(encoding='utf-8') != x: p.write_text(x, encoding='utf-8'); print('nové', p.relative_to(K))
VSE = json.load(open(K / 'tyden.json', encoding='utf-8')); VEN = [w for w in VSE if w['datum'] <= DNES and not w.get('vypnuto')]
VEN.sort(key=lambda w: w['datum'], reverse=True)
def karta(w, l): return f'''<a class="karta" href="{adresa(w['id'], l)}" style="--ob:{OBB.get(w['obor']['cs'], '#d6e9fb')}"><span class="ob"><img src="/lekce/{w['id']}/obal.jpg" alt="" loading="lazy" width="600" height="600"></span><span class="ka"><small class="obr2">{e(', '.join(o[l] for o in [w['obor'], *w.get('stitky', [])]))}</small><span class="na">{e(w['titul'][l])}</span><span class="uv">{e(w.get('uvod', {}).get(l, ''))}</span><small class="dt">{den(w['datum'], l)}</small></span></a>'''
for w in VSE: # co ještě nevyšlo nebo je vypnuté, stránku nemá
    if w not in VEN:
        for p in (K / f"lekce/{w['id']}/index.html", K / f"lekce/{w['id']}/en/index.html"):
            if p.exists(): p.unlink(); print('smazáno', p.relative_to(K))
for w in VEN:
    id = w['id']; L = json.load(open(K / f'lekce/{id}/lekce.json', encoding='utf-8')); D = K / f'lekce/{id}'
    druha = [('cs', adresa(id, 'cs')), ('en', adresa(id, 'en')), ('x-default', adresa(id, 'cs'))]; Z = list(dict.fromkeys(f['zdroj'] for f in L['fakta'] if f['zdroj'].startswith('https://')))
    for l in ('cs', 'en'):
        t = T[l]; P = lambda X: ''.join(f'<p>{e(x[l])}</p>' for x in X)
        # popisky v obrázcích jsou česky, proto mají obrázky jen české stránky
        kroky = ''.join(f'''<figure>{f'<img src="/lekce/{id}/krok-{n}.webp" alt="{e(k["popis"][l])}" width="900" height="620" loading="lazy">' if l == 'cs' and (D / f'krok-{n}.webp').exists() else ''}<figcaption>{e(k['popis'][l])}</figcaption></figure>''' for n, k in enumerate(L['nakres']['kroky'], 1))
        og = f'/lekce/{id}/og.jpg' if l == 'cs' and (D / 'og.jpg').exists() else f'/lekce/{id}/obal.jpg'
        cta = f'''<p class="jdi"><a class="a" href="/#{id}">{t['cta']}</a></p>'''
        telo = f'''<main class="in clanek"><p class="mute">{e((lambda x: x[0].upper() + x[1:])(', '.join(o[l] for o in [L['obor'], *L.get('stitky', [])])))}, {den(w['datum'], l)}</p><h1>{e(L['titul'][l])}</h1><p class="uvod">{e(L['uvod'][l])}</p>{cta}
<h2>{e(L['zahada']['otazka'][l])}</h2><p>{e(L['zahada']['odpoved'][l])}</p>
<h2>{t['krok']}</h2><div class="kroky2">{kroky}</div>
{''.join(f"<h2>{e(o['h'][l])}</h2>{P(o['p'])}" for o in L['text'] + [L['priklad']])}
<h2>{t['pohled']}</h2>{'<h3>' + e(L['pohledH'][l]) + '</h3>' if L.get('pohledH') else ''}{P(L.get('pohled', []))}{cta}
<h2>{t['zdroje']}</h2><p class="mute">{t['ai']}</p><ul class="zdr2">{''.join(f'<li><a href="{e(z)}" rel="noopener">{e(re.sub(r"^https://(www.)?", "", z).rstrip("/")[:90])}</a></li>' for z in Z)}</ul>
{f'<h2>{t["vic"]}</h2><div class="karty">{"".join(karta(x, l) for x in [x for x in VEN if x["id"] != id][:4])}</div>' if len(VEN) > 1 else ''}<p class="mute lic">{t['lic']}{f' <a href="/#o">{"Napiš nám" if l == "cs" else "Write to us"}</a>' if MAIL else ''}</p></main>'''
        ld = {'@context': 'https://schema.org', '@type': ['Article', 'LearningResource'], 'headline': L['titul'][l], 'description': L['uvod'][l], 'image': [WEB + og] + [f'{WEB}/lekce/{id}/krok-{n}.webp' for n in range(1, len(L['nakres']['kroky']) + 1) if l == 'cs' and (D / f'krok-{n}.webp').exists()], 'datePublished': w['datum'], 'inLanguage': l, 'isAccessibleForFree': True, 'license': 'https://jaktoze.cz/#o', 'about': L['obor'][l], 'mainEntityOfPage': WEB + adresa(id, l), 'author': {'@type': 'Organization', 'name': 'Jaktože…?', 'url': WEB}, 'publisher': {'@type': 'Organization', 'name': 'Jaktože…?', 'url': WEB, 'logo': {'@type': 'ImageObject', 'url': WEB + '/ikona-512.png'}}}
        zapis(D / ('en/index.html' if l == 'en' else 'index.html'), stranka(l, f"{L['titul'][l]} | Jaktože…?", f"{L['zahada']['otazka'][l]} {L['uvod'][l]}", adresa(id, l), telo, og, druha, ld))
for l in ('cs', 'en'):
    t = T[l]; druha = [('cs', '/lekce/'), ('en', '/lekce/en/'), ('x-default', '/lekce/')]
    zapis(K / ('lekce/en/index.html' if l == 'en' else 'lekce/index.html'), stranka(l, f"{t['vse']} | Jaktože…?", t['popis'], druha[0 if l == 'cs' else 1][1], f'''<main id="temata"><div class="in"><div class="kh"><h1>{t['vse']}</h1><p class="mute">{t['popis']}</p></div><div class="karty">{''.join(karta(w, l) for w in VEN)}</div></div></main>''', druha=druha, typ='website'))
nej = VEN[0]['datum'] if VEN else DNES
U = [('/', nej), ('/lekce/', nej), ('/lekce/en/', nej)] + [(adresa(w['id'], l), w['datum']) for w in VEN for l in ('cs', 'en')]
zapis(K / 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{WEB}{a}</loc><lastmod>{d}</lastmod></url>\n' for a, d in U) + '</urlset>\n')
zapis(K / 'robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {WEB}/sitemap.xml\n')
zapis(K / '404.html', stranka('cs', 'Stránka tu není | Jaktože…?', 'Tahle stránka neexistuje.', '/404.html', '<main class="in clanek"><h1>Tady nic není</h1><p class="uvod">Možná lekce ještě nevyšla, nebo je v adrese překlep.</p><p class="jdi"><a class="a" href="/">Dnešní lekce</a></p></main>', typ='website').replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"'))
# náhled odkazu https://jaktoze.cz ve zprávách: obrázek a název lekce, která je právě nahoře
if VEN:
    w = VEN[0]; i = (K / 'index.html').read_text(encoding='utf-8'); n = i
    for jm, h in (('title', f"Jaktože…? {w['titul']['cs']}"), ('description', kratky(w['uvod']['cs'])), ('image', f"{WEB}/lekce/{w['id']}/og.jpg" if (K / f"lekce/{w['id']}/og.jpg").exists() else f'{WEB}/og.jpg')):
        n = re.sub(rf'(<meta property="og:{jm}" content=")[^"]*', lambda m, h=h: m[1] + e(h), n, count=1)
    if n != i: (K / 'index.html').write_text(n, encoding='utf-8'); print('náhled hlavní stránky:', w['id'])
import sys; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import hledani; hledani.main() # hledání v celých textech
