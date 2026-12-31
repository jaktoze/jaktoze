"""Seznam základů slov pro hledání v knihovně: hledani-cs.json a hledani-en.json. Spouští ho stranky.py. Pravidlo pro koncovky (KON) musí být stejné jako v index.html."""
import json, os, pathlib, re, unicodedata
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
KON = re.compile(r'(ovani|ovat|nich|nimi|ami|emi|imi|eni|ani|ach|ech|ich|ych|ymi|eho|emu|ou|em|um|im|ym|at|it|et|ing|ed|es|[aeiouys])$')
def bez(x): return re.sub('[\u0300-\u036f]', '', unicodedata.normalize('NFD', x)).lower()
def zakl(x):
    m = KON.search(x)
    if m and len(x) - len(m[0]) >= 4: x = x[:-len(m[0])]
    elif len(x) == 4 and x[-1] in 'aeiouy': x = x[:3]
    return x[:9]
def texty(o, l):
    if isinstance(o, dict):
        if isinstance(o.get(l), str) and {'cs', 'en'} <= set(o): yield o[l]; return
        for k, v in o.items():
            if k not in ('fakta', 'dal', 'kresba', 'badej', 'otazky', 'barvy', 'zdroj'): yield from texty(v, l)
    elif isinstance(o, list):
        for v in o: yield from texty(v, l)
def main():
    W = json.loads((K / 'tyden.json').read_text(encoding='utf-8'))
    for l in ('cs', 'en'):
        V = {}
        for w in W:
            p = K / 'lekce' / w['id'] / 'lekce.json'
            if p.exists(): V[w['id']] = ' ' + ' '.join(sorted({zakl(x) for x in re.findall('[a-z0-9]+', bez(' '.join(texty(json.loads(p.read_text(encoding='utf-8')), l)))) if len(x) > 2})) + ' '
        (K / f'hledani-{l}.json').write_text(json.dumps(V, separators=(',', ':')), encoding='utf-8')
if __name__ == '__main__': main(); print('hledání hotovo')
