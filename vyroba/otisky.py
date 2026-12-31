"""Otisk českých textů každé lekce do otisky.json. Správa podle něj pozná, že se lekce od správcovy kontroly změnila.
Počítá se stejně jako otisk() ve spravce.js, obojí se musí měnit zároveň."""
import json, os, pathlib, re
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
NETEXT = {'kresba', 'obr', 'graf', 'foto', 'nacrt', 'scena', 'ptej', 'temata', 'zdroj', 'kam'}
def otisk(L):
    T = []
    def ber(o):
        if isinstance(o, list): [ber(x) for x in o]
        elif isinstance(o, dict):
            if isinstance(o.get('cs'), str): T.append(o['cs'])
            else: [ber(o[k]) for k in sorted(o) if k not in NETEXT]
    for k in 'titul uvod zahada kratce nakres text priklad pohledH pohled hloubka hcisla pojmy otazky badej'.split(): ber(L.get(k))
    s = re.sub(r'[\s\ufeff]+', ' ', '|'.join(T)).encode('utf-16-le'); h = 0x811c9dc5
    for i in range(0, len(s), 2): h = ((h ^ int.from_bytes(s[i:i + 2], 'little')) * 0x01000193) & 0xffffffff
    c = ''
    while h: h, z = divmod(h, 36); c = '0123456789abcdefghijklmnopqrstuvwxyz'[z] + c
    return c or '0'
if __name__ == '__main__':
    O = {f.parent.name: otisk(json.loads(f.read_text(encoding='utf-8'))) for f in sorted((K / 'lekce').glob('*/lekce.json'))}
    (K / 'otisky.json').write_text(json.dumps(O, indent=0), encoding='utf-8'); print('otisky', len(O))
