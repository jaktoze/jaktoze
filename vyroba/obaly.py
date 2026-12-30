"""Obrázky na karty témat a tyden.json: python3 obaly.py id..."""
import sys,json,base64
from playwright.sync_api import sync_playwright as P
from spolecne import *
import io
from PIL import Image
with P() as p:
    b=p.chromium.launch(args=ARG)
    for id in [x for x in sys.argv[1:] if x != '--jen']:
        L0=L=json.load(open(K/f'lekce/{id}/lekce.json'));c=L['barvy'];g=b.new_page(viewport={'width':600,'height':600 if L0.get('styl')=='skicak' else 820});pl=L.get('styl')=='skicak'
        poz='#ffffff' if pl else f"radial-gradient(circle at 50% 38%,{c['pozadi2']},{c['pozadi']} 72%)"
        (K/'_o.html').write_text(f"<!doctype html><style>html,body{{height:100%}}body{{margin:0;background:{poz}}}#e{{width:600px;height:{600 if pl else 620}px;position:relative}}canvas{{width:100%;height:100%}}.popisky{{display:none}}</style><div id=e></div><script src=d3-array.min.js></script><script src=d3-geo.min.js></script><script type=module>import {{Obraz}} from './obraz.js';const J=new Obraz(document.getElementById('e'));const L=await fetch('./lekce/{id}/lekce.json').then(r=>r.json());L.id='{id}';await J.nahraj(L,L.barvy);const q=J.q;q.io.disconnect();q.vidi=false;q.t=3;q.p=q.cil=-1;q.snimek(0);q.snimek(0);window.ok=1</script>")
        g.goto(U+'_o.html');g.wait_for_function('window.ok',timeout=40000);Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(K/f'lekce/{id}/obal.jpg',quality=86);g.close()
        if not pl: # průhledný čtvercový náhled, ukáže se hned, než se načte 3D
            g=b.new_page(viewport={'width':800,'height':800});(K/'_o.html').write_text(f"<!doctype html><style>body{{margin:0}}#e{{width:800px;height:800px;position:relative}}canvas{{width:100%;height:100%}}.popisky{{display:none}}</style><div id=e></div><script type=module>import {{Obraz}} from './obraz.js';const J=new Obraz(document.getElementById('e'));const L=await fetch('./lekce/{id}/lekce.json').then(r=>r.json());L.id='{id}';await J.nahraj(L,L.barvy);const q=J.q;q.aktivni=false;q.t=0;q.p=q.cil=-1;q.snimek(0);const c=document.createElement('canvas');c.width=c.height=800;q.snimek(0);c.getContext('2d').drawImage(q.r.domElement,0,0,800,800);window.v=c.toDataURL('image/webp',.8)</script>")
            g.goto(U+'_o.html');g.wait_for_function('window.v',timeout=40000);(K/f'lekce/{id}/nahled.webp').write_bytes(base64.b64decode(g.evaluate('v').split(',')[1]));g.close()
(K/'_o.html').unlink(missing_ok=True)
if '--jen' in sys.argv: raise SystemExit # jen obrázky, seznam lekcí nechá být
T=[]
for f in (K/'lekce').glob('*/lekce.json'):
    id=f.parent.name
    if (f.parent/'obal.jpg').exists(): L=json.load(open(f));T.append({'id':id,'datum':L['datum'],'titul':L['titul'],'obor':L['obor'],'stitky':L.get('stitky',[]),'uvod':L['uvod'],'hledat':{j:' '.join([L['uvod'][j],L['zahada']['otazka'][j]]+[o['h'][j] for o in L['text']]+[L['priklad']['h'][j]]) for j in('cs','en')},'styl':L.get('styl','3d'),**L['barvy']})
# datum a vypnutí lekcí, které už v tyden.json jsou, určuje správa na webu
STARE={x['id']:x for x in json.load(open(K/'tyden.json'))} if (K/'tyden.json').exists() else {}
for x in T:x.update({k:STARE[x['id']][k] for k in('datum','vypnuto') if k in STARE.get(x['id'],{})})
T.sort(key=lambda x:x['datum'])
json.dump(T,open(K/'tyden.json','w'),ensure_ascii=False);print([x['id'] for x in T])
