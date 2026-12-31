"""Verze souborů: python3 vyroba/verze.py (v kořeni webu, po každé změně .js nebo .css)
Každý skript a styl dostane kopii s otiskem obsahu v názvu (platno-1a2b3c4d.js) a index.html ukazuje na ni.
Název se změní s každou změnou, takže telefon ani GitHub nikdy nepodstrčí starou verzi. Nechávají se tři poslední kopie."""
import hashlib, json, os, pathlib, re, shutil, time
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
def kopie(f, jako=None):
    jm, pr = (jako or f).rsplit('.', 1); n = f'{jm}-{hashlib.sha1((K / f).read_bytes()).hexdigest()[:8]}.{pr}'
    if not (K / n).exists(): shutil.copyfile(K / f, K / n)
    P = K / 'verze.json'; V = json.loads(P.read_text()) if P.exists() else {}; L = [x for x in V.get(jako or f, []) if x != n] + [n]
    for x in L[:-3]: (K / x).unlink(missing_ok=True)
    V[jako or f] = L[-3:]; P.write_text(json.dumps(V, indent=0)); return n
OT = re.compile(r'-[0-9a-f]{8}\.js$'); MOD = sorted(f.name for f in K.glob('*.js') if not OT.search(f.name) and not re.match(r'(sw\.|d3-|fontkit|pdf-lib|pptxgen|three\.)', f.name))
import runpy; runpy.run_path(str(pathlib.Path(__file__).resolve().parent / 'tmavy.py')) # tmavý vzhled se počítá ze světlého
(K / '_styl.css').write_text((K / 'vzhled.css').read_text(encoding='utf-8') + (K / 'tmavy.css').read_text(encoding='utf-8'), encoding='utf-8')
M = {f: kopie(f) for f in MOD}; CSS = kopie('_styl.css', 'styl.css'); (K / '_styl.css').unlink()
s = (K / 'index.html').read_text(encoding='utf-8')
s = re.sub(r'<script type="importmap">.*?</script>\n?', '', s, flags=re.S)
mapa = '<script type="importmap">' + json.dumps({'imports': {f'./{f}': f'./{n}' for f, n in M.items()}}, separators=(',', ':')) + '</script>\n'
s = re.sub(r'(<link rel="preload" href="tyden\.json")', lambda m: mapa + m[1], s, count=1)
s = re.sub(r'(<link rel="modulepreload" href=")(\w+)(?:-[0-9a-f]{8})?\.js"', lambda m: f'{m[1]}{M[m[2] + ".js"]}"', s)
s = s.replace('<link rel="stylesheet" href="tmavy.css">', ''); s = re.sub(r'<link rel="stylesheet" href="(?:vzhled|styl)[^"]*\.css">', f'<link rel="stylesheet" href="{CSS}">', s)
assert 'importmap' in s and CSS in s
ZN = hashlib.sha1(re.sub(r"const VERZE='[^']*'|<meta property=\"og:[^>]*>", '', s).encode()).hexdigest()[:10]; s, kolik = re.subn(r"const VERZE='[^']*'", f"const VERZE='{ZN}'", s); assert kolik == 1
(K / 'index.html').write_text(s, encoding='utf-8'); (K / 'web.json').write_text(json.dumps({'v': ZN})) # otevřený web podle něj pozná novou verzi
w = (K / 'sw.js').read_text(encoding='utf-8'); (K / 'sw.js').write_text(re.sub(r"const V = 'jaktoze-[^']*'", f"const V = 'jaktoze-{time.strftime('%y%m%d%H%M')}'", w), encoding='utf-8')
print('verze', CSS, len(MOD), 'skriptů')
