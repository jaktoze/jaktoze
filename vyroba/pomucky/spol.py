# společné pomůcky pro psaní lekcí
import json
B=(__import__('os').environ.get('JAKTOZE') or __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))))+'/';t=lambda a,b:{'cs':a,'en':b};P=lambda u,a,b,od,do,**k:{'text':t(a,b),'u':u,'od':od,'do':do,**k};PO=lambda u,a,b:{'text':t(a,b),'u':u}
ZL,MO,CE,OR,FI,SE,ZE,IN='#ffd21f','#5ab8ff','#ff4a5f','#ff9d3c','#a98bf0','#c9cfe0','#5fcb6d','#1b2559'
def uloz(L):
    import re;L=json.loads(re.sub(r'(?<=\d) (?=\d{3}(?!\d))','\u00a0',json.dumps(L,ensure_ascii=False)))
    __import__('os').makedirs(B+f"lekce/{L['id']}",exist_ok=True);json.dump(L,open(B+f"lekce/{L['id']}/lekce.json",'w'),ensure_ascii=False,indent=1);X=[x for x in json.load(open(B+'tyden.json')) if x['id']!=L['id']]
    X.append({'id':L['id'],'datum':L['datum'],'titul':L['titul'],'obor':L['obor'],'stitky':L['stitky'],'uvod':L['uvod'],'hledat':{j:' '.join([L['uvod'][j],L['zahada']['otazka'][j],*[o['h'][j] for o in L['text']],L['priklad']['h'][j]]) for j in('cs','en')},'styl':'skicak',**L['barvy']})
    X.sort(key=lambda x:x['datum']);json.dump(X,open(B+'tyden.json','w'),ensure_ascii=False)

STI={'logika': 'logic', 'matematika': 'mathematics', 'vesmír': 'space', 'fyzika': 'physics', 'technika': 'technology', 'chemie': 'chemistry', 'doprava': 'transport', 'stavby': 'building', 'biologie': 'biology', 'medicína': 'medicine', 'psychologie': 'psychology', 'pohyb': 'movement', 'příroda': 'nature', 'moře': 'the sea', 'počasí': 'weather', 'zeměpis': 'geography', 'obchod': 'trade', 'peníze': 'money', 'společnost': 'society', 'umění': 'art', 'jazyk': 'language', 'omyly': 'mistakes', 'objevy': 'discoveries', 'historie': 'history'}
ST=lambda *x:[{'cs':q,'en':STI[q]} for q in x] # 'stitky':ST('logika','technika')
