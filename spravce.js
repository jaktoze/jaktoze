// Správa webu. Načítá se jen na #spravce. Klíče zůstávají v tomhle zařízení, posílají se jen na api.github.com a na GoatCounter.
const REPO = 'https://api.github.com/repos/jaktoze/jaktoze', $ = (q, o = document) => o.querySelector(q), $$ = (q, o = document) => [...o.querySelectorAll(q)];
const cti = k => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } }, uloz = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const gh = (c = '', o = {}) => fetch(REPO + c, { cache: 'no-store', ...o, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + (o.klic ?? cti('spravce-klic')) } }).catch(() => null);
const b8 = s => { const u = new TextEncoder().encode(s); let x = ''; for (let n = 0; n < u.length; n += 8192) x += String.fromCharCode(...u.subarray(n, n + 8192)); return btoa(x); }, z8 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const DNY = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'], d12 = x => new Date(x + 'T12:00'), den = x => `${DNY[d12(x).getDay()]} ${d12(x).getDate()}. ${d12(x).getMonth() + 1}.`;
const sklon = (n, a, b, c) => `${n.toLocaleString('cs')} ${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
let C, e, ik, SP = null, tab = 'prehled', ED = null, CFG = {}, obdobi = 7, STAT = {}, pocet = 1, temata = '', hledat = '';
const iso = n => C.iso(n), plus = (d, n) => { const x = d12(d); x.setDate(x.getDate() + n); return iso(x); }, dnes = () => iso(new Date());
const tady = () => C.plati() && $('#app');
const lista = (zpet = '') => `<header class="lek sprl"><button class="x" ${zpet ? 'data-a="zpet"' : 'data-j="temata"'} aria-label="Zpět">${ik('l')}</button><b>${zpet || 'Správa'}</b></header>`;
const chybaZ = o => !o ? 'GitHub neodpovídá. Zkus to znovu.' : o.status === 409 || o.status === 422 ? 'Mezitím se to změnilo jinde. Načti stránku znovu a uprav to ještě jednou.' : [401, 403, 404].includes(o.status) ? 'Klíč nesmí zapisovat. Vytvoř nový s právem Contents: Read and write.' : 'Nepovedlo se uložit. Zkus to znovu.';
const zapis = (cesta, text, sha, zprava) => gh('/contents/' + cesta, { method: 'PUT', body: JSON.stringify({ message: zprava, content: b8(text), ...(sha ? { sha } : {}), branch: 'main' }) });

export async function start(c) {
  C = c; e = c.e; ik = c.ik; ED = null; const A = $('#app');
  if (!A.dataset.spr) { A.dataset.spr = 1; A.addEventListener('click', klik); }
  if (!cti('spravce-klic').startsWith('github_pat_')) return prihlas();
  A.innerHTML = `${lista()}<main id="spr" class="sp"><p>Načítám…</p></main>`;
  const [o, n, B] = await Promise.all([gh('/contents/tyden.json?ref=main'), gh('/contents/nastaveni.json?ref=main'), fetch('banka.json').then(r => r.json()).catch(() => null)]); if (!tady()) return;
  if (o?.status === 401) { uloz('spravce-klic', null); C.adm(false); return prihlas('Klíč už neplatí. Vytvoř si nový.'); }
  if (!o?.ok) { $('#spr').innerHTML = '<p>Lekce se nepodařilo načíst. Zkus stránku obnovit.</p>'; return; }
  const j = await o.json(), X = JSON.parse(z8(j.content)), d = dnes(); if (n?.ok) { const q = await n.json(); CFG = { ...JSON.parse(z8(q.content)), sha: q.sha }; } else CFG = {};
  const F = X.filter(w => !w.vypnuto && w.datum >= d); SP = { sha: j.sha, X, vady: new Set((B?.dny ?? []).filter(x => !(x.text && x.obraz && x.overeno)).map(x => x.id)), od: F[0]?.datum ?? d, pred: F.map(w => w.id), zmena: false };
  if (tady()) kresli();
}

/* ---------- přihlášení ---------- */
function prihlas(proc = '') {
  $('#app').innerHTML = `${lista()}<main id="spr" class="sp uzky"><h1>Přihlášení</h1>${proc ? `<p class="ne">${proc}</p>` : ''}<p>Přihlašuješ se klíčem z GitHubu. Uděláš ho jednou a tohle zařízení si ho zapamatuje.</p><ol class="kroky"><li>Klepni na <b>Vytvořit klíč</b>. Název i práva už budou vyplněné.</li><li>U <b>Repository access</b> zvol <b>Only select repositories</b> a vyber <b>jaktoze</b>.</li><li>Dole klepni na <b>Generate token</b> a klíč zkopíruj.</li><li>Vlož ho sem.</li></ol><a class="b tl" href="https://github.com/settings/personal-access-tokens/new?name=Jaktoze+spravce&description=Sprava+lekci+na+jaktoze.cz&expires_in=365&contents=write" target="_blank" rel="noopener">Vytvořit klíč</a><form id="prih"><input class="pole" type="password" name="h" placeholder="Klíč začíná github_pat_" aria-label="Klíč z GitHubu" autocomplete="off" required><button class="a siroke">Přihlásit</button><p id="hl1" class="hlaska" aria-live="polite"></p></form><p class="mute">Klíč nikomu neposílej, ani do chatu. Zrušit ho můžeš kdykoli na GitHubu.</p></main>`; scrollTo(0, 0);
  $('#prih').onsubmit = async v => {
    v.preventDefault(); const p = $('#hl1'), k = v.target.h.value.trim(); if (!k.startsWith('github_pat_')) { p.textContent = 'Tohle není správný klíč. Má začínat github_pat_.'; return; }
    p.textContent = 'Chvilku…'; const o = await gh('', { klic: k }); if (!o) { p.textContent = 'GitHub neodpovídá. Zkus to za chvíli.'; return; } const j = o.ok ? await o.json() : null;
    if (!j?.permissions?.push) { p.textContent = o.status === 401 ? 'Klíč neplatí. Zkopíruj ho celý, nebo vytvoř nový.' : 'Klíč nemá přístup k projektu jaktoze. Zkontroluj krok 2.'; return; }
    uloz('spravce-klic', k); C.adm(true); start(C);
  };
}

/* ---------- kostra ---------- */
const ZAL = [['prehled', 'Přehled'], ['lekce', 'Lekce'], ['nova', 'Nové lekce'], ['nast', 'Nastavení']];
function kresli() {
  const y = scrollY; $('#app').innerHTML = `${lista()}<main id="spr" class="sp"><nav class="zal" role="tablist">${ZAL.map(([k, n]) => `<button role="tab" aria-selected="${k === tab}" data-a="tab" data-v="${k}">${n}</button>`).join('')}</nav><div id="ob"></div></main><div id="ulo" ${SP.zmena ? '' : 'hidden'}><p id="hl2" aria-live="polite">Neuložené změny</p><button class="b" data-a="vrat">Vrátit</button><button class="a" data-a="uloz">Uložit na web</button></div>`;
  ({ prehled, lekce, nova, nast })[tab](); scrollTo(0, y); const z = $('.zal'), q = $('[aria-selected=true]', z); z.scrollLeft = q.offsetLeft - (z.clientWidth - q.offsetWidth) / 2;
}

/* ---------- statistiky (GoatCounter, jen souhrnná čísla) ---------- */
const gcAdr = k => `https://${k}.goatcounter.com`, gc = (cesta, k = CFG.goatcounter, t = cti('gc-klic')) => fetch(gcAdr(k) + '/api/v0/' + cesta, { headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' } });
const pauza = ms => new Promise(r => setTimeout(r, ms));
async function nactiStat(n) {
  if (STAT[n] && Date.now() - STAT[n].kdy < 60000) return STAT[n];
  const z = new Date(); z.setHours(0, 0, 0, 0); z.setDate(z.getDate() - n + 1); const H = [], ven = `start=${encodeURIComponent(z.toISOString().slice(0, 19) + 'Z')}&end=${encodeURIComponent(new Date().toISOString().slice(0, 19) + 'Z')}`;
  for (let i = 0; i < 10; i++) { const o = await gc(`stats/hits?${ven}&limit=100${H.length ? '&exclude_paths=' + H.map(h => h.path_id).join(',') : ''}`); if (!o.ok) throw Object.assign(Error('gc'), { stav: o.status }); const j = await o.json(); H.push(...(j.hits ?? [])); if (!j.more || !j.hits?.length) break; await pauza(300); }
  let odkud = []; try { await pauza(300); const o = await gc(`stats/toprefs?${ven}&limit=8`); if (o.ok) odkud = (await o.json()).stats ?? []; } catch {}
  const S = { kdy: Date.now(), od: iso(z), dny: {}, hod: Array(24).fill(0), navstev: 0, L: {}, odkud }, l = id => S.L[id] ??= { cast: Array(7).fill(0), cas: { 1: 0, 3: 0, 6: 0, 10: 0 }, rychle: 0, pdf: 0, pptx: 0, web: 0 };
  for (const h of H) { const p = h.path.replace(/^\//, '').split('/'), k = h.count || 0;
    if (h.path === '/') { S.navstev = k; for (const s of h.stats ?? []) { S.dny[s.day] = s.daily || 0; (s.hourly ?? []).forEach((v, i) => S.hod[i] += v); } }
    else if (p[0] === 'cast' && p[2] in l(p[1]).cast) l(p[1]).cast[p[2]] = k; else if (p[0] === 'cas' && p[2] in l(p[1]).cas) l(p[1]).cas[p[2]] = k; else if (p[0] === 'rychle') l(p[1]).rychle = k; else if (p[0] === 'stazeno') l(p[2])[p[1] === 'pdf' ? 'pdf' : 'pptx'] = k; else if (p[0] === 'lekce' && p[1] && p[1] !== 'en') l(p[1]).web += k; }
  return STAT[n] = S;
}
const dlazdice = (n, t, pod = '') => `<div class="dl"><small>${t}</small><b>${n}</b>${pod ? `<span>${pod}</span>` : ''}</div>`, pct = (a, b) => b ? Math.round(a / b * 100) + ' %' : '–';
/* sloupcový graf: jedna řada, přesná hodnota po najetí, klepnutí nebo přes klávesnici */
function graf(D, popis) {
  const m = Math.max(...D.map(d => d.v), 1), krok = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4].find(k => m / k <= 4) ?? Math.ceil(m / 4), vrch = Math.ceil(m / krok) * krok, C2 = []; for (let i = 0; i <= vrch; i += krok) C2.push(i);
  return `<figure class="gr" role="group" aria-label="${popis}"><div class="gy">${C2.map(i => `<i style="bottom:${i / vrch * 100}%"><span>${i.toLocaleString('cs')}</span></i>`).join('')}</div><div class="gs">${D.map(d => `<div tabindex="0" role="img" aria-label="${d.tip}" data-tip="${d.tip}"><u style="height:${d.v / vrch * 100}%"></u></div>`).join('')}</div><div class="gx">${D.map(d => `<span>${d.x}</span>`).join('')}</div></figure>`;
}
const CASY = [['do 1 min', a => a[0] - a[1]], ['1–3 min', a => a[1] - a[2]], ['3–6 min', a => a[2] - a[3]], ['6–10 min', a => a[3] - a[4]], ['přes 10 min', a => a[4]]], casy = q => { const a = [q.cast[0], q.cas[1], q.cas[3], q.cas[6], q.cas[10]]; return CASY.map(([n, f]) => [n, Math.max(0, f(a))]); };
const KAP = ['Stručně', 'Nákres', 'Vysvětlení', 'Příklad', 'Jiný pohled', 'Otázky', 'Bádej dál'], vodor = (P, zaklad) => `<div class="vo">${P.map(([n, v]) => `<div><span>${n}</span><i><u style="width:${zaklad ? Math.min(100, v / zaklad * 100) : 0}%"></u></i><b>${v}</b></div>`).join('')}</div>`;
async function prehled() {
  const O = $('#ob'), F = budouci(), zas = F.length ? Math.round((d12(F.at(-1).datum) - d12(dnes())) / 864e5) : 0, zaklad = `<section><h2>Zásoba lekcí</h2><div class="dls tri">${dlazdice(zas, 'Dní dopředu', F.length ? `do ${den(F.at(-1).datum)}` : 'nic není připravené')}${dlazdice(SP.X.filter(w => !w.vypnuto && w.datum <= dnes()).length, 'Už vyšlo')}${dlazdice(SP.X.filter(w => w.vypnuto).length, 'Vypnuto')}</div>${zas < 3 ? '<p class="poz"><b>Zásoba dochází.</b> <button data-a="tab" data-v="nova">Vyrobit nové lekce</button></p>' : ''}</section>`;
  if (!CFG.goatcounter || !cti('gc-klic')) { O.innerHTML = zaklad + zapnoutStat(); return; }
  O.innerHTML = `${zaklad}<section><div class="nadp"><h2>Návštěvnost</h2><div class="seg">${[[1, 'Dnes'], [7, '7 dní'], [30, '30 dní']].map(([n, t]) => `<button data-a="obd" data-v="${n}" aria-pressed="${n === obdobi}">${t}</button>`).join('')}</div></div><div id="st"><p class="mute">Načítám čísla…</p></div></section>`;
  const n = obdobi; let S; try { S = await nactiStat(n); } catch (x) { if (tady() && $('#st')) $('#st').innerHTML = x.stav === 401 || x.stav === 403 ? '<p class="ne">Klíč ke statistikám neplatí.</p><button class="b" data-a="gczmen">Vložit nový klíč</button>' : `<p>Čísla se nepodařilo načíst. <a href="${gcAdr(CFG.goatcounter)}" target="_blank" rel="noopener">Otevřít je přímo v GoatCounteru</a></p>`; return; }
  if (!tady() || !$('#st') || n !== obdobi) return;
  const R = Object.entries(S.L).filter(([id]) => SP.X.some(w => w.id === id)).map(([id, q]) => ({ id, q, w: SP.X.find(w => w.id === id) })).sort((a, b) => b.q.cast[0] - a.q.cast[0]), sum = f => R.reduce((a, r) => a + f(r.q), 0), ot = sum(q => q.cast[0]), do6 = sum(q => q.cast[6]), T = CASY.map((_, i) => R.reduce((a, r) => a + casy(r.q)[i][1], 0)), nejc = Math.max(...T) ? CASY[T.indexOf(Math.max(...T))][0] : '–', pdf = sum(q => q.pdf), ppt = sum(q => q.pptx);
  const dny = [...Array(n).keys()].map(i => { const x = plus(S.od, i), v = S.dny[x] ?? 0; return { v, x: n > 7 ? (i % 5 === 0 ? `${d12(x).getDate()}. ${d12(x).getMonth() + 1}.` : '') : den(x).slice(0, 2), tip: `${den(x)}: ${sklon(v, 'návštěva', 'návštěvy', 'návštěv')}` }; }), hod = S.hod.map((v, i) => ({ v, x: i % 6 ? '' : i + ' h', tip: `${i}:00 až ${i}:59: ${sklon(v, 'návštěva', 'návštěvy', 'návštěv')}` }));
  $('#st').innerHTML = `<div class="dls">${dlazdice(S.navstev.toLocaleString('cs'), 'Návštěvy')}${dlazdice(ot.toLocaleString('cs'), 'Otevřené lekce')}${dlazdice(pct(do6, ot), 'Dočtou do konce', sklon(do6, 'čtenář', 'čtenáři', 'čtenářů'))}${dlazdice(nejc, 'Nejčastější doba čtení')}${dlazdice((pdf + ppt).toLocaleString('cs'), 'Stažené soubory', `${pdf} PDF, ${ppt} prezentací`)}</div>
  ${n > 1 ? `<h3>Po dnech</h3>${graf(dny, 'Návštěvy po dnech')}` : ''}<h3>Během dne</h3>${graf(hod, 'Návštěvy podle hodiny')}
  <h3>Podle lekcí</h3>${R.length ? `<div class="sl">${R.map(({ q, w }) => `<details><summary><img src="lekce/${e(w.id)}/obal.jpg" alt="" loading="lazy" style="--ob:${C.barvaOb(w.obor.cs)}"><span><b>${e(w.titul.cs)}</b><small>${sklon(q.cast[0], 'otevření', 'otevření', 'otevření')}, ${pct(q.cast[6], q.cast[0])} dočte</small></span></summary><div class="dvo"><div><h4>Kam až dojdou</h4>${vodor(KAP.map((k, i) => [k, q.cast[i]]), q.cast[0])}</div><div><h4>Jak dlouho čtou</h4>${vodor(casy(q), q.cast[0])}<p class="mute">Rychlá verze ${q.rychle}×, PDF ${q.pdf}×, prezentace ${q.pptx}×, z vyhledávačů a odkazů ${q.web}×.</p></div></div></details>`).join('')}</div>` : '<p class="mute">Zatím nikdo žádnou lekci neotevřel.</p>'}
  ${S.odkud.length ? `<h3>Odkud přicházejí</h3>${vodor(S.odkud.map(x => [e(x.name || 'přímo'), x.count]), Math.max(...S.odkud.map(x => x.count)))}` : ''}<p class="mute">Čísla jsou počty lidí, ne kliknutí. Tvoje zařízení se nepočítá.</p>`;
}
const zapnoutStat = () => `<section class="nova"><h2>${CFG.goatcounter ? 'Připojit statistiky' : 'Zapnout statistiky'}</h2><p>Uvidíš návštěvy během dne, kam až lidé dočtou, jak dlouho čtou a kolik si toho stáhnou. Počítá to GoatCounter, zdarma, bez cookies a bez osobních údajů.</p><ol class="kroky">${CFG.goatcounter ? '' : '<li><a href="https://www.goatcounter.com/signup" target="_blank" rel="noopener">Založ si účet</a>. Jako kód webu napiš <b>jaktoze</b> a potvrď e-mail.</li>'}<li>V GoatCounteru klepni vpravo nahoře na svůj účet a pak na <b>API</b>.</li><li>Vytvoř klíč s právem <b>Read statistics</b> a zkopíruj ho.</li><li>Vlož ho sem.</li></ol><form id="gcf">${CFG.goatcounter ? '' : '<input class="pole" name="k" value="jaktoze" aria-label="Kód webu" required>'}<input class="pole" type="password" name="t" placeholder="Klíč z GoatCounteru" aria-label="Klíč z GoatCounteru" autocomplete="off" required><button class="a siroke" data-a="gculoz">${CFG.goatcounter ? 'Připojit' : 'Zapnout'}</button><p id="hl3" class="hlaska" aria-live="polite"></p></form></section>`;
async function gcUloz(b) {
  const f = $('#gcf'), p = $('#hl3'), k = (CFG.goatcounter || f.k.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\.goatcounter\.com.*$/, '')), t = f.t.value.trim(); if (!/^[a-z0-9-]{2,50}$/.test(k)) { p.textContent = 'Kód webu má mít jen malá písmena, čísla a pomlčky.'; return; } if (!t) { p.textContent = 'Chybí klíč.'; return; }
  b.disabled = true; p.textContent = 'Zkouším klíč…'; const o = await gc('stats/total', k, t).catch(() => null); if (!o?.ok) { b.disabled = false; p.textContent = !o ? 'GoatCounter neodpovídá. Zkontroluj kód webu a jestli máš potvrzený e-mail.' : 'Klíč neplatí, nebo nemá právo číst statistiky.'; return; }
  if (!CFG.goatcounter) { p.textContent = 'Ukládám…'; const n = { ...CFG, goatcounter: k }; delete n.sha; const z = await zapis('nastaveni.json', JSON.stringify(n), CFG.sha, 'Statistiky zapnuté ze správy'); if (!z?.ok) { b.disabled = false; p.textContent = chybaZ(z); return; } CFG = { ...n, sha: (await z.json()).content.sha }; }
  uloz('gc-klic', t); STAT = {}; if (tady()) kresli();
}

