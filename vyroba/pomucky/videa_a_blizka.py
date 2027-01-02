"""Česká videa pro českou verzi a blízké lekce z našeho webu. V = id: [(název, kanál, adresa, délka)], B = id: blízké lekce od nejbližší."""
import json
YT = 'https://www.youtube.com/watch?v='; CT = 'https://edu.ceskatelevize.cz/video/'
V = {
'priliv': [('Kosmix: Příliv a odliv', 'ČT edu', CT + '12692-kosmix-priliv-a-odliv'), ('Jak funguje Příliv a Odliv?', 'Farky', YT + 'LtDi3gVUf3w')],
'slepa-skvrna': [('Zrak (i s pokusem na slepou skvrnu)', 'ČT edu', CT + '3151-zrak'), ('ZRAK - Anatomie oka', 'Učím se s Týnuš', YT + '_NoahJke1LI')],
'vasa': [('Švédsko: vrak válečné lodi Vasa', 'Česká televize, Objektiv', 'https://www.ceskatelevize.cz/porady/1096911352-objektiv/205411030401211/cast/96335/')],
'zima': [('Paxi: Střídání dne a noci a ročních období', 'European Space Agency, ESA', YT + 'ioCO2Pl7Xt0')],
 'pouste': [('Jak Vznikají Pouště?', 'WebMaxi CZ', YT + 'C9_C8sE978E')],
'kontejner': [('Jak Funguje Přístav? Kontejnerový Terminál, Lodě, Jeřáby', 'WebMaxi CZ', YT + 'XZN5REpH3Os'), ('Kolik kontejnerů uveze jedna kontejnerová loď?', 'Almost Fiction CZ', YT + 'B1Ffp_GG1WU')],
'vredy': [('Byl jednou jeden život: Trávení', 'ČT edu', CT + '17828-byl-jednou-jeden-zivot-traveni')],
'letadlo': [('Jak fungují křídla letadel? Jak opravdu vzniká vztlak?', 'Almost Fiction CZ', YT + '6Lw0OsTmhL8'), ('Rosa & Dara: Jak létá letadlo?', 'Rosa & Dara', YT + 'ZMcnKa1G2QA')],
'vterinovka': [('Jak mozek zpracovává zrakové podněty', 'Akademie věd České republiky', YT + 'qlq7aRdfpck')],
'hackeri': [('Celé dny koukali na kopec… a zbohatli', 'Tak nějak česky', YT + 'p-QsyPi5NZg')],
'dira-v-oceanu': [('Tvar a rozměry Země', 'Olga Gardašová', YT + 'YzUqgGulWCA')],
'bez-bank': [('Jak vznikají peníze v ekonomice', 'Česká národní banka', YT + 'S-dqaxSTZKQ'), ('Svět peněz a ekonomiky: Vznik a zánik bezhotovostních peněz', 'Česká národní banka', YT + 'eLIis7dJGVI')],
'slunce-kompost': [('Slunce a děje v něm', 'ČT edu', CT + '1432-slunce-a-deje-v-nem'), ('Proč Hvězdy svítí? Jaderná fúze', 'WebMaxi CZ', YT + 'ZRWKzHx-wIg')],
'tkanicky': [('Jak zavázat tkaničky, které se nerozvážou', 'StyleMate', YT + 'VL0rxRRFubg')],
'bunky-v-mame': [('Vývoj plodu týden po týdnu', 'Babyweb CZ/SK', YT + 'FGeAscdP_u8')],
'led-do-indie': [('Co naše babičky uměly a na co my jsme zapomněli: Led', 'Česká televize', 'https://www.ceskatelevize.cz/ivysilani/12059685760-co-nase-babicky-umely-a-na-co-my-jsme-zapomneli/219562220460011-led')],
'dny': [('Přestupný den', 'CoJeCo.cz', YT + '8hmvGFbc-l4')],
'agloe': [('PAPÍROVÁ MĚSTA - Ochrana proti kopírování map.', 'Farky', YT + '949k1Q16pdM')],
'casiquiare': [('Štětcem a mačetou: výprava za spojením Orinoka a Amazonky', 'Česká televize', 'https://www.ceskatelevize.cz/ivysilani/10169743020-stetcem-a-macetou/20856226877')],
'ledviny': [('Párová výměna ledvin', 'Česká televize, 90’ ČT24', 'https://www.ceskatelevize.cz/porady/11412378947-90-ct24/219411058131218/cast/740073/')],
'vznaseni': [('Proč letadlo může letět', 'Česká televize, ČT edu', 'https://edu.ceskatelevize.cz/video/7571-proc-letadlo-muze-letet')],
'kostky': [('Pravděpodobnost nezávislých jevů: hod kostkou', 'KhanAcademyCzech', YT + 'JmOpJ8J9hd8')],
}
B = dict(l.split(': ') for l in '''priliv: dira-v-oceanu tma
slepa-skvrna: vterinovka slepozrak n-paprsky
vasa: led-do-indie kontejner hulky
pouste: dira-v-oceanu led-do-indie
kontejner: led-do-indie vasa
tma: slunce-kompost n-paprsky
vredy: bunky-v-mame spenat n-paprsky
letadlo: tkanicky vasa trubka
vterinovka: dny slepa-skvrna slepozrak n-paprsky
hackeri: bez-bank kontejner
dira-v-oceanu: nyos agloe zima
bez-bank: ledviny krysy hackeri
slunce-kompost: zima tma led-do-indie
n-paprsky: spenat slepa-skvrna vterinovka vredy
tkanicky: vznaseni vterinovka
bunky-v-mame: vredy ledviny
led-do-indie: kontejner vasa
casiquiare: pouste dira-v-oceanu
ledviny: bez-bank bunky-v-mame
kostky: karty ledviny
spenat: agloe n-paprsky vredy
trubka: vznaseni n-paprsky
slepozrak: slepa-skvrna vterinovka
hulky: bez-bank vasa
agloe: spenat n-paprsky
dny: vterinovka vek bez-bank
vek: dny kostky
zima: slunce-kompost dny vek
nyos: dira-v-oceanu zima led-do-indie
krysy: ledviny bez-bank spenat
karty: kostky vek
stopa: spenat hackeri krysy
vznaseni: trubka tkanicky zima'''.split('\n'))
if __name__ == '__main__':
    W = [w['id'] for w in json.load(open('tyden.json'))]
    for id in W:
        c = f'lekce/{id}/lekce.json'; L = json.load(open(c)); D = L['dal']
        if id in V: D['videa'] = [v for v in D['videa'] if v['jazyk'] != 'cs'] + [dict(nazev=n, url=u, jazyk='cs', kanal=k, delka='') for n, k, u in V[id]]
        for v in D['videa']:
            if 'yknLUNgMqOI' in v['url']: v['nazev'] = 'Ombord på Vasa - avsnitt 1'
        D['blizke'] = [b for b in B.get(id, '').split() if b in W]
        open(c, 'w').write(json.dumps(L, ensure_ascii=False, indent=1))
