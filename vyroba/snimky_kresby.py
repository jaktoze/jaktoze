"""Snímky nákresu a pokusu: python3 vyroba/snimky_kresby.py id [cs|en] uloží prace/kresby.png. Každý krok na začátku a na konci hybátka, dole tři kroky pokusu."""
import sys,io,json
from spolecne import *;from playwright.sync_api import sync_playwright as P;from PIL import Image
id=sys.argv[1];j=sys.argv[2] if len(sys.argv)>2 else 'cs';F=K/f'_s_{id}.html'
F.write_text(f"<!doctype html><meta charset=utf-8><link rel=stylesheet href=vzhled.css><style>html,body{{margin:0}}#e{{position:relative;width:390px;height:480px;overflow:hidden}}#e canvas{{width:100%;height:100%}}</style><div id=e></div><script type=module>import{{Platno}}from'./platno.js';const L=await fetch('lekce/{id}/lekce.json').then(r=>r.json());window.jde=async(k,i,u,w,h)=>{{const e=document.querySelector('#e');e.innerHTML='';e.style.width=w+'px';e.style.height=h+'px';const p=new Platno(e);p.jazyk='{j}';await p.nahraj(k?L.badej.kresba:L.nakres.kresba,L.barvy);p.klid={{matches:false}};p.velikost?.();p.krok(i,1);p.p=p.cil=i;p.u=u;p.pauza=9;p.t=3;p.snimek(0);p.snimek(0)}};window.ok=1</script>")
with P() as p:
    g=p.chromium.launch(args=ARG).new_page(viewport={'width':560,'height':480});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(U+F.name);g.wait_for_function('window.ok');L=json.load(open(K/f'lekce/{id}/lekce.json'));T=[]
    def f(k,i,u,w,h):g.evaluate(f'()=>jde({k},{i},{u},{w},{h})');g.wait_for_timeout(120);T.append((w,h,Image.open(io.BytesIO(g.screenshot(clip={'x':0,'y':0,'width':w,'height':h}))).convert('RGB')))
    f(0,-1,0,390,480)
    for i,k in enumerate(L['nakres']['kresba']['kroky']):
        f(0,i,0,390,480)
        if k.get('hybatko'):f(0,i,1,390,480)
    for i in range(3):
        f(1,i,0,390,258);f(1,i,1,390,258)
F.unlink();A=[x for x in T if x[1]==480];B=[x for x in T if x[1]<480];o=Image.new('RGB',(6*396,((len(A)+5)//6)*486+270),'#888')
for n,(w,h,m) in enumerate(A):o.paste(m,(n%6*396,n//6*486))
for n,(w,h,m) in enumerate(B):o.paste(m,(n*396,((len(A)+5)//6)*486+4))
(K/'prace').mkdir(exist_ok=True);o.save(K/'prace/kresby.png');print(len(T),er)