/* ---------- lekce: pořadí, vypnutí, úpravy ---------- */
const budouci = () => SP.pred.map(id => SP.X.find(w => w.id === id)), srovnej = () => budouci().forEach((w, n) => { w.datum = plus(SP.od, n); }), volny = () => SP.pred.length ? plus(SP.od, SP.pred.length) : dnes();
function lekce() {
  const d = dnes(), F = budouci(), V = SP.X.filter(w => w.vypnuto), M = SP.X.filter(w => !w.vypnuto && !SP.pred.includes(w.id)).sort((a, b) => b.datum.localeCompare(a.datum)), bez = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), hl = w => bez(w.titul.cs).includes(bez(hledat));
  const rad = (w, m) => `<li data-id="${e(w.id)}" class="${w.vypnuto ? 'off' : ''}">${m && !hledat ? `<button class="uch" aria-label="Přesunout: ${e(w.titul.cs)}">${ik('m')}</button>` : ''}<img src="lekce/${e(w.id)}/obal.jpg" alt="" loading="lazy" style="--ob:${C.barvaOb(w.obor.cs)}"><a href="#${e(w.id)}"><small>${w.vypnuto ? 'Vypnuto' : w.datum === d ? 'Dnes' : den(w.datum)}${SP.vady.has(w.id) ? ', čeká na kontrolu' : ''}</small>${e(w.titul.cs)}</a><button class="tuz" data-a="uprav" data-v="${e(w.id)}" aria-label="Upravit: ${e(w.titul.cs)}">${ik('ed')}</button><button class="prepi" role="switch" aria-checked="${!w.vypnuto}" data-a="vyp" data-v="${e(w.id)}" aria-label="Zobrazovat: ${e(w.titul.cs)}"><i></i></button></li>`, sek = (n, L, m, p = '') => L.length ? `<section><h2>${n}</h2>${p}<ul class="por" ${m ? 'id="por"' : ''}>${L.map(w => rad(w, m)).join('')}</ul></section>` : '';
  $('#ob').innerHTML = `<label class="hled">${ik('h')}<input type="search" id="hlx" placeholder="Hledat lekci" aria-label="Hledat lekci" value="${e(hledat)}"></label>${sek('Dnes a další dny', F.filter(hl), 1, '<p class="mute">Pořadí změníš tažením za čárky.</p>')}${sek('Vypnuté', V.filter(hl))}${sek('Už vyšly', M.filter(hl))}`;
  $$('#por .uch').forEach(tahni); $('#hlx').oninput = v => { hledat = v.target.value; lekce(); const i = $('#hlx'); i.focus(); i.setSelectionRange(hledat.length, hledat.length); };
}
const zmeneno = () => { SP.zmena = true; srovnej(); kresli(); };
function prepni(id) { const w = SP.X.find(w => w.id === id); if (w.vypnuto) { delete w.vypnuto; if (w.datum >= dnes()) SP.pred.push(id); } else { w.vypnuto = true; SP.pred = SP.pred.filter(x => x !== id); } zmeneno(); }
/* tažení: hýbou se sousedi, tažený řádek zůstává na místě v dokumentu, jinak by telefon dotek ztratil */
function tahni(b) {
  const li = b.closest('li'), U = li.parentElement; b.onkeydown = v => { const s = v.key === 'ArrowUp' ? -1 : v.key === 'ArrowDown' ? 1 : 0; if (!s) return; v.preventDefault(); const n = SP.pred.indexOf(li.dataset.id), m = n + s; if (m < 0 || m >= SP.pred.length) return; [SP.pred[n], SP.pred[m]] = [SP.pred[m], SP.pred[n]]; const id = li.dataset.id; zmeneno(); $(`#por [data-id="${CSS.escape(id)}"] .uch`)?.focus(); };
  b.onpointerdown = v => {
    if (v.button) return; v.preventDefault(); b.setPointerCapture(v.pointerId); let y0 = v.clientY + scrollY, cy = v.clientY, bezi = true; const pred = SP.pred.join(); li.classList.add('tah');
    const krok = () => { if (!bezi) return; const s = cy < 110 ? -9 : cy > innerHeight - 110 ? 9 : 0; if (s) scrollBy(0, s); let y = cy + scrollY - y0; const q = li.previousElementSibling, n = li.nextElementSibling; if (q && y < -q.offsetHeight / 2) { y0 -= q.offsetHeight; li.after(q); y = cy + scrollY - y0; } else if (n && y > n.offsetHeight / 2) { y0 += n.offsetHeight; li.before(n); y = cy + scrollY - y0; } li.style.transform = `translateY(${y}px)`; requestAnimationFrame(krok); };
    b.onpointermove = x => { cy = x.clientY; }; const konec = () => { if (!bezi) return; bezi = false; b.onpointermove = b.onpointerup = b.onpointercancel = null; li.classList.remove('tah'); li.style.transform = ''; SP.pred = [...U.children].map(x => x.dataset.id); if (SP.pred.join() !== pred) zmeneno(); }; b.onpointerup = b.onpointercancel = konec; krok();
  };
}
async function ulozPoradi(b) {
  const p = $('#hl2'); b.disabled = true; p.textContent = 'Ukládám…'; const X = [...SP.X].sort((a, b) => a.datum.localeCompare(b.datum)), o = await zapis('tyden.json', JSON.stringify(X), SP.sha, 'Pořadí lekcí ze správy'); if (!tady()) return;
  if (o?.ok) { SP.sha = (await o.json()).content.sha; SP.X = X; SP.zmena = false; C.nastavW(X); p.textContent = 'Uloženo. Na webu se to ukáže za pár minut.'; $('#ulo').classList.add('hot'); return; } b.disabled = false; p.textContent = chybaZ(o);
}

