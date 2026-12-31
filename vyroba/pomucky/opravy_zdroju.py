"""Opravy po první kontrole odkazů a citací (31. 12. 2026): přestěhované stránky, přesnější věty, chybějící citace. Spustit po skriptech lekcí."""
import json
V = 'https://www.vasamuseet.se/en/explore/history-of-the-ship-vasa/'
UWA = 'https://www.uwa.edu.au/news/Article/2023/June/Why-is-the-sky-dark-at-night-The-200-year-history-of-a-question-that-transformed-our-understanding-of-th'
BAB = 'https://www3.eng.cam.ac.uk/outreach/Project-resources/Wind-turbine/howwingswork.pdf'; DOI = 'https://iopscience.iop.org/article/10.1088/0031-9120/38/6/001'
ISO = 'https://www.iso.org/news/ref2215.html'; SEA = 'https://sea.museum/2018/04/18/setting-the-standard'
A = {'https://www.vasamuseet.se/en/vasa-history/disaster': V + 'the-accident', 'https://www.vasamuseet.se/en/vasa-history/inquest': V + 'the-inquest', 'https://www.vasamuseet.se/en/vasa-history/machine-of-war': V + 'the-war-machine', 'https://www.vasamuseet.se/en/vasa-history/salvage': V + 'the-raising',
 UWA: UWA + 'e-Universe', BAB: DOI, 'https://courses.ems.psu.edu/geog862/node/1820': 'https://svs.gsfc.nasa.gov/5660', 'https://www.e-education.psu.edu/geog862/node/1820': 'https://svs.gsfc.nasa.gov/5660'}
PRYC = {'https://www.vasamuseet.se/besok/audioguide/audioguide-english/textversion/3.-the-shipwreck', 'https://www.vasamuseet.se/globalassets/vasamuseet/dokument/skola/2026/t_teachers-guide-to-the-vasa-museum.pdf', 'https://www-mdp.eng.cam.ac.uk/web/library/enginfo/aerothermal_dvd_only/aero/fprops/statics/node24.html', 'https://corpora.tika.apache.org/base/docs/govdocs1/218/218352.html', 'https://cales.arizona.edu/~lmilich/dry.html', 'https://atmos.uw.edu/~salathe/papers/subtropwv/subtropwv.html'}
DTE = 'https://www.downtoearth.org.in/coverage/americas-frozen-aid-1766'; MD = 'https://www.mdpi.com/2073-4441/11/10/2068/htm'
NO = 'https://geodesy.noaa.gov/research/geopotential-datums/geopotential-surface.shtml'
F = {'dira-v-oceanu': [('GPS ukazuje výšku nad elipsoidem, ne nad mořem (druhý zdroj)', 'the height above the reference ellipsoid and not the height above true sea level', 'https://unavco.org/education/resources/tutorials-and-handouts/tutorials/geoid-gps-receivers.html')], 'vasa': [('Vasa plula sotva půl hodiny', 'Vasa sailed for barely half an hour', V + 'the-accident'), ('Zahynulo asi třicet lidí', 'around thirty died', V + 'the-accident')], 'led-do-indie': [('Cesta měřila asi 25 000 km', 'prepared it for the long 25,000-km journey', DTE), ('Obchod vzrostl ze 100 tun v roce 1833 na skoro 3 000 v roce 1847', 'the trade increased to almost 3,000 tonnes in 1847', DTE), ('Stroje na led se ve světě objevily v roce 1862', 'the world was introduced to ice-making machines', DTE), ('První indická továrna na led: Bengal Ice Company, 1878', "with the formation of the Bengal Ice Company, India's first ice factory", DTE), ('Ledárna v Madrásu z roku 1841 je dnes muzeum', 'The Madras ice house, built in 1841', DTE), ('Jiný zdroj uvádí jiné ceny, ale americký led byl i podle něj levnější', 'Massachusetts ice was cheaper than the Chinsurah slush', DTE)],
 'casiquiare': [('Průtok na začátku 720 m³/s', 'the one at the entrance to the Casiquiare (720', MD), ('Voda je na konci kyselejší, pH 4,2', 'more acidic (pH = 4.20)', MD), ('Humboldtova mapa z roku 1812', 'Map presented by Humboldt in 1812 showing the course of the Casiquiare', MD), ('Grohmann a kol. to přičítají pohybům zemské kůry', 'formation of Casiquiare canal by tectonic controls', MD)],
 'dira-v-oceanu': [('Rozdíl geoidu od hladkého modelu je plus 85 až minus 106 metrů', 'The geoid height ranges from +85 m', 'https://svs.gsfc.nasa.gov/5660')],
 'bez-bank': [('Od května do listopadu 1970, dopady byly malé (nezávislý zdroj)', 'May 1 – November 17, 1970', 'https://en.wikipedia.org/wiki/Irish_bank_strikes_(1966%E2%80%931976)'), ('Odhad 10 milionů šeků za 3 miliardy liber (jiný zdroj)', '10 million checks and IOUs worth 3 billion Irish pounds', 'https://vinepair.com/articles/1970s-irish-pubs-bank-replacement/')]}
