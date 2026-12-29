"""Odborná slova: první použití v každé části lekce musí mít vysvětlení v závorce. python3 slova.py <id> [--dopln]"""
import json,re,sys,pathlib
import os
K=pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent)
# kořen slova česky, vysvětlení česky, kořen anglicky, vysvětlení anglicky, jen v lekcích (nic = všude)
S=[
(r'\bvztlak\w*','síla vody, která nadnáší loď',r'\bbuoyancy\b','the upward push of the water','vasa'),
(r'\bvztlak\w*','síla, která letadlo zvedá',r'\blift\b(?! force)','the force that holds the plane up','letadlo'),
(r'\btěžišt\w+','bod, ve kterém jako by byla celá váha',r'\bcentre of gravity\b','the point where all the weight seems to act',''),
(r'\bstříln\w*|\bstřílen\b','okna pro děla',r'\bgunports?\b','openings for the cannons',''),
(r'\bkýl\w*','trám podél dna lodi',r'\bkeel\b',"the beam along the ship's bottom",''),
(r'\bsítnic\w*','vrstva vzadu v oku, která vnímá světlo',r'\bretina\b','the light-sensing layer at the back of the eye',''),
(r'\bzrakov\w+ nerv\w*','svazek vláken, který vede obraz z oka do mozku',r'\boptic nerve\b','the bundle of fibres from the eye to the brain',''),
(r'\brelativní vlhkost\w*','kolik páry ve vzduchu je z toho, co se do něj vejde',r'\brelative humidity\b','how much of the vapour the air can hold is really in it',''),
(r'\bpasát\w*','stálé větry vanoucí k rovníku',r'\btrade winds?\b','steady winds blowing towards the equator',''),
(r'\bdvanáctník\w*','začátek střeva hned za žaludkem',r'\bduoden(?:al|um)\b','the start of the gut, just past the stomach',''),
(r'\bmočovin\w+','odpadní látka, kterou tělo běžně vyrábí',r'\burea\b','a waste substance the body makes',''),
(r'\bamoniak\w*','látka, která ruší kyselinu',r'\bammonia\b','a substance that cancels acid',''),
(r'\bpatolog\w*','lékař, který zkoumá vzorky tkání',r'\bpathologist\b','a doctor who examines tissue samples',''),
(r'\baerodynamick\w+ tunel\w*','roura, kterou větrák žene vzduch',r'\bwind tunnel\b','a tube with a fan blowing air through it',''),
(r'\bmikrovln(?!n)\w*','záření jako v mikrovlnné troubě',r'\bmicrowaves\b','as in a microwave oven',''),
(r'\bodstřediv\w+ sil\w+','síla, která tě v zatáčce tlačí ven',r'\bcentrifugal force\b','the force that pushes you outward in a bend',''),
]
# tahle slova do lekce nepatří vůbec, existuje běžné
ZAKAZ={'cs':r'slapov|světločiv|fotorecept|infračerven|metacentr|rejda[řr]|průkazn|adiabat|konvek|kondenzac|absorp|cirkulac|viskoz|laminár|turbulent|signifikant|korelac|empiri|paradigma|implikac|etiolog|patogen(?!n)','en':r'\btidal force|metacent|adiabat|laminar|turbulen|statistically significant|aetiolog|etiolog'}
def casti(L):
    z=L['zahada'];yield 'záhada',[z]
    yield 'úvod',[L['uvod'],L['kratce']];yield 'nákres',[k['popis'] for k in L['nakres']['kroky']];yield 'text',[L['text']];yield 'příklad',[L['priklad']['p']];yield 'jiný pohled',[L['pohled']];yield 'otázky',[[q['q'],q['proc']] for q in L['otazky']]
def listy(o):
    if isinstance(o,dict):
        if set(o)=={'cs','en'}:yield o
        else:
            for k,v in o.items():
                if k!='h':yield from listy(v)
    elif isinstance(o,list):
        for v in o:yield from listy(v)
def projdi(id,dopln=False):
    f=K/f'lekce/{id}/lekce.json';L=json.load(open(f));E=[]
    for cast,o in casti(L):
        T=list(listy(o))
        for cz,vc,an,va,jen in S:
            if jen and jen!=id:continue
            for j,rx,vy in(('cs',cz,vc),('en',an,va)):
                if cast=='záhada' and any(vy.split(',')[0][:18] in t[j] for t in T):continue
                for t in T:
                    m=re.search(rx,t[j],re.I)
                    if not m:continue
                    po=t[j][m.end():m.end()+90]
                    if re.search(r'(jmenuje|říká|called|That point is the|point is) $',t[j][:m.start()]) or re.match(r',? (?:tenká|a thin|a layer)',po) or po.startswith(', a layer'):break
                    if not re.match(r'[^.]{0,28}\(|(?=\.)$^|,? (?:tedy|to je|neboli|což|that is|which|a layer|the layer|vrstv)',po):
                        if dopln and cast not in('záhada','úvod'):
                            e=m.end();sl=re.match(r' (?:ulcers?|vřed\w*)',t[j][e:]);e+=sl.end() if sl else 0
                            t[j]=t[j][:e]+f' ({vy})'+t[j][e:]
                        else:E.append(f'{cast} {j}: „{m.group(0)}“ nemá při prvním použití krátké vysvětlení v závorce')
                    break
    for c in casti(L):
        for t in listy(c[1]):
            for j in ZAKAZ:
                m=re.search(r'\w*(?:'+ZAKAZ[j]+r')\w*',t[j],re.I)
                if m:E.append(f'{c[0]} {j}: odborné slovo „{m.group(0)}“, řekni to běžně')
    if dopln:json.dump(L,open(f,'w'),ensure_ascii=False,indent=1)
    return E
if __name__=='__main__':
    E=projdi(sys.argv[1],'--dopln' in sys.argv);print('\n'.join(E) or 'V POŘÁDKU')
