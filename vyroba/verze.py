"""Verze souborů: python3 vyroba/verze.py (v kořeni webu, po každé změně .js nebo .css)
Ke každému skriptu a stylu dá do index.html otisk obsahu, aby telefon nikdy nemíchal starý vzhled s novým obsahem."""
import hashlib, json, os, pathlib, re, shutil, time
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
o = lambda f: hashlib.sha1((K / f).read_bytes()).hexdigest()[:8]
shutil.copy(K / 'vzhled.css', K / 'styl.css') # web používá styl.css, vzhled.css zůstává pro skripty
MOD = sorted(f.name for f in K.glob('*.js') if f.name not in ('sw.js',) and not re.match(r'(d3-|fontkit|pdf-lib|pptxgen)', f.name))
s = (K / 'index.html').read_text(encoding='utf-8')
s = re.sub(r'<script type="importmap">.*?</script>\n?', '', s, flags=re.S)
mapa = '<script type="importmap">' + json.dumps({'imports': {f'./{f}': f'./{f}?v={o(f)}' for f in MOD}}, separators=(',', ':')) + '</script>\n'
s = re.sub(r'(<link rel="preload" href="tyden\.json")', lambda m: mapa + m[1], s, count=1)
s = re.sub(r'(<link rel="modulepreload" href=")([\w.]+\.js)(\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={o(m[2])}"', s)
s = re.sub(r'<link rel="stylesheet" href="(vzhled|styl)\.css(\?v=\w+)?">', f'<link rel="stylesheet" href="styl.css?v={o("styl.css")}">', s)
assert 'importmap' in s and 'styl.css?v=' in s
(K / 'index.html').write_text(s, encoding='utf-8')
w = (K / 'sw.js').read_text(encoding='utf-8'); (K / 'sw.js').write_text(re.sub(r"const V = 'jaktoze-[^']*'", f"const V = 'jaktoze-{time.strftime('%y%m%d%H%M')}'", w), encoding='utf-8')
print('verze', o('styl.css'), len(MOD), 'skriptů')