/* ---------- úprava jedné lekce ---------- */
const kde = (o, c) => c.split('.').reduce((a, k) => a?.[k], o), dej = (o, c, v) => { const p = c.split('.'), k = p.pop(); kde(o, p.join('.') || '') ?? o; (p.length ? kde(o, p.join('.')) : o)[k] = v; };
async function uprav(id) {
  $('#app').innerHTML = `${lista('Úprava lekce')}<main id="spr" class="sp uzky"><p>Načítám lekci…</p></main>`; scrollTo(0, 0); ED = { id };
  const o = await gh(`/contents/lekce/${id}/lekce.json?ref=main`); if (!tady() || ED?.id !== id) return; if (!o?.ok) { $('#spr').innerHTML = '<p>Lekci se nepodařilo načíst. Zkus to znovu.</p>'; return; }
  const j = await o.json(); ED = { id, sha: j.sha, L: JSON.parse(z8(j.content)), l: 'cs', zmena: false, otevreno: new Set(['Název a úvod']) }; editor();
}
function editor() {
  const { L, l } = ED, y = scrollY, P = (c, n) => `<label class="ep"><span>${n}</span><textarea class="pole" rows="1" data-p="${c}.${l}">${e(kde(L, c)?.[l] ?? '')}</textarea></label>`, R = (c, n, t = 'text') => `<label class="ep"><span>${n}</span><input class="pole" type="${t}" data-p="${c}" value="${e(kde(L, c) ?? '')}"></label>`, J = c => `<label class="ep"><span>Jazyk</span><select class="pole" data-p="${c}"><option value="cs" ${kde(L, c) === 'cs' ? 'selected' : ''}>česky</option><option value="en" ${kde(L, c) === 'en' ? 'selected' : ''}>anglicky</option></select></label>`, sm = (c, n) => `<button class="c sm" data-a="smaz" data-v="${c}">${n}</button>`, pr = (d, c, n) => `<button class="b" data-a="pridej" data-v="${c}" data-d="${d}">${n}</button>`, odst = c => kde(L, c).map((_, i) => P(`${c}.${i}`, `${i + 1}. odstavec`) + (kde(L, c).length > 1 ? sm(`${c}.${i}`, 'Smazat odstavec') : '')).join('') + pr('odst', c, 'Přidat odstavec');
  const S = [['Název a úvod', P('titul', 'Název') + P('uvod', 'Úvodní věta') + P('obor', 'Obor')], ['Tip na začátku', P('zahada.otazka', 'Otázka') + L.zahada.moznosti.map((m, i) => P(`zahada.moznosti.${i}.t`, i ? `${i}. špatná odpověď` : 'Správná odpověď') + (m.proc ? P(`zahada.moznosti.${i}.proc`, 'Proč ne') : '')).join('') + (L.zahada.napovedy ?? []).map((_, i) => P(`zahada.napovedy.${i}`, `${i + 1}. nápověda`)).join('') + P('zahada.odpoved', 'Vysvětlení odpovědi')], ['Ve třech bodech', L.kratce.map((_, i) => P(`kratce.${i}`, `${i + 1}. bod`)).join('')], ['Nákres', L.nakres.kroky.map((_, i) => `<h4>${i + 1}. obrázek</h4>` + P(`nakres.kroky.${i}.popis`, 'Popis') + P(`nakres.kroky.${i}.lenoch`, 'Věta do rychlé verze')).join('')], ['Text', L.text.map((o, i) => `<h4>${i + 1}. část</h4>` + P(`text.${i}.h`, 'Nadpis') + odst(`text.${i}.p`) + (L.text.length > 1 ? sm(`text.${i}`, 'Smazat celou část') : '')).join('')], ['Příklad', P('priklad.h', 'Nadpis') + odst('priklad.p')], ['Jiný pohled', odst('pohled')], ['Otázky na konci', L.otazky.map((q, i) => `<h4>${i + 1}. otázka</h4>` + P(`otazky.${i}.q`, 'Otázka') + q.a.map((_, k) => P(`otazky.${i}.a.${k}`, k ? 'Špatná odpověď' : 'Správná odpověď')).join('') + P(`otazky.${i}.proc`, 'Vysvětlení')).join('')], ...(L.badej ? [['Domácí pokus', P('badej.zkus', 'Celý popis') + (L.badej.postup ?? []).map((_, i) => P(`badej.postup.${i}`, `${i + 1}. krok`)).join('')], ['Na co se ptát dál', L.badej.ptej.map((_, i) => P(`badej.ptej.${i}.q`, `${i + 1}. otázka`) + P(`badej.ptej.${i}.hledej`, 'Co se vyhledá')).join('') + L.badej.temata.map((_, i) => P(`badej.temata.${i}.t`, `${i + 1}. téma`) + P(`badej.temata.${i}.proc`, 'Lákavá otázka') + P(`badej.temata.${i}.hledej`, 'Co se vyhledá')).join('')]] : []), ['Videa', L.dal.videa.map((_, i) => `<h4>${i + 1}. video</h4>` + R(`dal.videa.${i}.url`, 'Odkaz', 'url') + R(`dal.videa.${i}.nazev`, 'Název') + R(`dal.videa.${i}.kanal`, 'Autor nebo kanál') + R(`dal.videa.${i}.delka`, 'Délka, třeba 9:09') + J(`dal.videa.${i}.jazyk`) + P(`dal.videa.${i}.proc`, 'Proč se podívat') + sm(`dal.videa.${i}`, 'Smazat video')).join('') + pr('video', 'dal.videa', 'Přidat video')], ['Články a studie', L.dal.cteni.map((_, i) => `<h4>${i + 1}. odkaz</h4>` + R(`dal.cteni.${i}.url`, 'Odkaz', 'url') + R(`dal.cteni.${i}.nazev`, 'Název') + J(`dal.cteni.${i}.jazyk`) + P(`dal.cteni.${i}.proc`, 'Proč číst') + sm(`dal.cteni.${i}`, 'Smazat odkaz')).join('') + pr('clanek', 'dal.cteni', 'Přidat odkaz')]];
  $('#app').innerHTML = `${lista('Úprava lekce')}<main id="spr" class="sp uzky"><div class="nadp"><h1>${e(L.titul.cs)}</h1><div class="seg">${[['cs', 'Česky'], ['en', 'Anglicky']].map(([k, n]) => `<button data-a="ejaz" data-v="${k}" aria-pressed="${k === l}">${n}</button>`).join('')}</div></div><p class="mute">Když něco změníš, uprav i anglickou verzi. Fakta po ruční úpravě už nikdo nekontroluje.</p>${S.map(([n, o]) => `<details class="es" data-n="${n}" ${ED.otevreno.has(n) ? 'open' : ''}><summary>${n}</summary><div>${o}</div></details>`).join('')}</main><div id="ulo" ${ED.zmena ? '' : 'hidden'}><p id="hl2" aria-live="polite">Neuložené změny</p><button class="b" data-a="uprav" data-v="${e(ED.id)}">Vrátit</button><button class="a" data-a="ulozl">Uložit na web</button></div>`;
  const vys = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }; $$('.es').forEach(d => { d.ontoggle = () => { d.open ? ED?.otevreno.add(d.dataset.n) : ED?.otevreno.delete(d.dataset.n); if (d.open) $$('textarea', d).forEach(vys); }; if (d.open) $$('textarea', d).forEach(vys); });
  $('#spr').oninput = v => { const c = v.target.dataset.p; if (!c) return; dej(ED.L, c, v.target.value); ED.zmena = true; $('#ulo').hidden = false; $('#ulo').classList.remove('hot'); $('#hl2').textContent = 'Neuložené změny'; $('[data-a=ulozl]').disabled = false; if (v.target.tagName === 'TEXTAREA') vys(v.target); }; scrollTo(0, y);
}
const NOVE = { odst: () => ({ cs: '', en: '' }), video: () => ({ nazev: '', url: '', jazyk: 'cs', kanal: '', delka: '', proc: { cs: '', en: '' } }), clanek: () => ({ nazev: '', url: '', jazyk: 'cs', proc: { cs: '', en: '' } }) };
function prazdne(o, c = '') { for (const [k, v] of Object.entries(o)) { const q = c ? `${c}.${k}` : k; if (v && typeof v === 'object') { if (/^(nakres\.kresba|badej\.kresba|text\.\d+\.(obr|graf)|priklad\.(obr|graf)|pohledObr|znak|barvy|fakta)/.test(q)) continue; if ('cs' in v && typeof v.cs === 'string') { for (const j of ['cs', 'en']) if (!v[j]?.trim()) return [q, j]; } else { const x = prazdne(v, q); if (x) return x; } } } return null; }
async function ulozLekci(b) {
  const p = $('#hl2'), { L, id } = ED, x = prazdne(L); if (x) { p.textContent = `Prázdné pole (${x[1] === 'cs' ? 'česky' : 'anglicky'}). Doplň ho, nebo smaž.`; ED.l = x[1]; const n = [['Název', /^(titul|uvod|obor)/], ['Tip', /^zahada/], ['Ve třech', /^kratce/], ['Nákres', /^nakres/], ['Text', /^text/], ['Příklad', /^priklad/], ['Jiný', /^pohled/], ['Otázky', /^otazky/], ['Domácí', /^badej\.(zkus|postup)/], ['Na co', /^badej/], ['Videa', /^dal\.videa/], ['Články', /^dal\.cteni/]].find(([, r]) => r.test(x[0]))?.[0]; const s = $$('.es').find(d => d.dataset.n.startsWith(n ?? '?')); if (s) ED.otevreno.add(s.dataset.n); editor(); const t = $(`[data-p="${x[0]}.${x[1]}"]`); t?.scrollIntoView({ block: 'center' }); t?.focus(); $('#hl2').textContent = p.textContent; return; }
  if ([...L.dal.videa, ...L.dal.cteni].some(v => !/^https:\/\/\S+\.\S+/.test(v.url) || !v.nazev.trim())) { p.textContent = 'Každé video a článek potřebuje název a odkaz, který začíná https://'; return; }
  b.disabled = true; p.textContent = 'Ukládám…'; const o = await zapis(`lekce/${id}/lekce.json`, JSON.stringify(L, null, 1), ED.sha, `Lekce ${id} upravená ze správy`); if (!tady() || ED?.id !== id) return; if (!o?.ok) { b.disabled = false; p.textContent = chybaZ(o); return; } ED.sha = (await o.json()).content.sha; ED.zmena = false;
  // název, úvod a hledání jsou i v seznamu lekcí
  const w = SP.X.find(w => w.id === id), nove = { titul: L.titul, uvod: L.uvod, obor: L.obor, hledat: Object.fromEntries(['cs', 'en'].map(j => [j, [L.uvod[j], L.zahada.otazka[j], ...L.text.map(o => o.h[j]), L.priklad.h[j]].join(' ')])) };
  if (Object.keys(nove).some(k => JSON.stringify(w[k]) !== JSON.stringify(nove[k]))) { const r = await gh('/contents/tyden.json?ref=main'); if (r?.ok) { const j = await r.json(), X = JSON.parse(z8(j.content)), c = X.find(w => w.id === id); Object.assign(c, nove); const z = await zapis('tyden.json', JSON.stringify(X), j.sha, `Název lekce ${id} ze správy`); if (!z?.ok) { p.textContent = 'Lekce je uložená, jen název v seznamu ne. Zkus uložit znovu.'; b.disabled = false; return; } SP.sha = (await z.json()).content.sha; Object.assign(w, nove); if (!SP.zmena) C.nastavW(structuredClone(SP.X)); } }
  C.zapomen(); if ($('#hl2')) { $('#hl2').textContent = 'Uloženo. Na webu se to ukáže za pár minut.'; $('#ulo').classList.add('hot'); }
}