STARE = {'led-do-indie': ('Cesta měřila asi 25 000 km a', 'Obchod vzrostl ze 100 tun v roce 1833 na skoro 3 000 tun'), 'casiquiare': ('Průtok 720 m³/s na', 'Voda se mění ze světlé', 'Humboldtova mapa toku', 'Grohmann a kol. přičítají'), 'dira-v-oceanu': ('Rozdíl geoidu od hladkého modelu',)}
T = {'vasa': [('a to za slabého větru a asi dvacet minut po vyplutí', 'a to za slabého větru a ani ne půl hodiny po vyplutí'), ('in a light wind and about twenty minutes after setting off', 'in a light wind and less than half an hour after setting off'), ('asi 1 300 m, dvacet minut', 'asi 1 300 m'),
 ('The ship that sailed for less than half an hour', 'The ship that sailed under half an hour'),('Loď, která plula dvacet minut', 'Loď, která neplula ani půl hodiny'), ('The ship that sailed for twenty minutes', 'The ship that sailed under half an hour'),
 ('Asi za dvacet minut se převrátila', 'Ani ne za půl hodiny se převrátila'), ('After about twenty minutes she tipped over', 'In less than half an hour she tipped over'),
 ('se po dvaceti minutách potopila', 'se ani ne za půl hodiny potopila'), ('it sank after twenty minutes', 'it sank in less than half an hour'),
 ('Dvacet minut plavby', 'Plavba, která hned skončila'), ('Twenty minutes at sea', 'A voyage that ended at once'),
 ('Měla 64 děl a byla nejsilněji vyzbrojenou lodí na Baltském moři.', 'Měla 64 děl a podle muzea by patřila k nejlépe vyzbrojeným lodím na světě.'), ('with 64 guns. No ship on the Baltic Sea was more heavily armed.', 'with 64 guns. According to the museum she would have been one of the most heavily armed ships in the world.'),
 ('Zahynulo jich 30 až 50.', 'Zahynulo jich asi 30, podle jiných údajů až 50.'), ('Between 30 and 50 of them died.', 'About 30 of them died, by other accounts up to 50.')],
 'dira-v-oceanu': [('Vítr, proudy a teplota k tomu přidají nejvýš metr nebo dva.', 'Vítr, proudy a teplota k tomu přidají obvykle méně než metr.'), ('Wind, currents and temperature add a metre or two at most.', 'Wind, currents and temperature usually add less than a metre.')],
 'led-do-indie': [
 ('Byla to ale spíš ledová kaše a stála 4 pence za libru (asi půl kila). Pevné kvádry z Ameriky stály jen jeden a půl penny.', 'Byla to ale spíš ledová kaše. Podle jednoho zdroje stála 4 pence za libru (asi půl kila) a pevné kvádry z Ameriky jen jeden a půl. Jiný zdroj píše jiné ceny, i podle něj ale vyšel americký led levněji.'),
 ('They started work in Calcutta in 1862, and in 1878 a whole factory opened there.', 'They appeared in 1862, and in 1878 the first ice factory in India was founded.'),
 ('Stroje na výrobu ledu dorazily do Kalkaty až v roce 1862.', 'Stroje na výrobu ledu se objevily až v roce 1862.'), ('Ice-making machines reached Calcutta only in 1862.', 'Ice-making machines appeared only in 1862.'),
 ('Cena ledu v Kalkatě za libru (asi půl kila)', 'Cena ledu v Kalkatě za libru, podle American Heritage'), ('Price of ice in Calcutta per pound (about half a kilo)', 'Price of ice in Calcutta per pound, according to American Heritage'), ('V Kalkatě začaly pracovat v roce 1862 a v roce 1878 tam vznikla celá továrna.', 'Objevily se v roce 1862 a v roce 1878 vznikla první továrna na led v Indii.')],
 'pouste': [('Nahoře ztrácí teplo a pak pomalu klesá. Než se dostane asi na polovinu té výšky, trvá to osm dní.', 'Nahoře ztrácí teplo a pak pomalu klesá.'), ('Up there it loses heat and then slowly sinks. It takes about eight days to come down to roughly half that height.', 'Up there it loses heat and then slowly sinks.')]}
