"""Hlídá, aby Podrobněji neopakovalo článek: python3 vyroba/opakovani.py vypíše části, kde je víc než čtvrtina stejných trojic slov nebo celá stejná čísla se stejným okolím."""
import json, os, pathlib, re, sys; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from hledani import bez, zakl, texty
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
sl = lambda x: [zakl(w) for w in re.findall('[a-z0-9]+', bez(x))]
for w in json.loads((K / 'tyden.json').read_text(encoding='utf-8')):
    if sys.argv[1:] and w['id'] not in sys.argv[1:]: continue
    L = json.loads((K / 'lekce' / w['id'] / 'lekce.json').read_text(encoding='utf-8')); C = {k: v for k, v in L.items() if k in ('uvod', 'nakres', 'text', 'priklad', 'pohled')}
    A = sl(' '.join(x for x in texty(C, 'cs'))); S = set(zip(A, A[1:], A[2:])); Z = set(A)
    for i, o in enumerate(L.get('hloubka', [])):
        for v in re.split(r'(?<=[.?!])\s+(?=[A-ZÁ-Ž„])', ' '.join(p['cs'] for p in o['p'])):
            q = sl(v); T = list(zip(q, q[1:], q[2:])); D = [x for x in q if len(x) > 3]
            if len(D) > 3 and (T and sum(t in S for t in T) / len(T) > .25 or sum(x in Z for x in D) / len(D) > .8): print(w['id'], i, o.get('kam'), '|', v)
