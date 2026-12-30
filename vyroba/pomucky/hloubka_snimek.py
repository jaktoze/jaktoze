import sys,io,json;sys.path.insert(0,'/home/claude/vyvoj')
from spolecne import *;from playwright.sync_api import sync_playwright as P;from PIL import Image
id=sys.argv[1]
with P() as p:
    b=p.chromium.launch(args=ARG);S=[];er=[]
    for w,l in((390,'cs'),(320,'en'),(1300,'cs')):
        c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("sessionStorage.setItem('spravce-sm',JSON.stringify({gh:'x'}));localStorage.setItem('pat-l','%s')"%l);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U+'?a#'+id);g.wait_for_selector('.hlo');g.click('.hlo summary');g.evaluate("document.querySelector('.hl').style.position='static'");g.wait_for_timeout(500);print(g.title(),g.evaluate("[document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll('.hv')].filter(x=>x.scrollWidth>x.clientWidth+1).length]"));S.append(Image.open(io.BytesIO(g.locator('.hlo').screenshot())).convert('RGB'))
    H=max(S[0].height//2+20,S[2].height);o=Image.new('RGB',(390*2+1320,H),'#888');h=S[0].height//2;o.paste(S[0].crop((0,0,390,h)),(0,0));o.paste(S[0].crop((0,h,390,S[0].height)),(395,0));o.paste(S[2],(800,0));o.save('/tmp/hfx.png');print(er)
