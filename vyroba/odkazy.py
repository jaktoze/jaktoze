"""Hlídač odkazů a citací. Běží každý týden na GitHubu (.github/workflows/odkazy.yml), zdarma a bez AI.
Zkusí každý odkaz na video, článek a zdroj a podívá se, jestli je věta z „citace“ ve zdroji opravdu napsaná.
Výsledek je v odkazy.json: nejde = stránka neexistuje, blok = stránka roboty nepouští (zkontrolovat ručně), citace = věty, které se ve zdroji nenašly."""
import concurrent.futures as cf, datetime, html, json, os, pathlib, re, subprocess, sys, tempfile, time, unicodedata, urllib.error, urllib.parse, urllib.request
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent); V = K / 'odkazy.json'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; jaktoze.cz kontrola odkazu; +https://jaktoze.cz)', 'Accept': '*/*', 'Accept-Language': 'cs,en;q=0.8'}
def norm(x): return re.sub(r'[^a-z0-9]+', '', unicodedata.normalize('NFKD', html.unescape(x)).encode('ascii', 'ignore').decode().lower())
def stahni(u, t=40):
    q = urllib.request.Request(urllib.parse.quote(u, safe=":/?#[]@!$&'()*+,;=%~"), headers=UA)
    with urllib.request.urlopen(q, timeout=t) as r: return r.status, r.headers.get('content-type', ''), r.read(40_000_000)
def text(b, typ, u):
    if b[:5] == b'%PDF-':
        with tempfile.NamedTemporaryFile(suffix='.pdf') as f:
            f.write(b); f.flush(); return subprocess.run(['pdftotext', '-q', f.name, '-'], capture_output=True, timeout=120).stdout.decode('utf-8', 'ignore')
    m = re.search(rb'charset=["\']?([\w-]+)', b[:3000]) or re.search(rb'charset=([\w-]+)', typ.encode())
    try: s = b.decode(m[1].decode() if m else 'utf-8', 'replace')
    except LookupError: s = b.decode('utf-8', 'replace')
    return re.sub(r'<[^>]+>', ' ', re.sub(r'(?is)<(script|style)\b(?![^>]*json).*?</\1>', ' ', s))
def zkus(u):
    """vrátí (stav, poznámka, text)"""
    z = u; yt = re.search(r'(?:youtube\.com/watch\?v=|youtu\.be/)([\w-]{11})', u); pmc = re.search(r'(?:pmc\.ncbi\.nlm\.nih\.gov|ncbi\.nlm\.nih\.gov/pmc)/articles/PMC(\d+)', u); pm = re.search(r'pubmed\.ncbi\.nlm\.nih\.gov/(\d+)', u)
    if yt: z = 'https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + yt[1], safe='')
    # NCBI má pro stroje vlastní rozhraní, stránku samotnou robotům nedává
    if pmc: z = f'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id={pmc[1]}'
    if pm: z = f'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id={pm[1]}&retmode=text&rettype=abstract'
    p = ''
    for i in range(3):
        try:
            k, typ, b = stahni(z); s = text(b, typ, z)
            if 'ceskatelevize.cz' in u and 'nema prava pro internet' in unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower(): return 'nejde', 'video nejde přehrát', ''
            if pmc and '<body' not in b.decode('utf-8', 'ignore'): return 'ok', 'jen abstrakt', '' # celý text nakladatel strojům nedává
            if 'iopscience.iop.org' in u: return 'ok', 'jen abstrakt', '' # celý článek je jen pro předplatitele
            return 'ok', '', s
        except urllib.error.HTTPError as x:
            p = f'HTTP {x.code}'
            if yt and x.code == 401: return 'ok', 'nejde vložit na web', ''
            if x.code in (404, 410) or yt and x.code == 400: return 'nejde', p, ''
            if x.code not in (429, 500, 502, 503, 504): return 'blok', p, ''
        except Exception as x: p = type(x).__name__ + ' ' + str(getattr(x, 'reason', x))[:80]
        time.sleep(4 + 6 * i)
    return ('nejde' if 'Name or service' in p or 'not known' in p else 'blok'), p, ''
def main(jen=()):
    O = {}
    for w in json.loads((K / 'tyden.json').read_text(encoding='utf-8')):
        i = w['id']
        if jen and i not in jen: continue
        L = json.loads((K / 'lekce' / i / 'lekce.json').read_text(encoding='utf-8'))
        def pridej(u, co, f=None):
            if isinstance(u, str) and u.startswith('http'): o = O.setdefault(u, {'kde': set(), 'f': []}); o['kde'].add(f'{i}: {co}'); f and o['f'].append((i, f))
        for v in L['dal']['videa']: pridej(v['url'], 'video')
        for v in L['dal']['cteni']: pridej(v['url'], 'článek')
        for h in L.get('hloubka', []):
            for u in [h['zdroj']] if isinstance(h.get('zdroj'), str) else h.get('zdroj') or []: pridej(u, 'Podrobněji')
        for f in L['fakta']: pridej(f.get('zdroj'), 'zdroj', f)
    with cf.ThreadPoolExecutor(12) as ex: R = dict(zip(O, ex.map(zkus, O)))
    nejde, blok, cit, nas, neov = [], [], [], 0, 0
    for u, o in O.items():
        st, p, s = R[u]; kde = sorted(o['kde'])
        if st != 'ok': (nejde if st == 'nejde' else blok).append({'url': u, 'proc': p, 'kde': kde})
        N = norm(s) if s else ''
        for i, f in o['f']:
            c = f.get('citace')
            if not c: continue
            if len(N) < 400: neov += 1; continue
            if all(norm(k) in N for k in re.split(r'\.\.\.|…|\[[^\]]*\]', c) if len(norm(k)) > 5): nas += 1
            else: cit.append({'lekce': i, 'tvrzeni': f['tvrzeni'], 'citace': c, 'zdroj': u})
    nejde.sort(key=lambda x: x['url']); blok.sort(key=lambda x: x['url'])
    v = {'datum': datetime.date.today().isoformat(), 'odkazu': len(O), 'nejde': nejde, 'blok': blok, 'citace': {'nalezeno': nas, 'nejde_overit': neov, 'nenalezeno': cit}}
    if not jen: V.write_text(json.dumps(v, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"odkazů {len(O)}, nejde {len(nejde)}, roboty nepouští {len(blok)}; citace: nalezeno {nas}, nenalezeno {len(cit)}, nešlo ověřit {neov}")
    for x in nejde: print('NEJDE', x['url'], x['proc'], x['kde'])
    return v
if __name__ == '__main__': main(sys.argv[1:])
