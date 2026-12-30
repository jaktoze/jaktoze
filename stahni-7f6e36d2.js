// Lekce ke stažení pro učitele: PDF a prezentace. Všechno se složí v prohlížeči, na webu nic nezabírá místo.
import { Obraz } from './obraz.js';
const V = 480, H = 540, R = 2; // rozměr obrázku kroku a jeho hustota
const T = {
  cs: { web: 'Jaktože…?', tip: 'Co myslíš?', struc: 'Stručně', nakres: 'Krok za krokem', pohled: 'Jiný pohled', zkus: 'Zkus si to', ot: 'Otázky', ot1: 'Otázka', odp: 'Odpovědi pro učitele', tipo: 'Co myslíš?', zdr: 'Odkud to víme', pravo: 'Použití', lic: 'Lekci můžete používat, upravovat i šířit. Uveďte zdroj jaktoze.cz.', ai: 'Text a obrázky vytvořila AI, fakta porovnala s uvedenými zdroji. I tak se může splést.', spr: 'Správně', str: 'strana', ptej: 'Na co se ptát dál' },
  en: { web: 'Jaktože…?', tip: 'What do you think?', struc: 'In brief', nakres: 'Step by step', pohled: 'Another view', zkus: 'Try it yourself', ot: 'Questions', ot1: 'Question', odp: 'Answers for teachers', tipo: 'What do you think?', zdr: 'How we know', pravo: 'Using this lesson', lic: 'You can use, change and share this lesson. Please credit jaktoze.cz.', ai: 'An AI made the text and pictures and checked the facts against the listed sources. It can still be wrong.', spr: 'Correct', str: 'page', ptej: 'What to ask next' }
};
const skript = {}, nacti = s => skript[s] ??= new Promise((ok, ne) => { const e = document.createElement('script'); e.src = new URL('./' + s, import.meta.url); e.onload = ok; e.onerror = () => { delete skript[s]; ne(Error('Nenačteno: ' + s)); }; document.head.append(e); });
// pořadí odpovědí se zamíchá podle názvu lekce, v PDF i prezentaci je tedy stejné
const micha = (n, klic) => { let s = 7; for (const c of klic) s = (s * 31 + c.charCodeAt(0)) >>> 0; const a = [...Array(n).keys()]; for (let i = n - 1; i; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PISM = 'ABCDEF', zdroje = L => [...new Set(L.fakta.map(f => f.zdroj).filter(z => /^https:\/\//.test(z)))];

const popisky = (x, q, l, plochy, L) => { x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const p of q.popisky) { if (p.videt < .3 || p.d.style.display === 'none' || +p.d.style.opacity < .3) continue; const [a, b, sir, vys] = p.misto; x.font = `650 ${p.def?.velky || p.d.classList.contains('velky') ? 28 : 19}px Onest,system-ui,sans-serif`; x.fillStyle = plochy ? '#fdfdfbe8' : L.barvy.pozadi + 'cc'; x.beginPath(); x.roundRect(a - sir + 2, b - vys, 2 * sir - 4, 2 * vys, 8); x.fill(); x.fillStyle = plochy ? '#1b2559' : '#f6f9fa'; x.fillText(p.text[l], a, b + 1); }
};
export async function obrazky(L, l) { // obálka a všechny kroky i s popisky
  const el = document.createElement('div'); el.className = 'jev vyvoz'; if (!document.getElementById('vyvoz-styl')) { const y = document.createElement('style'); y.id = 'vyvoz-styl'; y.textContent = '.vyvoz .popisky span{font:650 19px/1.2 Onest,system-ui,sans-serif!important;padding:2px 8px!important}.vyvoz .popisky .velky{font-size:28px!important}'; document.head.append(y); } el.style.cssText = `position:fixed;left:-3000px;top:0;width:${V}px;height:${H}px`; document.body.append(el);
  try {
    await document.fonts?.ready; const O = new Obraz(el); O.jazyk = l; await O.nahraj(L, L.barvy); const q = O.q, plochy = L.styl === 'skicak'; q.aktivni = false; q.io.disconnect(); q.ro.disconnect();
    if (plochy) { Object.assign(q, { w: V, h: H, dpr: R }); q.c.width = V * R; q.c.height = H * R; } else { q.r.setPixelRatio(R); q.velikost(); }
    const ven = [];
    for (let i = -1; i < L.nakres.kroky.length; i++) {
      q.p = q.cil = i; q.t = 3; if (plochy) { q.u = q.hyb() ? 1 : 0; q.kresli(); q.kresli(); } else { q.tazeni = [0, 0]; q.snimek(0); q.snimek(0); }
      const c = document.createElement('canvas'); c.width = V * R; c.height = H * R; const x = c.getContext('2d'); x.scale(R, R);
      if (plochy) x.fillStyle = '#fdfdfb'; else { const g = x.createRadialGradient(V / 2, H * .42, 0, V / 2, H * .42, H * .74); g.addColorStop(0, L.barvy.pozadi2); g.addColorStop(1, L.barvy.pozadi); x.fillStyle = g; } x.fillRect(0, 0, V, H);
      x.drawImage(plochy ? q.c : q.r.domElement, 0, 0, V, H); x.textAlign = 'center'; x.textBaseline = 'middle';
      popisky(x, q, l, plochy, L);
      ven.push(c.toDataURL('image/jpeg', .88)); await new Promise(r => setTimeout(r)); // ať telefon mezi obrázky dýchá
    }
    if (!plochy) { q.r.dispose(); q.r.forceContextLoss(); } return ven;
  } finally { el.remove(); }
}
export async function pokus(L, l) { // tři nakreslené kroky pokusu
  const k = L.badej.kresba; if (!k) return []; const { Platno } = await import('./platno.js'), w = 480, h = 320, el = document.createElement('div'); el.className = 'jev vyvoz'; el.style.cssText = `position:fixed;left:-3000px;top:0;width:${w}px;height:${h}px`; document.body.append(el);
  try { const q = new Platno(el); q.jazyk = l; q.aktivni = false; q.io.disconnect(); q.ro.disconnect(); await q.nahraj(k, L.barvy); Object.assign(q, { w, h, dpr: R }); q.c.width = w * R; q.c.height = h * R; const ven = [];
    for (let i = 0; i < k.kroky.length; i++) { q.p = q.cil = i; q.t = 2; q.u = q.hyb() ? 1 : 0; q.kresli(); q.kresli(); const c = document.createElement('canvas'); c.width = w * R; c.height = h * R; const x = c.getContext('2d'); x.scale(R, R); x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); x.drawImage(q.c, 0, 0, w, h); popisky(x, q, l, 1, L); ven.push(c.toDataURL('image/jpeg', .88)); }
    return ven; } finally { el.remove(); }
}
const barva = L => L.styl === 'skicak' ? '#d3203a' : L.barvy.pozadi2;
const datum = (L, l) => { const [r, m, d] = L.datum.split('-'); return l === 'cs' ? `${+d}. ${+m}. ${r}` : `${+d}/${+m}/${r}`; };

export async function prezentace(L, l) {
  const [O, Po] = await Promise.all([obrazky(L, l), pokus(L, l), nacti('pptxgen.bundle.js')]), k = T[l], c = o => o[l], P = new globalThis.PptxGenJS(), B = barva(L).slice(1), INK = '1B2559', F = 'Arial';
  P.layout = 'LAYOUT_WIDE'; P.title = c(L.titul); P.author = P.company = k.web; // 13,33 × 7,5 palce
  const S = 7.5 * V / H, snimek = (n, pozn) => { const s = P.addSlide(); s.background = { color: 'FFFFFF' }; if (n) s.addText(n, { x: .7, y: .45, w: 11.9, h: .95, fontFace: F, fontSize: 32, bold: true, color: B, valign: 'middle', margin: 0, fit: 'shrink' }); s.addText('jaktoze.cz', { x: 11.2, y: 6.98, w: 1.7, h: .3, fontFace: F, fontSize: 11, color: '8890A8', align: 'right', margin: 0 }); if (pozn) s.addNotes(pozn); return s; };
  const obr = (n, i, pozn) => { const s = snimek('', pozn); s.addImage({ data: O[i], x: 0, y: 0, w: S, h: 7.5, altText: n }); return s; }, vpravo = { x: S + .6, w: 13.33 - S - 1.2, fontFace: F, margin: 0 };
  let s = obr(c(L.titul), 0, `${c(L.uvod)}\n\n${k.lic}`); s.addText(c(L.titul), { ...vpravo, y: 1.5, h: 2.7, fontSize: 40, bold: true, color: B, valign: 'bottom', fit: 'shrink' }); s.addText(c(L.uvod), { ...vpravo, y: 4.4, h: 2, fontSize: 20, color: INK, valign: 'top' });
  const volby = (s, q, m, y) => { s.addText(q, { x: .7, y: 1.35, w: 11.9, h: y - 1.55, fontFace: F, fontSize: 26, color: INK, valign: 'middle', margin: 0, fit: 'shrink' }); m.forEach((t, i) => { const dva = m.length > 3, x = dva ? .7 + (i % 2) * 6.05 : .7, w = dva ? 5.85 : 11.9, r = dva ? i >> 1 : i; s.addText([{ text: `${PISM[i]}  `, options: { bold: true, color: B } }, { text: t, options: { color: INK } }], { shape: P.ShapeType.roundRect, rectRadius: .12, x, y: y + r * 1.22, w, h: 1.05, fill: { color: 'F1F4FA' }, fontFace: F, fontSize: 20, valign: 'middle', margin: 10, fit: 'shrink' }); }); };
  const z = L.zahada, zo = micha(z.moznosti.length, L.id + 'z'); volby(snimek(k.tip, `${k.spr}: ${PISM[zo.indexOf(0)]}. ${c(z.moznosti[0].t)}\n${c(z.odpoved)}\n\n${zo.filter(i => i).map(i => `${PISM[zo.indexOf(i)]}: ${c(z.moznosti[i].proc)}`).join('\n')}`), c(z.otazka), zo.map(i => c(z.moznosti[i].t)), 3.05);
  L.nakres.kroky.forEach((q, i) => { s = obr(c(q.lenoch), i + 1, c(q.popis)); s.addText(`${i + 1}`, { ...vpravo, y: 1.1, h: .8, fontSize: 36, bold: true, color: B }); s.addText(c(q.lenoch), { ...vpravo, y: 2, h: 3.9, fontSize: 30, bold: true, color: INK, valign: 'top', fit: 'shrink' }); });
  const body = (n, t, pozn, v = t.join('').length > 520 ? 20 : 24) => { const s = snimek(n, pozn); s.addText(t.map((x, i) => ({ text: x, options: { breakLine: i < t.length - 1, paraSpaceAfter: 16 } })), { x: .7, y: 1.6, w: 11.9, h: 5.1, fontFace: F, fontSize: v, color: INK, valign: 'top', margin: 0, fit: 'shrink' }); };
  body(k.struc, L.kratce.map(c), L.text.map(o => `${c(o.h)}\n${o.p.map(c).join('\n')}`).join('\n\n'), 26);
  body(c(L.priklad.h), L.priklad.p.map(c)); body(k.pohled, L.pohled.map(c));
  L.otazky.forEach((q, i) => { const o = micha(q.a.length, L.id + i); volby(snimek(`${k.ot1} ${i + 1}`, `${k.spr}: ${PISM[o.indexOf(0)]}. ${c(q.a[0])}\n${c(q.proc)}`), c(q.q), o.map(j => c(q.a[j])), 3.05); });
  if (Po.length) { const s = snimek(k.zkus, c(L.badej.zkus)); Po.forEach((o, i) => { const x = .7 + i * 4.05; s.addImage({ data: o, x, y: 1.6, w: 3.8, h: 3.8 * 2 / 3, altText: c(L.badej.postup[i]) }); s.addText([{ text: `${i + 1}  `, options: { bold: true, color: B } }, { text: c(L.badej.postup[i]), options: { color: INK } }], { x, y: 4.35, w: 3.8, h: 2.3, fontFace: F, fontSize: 20, valign: 'top', margin: 0, fit: 'shrink' }); }); } else body(k.zkus, [c(L.badej.zkus)], '', 26); body(k.ptej, L.badej.ptej.map(x => c(x.q)), '', 26);
  const Z = zdroje(L), N = 18; for (let q = 0; q < Z.length; q += N) { const C = Z.slice(q, q + N); s = snimek(k.zdr); s.addText(C.map((u, i) => ({ text: u.length > 120 ? u.slice(0, 117) + '…' : u, options: { hyperlink: { url: u }, breakLine: i < C.length - 1 } })), { x: .7, y: 1.5, w: 11.9, h: 5.2, fontFace: F, fontSize: 12, valign: 'top', margin: 0 }); }
  body(k.pravo, [k.lic, k.ai], '', 22);
  return P.write({ outputType: 'blob' });
}

export async function pdf(L, l) {
  const pis = n => fetch(new URL(`./pismo-${n}.ttf`, import.meta.url)).then(r => { if (!r.ok) throw Error('Nenačteno písmo'); return r.arrayBuffer(); });
  const [O, Po, a, b] = await Promise.all([obrazky(L, l), pokus(L, l), pis('text'), pis('tucne'), nacti('pdf-lib.min.js'), nacti('fontkit.umd.min.js')]), { PDFDocument, rgb, PDFString } = globalThis.PDFLib, k = T[l], c = o => o[l];
  const D = await PDFDocument.create(); D.registerFontkit(globalThis.fontkit); const f = await D.embedFont(a), F = await D.embedFont(b), hx = h => rgb(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)), B = hx(barva(L)), INK = hx('#1b2559'), SED = hx('#5b6480'), KR = 50, SIR = 595 - 2 * KR; D.setTitle(c(L.titul), { showInWindowTitleBar: true }); D.setAuthor(k.web); D.setLanguage(l);
  let s, y; const nova = () => { s = D.addPage([595, 842]); y = 842 - 52; }, misto = h => { if (y - h < 58) nova(); };
  const lam = (t, p, v, w) => { const r = []; for (const od of String(t).split('\n')) { let q = ''; for (const x of od.split(' ')) { const n = q ? q + ' ' + x : x; if (p.widthOfTextAtSize(n, v) > w && q) { r.push(q); q = x; } else q = n; } r.push(q); } return r; }; // zalomení řádků
  const text = (t, { p = f, v = 11.5, w = SIR, x = KR, r = 1.45, za = 8, b = INK } = {}) => { for (const q of lam(t, p, v, w)) { misto(v * r); y -= v * r; s.drawText(q, { x, y: y + v * .3, size: v, font: p, color: b }); } y -= za; };
  const nadpis = (t, v = 17, dal = 60) => { misto(v * 2 + dal); y -= 12; text(t, { p: F, v, b: B, r: 1.25, za: 5 }); };
  const moznosti = (m, dva) => { const w = dva ? SIR / 2 - 10 : SIR; for (let i = 0; i < m.length; i += dva ? 2 : 1) { const R = (dva ? [i, i + 1] : [i]).map(j => lam(m[j], f, 11.5, w - 22)), h = Math.max(...R.map(r => r.length)) * 16 + 5; misto(h); R.forEach((r, n) => { const x = KR + n * (SIR / 2 + 5); s.drawText(PISM[i + n], { x, y: y - 12, size: 11.5, font: F, color: B }); r.forEach((q, j) => s.drawText(q, { x: x + 20, y: y - 12 - j * 16, size: 11.5, font: f, color: INK })); }); y -= h; } y -= 8; };
  nova(); const I = []; for (const o of O) I.push(await D.embedJpg(o));
  { const w = 215, h = w * H / V, x = 595 - KR - w, y0 = y; s.drawImage(I[0], { x, y: y - h, width: w, height: h }); text(`${k.web}  ${datum(L, l)}`, { p: F, v: 11, b: SED, w: SIR - w - 24, za: 14 }); text(c(L.titul), { p: F, v: 27, b: B, r: 1.15, w: SIR - w - 24, za: 10 }); text(c(L.uvod), { v: 13, w: SIR - w - 24 }); y = Math.min(y, y0 - h - 8); }
  const z = L.zahada, zo = micha(z.moznosti.length, L.id + 'z'); nadpis(k.tip, 17, 150); text(c(z.otazka), { p: F, v: 13 }); moznosti(zo.map(i => c(z.moznosti[i].t)), 1);
  nadpis(k.struc); L.kratce.forEach(x => text(c(x), { v: 13, za: 7 }));
  nova(); nadpis(k.nakres); { const w = 172, h = w * H / V, x = KR + w + 22, W = SIR - w - 22; L.nakres.kroky.forEach((q, i) => { misto(Math.max(h, 34 + lam(`${i + 1}. ${c(q.lenoch)}`, F, 14, W).length * 18.2 + lam(c(q.popis), f, 11.5, W).length * 16.7) + 14); const y0 = y; s.drawImage(I[i + 1], { x: KR, y: y0 - h, width: w, height: h }); y = y0 - 26; text(`${i + 1}. ${c(q.lenoch)}`, { p: F, v: 14, x, w: W, r: 1.3 }); text(c(q.popis), { x, w: W, b: SED }); y = Math.min(y - 12, y0 - h - 14); }); }
  nova(); for (const o of L.text) { nadpis(c(o.h), 15); o.p.forEach(p => text(c(p))); } nadpis(c(L.priklad.h), 15); L.priklad.p.forEach(p => text(c(p))); nadpis(k.pohled, 15); if (L.pohledH) text(c(L.pohledH), { p: F, za: 3 }); L.pohled.forEach(p => text(c(p))); nadpis(k.zkus, 15, 190); if (Po.length) { const w = (SIR - 24) / 3, h = w * 2 / 3, N = L.badej.postup.map((x, i) => lam(`${i + 1}. ${c(x)}`, f, 10.5, w)), v = h + 10 + Math.max(...N.map(r => r.length)) * 14.5; misto(v); for (const [i, o] of Po.entries()) { const x = KR + i * (w + 12); s.drawImage(await D.embedJpg(o), { x, y: y - h, width: w, height: h }); N[i].forEach((q, j) => s.drawText(q, { x, y: y - h - 15 - j * 14.5, size: 10.5, font: f, color: INK })); } y -= v + 8; } else text(c(L.badej.zkus));
  nova(); nadpis(k.ot); L.otazky.forEach((q, i) => { const o = micha(q.a.length, L.id + i); misto(100); text(`${i + 1}. ${c(q.q)}`, { p: F, za: 4 }); moznosti(o.map(j => c(q.a[j]))); });
  nova(); nadpis(k.odp); text(`${k.tipo} ${PISM[zo.indexOf(0)]}. ${c(z.moznosti[0].t)}`, { p: F, za: 3 }); text(c(z.odpoved)); for (const i of zo.filter(i => i)) text(`${PISM[zo.indexOf(i)]}: ${c(z.moznosti[i].proc)}`, { v: 10, za: 4, b: SED }); y -= 8;
  L.otazky.forEach((q, i) => { const o = micha(q.a.length, L.id + i); text(`${i + 1}. ${PISM[o.indexOf(0)]}. ${c(q.a[0])}`, { p: F, za: 3 }); text(c(q.proc), { v: 10.5 }); });
  nadpis(k.zdr, 15); for (const u of zdroje(L)) { const R = []; let q = ''; for (const ch of u) { if (f.widthOfTextAtSize(q + ch, 8.5) > SIR) { R.push(q); q = ''; } q += ch; } R.push(q); misto(R.length * 12); for (const t of R) { y -= 12; s.drawText(t, { x: KR, y, size: 8.5, font: f, color: hx('#2457b8') }); s.node.addAnnot(D.context.register(D.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [KR, y - 2, KR + f.widthOfTextAtSize(t, 8.5), y + 9], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(u) } }))); } }
  y -= 16; misto(70); text(k.lic, { v: 10, za: 3 }); text(k.ai, { v: 10, b: SED });
  D.getPages().forEach((g, i, G) => g.drawText(`jaktoze.cz   ${i + 1} / ${G.length}`, { x: KR, y: 30, size: 9, font: f, color: SED })); return new Blob([await D.save()], { type: 'application/pdf' });
}
export async function uloz(blob, jmeno) { // na claude.ai přes jeho okno, všude jinde běžné stažení
  const d = window.claude?.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000))]) : null; if (d) { await d.save({ filename: jmeno, data: blob }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = jmeno; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
