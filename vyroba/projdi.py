"""Celá lekce tak, jak ji uvidí čtenář: python3 vyroba/projdi.py id sirka (390 mobil, 1440 počítač) uloží prace/projdi-SIRKA.png. Funguje i pro budoucí lekce."""
import sys,io,json,datetime
from spolecne import *;from playwright.sync_api import sync_playwright as P;from PIL import Image
id=sys.argv[1];w=int(sys.argv[2]);h=844 if w<700 else 900
with P() as p:
    g=p.chromium.launch(args=ARG).new_context(viewport={'width':w,'height':h},has_touch=w<700).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));T=[]
    sn=lambda:(g.wait_for_timeout(650),T.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')))
    X=json.load(open(K/'tyden.json'));[w.update(datum=datetime.date.today().isoformat() if w['id']==id else '2020-01-01') for w in X];[w.pop('vypnuto',None) for w in X];g.route('**/tyden.json*',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps(X)));g.goto(U+'#'+id);g.wait_for_selector('#uvod');g.wait_for_timeout(500);sn();g.click('.akce .a');sn();g.click('[data-o="0"]');g.wait_for_selector('#nap');sn()
    g.evaluate("document.querySelector('#k2').scrollIntoView()");y0=g.evaluate('scrollY');y1=g.evaluate("document.querySelector('#k5').getBoundingClientRect().top+scrollY")
    y=y0
    while y<y1-100:g.evaluate(f'scrollTo(0,{y})');sn();y+=h-90
    g.evaluate("document.querySelector('#k6').scrollIntoView()");g.wait_for_timeout(500);sn();y=g.evaluate('scrollY')
    for _ in range(3):y+=h-90;g.evaluate(f'scrollTo(0,{y})');sn()
    print(len(T),er)
s=.5 if w<700 else .42;c=8 if w<700 else 4;q=(int(w*s),int(h*s));o=Image.new('RGB',(c*(q[0]+6),-(-len(T)//c)*(q[1]+6)),'#888')
for n,m in enumerate(T):o.paste(m.resize(q),(n%c*(q[0]+6),n//c*(q[1]+6)))
(K/'prace').mkdir(exist_ok=True);o.save(K/f'prace/projdi-{w}.png')
