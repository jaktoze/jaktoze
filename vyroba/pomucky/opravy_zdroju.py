"""Opravy po první kontrole odkazů a citací (31. 12. 2026): přestěhované stránky, přesnější věty, chybějící citace. Spustit po skriptech lekcí."""
import json
V = 'https://www.vasamuseet.se/en/explore/history-of-the-ship-vasa/'
UWA = 'https://www.uwa.edu.au/news/Article/2023/June/Why-is-the-sky-dark-at-night-The-200-year-history-of-a-question-that-transformed-our-understanding-of-th'
BAB = 'https://www3.eng.cam.ac.uk/outreach/Project-resources/Wind-turbine/howwingswork.pdf'; DOI = 'https://iopscience.iop.org/article/10.1088/0031-9120/38/6/001'
ISO = 'https://www.iso.org/news/ref2215.html'; SEA = 'https://sea.museum/2018/04/18/setting-the-standard'
A = {'https://www.vasamuseet.se/en/vasa-history/disaster': V + 'the-accident', 'https://www.vasamuseet.se/en/vasa-history/inquest': V + 'the-inquest', 'https://www.vasamuseet.se/en/vasa-history/machine-of-war': V + 'the-war-machine', 'https://www.vasamuseet.se/en/vasa-history/salvage': V + 'the-raising',
 UWA: UWA + 'e-Universe', BAB: DOI, 'https://courses.ems.psu.edu/geog862/node/1820': 'https://www.e-education.psu.edu/geog862/node/1820'}
PRYC = {'https://www.vasamuseet.se/besok/audioguide/audioguide-english/textversion/3.-the-shipwreck', 'https://www.vasamuseet.se/globalassets/vasamuseet/dokument/skola/2026/t_teachers-guide-to-the-vasa-museum.pdf', 'https://www-mdp.eng.cam.ac.uk/web/library/enginfo/aerothermal_dvd_only/aero/fprops/statics/node24.html', 'https://corpora.tika.apache.org/base/docs/govdocs1/218/218352.html', 'https://cales.arizona.edu/~lmilich/dry.html', 'https://atmos.uw.edu/~salathe/papers/subtropwv/subtropwv.html'}
DTE = 'https://www.downtoearth.org.in/coverage/americas-frozen-aid-1766'; MD = 'https://www.mdpi.com/2073-4441/11/10/2068/htm'
F = {'led-do-indie': [('Cesta měřila asi 25 000 km', 'prepared it for the long 25,000-km journey', DTE), ('Obchod vzrostl ze 100 tun v roce 1833 na skoro 3 000 v roce 1847', 'the trade increased to almost 3,000 tonnes in 1847', DTE), ('Stroje na led se ve světě objevily v roce 1862', 'the world was introduced to ice-making machines', DTE), ('První indická továrna na led: Bengal Ice Company, 1878', "with the formation of the Bengal Ice Company, India's first ice factory", DTE), ('Ledárna v Madrásu z roku 1841 je dnes muzeum', 'The Madras ice house, built in 1841', DTE), ('Jiný zdroj uvádí jiné ceny, ale americký led byl i podle něj levnější', 'Massachusetts ice was cheaper than the Chinsurah slush', DTE)],
 'casiquiare': [('Průtok na začátku 720 m³/s', 'the one at the entrance to the Casiquiare (720', MD), ('Voda je na konci kyselejší, pH 4,2', 'more acidic (pH = 4.20)', MD), ('Humboldtova mapa z roku 1812', 'Map presented by Humboldt in 1812 showing the course of the Casiquiare', MD), ('Grohmann a kol. to přičítají pohybům zemské kůry', 'formation of Casiquiare canal by tectonic controls', MD)],
 'dira-v-oceanu': [('Rozdíl geoidu od hladkého modelu je plus 85 až minus 106 metrů', 'The geoid height ranges from +85 m', 'https://svs.gsfc.nasa.gov/5660')],
 'bez-bank': [('Od května do listopadu 1970, dopady byly malé (nezávislý zdroj)', 'May 1 – November 17, 1970', 'https://en.wikipedia.org/wiki/Irish_bank_strikes_(1966%E2%80%931976)'), ('Odhad 10 milionů šeků za 3 miliardy liber (jiný zdroj)', '10 million checks and IOUs worth 3 billion Irish pounds', 'https://vinepair.com/articles/1970s-irish-pubs-bank-replacement/')]}
