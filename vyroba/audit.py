"""Projde lekce na mobilu (390 a 320 px) i na počítači a vypíše, co přetéká, leží přes sebe, je moc malé nebo špatně čitelné: python3 vyroba/audit.py [id …]
Bez id projde všechny. Tisk jen „hotovo“ znamená bez nálezu. Kontrola přístupnosti potřebuje axe: npm pack axe-core; tar xzf axe-core-*.tgz -C prace; výsledek prace/package/axe.min.js"""
import sys,json,re
from spolecne import *;from playwright.sync_api import sync_playwright as P
ids=sys.argv[1:] or [x['id'] for x in json.load(open(K/'tyden.json'))];A=K/'prace/package/axe.min.js';AX=A.read_text() if A.exists() else ''
if not AX:print('pozor: chybí axe, přístupnost se nekontroluje')
JS="""()=>{const W=innerWidth,o=[];if(document.documentElement.scrollWidth>W)o.push('SIRKA '+document.documentElement.scrollWidth);
document.querySelectorAll('button,a[href],summary,input').forEach(x=>{const r=x.getBoundingClientRect();if(r.width&&r.height&&(r.height<24||r.width<24))o.push('MALE '+Math.round(r.width)+'x'+Math.round(r.height)+' '+(x.textContent||x.ariaLabel||'').trim().slice(0,24))});
document.querySelectorAll('p,h1,h2,h3,dd,dt,span,button').forEach(x=>{if(x.closest('svg,.sr'))return;if(x.scrollWidth>x.clientWidth+2&&x.clientWidth&&getComputedStyle(x).overflow!=='visible')o.push('OREZ '+x.textContent.slice(0,30))});return [...new Set(o)]}"""
def pop(g):return g.evaluate("""()=>{const o=[];document.querySelectorAll('[data-il],[data-po]').forEach((p,n)=>{const R=p.getBoundingClientRect(),L=[...p.querySelectorAll('span,div')].filter(x=>!x.children.length&&x.textContent.trim()&&x.offsetHeight&&+getComputedStyle(x).opacity>.5&&+getComputedStyle(x.parentElement).opacity>.5).map(x=>[x.textContent.trim(),x.getBoundingClientRect()]);
for(let i=0;i<L.length;i++){const a=L[i][1];if(a.left<R.left-3||a.right>R.right+3||a.top<R.top-3||a.bottom>R.bottom+3)o.push((p.dataset.il??'pokus')+' ven: '+L[i][0]);for(let j=i+1;j<L.length;j++){const b=L[j][1],w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>4&&h>4)o.push((p.dataset.il??'pokus')+' pres sebe: '+L[i][0]+' x '+L[j][0])}}});return[...new Set(o)]}""")
with P() as p:
    b=p.chromium.launch(args=ARG);S={}
    for w,l,st in((390,'cs','normalni'),(320,'en','clanek'),(1440,'cs','clanek')):
        c=b.new_context(viewport={'width':w,'height':850});c.add_init_script("sessionStorage.setItem('spravce-sm',JSON.stringify({gh:'x'}));localStorage.setItem('podrobne','1');localStorage.setItem('styl','%s');localStorage.setItem('pat-l','%s')"%(st,l));g=c.new_page();er=[];g.on('pageerror',lambda e:er.append('PE '+str(e)[:150]));g.on('console',lambda m:m.type=='error' and 'ytimg' not in m.text and 'ERR_' not in m.text and er.append('C '+m.text[:150]))
        for i in ids:
            er.clear();g.goto(U+f'?{i}#{i}');g.wait_for_selector('.vn');g.evaluate("document.querySelectorAll('details').forEach(x=>{if(!x.matches('.hlp'))x.open=true})")
            H=g.evaluate("document.body.scrollHeight")
            for y in range(0,H,650):g.evaluate(f"scrollTo(0,{y})");g.wait_for_timeout(110)
            g.wait_for_timeout(500);o=g.evaluate(JS)+pop(g)+er
            if w!=320 and AX:
                g.evaluate(AX);r=g.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>'AXE '+v.id+' '+v.impact+' '+v.nodes.length+'x '+v.nodes[0].target.join(' ').slice(0,60))}");o+=r
            for z in o:S.setdefault(z,[]).append(f'{w}{l}:{i}')
        print(w,'hotovo',flush=True);c.close()
    for k,v in sorted(S.items(),key=lambda x:-len(x[1])):print(len(v),k,'|',', '.join(v[:4]))