/* ---------- nové lekce: zadání pro AI ---------- */
function nova() {
  $('#ob').innerHTML = `<section class="nova"><h2>Zadání pro AI</h2><p>Zkopíruj zadání a vlož ho do nového chatu s Claudem. Hotové lekce se pak objeví samy v záložce Lekce.</p><div class="ep"><span>Kolik lekcí</span><div class="seg poc2">${[1, 2, 3, 5, 7, 14].map(n => `<button data-a="poc" data-v="${n}" aria-pressed="${n === pocet}">${n}</button>`).join('')}</div></div><p class="mute" id="kdy"></p><label class="ep"><span>Témata, každé na nový řádek (nemusíš vyplnit)</span><textarea class="pole" id="tema" rows="${Math.min(7, Math.max(2, pocet))}" placeholder="Když necháš prázdné, vybere je AI">${e(temata)}</textarea></label><button class="a siroke" data-a="kop">Zkopírovat zadání</button><a class="b tl" href="https://claude.ai/new" target="_blank" rel="noopener">Otevřít nový chat</a><details><summary>Ukázat zadání</summary><textarea class="pole" id="zad" rows="16" aria-label="Zadání pro AI"></textarea></details></section>`;
  const ob = () => { $('#zad').value = zadani(); $('#kdy').textContent = pocet > 1 ? `Vyjdou od ${den(volny())} do ${den(plus(volny(), pocet - 1))} Víc lekcí spotřebuje víc z limitu tvého plánu.` : `Vyjde ${den(volny())}`; }; ob(); $('#tema').oninput = v => { temata = v.target.value; ob(); };
}
function zadani() {
  const T = temata.split('\n').map(x => x.trim()).filter(Boolean), D = [...Array(pocet).keys()].map(i => plus(volny(), i)), vic = pocet > 1;
  return `Vyrob ${vic ? `${pocet} nových lekcí` : 'další lekci'} pro web Jaktože…? (https://jaktoze.cz).

${vic ? `Dny a témata:\n${D.map((d, i) => `- ${d}: ${T[i] || 'téma vyber sám podle vyroba/tema.md'}`).join('\n')}\n\nDělej je po jedné. Každou hotovou hned nahraj na web a teprve pak začni další, ať se nic neztratí, kdyby chat skončil. Každá ať je z jiného oboru.` : `Téma: ${T[0] || 'vyber sám podle vyroba/tema.md. Ať užasne i člověk, který se ve vědě vyzná.'}\nDatum lekce: ${D[0]}`}

Projekt je na GitHubu: jaktoze/jaktoze, větev main. Připoj si ho i se zápisem. Postupuj přesně podle souboru vyroba/NAVOD.md a přečti všechny soubory, na které odkazuje.

Na čem nejvíc záleží:
- Čtou to dospělí a středoškoláci. Téma nesmí být školní látka ani známá zajímavost.
- Jednoduché krátké věty, česky i anglicky. Odborné slovo hned vysvětli v závorce.
- Každé tvrzení ověř ve zdrojích, které si celé přečteš. Co nejde doložit, vynech. Kde se vědci neshodnou, řekni to.
- Hned na začátku řekni kdo, kdy a proč, když jde o objev nebo vynález.
- Jen kreslený styl. Obrázek ke každé části a domácí pokus nakreslený krok za krokem.
- Aspoň jedno video z YouTube, ať je vidět jeho náhled.
- Nepoužívej placené API, všechno udělej tady v chatu.

Tohle už máme, neopakuj to ani v podobné verzi:
${SP.X.map(w => '- ' + w.titul.cs).join('\n')}

Až projdou všechny kontroly, nahraj ${vic ? 'každou lekci' : 'lekci'} do větve main, ověř ji na https://jaktoze.cz a napiš mi, na který den je hotová a co zůstalo nejisté.`;
}