STARE = {'led-do-indie': ('Cesta měřila asi 25 000 km a', 'Obchod vzrostl ze 100 tun v roce 1833 na skoro 3 000 tun'), 'casiquiare': ('Průtok 720 m³/s na', 'Voda se mění ze světlé', 'Humboldtova mapa toku', 'Grohmann a kol. přičítají'), 'dira-v-oceanu': ('Rozdíl geoidu od hladkého modelu',)}
T = {'led-do-indie': [
 ('Byla to ale spíš ledová kaše a stála 4 pence za libru (asi půl kila). Pevné kvádry z Ameriky stály jen jeden a půl penny.', 'Byla to ale spíš ledová kaše. Podle jednoho zdroje stála 4 pence za libru (asi půl kila) a pevné kvádry z Ameriky jen jeden a půl. Jiný zdroj píše jiné ceny, i podle něj ale vyšel americký led levněji.'),
 ('They started work in Calcutta in 1862, and in 1878 a whole factory opened there.', 'They appeared in 1862, and in 1878 the first ice factory in India was founded.'),
 ('Stroje na výrobu ledu dorazily do Kalkaty až v roce 1862.', 'Stroje na výrobu ledu se objevily až v roce 1862.'), ('Ice-making machines reached Calcutta only in 1862.', 'Ice-making machines appeared only in 1862.'),
 ('Cena ledu v Kalkatě za libru (asi půl kila)', 'Cena ledu v Kalkatě za libru, podle American Heritage'), ('Price of ice in Calcutta per pound (about half a kilo)', 'Price of ice in Calcutta per pound, according to American Heritage'), ('V Kalkatě začaly pracovat v roce 1862 a v roce 1878 tam vznikla celá továrna.', 'Objevily se v roce 1862 a v roce 1878 vznikla první továrna na led v Indii.')],
 'pouste': [('Nahoře ztrácí teplo a pak pomalu klesá. Než se dostane asi na polovinu té výšky, trvá to osm dní.', 'Nahoře ztrácí teplo a pak pomalu klesá.'), ('Up there it loses heat and then slowly sinks. It takes about eight days to come down to roughly half that height.', 'Up there it loses heat and then slowly sinks.')]}
def main():
    for w in json.load(open('tyden.json')):
        i = w['id']; c = f'lekce/{i}/lekce.json'; s = open(c).read(); L = json.loads(s); D = L['dal']
        L['fakta'] = [f for f in L['fakta'] if f['zdroj'] not in PRYC and not (f['zdroj'] == SEA and '33 stop' not in f['tvrzeni']) and not (not f.get('citace') and f['tvrzeni'].startswith(STARE.get(i, ('\0',))))]
        for f in L['fakta']:
            if f['zdroj'].endswith('8.-the-inquiry'): f.update(zdroj=V + 'vasas-timeline', citace='He has thirty men run back and forth across the deck', tvrzeni='zkoušku zastavil viceadmirál (časová osa muzea)')
            if f['zdroj'] == SEA: f.update(zdroj=ISO, citace='McLean’s initial containers were 33 ft')
            f['zdroj'] = A.get(f['zdroj'], f['zdroj'])
        for t, q, u in F.get(i, []):
            if not any(f.get('citace') == q for f in L['fakta']): L['fakta'].append(dict(tvrzeni=t, zdroj=u, citace=q))
        for h in L['hloubka']:
            z = h.get('zdroj')
            if z: h['zdroj'] = [ISO if u == SEA else A.get(u, u) for u in ([z] if isinstance(z, str) else z) if u not in PRYC] or None
        for x in D['cteni']:
            if x['url'] == SEA: x.update(url=ISO, nazev='Boxing clever: How standardization built a global economy (ISO)')
            if x['url'] == BAB: x.update(url='https://www.cam.ac.uk/research/news/how-wings-really-work', nazev='How wings really work (University of Cambridge)')
            if 'otik.uk.zcu.cz' in x['url']: x.update(url='https://invenio.nusl.cz/record/333100?ln=en', nazev='Nestandardní sady hracích kostek, bakalářská práce (Univerzita Karlova)')
            x['url'] = A.get(x['url'], x['url'])
        s = json.dumps(L, ensure_ascii=False, indent=1)
        for a, b in T.get(i, []): s = s.replace(a, b)
        open(c, 'w').write(s)
if __name__ == '__main__': main(); print('zdroje opraveny')
