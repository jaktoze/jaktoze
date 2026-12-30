"""Přepis textů lekce do souvislého příběhu. V souborech pribeh_*.py je N[id] = dict(u=úvod, k=[6 kroků], t=[(číslo původní části, nadpis, [odstavce])], p=[odstavce příkladu], ph, j)
Každý text je dvojice (česky, anglicky). Kresby zůstanou u své části, jen se může změnit pořadí."""
import json, sys
def zapis(N, jen=None):
    for id, x in N.items():
        if jen and id not in jen: continue
        c = f'lekce/{id}/lekce.json'; L = json.load(open(c)); d = lambda t: dict(cs=t[0], en=t[1])
        if 'u' in x: L['uvod'] = d(x['u'])
        K = L['nakres']['kroky']; assert len(x['k']) == len(K), id
        for a, b in zip(K, x['k']): a['popis'] = d(b)
        if 't' in x:
            T = []
            for i, h, p in x['t']: T.append({**puv(L, i), 'h': d(h), 'p': [d(q) for q in p]})
            for o in T: o.pop('_i', None)
            L['text'] = T
        if 'p' in x: L['priklad']['p'] = [d(q) for q in x['p']]
        if 'ph' in x: L['priklad']['h'] = d(x['ph'])
        if 'j' in x: L['pohled'] = [d(q) for q in x['j']]
        open(c, 'w').write(json.dumps(L, ensure_ascii=False, indent=1)); print(id, 'zapsáno')
def puv(L, i):
    """Původní část podle obrázku. Při opakovaném spuštění se bere podle zálohy."""
    import os
    z = f'/tmp/zaloha-{L["id"]}.json'
    if not os.path.exists(z): json.dump(L['text'], open(z, 'w'), ensure_ascii=False)
    return dict(json.load(open(z))[i])
