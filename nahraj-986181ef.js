// Nahrání hotové lekce ve správě: zadání pro libovolnou AI, načtení souboru, kontrola, náhled a zápis na web jedním uložením.
import { Obraz } from './obraz.js';
const $ = (q, o = document) => o.querySelector(q), $$ = (q, o = document) => [...o.querySelectorAll(q)], JA = ['cs', 'en'], slov = s => String(s ?? '').trim().split(/\s+/).filter(Boolean).length, HEX = /^#[0-9a-f]{6}$/i;
let C, N = {}, DOK = null, zprava = '';
const uloz = () => { try { localStorage.setItem('navrhy', JSON.stringify(N)); } catch {} }, nacti = () => { try { N = JSON.parse(localStorage.getItem('navrhy') ?? '{}'); } catch { N = {}; } };
const slug = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');

/* ---------- zadání: samo o sobě úplné, AI nepotřebuje GitHub ---------- */
export async function dokumenty() { return DOK ??= Object.fromEntries(await Promise.all(['tema', 'autor', 'kreslir', 'overovatel'].map(async f => [f, await fetch(`vyroba/${f}.md`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(f); return r.text(); })]))); }
const ODEVZDANI = `# 4. Odevzdání

Tahle část platí, i kdyby pokyny výš říkaly něco jiného.

Každá lekce je **jeden JSON**. Texty mají tvar z části 2. Navíc v něm bude:
- \`"styl":"skicak"\`
- \`"id"\`: krátký název bez háčků a mezer, třeba \`"sklo"\`
- \`"datum"\`: když je u tématu datum, opiš ho sem přesně, třeba \`"2027-01-06"\`. Jinak nech prázdné, doplní ho web
- \`"znak"\`: malá ikona lekce, třeba \`{"typ":"mesic"}\`
- \`nakres.kresba\`: nákres z části 3, přesně tolik kroků, kolik je v \`nakres.kroky\`
- \`badej.kresba\`: domácí pokus z části 3, přesně 3 kroky
- \`obr\` nebo \`graf\` u každého oddílu v \`text\` a u \`priklad\`

Jak to předat:
1. Když umíš vytvořit soubor, ulož každou lekci jako soubor \`id.json\` ke stažení. Víc lekcí může být i v jednom souboru: \`{"lekce":[{…},{…}]}\`.
2. Když soubor vytvořit neumíš, vypiš JSON do bloku kódu.
3. Když se JSON nevejde do jedné odpovědi, rozděl ho na víc platných JSON. Každý začni stejným \`"id"\` a dej do něj jen některé části, třeba nejdřív texty, potom \`{"id":"sklo","fakta":[…]}\` a nakonec \`{"id":"sklo","nakres":{"kresba":{…}},"badej":{"kresba":{…}}}\`. Web je spojí. Nic nezkracuj a nepiš „atd.“.

Než odevzdáš, ověř, že je to platný JSON: rovné uvozovky, žádné čárky navíc, žádné komentáře. Nikam nic nenahrávej, GitHub nepotřebuješ. Mimo JSON napiš jen, co zůstalo nejisté.`;
export function zadani(pocet, temata) {
  if (!DOK) return 'Načítám pokyny…'; const T = temata.split('\n').map(x => x.trim()).filter(Boolean), vic = pocet > 1, rez = (s, a) => { const n = s.indexOf(a); return (n < 0 ? s : s.slice(0, n)).trim(); }, chce = T.length < pocet;
  const autor = DOK.autor.replace(/^6\. \*\*Obraz nekresli\.\*\*.*$/m, '6. **Nákres.** Do kroků piš jen to, co jde nakreslit jednoduchou kresbou: věci, šipky, pohyb, porovnání množství. Nakreslíš ho podle části 3.').replace('Odpověz jen jedním JSON, bez textu okolo. ', '').replace(/ Limit je 8 hledání a 12 otevřených stránek, tak vybírej\./, ''), kresl = rez(DOK.kreslir, '## Odpověď'), over = rez(DOK.overovatel, 'Počet kroků nákresu').replace(/^Jsi nezávislý.*$/m, 'Než lekci odevzdáš, projdi ji znovu, jako bys ji nepsal a nevěřil jí:').replace(/^2\. Máš 5 hledání a 10 otevřených stránek\. /m, '2. ');
  return `# Úkol

Vyrob ${vic ? `${pocet} lekcí` : 'jednu lekci'} pro český vzdělávací web Jaktože…? (https://jaktoze.cz). Výsledek mi dej jako JSON, na web ho nahraju sám. Nepotřebuješ přístup ke GitHubu. Potřebuješ ale hledat na webu a číst zdroje. Když to neumíš, řekni to hned a lekci nepiš.

${T.slice(0, pocet).length ? `Témata:\n${T.slice(0, pocet).map((t, i) => `${i + 1}. ${t}`).join('\n')}${chce ? `\nZbylá témata (${pocet - T.length}) vyber podle části 1.` : ''}` : `Téma ${vic ? 'každé lekce ' : ''}vyber podle části 1.`}${T.some(t => /^20\d\d-/.test(t)) ? '\nU témat z plánu je den vydání, obor a jádro. Obor zachovej. Jádro nejdřív ověř ve zdrojích, a když neplatí, řekni to a lekci uprav podle pravdy.' : ''}${vic ? '\nDělej je po jedné, každou z jiného oboru, a každou hotovou hned odevzdej.' : ''}

Tohle už na webu je, neopakuj to ani v podobné verzi:
${C.SP().X.map(w => '- ' + w.titul.cs).join('\n')}

# 1. Výběr tématu

${rez(DOK.tema, 'Navrhni v duchu')}

# 2. Text lekce

${autor}

## Kontrola faktů

${over}

# 3. Kresby

${kresl}

${ODEVZDANI}
`;
}

