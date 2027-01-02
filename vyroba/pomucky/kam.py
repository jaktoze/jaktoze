"""Kam v článku patří která část „Podrobněji“, když si ji čtenář zapne. k0 až k5 = za krok nákresu, t0, t1… = za oddíl textu, p = za příklad, j = za Jiný pohled.
Pořadí odpovídá seznamu hloubka. Spusť po skriptu lekce i po nacrty.py: python3 vyroba/pomucky/kam.py"""
import json, os
N = dict(l.split(': ') for l in '''priliv: k2 t0 k5 t1 p t1 j
slepa-skvrna: t0 k3 j k5 t1 k2 p
vasa: k2 k5 k3 t1 t0
pouste: k2 k3 t2 j k5 j
kontejner: k3 k1 t1 t2 j j
tma: k1 t1 k4 k5 p t0 j
vredy: k2 t2 k5 t3 p j
letadlo: k3 k2 t0 k4 k5 k1 t1
vterinovka: t0 k5 k2 k4 t1 j
hackeri: k3 t1 t0 k5 p j
dira-v-oceanu: k2 k4 t3 t2 j j
bez-bank: k4 k5 t1 t2 p j
slunce-kompost: k0 k3 k1 k4 k5 p j
n-paprsky: p k5 k4 k1 t3 j
tkanicky: k3 p t0 j
bunky-v-mame: t1 k1 t2 p k5 j
led-do-indie: p k2 k3 t2 k4
casiquiare: t2 k3 t1 t2 k4 j
ledviny: k0 t0 k2 k5 k5 t2 j
kostky: k1 k3 t2 t1 k5 j
spenat: k2 t0 j t1 k4 j
trubka: k4 t1 p k1 t0 j
slepozrak: k5 k4 k2 t0 j j
hulky: k1 k2 j k4 k0 t0 k5
agloe: k2 k3 k4 t1 p j
dny: k3 k4 k4 k5 k2
vek: k2 k5 k1 k0
zima: k0 k3 k0 k0 k5
nyos: k2 k5 t0 k3
krysy: k1 k1 k5 k4
karty: k2 k3 k4 k5
stopa: k2 k4 t2 k5
vznaseni: k0 j k2 k3 k5'''.split('\n'))
if __name__ == '__main__':
    for id, x in N.items():
        c = f'lekce/{id}/lekce.json'
        if not os.path.exists(c): continue
        L = json.load(open(c)); x = x.split(); assert len(x) == len(L['hloubka']), (id, len(x), len(L['hloubka']))
        for o, m in zip(L['hloubka'], x): o['kam'] = m; assert m[0] != 't' or int(m[1:]) < len(L['text']), id
        open(c, 'w').write(json.dumps(L, ensure_ascii=False, indent=1))