# muzeum Vasa svoje stránky v prosinci 2026 přepsalo: stará věta -> nová
C = {'It was August 10, 1628, when what was supposed to be the most feared warship': 'It was August 10, 1628', '10 August 1628 was a Sunday': 'It was August 10, 1628', 'the most powerfully armed ship in the Baltic, if not the world': 'one of the most heavily armed ships in the world', 'four of the ten sails were set, and a salute was fired.': "four of Vasa's ten sails were raised", 'the ship heeled to port, but slowly, agonizingly recovered.': 'Vasa began to tilt, but she righted herself again', 'a much stronger gust pushed the ship so far over on its port side': 'the ship leaned so far that water poured in', 'on the sea bed at a depth of 32 metres': 'resting on the seabed at a depth of 32 meters',
 'the upperworks of the hull are too tall and heavily built': 'was built too high and too heavy, with massive beams and knees', 'round shot weighing ten kilograms each': 'fired balls weighing just over ten kilos', 'mathematics we now use to predict stability and speed were more than a century': 'there were no mathematical models to calculate how stable', "the ship was built according to Master Henrik's design, which the king had approved.": "the king had approved the ship's dimensions and appearance", 'Klas Fleming was not even questioned': 'was never questioned by the commission', 'In the end, no one was officially blamed or punished': 'no one was punished for the sinking of Vasa', 'A special commission of 17 councillors and naval officers was formed': 'A special commission of inquiry of 17 people was formed', 'he had widened the ship slightly (around 40 centimetres)': 'he had widened the ship slightly (about 42 centimeters)', 'water could not have poured in, and the ship might have survived long enough': 'maybe the ship could have made it to shore'}
VEN = ('Vasa cast off from the palace between', 'when Vasa finally rose from the deep', 'In the first episode, we take you')
def main():
    for w in json.load(open('tyden.json')):
        i = w['id']; c = f'lekce/{i}/lekce.json'; s = open(c).read(); L = json.loads(s); D = L['dal']
        L['fakta'] = [f for f in L['fakta'] if f['zdroj'] not in PRYC and not (f['zdroj'] == SEA and '33 stop' not in f['tvrzeni']) and not (not f.get('citace') and f['tvrzeni'].startswith(STARE.get(i, ('\0',))))]
        for f in L['fakta']:
            if f['zdroj'].endswith('8.-the-inquiry'): f.update(zdroj=V + 'vasas-timeline', citace='He has thirty men run back and forth across the deck', tvrzeni='zkoušku zastavil viceadmirál (časová osa muzea)')
            if f['zdroj'] == SEA: f.update(zdroj=ISO, citace='McLean’s initial containers were 33 ft')
            f['zdroj'] = A.get(f['zdroj'], f['zdroj'])
            if f.get('citace') in C: f['citace'] = C[f['citace']]
            if f['tvrzeni'] == 'nejsilněji vyzbrojená loď na Baltu': f['tvrzeni'] = 'jedna z nejsilněji vyzbrojených lodí světa'
            if f['tvrzeni'] == 'neděle 10. 8. 1628': f['tvrzeni'] = '10. srpna 1628'
            if f['tvrzeni'].startswith('Proudy, vítr, teplota a slanost'): f.update(tvrzeni='Rozdíl mezi geoidem a průměrnou hladinou bývá do 1 metru', zdroj='https://geodesy.noaa.gov/research/geopotential-datums/geopotential-surface.shtml', citace='which is typically within 1 m difference')
        for f in L['fakta']:
            if f.get('citace') == 'related directly at least to the ellipsoid': f.update(zdroj='https://www.ngs.noaa.gov/PUBS_LIB/gislis96.html', citace='the heights obtained from GPS are typically heights above an ellipsoidal model of the Earth')
        L['fakta'] = [f for f in L['fakta'] if not (f.get('citace') or '').startswith(VEN) and 'geog862' not in f['zdroj']]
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
    p = open('tyden.json').read()
    for a, b in sum(T.values(), []): p = p.replace(a, b)
    open('tyden.json', 'w').write(p)
if __name__ == '__main__': main(); print('zdroje opraveny')
