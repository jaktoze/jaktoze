import sys,io,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
from spolecne import *;from playwright.sync_api import sync_playwright as P;from PIL import Image
w=int(sys.argv[1]);l=sys.argv[2];ids=sys.argv[3].split(',') if len(sys.argv)>3 else [x['id'] for x in json.load(open(K/'tyden.json'))]
with P() as p:
    b=p.chromium.launch(args=ARG);S=[];er=[];c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("sessionStorage.setItem('spravce-sm',JSON.stringify({gh:'x'}));localStorage.setItem('pat-l','%s')"%l);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
    for id in ids:
        g.goto(U+'?'+id+'#'+id);g.wait_for_selector('.hlp');g.click('.hlp summary');g.evaluate("document.querySelector('.hl').style.position='static'");g.wait_for_timeout(350)
        x=g.evaluate("""()=>[document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll('.hv')].filter(x=>x.scrollWidth>x.clientWidth+1).length,[...document.querySelectorAll('.nac')].flatMap(s=>{const T=[...s.querySelectorAll('text')].map(t=>[t.textContent,t.getBBox()]),v=s.viewBox.baseVal,o=[];T.forEach(([a,b],i)=>{if(!a)return;if(b.x<-1||b.x+b.width>361||b.y+b.height>v.height+3)o.push('ven '+a);T.slice(i+1).forEach(([c,d])=>{if(c&&b.x<d.x+d.width&&d.x<b.x+b.width&&b.y+3<d.y+d.height-3&&d.y+3<b.y+b.height-3)o.push(a+' × '+c)})});return o})]""")
        if x[0] or x[1] or x[2]:print(id,x)
        S.append(Image.open(io.BytesIO(g.locator('.hlp').screenshot())).convert('RGB'))
    H=max(i.height for i in S);o=Image.new('RGB',(sum(i.width+12 for i in S),H),'#888');X=0
    for i in S:o.paste(i,(X,0));X+=i.width+12
    o.save('/tmp/hf4.png');print(o.size,er)
