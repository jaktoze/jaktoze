"""Dodělá, co k lekci nahrané přes správu chybí: obrázek do knihovny, obrázky kroků, náhled odkazu a úplnou kontrolu.
Spouští GitHub Actions. S argumentem --ptej jen řekne, jestli je co dělat. Co je hotové, je v hotovo.json (otisk lekce)."""
import hashlib, json, os, pathlib, subprocess, sys
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent); Z = pathlib.Path(__file__).resolve().parent; H = K / 'hotovo.json'
hot = json.loads(H.read_text()) if H.exists() else {}; W = [w['id'] for w in json.load(open(K / 'tyden.json', encoding='utf-8'))]
ot = lambda id: hashlib.sha1((K / f'lekce/{id}/lekce.json').read_bytes()).hexdigest()[:12]
P = [id for id in W if (K / f'lekce/{id}/lekce.json').exists() and (hot.get(id) != ot(id) or not (K / f'lekce/{id}/obal.jpg').exists())]
if '--ptej' in sys.argv: print('ano' if P else 'ne'); raise SystemExit
if '--hotovo' in sys.argv: H.write_text(json.dumps({id: ot(id) for id in W if (K / f'lekce/{id}/lekce.json').exists() and (K / f'lekce/{id}/obal.jpg').exists()}, indent=0)); raise SystemExit
env = {**os.environ, 'JAKTOZE': str(K)}; (K / 'prace').mkdir(exist_ok=True)
for id in P: # jedna vadná lekce nesmí zastavit ostatní
    ok = all(subprocess.run([sys.executable, str(Z / s), *a], env=env).returncode == 0 for s, a in (('obaly.py', ['--jen', id]), ('obrazky.py', [id])))
    print(id, 'hotovo' if ok else 'NEPOVEDLO SE'); hot[id] = ot(id)
if P: subprocess.run([sys.executable, str(Z / 'banka.py')], env=env); H.write_text(json.dumps(hot, indent=0))
