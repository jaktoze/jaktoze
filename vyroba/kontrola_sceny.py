"""Automatická pojistka vzhledu: python3 kontrola_sceny.py id...   Projde každý krok na mobilu, změří obraz a vrátí chyby."""
import sys,io,json
from playwright.sync_api import sync_playwright as P
from PIL import Image,ImageChops
import numpy as np
from spolecne import *
W,H=390,480
def zmer(g,i,t):
    g.evaluate(f'()=>{{J.klid={{matches:false}};J.tazeni=[0,0];J.p=J.cil={i};J.u=1;J.pauza=9;J.t={t};J.snimek(0);J.snimek(0)}}')
    return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
def vady(id,b):
    L=json.load(open(K/f'lekce/{id}/lekce.json'));n=len(L['nakres']['kroky']);E=[];er=[];S=[]
    pl=L.get('styl')=='skicak';bg=np.array([253,253,251],float) if pl else np.array([int(L['barvy']['pozadi'][i:i+2],16) for i in(1,3,5)],float)
    (K/f'_k_{id}.html').write_text("<!doctype html><style>html,body{margin:0;background:transparent}#e{position:relative;width:390px;height:480px;overflow:hidden}canvas{width:100%;height:100%}.popisky{visibility:hidden}.popisky span{position:absolute;left:0;top:0;font:650 15px/1.2 sans-serif;white-space:nowrap}.popisky .velky{font-size:24px}</style><div id=e></div><script src=d3-array.min.js></script><script src=d3-geo.min.js></script><script type=module>import {Obraz} from './obraz.js';const O=new Obraz(document.getElementById('e'));const L=await fetch('./lekce/"+id+"/lekce.json').then(r=>r.json());L.id='"+id+"';await O.nahraj(L,L.barvy);const J=window.J=O.q;J.io.disconnect();J.vidi=false;J.aktivni=false;window.ok=1</script>")
    g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
    try:
        g.goto(U+f'_k_{id}.html')
        try:g.wait_for_function('window.ok',timeout=40000)
        except Exception:return [f'scéna se nenačetla: {er[:2]}'],[]
        minule=None
        for i in range(-1,n):
            jm='úvod' if i<0 else f'krok {i+1}';A=zmer(g,i,3+i);a=np.asarray(A).astype(float);B=np.asarray(zmer(g,i,4.2+i)).astype(float)
            al=a[...,3]>140;rozdil=np.abs(a[...,:3]-bg).sum(-1);telo=al&(rozdil>40)
            # osamělé tečky hvězd nepočítat: jen místa, kde je kolem dost dalších bodů
            m=Image.fromarray((telo*255).astype('uint8')).resize((W//6,H//6),Image.BOX);h=np.asarray(m)>110;kryti=h.mean()
            ys,xs=np.where(h)
            if kryti<.03:E.append(f'{jm}: scéna je skoro prázdná ({kryti:.0%} plochy)')
            if len(xs) and i>=0:
                s=(xs.max()-xs.min())/h.shape[1];v=(ys.max()-ys.min())/h.shape[0]
                if max(s,v)<.42:E.append(f'{jm}: hlavní děj je moc malý ({s:.0%} šířky)')
            svet=a[...,:3][telo]@[.2126,.7152,.0722] if telo.any() else np.zeros(1);jas=bg@[.2126,.7152,.0722]
            if telo.any() and np.percentile(np.abs(svet-jas),70)<26:E.append(f'{jm}: modely splývají s pozadím')
            if minule is not None:
                d=np.abs(a-minule).mean()/255
                if d<.006:E.append(f'{jm}: proti předchozímu kroku se skoro nic nezměnilo')
            minule=a
            if np.abs(a-B).max()<8:S.append(f'{jm}: nic se nehýbe')
            inf=g.evaluate('J.r?({t:J.r.info.render.triangles,c:J.r.info.render.calls}):({t:0,c:0})')
            if inf['t']>185000:E.append(f"{jm}: moc trojúhelníků ({inf['t']})")
            if inf['c']>220:E.append(f"{jm}: moc dílů ({inf['c']})")
            for j in('cs','en'):
                g.evaluate(f"()=>{{J.jazyk='{j}';J.snimek(0);J.snimek(0)}}")
                T=g.evaluate("J.popisky.filter(p=>p.videt>.5&&p.d.style.display!=='none'&&+p.d.style.opacity>.4).map(p=>({t:p.text[J.jazyk],m:p.misto}))")
                if len(T)>6:E.append(f'{jm} {j}: moc popisků najednou ({len(T)})')
                for q in range(len(T)):
                    for w in range(q+1,len(T)):
                        a1,b1=T[q]['m'],T[w]['m']
                        if min(a1[0]+a1[2],b1[0]+b1[2])-max(a1[0]-a1[2],b1[0]-b1[2])>14 and min(a1[1]+a1[3],b1[1]+b1[3])-max(a1[1]-a1[3],b1[1]-b1[3])>4:E.append(f"{jm} {j}: kryjí se popisky „{T[q]['t']}“ a „{T[w]['t']}“")
            g.evaluate("()=>{J.jazyk='cs'}")
    finally:
        g.close();(K/f'_k_{id}.html').unlink(missing_ok=True)
    if er:E.append(f'chyby v prohlížeči: {er[:2]}')
    if len(S)>n/2:E.append('scéna je skoro celá nehybná')
    return E,S
if __name__=='__main__':
    spatne=0
    with P() as p:
        b=p.chromium.launch(args=ARG)
        for id in sys.argv[1:]:
            E,S=vady(id,b);spatne+=bool(E);print(id,'V POŘÁDKU' if not E else 'NEPROŠLO');[print('  ✗',x) for x in E];[print('  (pozn.)',x) for x in S]
    sys.exit(spatne>0)
