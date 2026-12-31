"""Tmavý vzhled: python3 vyroba/tmavy.py přečte vzhled.css a zapíše tmavy.css (stejná pravidla, jen přepočtené barvy, platí pod html.tm).
Kresby a náčrtky zůstávají na světlé kartě. Po každé změně vzhled.css se musí spustit znovu, dělá to i na_web.sh."""
import colorsys, os, pathlib, re
K = pathlib.Path(os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent.parent)
s = re.sub(r'/\*.*?\*/', '', (K / 'vzhled.css').read_text(encoding='utf-8'), flags=re.S)
SVETLE = re.compile(r'\.popisky|\.jev|\.nac\b|\.nosa|\.nret|\.nkru|\.plakat|\.sti small|\.plam|(?<!:not\()\.zn\b|\.kic')
def rgb(h):
    h = h[1:]; h = ''.join(c * 2 for c in h) if len(h) < 5 else h
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], h[6:]
def hexa(h, l, s, a): return '#' + ''.join(f'{round(max(0, min(1, c)) * 255):02x}' for c in colorsys.hls_to_rgb(h, l, s)) + a
def pozadi(x):
    c, a = rgb(x); h, l, z = colorsys.rgb_to_hls(*c)
    if l >= .74:
        if z < .12 or l > .985: h, z = 228 / 360, .36
        return hexa(h, .125 + (1 - l) * .5, min(z, .36), a)
    if l < .3 and z > .3 and .55 < h < .75: return hexa(h, .36, .36, a)
    return x
def pismo(x):
    c, a = rgb(x); h, l, z = colorsys.rgb_to_hls(*c)
    return hexa(h, 1 - l * .62, min(z, .75), a) if l < .6 else x
B = re.compile(r'#[0-9a-fA-F]{3,8}\b')
def pravidlo(sel, telo):
    sel = sel.strip()
    if SVETLE.search(sel) or 'print' in sel: return ''
    P, D = [], [d for d in telo.split(';') if ':' in d]; syte = any(re.match(r'\s*background', d) and B.search(d) and pozadi(B.search(d)[0]) == B.search(d)[0] for d in D)
    for d in D:
        n, h = d.split(':', 1); n = n.strip()
        if n.startswith('--') or not B.search(h) or 'url(' in h: continue
        if n in ('color', 'stroke', 'fill', 'text-decoration-color', 'caret-color'):
            if syte and n == 'color': continue
            x = B.sub(lambda m: pismo(m[0]), h)
        else: x = B.sub(lambda m: pozadi(m[0]), h)
        if x != h: P.append(f'{n}:{x.strip()}')
    if not P: return ''
    # rozdělit výčet jen na čárkách mimo závorky
    C, z, u = [], 0, ''
    for c in sel:
        z += c in '([' ; z -= c in ')]'
        if c == ',' and not z: C.append(u); u = ''
        else: u += c
    C.append(u); return ','.join(f':where(html.tm) {c.strip()}' for c in C) + '{' + ';'.join(P) + '}'
def blok(s):
    V, i = '', 0
    while (j := s.find('{', i)) >= 0:
        sel = s[i:j].strip(); z, k = 1, j + 1
        while z: z += {'{': 1, '}': -1}.get(s[k], 0); k += 1
        t = s[j + 1:k - 1]; i = k
        if sel.startswith(('@keyframes', '@font-face')): continue
        if sel.startswith('@'):
            u = blok(t); V += f'{sel}{{{u}}}' if u else ''
        elif sel not in (':root', 'html'): V += pravidlo(sel, t)
    return V
RUCNE = '''html.tm{color-scheme:dark;--p:#12172a;--ink:#e9ecf8;--mute:#a9b2d0;--at:#ff8d9c;--li:#3d4870;--pl:#222a47;--mo:#5aaef0;--okp:#173527;--no:#ff96a5;background:var(--p)}
html.tm :is(.il,.vn .nab,.hbo .nab,.po,.jev,#lin .st){--ink:#1b2559;--mute:#4b5583;--li:#c9cfe6;--pl:#eef1f8;--p:#fdfdfb;color:#1b2559;color-scheme:light}
html.tm :is(.il,.nab,.pok .po){background:#fdfdfb;border-radius:20px;overflow:hidden}html.tm .nab{padding:16px 14px;box-sizing:border-box}
html.tm #lin .st{background:#fdfdfb}html.tm #lin .tx>p{padding-top:12px}html.tm .im{background:#fdfdfb}
html.tm :is(.karta .ob,.vkv img,.uci img,.hle img){background-color:var(--ob,#fdfdfb)}
html.tm .sti small:not(.vyj){color:#1b2559}html.tm .hl .zn{color:var(--ink)}
html.tm :is(.pod,.hlo) svg:not(.i) [stroke="#1b2559"]{stroke:#dfe4f7}html.tm .kic{stroke:#1b2559;color:#1b2559}
html.tm .vn.nevi,html.tm .hka .nevi{background:#27305a!important}
html.tm .pod span{background-image:linear-gradient(178deg,transparent 60%,#7a6a1e 62%,#7a6a1e 90%,transparent 92%)}
html.tm :is(#mn .seg,.seg,.nova .seg) [aria-pressed=true]{background:#3a4676;color:#fff}html.tm :is(.obo [aria-pressed=true],.zal [aria-selected=true],#bub,#dny [aria-current] b,.pred [aria-pressed=true]){background:#e9ecf8;color:#1b2559}html.tm .obo [aria-pressed=true] small{color:#4b5583}
html.tm .hci{--zv:#5c5222}html.tm .hci div:nth-child(2){--zv:#24476b}html.tm .hci div:nth-child(3){--zv:#66402c}html.tm .hci div:nth-child(4){--zv:#473c73}html.tm .hci dd{color:#eef0fa}
html.tm .rd em{color:#ffc46b}html.tm .kal .zsk>i{background:#1d2640!important}html.tm .kal .zsk[aria-checked=true]>i{background:#2f9e56!important}html.tm .kal>.ok{background:#1a2e26;box-shadow:inset 0 0 0 1.5px #2f6b45}html.tm .zskr[aria-checked=true]{background:#1c3a29;box-shadow:inset 0 0 0 1.5px #2f6b45}html.tm .pruh i,html.tm .kal u,html.tm :is(.zsk,.zskr)[aria-checked=true]>i{background:#2f9e56}
html.tm .kal .kob{color:#1b2559}'''
(K / 'tmavy.css').write_text('/* Dělá vyroba/tmavy.py z vzhled.css, neupravovat ručně */\n' + blok(s) + '\n' + RUCNE + '\n', encoding='utf-8')
if __name__ == '__main__': print('tmavý vzhled', (K / 'tmavy.css').stat().st_size, 'znaků')
