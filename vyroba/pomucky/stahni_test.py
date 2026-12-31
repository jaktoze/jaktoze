"""Zkouška stahování: python3 stahni_test.py id cs|en. Klepne na PDF i prezentaci a uloží je do /tmp."""
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
from spolecne import *;from playwright.sync_api import sync_playwright as P
id,l=sys.argv[1],sys.argv[2]
with P() as p:
    c=p.chromium.launch(args=ARG).new_context(viewport={'width':390,'height':800},accept_downloads=True);c.add_init_script("sessionStorage.setItem('spravce-sm',JSON.stringify({gh:'x'}));localStorage.setItem('pat-l','%s')"%l);g=c.new_page();g.on('pageerror',lambda e:print('CHYBA',e))
    g.goto(U+'#'+id);g.wait_for_timeout(1500)
    for d,k in(('pdf','pdf'),('prezentace','pptx')):
        b=g.locator(f'[data-sou={d}]').first;b.scroll_into_view_if_needed();g.wait_for_timeout(400)
        with g.expect_download(timeout=90000) as x:b.click()
        x.value.save_as(f'/tmp/zk.{k}');g.wait_for_timeout(800);print(x.value.suggested_filename,'|',b.locator('small').text_content())
        if d=='prezentace':b.locator('xpath=..').screenshot(path='/tmp/s.png')
