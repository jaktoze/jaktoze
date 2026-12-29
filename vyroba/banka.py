"""Banka lekcí. Po každé nové lekci: python3 banka.py
Zkontroluje všechny dny, uloží modely, které si AI vyrobila sama, a sepíše přehled pro správce (banka.json)."""
import json,re,subprocess,sys,datetime,pathlib
from playwright.sync_api import sync_playwright as P
from spolecne import *
import kontrola_sceny as KS
from PIL import Image
import io
PLOCHE=set(re.findall(r"(?:^  |, )([a-z_0-9]+): h =>",open(K/'kresby.js').read(),re.M))
ZNAME=set(re.findall(r"^  ([a-z_0-9]+): ",open(K/'modely.js').read()+open(K/'modely2.js').read(),re.M))
TYPY=set(re.findall(r"^  (?:async )?([a-z_]+)(?:\(|: )",open(K/'stavebnice.js').read().split('export const TYPY = {')[1],re.M))
OVERENO=json.load(open(K/'overeno.json'));VL=json.load(open(K/'modely_vlastni.json'))
DNES=datetime.date.today().isoformat()
W=[w for w in json.load(open(K/'tyden.json')) if w['datum']>=DNES and not w.get('vypnuto')];dny=[] # co už vyšlo, znovu nekontroluje
with P() as p:
    b=p.chromium.launch(args=ARG)
    for w in W:
        id=w['id'];L=json.load(open(K/f'lekce/{id}/lekce.json'));r=subprocess.run([sys.executable,str(pathlib.Path(__file__).parent/'kontrola.py'),id],capture_output=True,text=True)
        E,_=KS.vady(id,b);nove=[]
        for k,m in (L['nakres'].get('scena') or {}).get('modely',{}).items():
            t=m['typ']
            if m.get('dily') and t not in ZNAME and t not in TYPY:
                if t not in VL and not E:VL[t]={'dily':m['dily'],'popis':m.get('popis',''),'lekce':id,'den':w['datum']}
                nove.append(t)
        for k,m in (L['nakres'].get('kresba') or {}).get('prvky',{}).items(): # nový kreslený model: má vlastní díly a v bance není
            if m.get('dily') and m['typ'] not in PLOCHE:nove.append(m['typ'])
        dny.append({'id':id,'datum':w['datum'],'text':r.returncode==0,'obraz':not E,'overeno':id in OVERENO,'zdroju':len({f['zdroj'] for f in L['fakta'] if f['zdroj'].startswith('http')}),'fakt':len(L['fakta']),'vady':E+[x for x in r.stdout.split('\n') if x and not re.fullmatch(r'(text|příklad) (cs|en): \d+ slov',x) and x!='V POŘÁDKU'],'nove':nove})
    json.dump(VL,open(K/'modely_vlastni.json','w'),ensure_ascii=False)
    # náhled každého modelu, který si AI vyrobila sama
    (K/'nahledy').mkdir(exist_ok=True)
    for t,m in VL.items():
        sc={'modely':{'m':{'typ':t,'dily':m['dily'],'rot':[0,0,0],'toceni':0}},'uvod':{'kamera':{'na':['m'],'smer':[.7,.45,1],'rezerva':1.1}},'kroky':[{}]*5}
        g=b.new_page(viewport={'width':360,'height':360});(K/'_n.html').write_text("<!doctype html><style>body{margin:0;background:#22304a}#e{width:360px;height:360px;position:relative}canvas{width:100%;height:100%}</style><div id=e></div><script type=module>import {Jeviste} from './jeviste.js';const J=new Jeviste(document.getElementById('e'));J.io.disconnect();await J.nahraj("+json.dumps(sc)+",{pozadi:'#22304a',akcent:'#ffd166'});J.vidi=false;J.snimek(0);window.ok=1</script>")
        g.goto(U+'_n.html');g.wait_for_function('window.ok',timeout=30000);Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(K/f'nahledy/{t}.jpg',quality=85);g.close()
    (K/'_n.html').unlink(missing_ok=True)
json.dump({'kdy':datetime.datetime.now().isoformat(timespec='minutes'),'modelu':len(ZNAME|TYPY)+len(PLOCHE)+len(VL),'dny':dny,'vlastni':[{'typ':k,**{x:v[x] for x in('popis','lekce','den')},'dilu':len(v['dily'])} for k,v in VL.items()]},open(K/'banka.json','w'),ensure_ascii=False,indent=1)
for d in dny:print(d['datum'],'PŘIPRAVENO' if d['text'] and d['obraz'] and d['overeno'] else 'ČEKÁ',d['id'],d['vady'] or '','nové modely: '+', '.join(d['nove']) if d['nove'] else '')