/* ---------- čtení vloženého textu ---------- */
/* najde v textu všechny celé JSON objekty, i když je kolem nich povídání nebo bloky kódu */
function objekty(text) {
  const ven = [], zkus = s => { for (const x of [s, s.replace(/,(\s*[}\]])/g, '$1')]) try { return JSON.parse(x); } catch {} }; let vadne = 0; text = text.replace(/^\uFEFF/, ''); const cel = zkus(text.trim()); if (cel && typeof cel === 'object') return { ven: [cel].flat(), vadne };
  for (let i = 0; i < text.length; i++) { if (text[i] !== '{') continue; let h = 0, u = false, j = i; for (; j < text.length; j++) { const z = text[j]; if (u) { if (z === '\\') j++; else if (z === '"') u = false; } else if (z === '"') u = true; else if (z === '{') h++; else if (z === '}' && !--h) break; } const x = j < text.length ? zkus(text.slice(i, j + 1)) : null; if (x) { ven.push(x); i = j; } else if (j - i > 200) { vadne++; i = Math.min(j, text.length); } } return { ven, vadne };
}
const jeO = x => x && typeof x === 'object' && !Array.isArray(x), slouc = (a, b) => { for (const [k, v] of Object.entries(b)) { if (['__proto__', 'constructor', 'prototype'].includes(k)) continue; if (jeO(v) && jeO(a[k])) slouc(a[k], v); else if (Array.isArray(v) && Array.isArray(a[k]) && v.length === a[k].length && v.every(jeO) && a[k].every(jeO)) v.forEach((x, i) => slouc(a[k][i], x)); else a[k] = v; } return a; };
function oprav(L, O) { // [{cesta:[…],hodnota}|{cesta,smaz}]
  let n = 0; for (const o of O) { let c = [...(o.cesta ?? [])]; if (c[0] === 'kresba') c = ['nakres', ...c]; else if (c[0] === 'pokus') c = ['badej', 'kresba', ...c.slice(1)]; if (!c.length || c.some(k => ['__proto__', 'constructor', 'prototype'].includes(k))) continue; const k = c.pop(), p = c.reduce((a, q) => a?.[q], L); if (!p || typeof p !== 'object') continue; if (o.smaz) Array.isArray(p) ? p.splice(+k, 1) : delete p[k]; else if (k === '+' && Array.isArray(p)) p.push(o.hodnota); else p[k] = o.hodnota; n++; } return n;
}
function vloz(text) {
  const { ven, vadne } = objekty(text), nove = new Set(), S = []; let opr = 0, posl = null; if (!ven.length) return vadne ? 'JSON není celý nebo je v něm chyba. Řekni AI, ať ho pošle znovu a případně rozdělí na víc částí.' : 'V textu není žádný JSON. Zkopíruj celou odpověď, nebo nahraj soubor.';
  for (const x of ven) S.push(...(Array.isArray(x.lekce) ? x.lekce : [x]));
  for (let x of S) {
    if (!jeO(x)) continue; const jedina = Object.keys(N).length === 1 ? Object.keys(N)[0] : null, cil = () => x.id && N[slug(x.id)] ? slug(x.id) : posl ?? jedina;
    if (Array.isArray(x.opravy)) { const id = cil(); if (!id) return 'Opravy nevím, ke které lekci patří. Nejdřív vlož lekci.'; opr += oprav(N[id].L, x.opravy); if ('nevydavat' in x) { N[id].fakta = !x.nevydavat; N[id].nejiste = (x.nejiste ?? []).map(String); } nove.add(id); continue; }
    if (x.hotovo === true && Object.keys(x).length <= 2) continue; if (x.kresba || x.pokus) { const { kresba, pokus, ...z } = x; x = { ...z, ...(kresba ? { nakres: { ...z.nakres, kresba } } : {}), ...(pokus ? { badej: { ...z.badej, kresba: pokus } } : {}) }; }
    if (!['titul', 'text', 'zahada', 'nakres', 'badej', 'fakta', 'kratce', 'hloubka', 'hcisla', 'pojmy', 'dal', 'otazky', 'priklad', 'pohled', 'pohledH'].some(k => k in x)) continue;
    let id = x.id ? slug(x.id) : x.titul ? slug(x.titul.cs) : cil(); if (!id) return 'Část lekce nemá „id“ a nevím, kam patří. Vlož nejdřív texty lekce.'; if (C.SP().X.some(w => w.id === id)) id += '-nova';
    if (N[id]) slouc(N[id].L, x); else N[id] = { L: x }; const L = N[id].L; L.id = id; L.styl = 'skicak'; L.datum ??= ''; if (x.text || x.fakta) N[id].fakta = undefined; posl = id; nove.add(id);
  }
  uloz(); return nove.size ? `${opr ? `Použito oprav: ${opr}. ` : ''}${vadne ? 'Jedna část nešla přečíst, možná nebyla celá. ' : ''}` || 'Načteno.' : 'V souboru jsem lekci nenašel.';
}