/* ---------- nastavení ---------- */
function nast() {
  $('#ob').innerHTML = `<section><h2>Zobrazení</h2><label class="prep"><input type="checkbox" id="pred" ${C.predem() ? 'checked' : ''}><span>Ukazovat mi na webu i lekce, které ještě nevyšly</span></label></section><section><h2>Statistiky</h2>${CFG.goatcounter ? `<p>Počítá je GoatCounter, kód webu <b>${e(CFG.goatcounter)}</b>.</p><div class="tlr"><a class="b tl" href="${gcAdr(CFG.goatcounter)}" target="_blank" rel="noopener">Otevřít GoatCounter</a><button class="b" data-a="gczmen">Změnit klíč</button><button class="b" data-a="gcvyp">Vypnout počítání</button></div><p id="hl4" class="hlaska" aria-live="polite"></p>` : '<p>Zatím jsou vypnuté. Zapneš je v Přehledu.</p>'}</section><section><h2>Ostatní</h2><div class="tlr"><button class="b" data-j="test">Porovnání modelů</button><button class="b" data-a="ven">Odhlásit</button></div></section>`;
  $('#pred').onchange = v => C.nastavPredem(v.target.checked);
}

/* ---------- ovládání ---------- */
async function klik(v) {
  const b = v.target.closest('[data-a]'); if (!b || !C?.plati()) return; const a = b.dataset.a, x = b.dataset.v;
  if (a === 'tab') { tab = x; kresli(); scrollTo(0, 0); } else if (a === 'obd') { obdobi = +x; kresli(); } else if (a === 'uloz') ulozPoradi(b); else if (a === 'vrat') start(C); else if (a === 'vyp') prepni(x);
  else if (a === 'uprav') { if (SP.zmena) { $('#hl2').textContent = 'Nejdřív ulož nebo vrať změny pořadí.'; return; } uprav(x); }
  else if (a === 'zpet') { if (ED?.zmena && !confirm('Máš neuložené změny. Opravdu odejít?')) return; ED = null; tab = 'lekce'; kresli(); scrollTo(0, 0); }
  else if (a === 'ejaz') { ED.l = x; editor(); } else if (a === 'smaz') { const p = x.split('.'), n = +p.pop(); kde(ED.L, p.join('.')).splice(n, 1); ED.zmena = true; editor(); } else if (a === 'pridej') { kde(ED.L, x).push(NOVE[b.dataset.d]()); ED.zmena = true; editor(); } else if (a === 'ulozl') ulozLekci(b);
  else if (a === 'poc') { pocet = +x; nova(); } else if (a === 'kop') { const z = $('#zad'), t = zadani(); z.value = t; try { await navigator.clipboard.writeText(t); b.textContent = 'Zkopírováno'; setTimeout(() => { if (b.isConnected) b.textContent = 'Zkopírovat zadání'; }, 2500); } catch { z.closest('details').open = true; z.select(); } }
  else if (a === 'gculoz') { v.preventDefault(); gcUloz(b); } else if (a === 'gczmen') { uloz('gc-klic', null); STAT = {}; tab = 'prehled'; kresli(); }
  else if (a === 'gcvyp') { b.disabled = true; const n = { ...CFG, goatcounter: '' }; delete n.sha; const o = await zapis('nastaveni.json', JSON.stringify(n), CFG.sha, 'Statistiky vypnuté ze správy'); if (!o?.ok) { b.disabled = false; $('#hl4').textContent = chybaZ(o); return; } CFG = { ...n, sha: (await o.json()).content.sha }; uloz('gc-klic', null); if (tady()) kresli(); }
  else if (a === 'ven') { for (const k of ['spravce-klic', 'spravce', 'predem', 'gc-klic']) uloz(k, null); C.adm(false); C.jdi('temata'); }
}
/* bublina s přesnou hodnotou u grafu */
const bub = v => { const d = v.target.closest?.('.gs [data-tip]'); let B = $('#bub'); if (!d) { B?.remove(); return; } B ??= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bub' })); B.textContent = d.dataset.tip; const r = d.getBoundingClientRect(), u = d.firstElementChild.getBoundingClientRect(); B.style.left = Math.max(B.offsetWidth / 2 + 8, Math.min(innerWidth - B.offsetWidth / 2 - 8, r.left + r.width / 2)) + 'px'; B.style.top = u.top - 10 + 'px'; };
for (const t of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(t, bub); addEventListener('scroll', () => $('#bub')?.remove(), { passive: true });
addEventListener('beforeunload', v => { if (C?.plati() && (SP?.zmena || ED?.zmena)) v.preventDefault(); });
