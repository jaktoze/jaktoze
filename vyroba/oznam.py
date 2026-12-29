"""Oznámí nové stránky vyhledávačům přes IndexNow (Seznam, Bing a další). Google se neúčastní, ten čte sitemap.xml.
Co už bylo oznámeno, je v oznameno.json. Nejdřív počká, až je stránka na webu."""
import json, os, pathlib, re, time, urllib.request, urllib.error
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent); S = K / 'oznameno.json'
U = re.findall(r'<loc>(.*?)</loc>', (K / 'sitemap.xml').read_text()); hot = json.loads(S.read_text()) if S.exists() else []
nove = [u for u in U if u not in hot]
if not nove: print('nic nového'); raise SystemExit
def zive(u):
    try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'jaktoze.cz'}), timeout=20).status == 200
    except Exception: return False
for _ in range(20):
    if all(map(zive, nove)): break
    time.sleep(15)
else: print('stránky ještě nejsou na webu, zkusí se to příště'); raise SystemExit
kl = (K / 'indexnow.txt').read_text().strip()
q = urllib.request.Request('https://api.indexnow.org/indexnow', data=json.dumps({'host': 'jaktoze.cz', 'key': kl, 'keyLocation': 'https://jaktoze.cz/indexnow.txt', 'urlList': nove}).encode(), headers={'Content-Type': 'application/json; charset=utf-8'})
try: k = urllib.request.urlopen(q, timeout=30).status
except urllib.error.HTTPError as x: k = x.code
print('odpověď', k, len(nove), 'adres')
if k in (200, 202): S.write_text(json.dumps(sorted(set(hot + nove)), indent=0))