/* ---------- kontrola: vážné chyby lekci nepustí na web, drobnosti jen oznámí ---------- */
export function zkontroluj(L) {
  const V = [], M = [], dvo = (o, n) => JA.every(j => typeof o?.[j] === 'string' && o[j].trim()) || (V.push(`${n}: chybí česky nebo anglicky`), false), pole = (o, n, m, x) => Array.isArray(o) && o.length >= m && o.length <= (x ?? m) || (V.push(`${n}: má být ${x && x !== m ? `${m} až ${x}` : m}, je ${Array.isArray(o) ? o.length : 0}`), false), vety = [];
  const veta = (o, n) => { if (dvo(o, n)) for (const j of JA) for (const s of o[j].split(/(?<=[.!?:])\s+(?=[„“"A-ZÁ-Ž0-9])/)) { const k = slov(s), x = j === 'cs' ? 20 : 26; vety.push([j, k]); if (k > x) M.push(`${n} (${j}): dlouhá věta, ${k} slov: ${s.slice(0, 60)}…`); if (/[—–]/.test(s.replace(/\d\s?[–—]\s?\d/g, ''))) M.push(`${n} (${j}): pomlčka místo čárky`); } };
  for (const k of ['titul', 'uvod', 'obor']) dvo(L[k], { titul: 'Název', uvod: 'Úvodní věta', obor: 'Obor' }[k]); if (pole(L.hloubka, 'Podrobněji', 4, 7)) L.hloubka.forEach((o, i) => { dvo(o?.h, `Podrobněji ${i + 1}, nadpis`); if (pole(o?.p, `Podrobněji ${i + 1}, odstavce`, 1, 3)) o.p.forEach(x => dvo(x, `Podrobněji ${i + 1}`)); if (o.vzorec) { dvo(o.vzorec.f, 'Vzorec'); dvo(o.vzorec.t, 'Vysvětlení vzorce'); } }); if (pole(L.hcisla, 'Podrobněji, čísla', 4)) L.hcisla.forEach(o => { dvo(o?.c, 'Podrobněji, číslo'); dvo(o?.t, 'Podrobněji, popis čísla'); }); if (pole(L.pojmy, 'Slovníček', 3, 5)) L.pojmy.forEach(o => { dvo(o?.t, 'Slovníček, pojem'); dvo(o?.p, 'Slovníček, vysvětlení'); }); if (pole(L.stitky, 'Další štítky k oboru', 1, 2)) L.stitky.forEach(x => dvo(x, 'Další štítek')); const z = L.zahada ?? {}; dvo(z.otazka, 'Tip, otázka'); veta(z.odpoved, 'Tip, odpověď');
  if (pole(z.moznosti, 'Tip, možnosti', 6)) z.moznosti.forEach((m, i) => { dvo(m?.t, `Tip, ${i + 1}. možnost`); if (i) veta(m?.proc, `Tip, proč ne ${i + 1}`); }); if (pole(L.kratce, 'Ve třech bodech', 3)) L.kratce.forEach((x, i) => veta(x, `${i + 1}. bod`));
  const K = L.nakres?.kroky; if (pole(K, 'Nákres, kroky', 5, 6)) K.forEach((k, i) => { if (dvo(k?.popis, `Nákres ${i + 1}, popis`)) for (const j of JA) if (slov(k.popis[j]) > (j === 'cs' ? 60 : 80)) M.push(`Nákres ${i + 1} (${j}): moc dlouhý popis`); if (dvo(k?.lenoch, `Nákres ${i + 1}, krátká věta`)) for (const j of JA) if (slov(k.lenoch[j]) > 14) M.push(`Nákres ${i + 1} (${j}): krátká věta přes 14 slov`); });
  const odd = (o, n) => { dvo(o?.h, `${n}, nadpis`); if (pole(o?.p, `${n}, odstavce`, 1, 8)) o.p.forEach(x => veta(x, n)); for (const g of [o?.graf ?? []].flat()) { if (!dvo(g.nadpis, `${n}, graf`) || !pole(g.casti, `${n}, části grafu`, 1, 8)) continue; g.casti.forEach(c => { dvo(c.t, `${n}, graf`); if (!(+c.k >= 0)) V.push(`${n}: graf má vadné číslo`); if (!HEX.test(c.barva ?? '')) c.barva = '#5ab8ff'; }); } if (o && !o.obr && !o.graf) M.push(`${n}: chybí obrázek`); };
  if (pole(L.text, 'Text, části', 2, 5)) L.text.forEach((o, i) => odd(o, `Text ${i + 1}`)); odd(L.priklad, 'Příklad'); if (pole(L.pohled, 'Jiný pohled', 1, 4)) L.pohled.forEach(x => veta(x, 'Jiný pohled')); dvo(L.pohledH, 'Jiný pohled, otázka (pohledH)'); if (pole(L.otazky, 'Kvíz, otázky', 5)) L.otazky.forEach((q, i) => { dvo(q?.q, `Otázka ${i + 1}`); if (pole(q?.a, `Otázka ${i + 1}, možnosti`, 3)) q.a.forEach(a => dvo(a, `Otázka ${i + 1}, možnost`)); veta(q?.proc, `Otázka ${i + 1}, vysvětlení`); });
  const B = L.badej ?? {}; veta(B.zkus, 'Pokus'); if (pole(B.postup, 'Pokus, kroky', 3)) B.postup.forEach(x => dvo(x, 'Pokus, krok')); if (pole(B.ptej, 'Na co se ptát dál', 3)) B.ptej.forEach(x => { dvo(x?.q, 'Na co se ptát dál'); dvo(x?.hledej, 'Na co se ptát dál, hledání'); }); if (pole(B.temata, 'Blízká témata', 3)) B.temata.forEach(x => { for (const k of ['t', 'proc', 'hledej']) dvo(x?.[k], 'Blízká témata'); });
  for (const [k, n, a, b] of [['videa', 'Videa', 1, 6], ['cteni', 'Články', 1, 8]]) if (pole(L.dal?.[k], n, a, b)) L.dal[k].forEach(x => { if (!/^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(x?.url ?? '')) V.push(`${n}: vadný odkaz ${String(x?.url ?? '').slice(0, 60)}`); if (!x?.nazev) V.push(`${n}: chybí název`); x.jazyk = ['cs', 'fr', 'de'].includes(x.jazyk) ? x.jazyk : 'en'; x.kanal ??= k === 'videa' ? '' : undefined; x.delka ??= k === 'videa' ? '' : undefined; if (x?.proc) dvo(x.proc, n); });
  if (!L.dal?.videa?.some(x => /youtu\.?be/.test(x?.url ?? ''))) M.push('Videa: žádné není z YouTube, nebude vidět náhled');
  if (!L.dal?.videa?.some(x => x?.jazyk === 'cs')) M.push('Videa: žádné české, česká verze ukáže anglická'); if (L.dal && !Array.isArray(L.dal.blizke)) L.dal.blizke = [];
  if (!Array.isArray(L.fakta) || L.fakta.length < 5) V.push('Fakta: chybí seznam tvrzení se zdroji'); else { const bez = L.fakta.filter(f => !/^(https?:\/\/|vypocet)/.test(f?.zdroj ?? '')); if (bez.length) V.push(`Fakta bez zdroje: ${bez.length}, třeba „${String(bez[0]?.tvrzeni ?? '').slice(0, 50)}“`); const cit = L.fakta.filter(f => /^http/.test(f?.zdroj ?? '') && !f.citace); if (cit.length) M.push(`Fakta bez úryvku ze zdroje: ${cit.length}`); }
  for (const j of JA) { const n = (L.text ?? []).flatMap(o => o?.p ?? []).reduce((a, p) => a + slov(p?.[j]), 0), [a, b] = j === 'cs' ? [110, 300] : [130, 400]; if (n < a || n > b) M.push(`Text (${j}): ${n} slov, má být ${a} až ${b}`); const W = vety.filter(v => v[0] === j).map(v => v[1]), p = W.reduce((a, c) => a + c, 0) / (W.length || 1); if (p > (j === 'cs' ? 11.5 : 14.5)) M.push(`Věty (${j}): průměr ${p.toFixed(1)} slova, moc dlouhé`); }
  if (!L.nakres?.kresba?.prvky || !Array.isArray(L.nakres.kresba.kroky)) V.push('Kresba: chybí nákres'); else if (K && L.nakres.kresba.kroky.length !== K.length) V.push(`Kresba: nákres má ${L.nakres.kresba.kroky.length} kroků, text jich má ${K.length}`); if (!B.kresba?.prvky || B.kresba?.kroky?.length !== 3) V.push('Kresba: pokus musí mít 3 kroky');
  L.barvy = { pozadi: HEX.test(L.barvy?.pozadi) ? L.barvy.pozadi : '#0b1f3a', pozadi2: HEX.test(L.barvy?.pozadi2) ? L.barvy.pozadi2 : '#1d4a7a', akcent: HEX.test(L.barvy?.akcent) ? L.barvy.akcent : '#ffd166' }; if (typeof L.znak?.typ !== 'string') delete L.znak; return { V: [...new Set(V)], M: [...new Set(M)] };
}

/* ---------- kreslení náhledů ---------- */
async function kresby(L) {
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;left:-3000px;top:0;background:#fdfdfb' })), ven = [], E = [], skutecna = matchMedia; await document.fonts?.ready;
  const udelej = async (kresba, pop, w, h, uvod) => {
    if (!kresba?.prvky) return; el.style.width = w + 'px'; el.style.height = h + 'px'; el.replaceChildren(); const J = new Obraz(el); try { await J.nahraj({ styl: 'skicak', nakres: { kresba } }, L.barvy); } catch (x) { E.push(`${pop}: ${x.message}`); return; } const q = J.q; q.io.disconnect(); q.ro.disconnect(); q.klid = { matches: false }; q.velikost(); let min = null;
    for (let i = uvod ? -1 : 0; i < kresba.kroky.length; i++) {
      const jm = i < 0 ? 'Úvod' : `${pop} ${i + 1}`; try { q.p = q.cil = i; q.u = 1; q.pauza = 9; q.t = 3 + i; q.snimek(0); q.snimek(0); } catch (x) { E.push(`${jm}: nejde nakreslit (${x.message})`); continue; }
      const c = document.createElement('canvas'), r = 2; c.width = w * r; c.height = h * r; const x = c.getContext('2d'); x.scale(r, r); x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); x.drawImage(q.c, 0, 0, w, h);
      const m = document.createElement('canvas'); m.width = 40; m.height = Math.round(40 * h / w); const y = m.getContext('2d', { willReadFrequently: true }); y.drawImage(c, 0, 0, m.width, m.height); const d = y.getImageData(0, 0, m.width, m.height).data; let pl = 0, zm = 0; for (let k = 0; k < d.length; k += 4) { if (Math.abs(d[k] - 253) + Math.abs(d[k + 1] - 253) + Math.abs(d[k + 2] - 251) > 30) pl++; if (min) zm += Math.abs(d[k] - min[k]) + Math.abs(d[k + 1] - min[k + 1]) + Math.abs(d[k + 2] - min[k + 2]); } const n = d.length / 4; if (pl / n < .05) E.push(`${jm}: obrázek je skoro prázdný`); if (min && uvod && zm / n / 765 < .004) E.push(`${jm}: proti předchozímu se skoro nic nezměnilo`); min = d;
      x.font = '600 15px Onest, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const p of q.popisky) if (p.videt > .5 && p.misto && p.text?.cs) { const [px, py] = p.misto, s = x.measureText(p.text.cs).width; x.fillStyle = '#fdfdfbeb'; x.beginPath(); x.roundRect(px - s / 2 - 7, py - 11, s + 14, 22, 8); x.fill(); x.fillStyle = '#1b2559'; x.fillText(p.text.cs, px, py + 1); } ven.push({ jm, c, w, h });
    } q.d = null;
  };
  try { await udelej(L.nakres?.kresba, 'Krok', 390, 480, true); await udelej(L.badej?.kresba, 'Pokus', 480, 317, false); } finally { el.remove(); } return { ven, E };
}
function arch(L, O) { // všechny snímky na jednom obrázku, aby je šlo ukázat AI
  const s = 4, W = 400, H = 530, c = document.createElement('canvas'); c.width = s * W; c.height = Math.ceil(O.length / s) * H; const x = c.getContext('2d'); x.fillStyle = '#d9dee9'; x.fillRect(0, 0, c.width, c.height); x.font = '600 22px Onest, sans-serif'; O.forEach((o, i) => { const X = i % s * W + 5, Y = Math.floor(i / s) * H; x.fillStyle = '#1b2559'; x.fillText(o.jm, X + 4, Y + 28); x.drawImage(o.c, X, Y + 40, 390, 390 * o.h / o.w); }); return c;
}

/* ---------- obrazovka ---------- */
const CH = {}; // výsledky kontroly a snímky, žijí jen v paměti
export async function nahravani(c, kam) {
  C = c; nacti(); kam.innerHTML = `<section><h2>Nahrát hotovou lekci</h2><p>Vlož odpověď AI, nebo vyber soubor, který vyrobila. Klidně postupně po částech.</p><textarea class="pole" id="vlz" rows="4" placeholder="Sem vlož text od AI" aria-label="Text od AI"></textarea><div class="tlr"><button class="a" data-n="vloz">Načíst text</button><label class="b soub">Vybrat soubor<input type="file" id="sou" accept=".json,.txt,.md,application/json,text/plain,text/markdown" multiple></label></div><p id="hl7" class="hlaska" aria-live="polite">${C.e(zprava)}</p></section><div id="nav"></div>`;
  $('#sou').onchange = async v => { const F = [...v.target.files]; if (!F.length) return; $('#hl7').textContent = 'Čtu soubor…'; const T = await Promise.all(F.map(f => f.size < 3e6 ? f.text() : '')); zprava = [...new Set(T.map(vloz))].join(' '); if (C.plati()) nahravani(C, kam); }; kam.onclick = v => klik(v, kam); seznam();
}
async function seznam() {
  const O = $('#nav'), ID = Object.keys(N); if (!O) return; O.innerHTML = `${ID.length > 1 ? `<div class="tlr" style="margin-bottom:20px"><button class="a" data-n="vsechny">Přidat na web všechny bez chyb</button></div>` : ''}${ID.map(id => `<section class="nvr" data-id="${id}"><h2>${C.e(N[id].L.titul?.cs ?? id)}</h2><div class="vys"><p class="mute">Kreslím a kontroluju…</p></div></section>`).join('')}`;
  for (const id of ID) { const L = N[id].L; let R; try { R = zkontroluj(L); } catch (x) { R = { V: [`Lekce má neznámý tvar (${x.message})`], M: [] }; } let K = { ven: [], E: [] }; try { K = await kresby(L); } catch (x) { K.E.push('Kresby se nepodařilo nakreslit: ' + x.message); } for (const x of K.E) (/nejde nakreslit|Neznámý|neznámý|nepodařilo|Pokus: |Krok: /.test(x) ? R.V : R.M).push(x); CH[id] = { ...R, K }; uloz(); if (!$('#nav') || !N[id]) return; karta(id); }
}
function karta(id) {
  const s = $(`.nvr[data-id="${id}"] .vys`), { V, M, K } = CH[id], n = N[id], sez = (X, k) => X.length ? `<ul class="${k}">${X.slice(0, 40).map(x => `<li>${C.e(x)}</li>`).join('')}</ul>` : ''; if (!s) return;
  s.innerHTML = `<div class="sni"></div>${V.length ? `<p class="ne"><b>Zatím ji na web dát nejde.</b> Chyb: ${V.length}</p>${sez(V, 'vaz')}` : '<p class="ok"><b>Lekce je celá.</b></p>'}${M.length ? `<details><summary>Drobnosti (${M.length})</summary>${sez(M, 'dro')}</details>` : ''}
  <p class="${n.fakta ? 'ok' : 'mute'}">${n.fakta === true ? 'Fakta zkontrolovala druhá AI.' : n.fakta === false ? '<b class="ne">Druhá AI říká, že lekce nemá vyjít.</b>' : 'Fakta zatím kontrolovala jen AI, která lekci psala.'}${n.nejiste?.length ? ` Nejisté: ${n.nejiste.map(C.e).join('; ')}` : ''}</p>
  <div class="tlr"><button class="a" data-n="pridej" ${V.length || n.fakta === false ? 'disabled' : ''}>Přidat na web</button>${V.length ? '' : `<a class="b tl" href="#navrh.${id}">Projít celou lekci</a>`}</div>
  <h3>Vylepšit s AI</h3><p class="mute">Zkopíruj, vlož do chatu a odpověď vlož zase nahoru.</p><div class="tlr">${V.length || M.length ? '<button class="b" data-n="chyby">Opravit chyby</button>' : ''}<button class="b" data-n="fakta">Zkontrolovat fakta v jiné AI</button>${K.ven.length ? '<button class="b" data-n="obr">Opravit kresby</button>' : ''}<button class="c" data-n="zahod">Zahodit lekci</button></div><p class="hlaska" aria-live="polite"></p>`;
  const f = $('.sni', s); for (const o of K.ven) { const d = document.createElement('figure'); o.c.style.cssText = ''; d.append(o.c, Object.assign(document.createElement('figcaption'), { textContent: o.jm })); f.append(d); }
}
const TVAR = id => `Odpověz jen JSON v tomhle tvaru, nic jiného neposílej:\n{"id":"${id}","opravy":[{"cesta":["text",0,"p",1,"cs"],"hodnota":"nové znění"},{"cesta":["nakres","kresba","popisky",3],"smaz":true}]}\nCesta je místo v JSON lekce, pořadí se počítá od nuly. Novou položku na konec seznamu přidáš slovem "+". Když mažeš víc položek stejného seznamu, začni od nejvyššího čísla.`;
async function zkopiruj(b, t, kam, pozn) { try { await navigator.clipboard.writeText(t); kam.textContent = pozn; } catch { const a = Object.assign(document.createElement('textarea'), { className: 'pole', value: t, rows: 6 }); kam.replaceChildren('Kopírování nejde, zkopíruj text ručně:', a); a.select(); } }
async function klik(v, kam) {
  const b = v.target.closest('[data-n]'); if (!b) return; const a = b.dataset.n, s = b.closest('.nvr'), id = s?.dataset.id, h = s && $('.hlaska', s);
  if (a === 'vloz') { const t = $('#vlz').value; zprava = t.trim() ? vloz(t) : 'Nejdřív sem vlož text.'; nahravani(C, kam); }
  else if (a === 'zahod') { if (b.dataset.jo) { delete N[id]; delete CH[id]; uloz(); zprava = ''; nahravani(C, kam); } else { b.dataset.jo = 1; b.textContent = 'Opravdu zahodit?'; } }
  else if (a === 'chyby') zkopiruj(b, `V lekci „${N[id].L.titul?.cs ?? id}“, kterou jsi vyrobil, našla kontrola tyhle chyby:\n${[...CH[id].V, ...CH[id].M].map(x => '- ' + x).join('\n')}\n\nOprav je. ${TVAR(id)}\nKdyž chybí celá část, pošli ji jako {"id":"${id}", …} se stejnými názvy jako v lekci.`, h, 'Zkopírováno. Vlož to do chatu, kde lekce vznikla.');
  else if (a === 'fakta') { await dokumenty().catch(() => {}); if (!DOK) { h.textContent = 'Pokyny se nepodařilo načíst.'; return; } const { nakres, badej, ...z } = N[id].L, J = { ...z, nakres: { kroky: nakres?.kroky }, badej: { ...badej, kresba: undefined } }; zkopiruj(b, `${DOK.overovatel.replace('{"opravy":', `{"id":"${id}","opravy":`)}\n\nLekce:\n${JSON.stringify(J, (k, v) => ['obr', 'graf', 'barvy', 'znak', 'styl'].includes(k) ? undefined : v)}`, h, 'Zkopírováno. Vlož to do nového chatu, nejlíp v jiné AI, která umí hledat na webu.'); }
  else if (a === 'obr') { const A = arch(N[id].L, CH[id].K.ven); A.toBlob(B => { const u = URL.createObjectURL(B), o = Object.assign(document.createElement('a'), { href: u, download: `snimky-${id}.png` }); o.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }); zkopiruj(b, `Na obrázku je, jak web nakreslil lekci „${N[id].L.titul?.cs ?? id}“ (úvod, kroky nákresu a pokus). Prohlédni si každý snímek jako přísný výtvarný redaktor: je věc na první pohled poznat, je dost velká, nic se nepřekrývá, není uříznutá, sedí k větě?\n\nVěty ke krokům:\n${(N[id].L.nakres?.kroky ?? []).map((k, i) => `${i + 1}. ${k.lenoch?.cs ?? ''}`).join('\n')}\n\nCo není dobré, oprav v nakres.kresba a badej.kresba. ${TVAR(id)}`, h, 'Obrázek se stáhl a text je zkopírovaný. Do chatu dej obojí.'); }
  else if (a === 'pridej' || a === 'vsechny') { const ID = a === 'pridej' ? [id] : Object.keys(N).filter(x => CH[x] && !CH[x].V.length && N[x].fakta !== false), p = h ?? $('#hl7'); if (!ID.length) { p.textContent = 'Žádná lekce zatím není bez chyb, nebo se ještě kontrolují.'; return; } $$('[data-n=pridej],[data-n=vsechny]').forEach(x => { x.disabled = true; }); p.textContent = 'Ukládám na web…'; const o = await naWeb(ID).catch(x => ({ chyba: x.message })); if (!C.plati()) return; if (o.chyba) { p.textContent = o.chyba; $$('[data-n=pridej],[data-n=vsechny]').forEach(x => { x.disabled = false; }); return; } ID.forEach(x => { delete N[x]; delete CH[x]; }); uloz(); zprava = `${o.text} Obrázek do knihovny a úplnou kontrolu dodělá web sám během pár minut.`; C.hotovo(o.X, o.sha); }
}

/* ---------- zápis: všechny soubory jedním uložením ---------- */
async function naWeb(ID) {
  if (C.SP().zmena) return { chyba: 'V záložce Lekce máš neuložené změny. Nejdřív je ulož nebo vrať.' }; const g = async (c, o) => { const r = await C.gh('/' + c, o); if (!r) throw Error('GitHub neodpovídá. Zkus to znovu.'); if (!r.ok) throw Error(C.chybaZ(r)); return r.json(); }, J = o => ({ method: 'POST', body: JSON.stringify(o) });
  const ref = await g('git/ref/heads/main'), kom = await g('git/commits/' + ref.object.sha), cti = async f => JSON.parse(C.z8((await g(`contents/${f}?ref=${ref.object.sha}`)).content)), X = await cti('tyden.json'), O = await cti('overeno.json').catch(() => []), S = [], d = C.dnes(); const obs = new Set(X.filter(w => !w.vypnuto).map(w => w.datum)), dny = [];
  for (const id of ID) { if (X.some(w => w.id === id)) return { chyba: `Lekce ${id} už na webu je.` }; const L = structuredClone(N[id].L); let den = /^20\d\d-\d\d-\d\d$/.test(L.datum ?? '') && L.datum >= d && !obs.has(L.datum) ? L.datum : d; while (obs.has(den)) den = C.plus(den, 1); obs.add(den); L.datum = den; dny.push(C.den(L.datum)); if (N[id].fakta && !O.includes(id)) O.push(id);
    X.push({ id, datum: L.datum, titul: L.titul, obor: L.obor, stitky: L.stitky, uvod: L.uvod, hledat: Object.fromEntries(JA.map(j => [j, [L.uvod[j], L.zahada.otazka[j], ...L.text.map(o => o.h[j]), L.priklad.h[j]].join(' ')])), styl: 'skicak', ...L.barvy }); S.push({ path: `lekce/${id}/lekce.json`, content: JSON.stringify(L, null, 1) }); }
  X.sort((a, b) => a.datum.localeCompare(b.datum)); S.push({ path: 'tyden.json', content: JSON.stringify(X) }, { path: 'overeno.json', content: JSON.stringify(O) });
  const strom = await g('git/trees', J({ base_tree: kom.tree.sha, tree: S.map(s => ({ ...s, mode: '100644', type: 'blob' })) })), novy = await g('git/commits', J({ message: `Nové lekce ze správy: ${ID.join(', ')}`, tree: strom.sha, parents: [ref.object.sha] })); await g('git/refs/heads/main', { method: 'PATCH', body: JSON.stringify({ sha: novy.sha }) });
  return { X, sha: strom.tree?.find(t => t.path === 'tyden.json')?.sha, text: `Přidáno: ${dny.join(', ')}` };
}
