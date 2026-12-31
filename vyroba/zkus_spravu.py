"""Vyzkouší správu s napodobeným GitHubem, nic se nikam neposílá: python3 vyroba/zkus_spravu.py [svetly|tmavy]
Snímky uloží do prace/sprava-*.png."""
import sys, io, json, base64, urllib.parse
from playwright.sync_api import sync_playwright as P
from spolecne import *
MOD = sys.argv[1] if len(sys.argv) > 1 else 'svetly'; REP = {}; put = []; HD = {'access-control-allow-origin': '*', 'content-type': 'application/json'}; OP = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
def gh(r):
    q = r.request; u = urllib.parse.urlparse(q.url).path; f = u.split('/contents/')[-1]
    if q.method == 'OPTIONS': return r.fulfill(status=204, headers=OP)
    if q.method == 'PUT': j = json.loads(q.post_data); REP[f] = base64.b64decode(j['content']); put.append(f); return r.fulfill(status=200, headers=HD, body=json.dumps({'content': {'sha': 's%d' % len(put)}}))
    if '/contents/' in u:
        t = REP.get(f) or ((K / f).read_bytes() if (K / f).exists() and f != 'kontroly.json' else None)
        return r.fulfill(status=200, headers=HD, body=json.dumps({'sha': 'x', 'content': base64.encodebytes(t).decode()})) if t else r.fulfill(status=404, headers=HD, body='{}')
    r.fulfill(status=200, headers=HD, body=json.dumps({'permissions': {'push': True}}))
with P() as p:
    b = p.chromium.launch(args=ARG)
    for w, h in ((390, 844), (1440, 900)):
        REP.clear(); put.clear(); c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 700); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.route('https://api.github.com/**', gh); g.route('https://*.goatcounter.com/**', lambda r: r.fulfill(status=200, body='{}'))
        g.add_init_script("if(!sessionStorage.getItem('spravce-sm'))sessionStorage.setItem('spravce-sm',JSON.stringify({gh:'github_pat_x'}));localStorage.setItem('vzhled','%s')" % ('tm' if MOD == 'tmavy' else 'sv'))
        if MOD == 'tmavy': g.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('tm'))")
        sn = lambda n, full=False: (g.wait_for_timeout(700), g.screenshot(path=str(K / f'prace/sprava-{w}-{n}.png'), full_page=full))
        g.goto(U + '#spravce'); g.wait_for_selector('.zal'); g.click('[data-v=lekce]'); g.wait_for_selector('.kpr'); sn('seznam')
        KDE = '.por' if w < 700 else '.kal'; z = g.locator(KDE + ' .zsk'); print('políček', z.count()); z.nth(0).click(); z.nth(2).click(); g.wait_for_timeout(900); print('po odškrtnutí', g.locator(KDE + ' .zsk[aria-checked=true]').count(), g.inner_text('.kpr b'), put, json.loads(REP['kontroly.json'])); sn('odskrtnuto', w > 700)
        if w < 700: g.click('[data-v=ne]'); g.wait_for_timeout(200); print('ke kontrole', g.locator('.por .zsk').count()); g.click('[data-v=ano]'); print('hotové', g.locator('.por .zsk').count()); g.click('[data-v=vse]')
        g.locator('.por .rd' if w < 700 else '.kal .ma .kb').nth(1 if w < 700 else 5).click(); g.wait_for_selector('#okn'); sn('okno'); g.click('#okn .zskr'); g.wait_for_timeout(700); print('okno', g.get_attribute('#okn .zskr', 'aria-checked')); g.click('#okn .x')
        if w < 700: g.click('[data-v=kalendar]'); sn('kalendar'); g.click('[data-v=seznam]')
        if w > 700: # přetažení na jiný den
            print('před tažením', g.get_attribute('.kal [data-den="2027-01-08"]', 'data-id')); g.drag_and_drop('.kal [data-den="2027-01-08"] img', '.kal [data-den="2027-01-07"]'); g.click('#okn button:has-text("Prohodit je")'); g.wait_for_timeout(300); print('po tažení', g.get_attribute('.kal [data-den="2027-01-07"]', 'data-id')); g.locator('[data-a=vrat]:visible').first.click(); g.wait_for_selector('.kal')
        id = g.get_attribute('.kpr a', 'href'); g.click('.kpr a'); g.wait_for_selector('#spk .zskr', timeout=8000); g.locator('#spk').scroll_into_view_if_needed(); sn('clanek'); g.click('#spk .zskr'); g.wait_for_timeout(900); print('článek', id, g.get_attribute('#spk .zskr', 'aria-checked'), g.inner_text('#spk .hlaska')); sn('clanek2'); g.click('#spk [data-upr]'); g.wait_for_selector('.es', timeout=8000); print('úprava', g.inner_text('h1')); g.click('.es summary >> nth=0') if not g.locator('.es[open]').count() else None
        g.fill('[data-p="uvod.cs"]', 'Nový úvod na zkoušku.'); g.click('[data-a=ulozl]'); g.wait_for_timeout(900); k = id.strip('#'); print('uloženo', g.inner_text('#hl2'), put[-3:]); g.click('[data-a=zpet]'); g.wait_for_timeout(400); print('pořád odškrtnuté', g.get_attribute(f'{KDE} [data-v="{k}"].zsk', 'aria-checked')); print('přetéká', g.evaluate('document.documentElement.scrollWidth-innerWidth'), 'chyby', er); c.close()
    # čtenář políčko nesmí vidět
    g = b.new_page(); g.goto(U + '#priliv'); g.wait_for_timeout(1500); print('čtenář vidí políčko:', g.locator('#spk').count())
