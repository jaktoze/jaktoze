// Stavebnice: lekce popíše scénu daty, modely a pohyb dodá web.
// scena = { modely: { id: {typ, ...vlastnosti} }, uvod: {zmeny?, kamera}, kroky: [{zmeny?, kamera?}], popisky: [{text, u, posun?, od, do}] }
// Číselné vlastnosti (i pole čísel) se mezi kroky plynule mění. Společné všem: pos, rot (stupně), meritko, videt (0..1), toceni (otáček za minutu).
import { KATALOG as K1 } from './modely.js';
import { KATALOG2 } from './modely2.js';
// Třetí část banky roste sama: modely, které si AI složila do lekcí a které prošly kontrolou.
const VLASTNI = await fetch(new URL('./modely_vlastni.json', import.meta.url)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
const KATALOG = { ...Object.fromEntries(Object.entries(VLASTNI).map(([k, v]) => [k, v.dily])), ...K1, ...KATALOG2 };
export const SEZNAM = Object.keys(KATALOG);
const D = Math.PI / 180;
// Model, který ve stavebnici chybí, nese vlastní náhradu v "dily". Jakmile se doladěný model přidá do modely.js pod stejným jménem, použije se místo ní.
export async function postav(data, A) {
  const { THREE, skupina, mezi, popisek } = A, n = data.kroky.length, M = {}, KL = {};
  const stavy = [data.uvod ?? {}, ...data.kroky], akt = {};
  for (const [id, m] of Object.entries(data.modely)) {
    akt[id] = { pos: [0, 0, 0], rot: [0, 0, 0], meritko: 1, videt: 1, toceni: 0, vznaseni: 0, naklon: 0, ...(VYCHOZI[m.typ] ?? {}), ...m };
    if (!TYPY[m.typ] && !KATALOG[m.typ] && !m.dily) throw new Error('Neznámý model ' + m.typ);
    const g = new THREE.Group(), vnitrek = await (TYPY[m.typ] ?? TYPY.slozeny)(A, KATALOG[m.typ] ? { ...akt[id], dily: obarvi(KATALOG[m.typ], akt[id].barva) } : akt[id]); g.add(vnitrek.obj); skupina.add(g); M[id] = { g, ...vnitrek }; KL[id] = {};
  }
  const cis = v => typeof v === 'number' || (Array.isArray(v) && v.flat(2).every(x => typeof x === 'number'));
  stavy.forEach((s, i) => { for (const [id, z] of Object.entries(s.zmeny ?? {})) { if (!akt[id]) throw new Error('Neznámý model ' + id); Object.assign(akt[id], z); }
    for (const id in akt) for (const [k, v] of Object.entries(akt[id])) if (cis(v)) (KL[id][k] ??= []).push([i - 1, v]); });
  const kp = [], kc = [];
  const plos = (kl, p) => Array.isArray(kl[0][1]) && Array.isArray(kl[0][1][0]) ? kl[0][1].map((_, i) => mezi(p, kl.map(([a, v]) => [a, v[i]]))) : mezi(p, kl);
  for (const id in KL) for (const kk in KL[id]) if (KL[id][kk].every(x => JSON.stringify(x[1]) === JSON.stringify(KL[id][kk][0][1]))) KL[id][kk] = KL[id][kk].slice(0, 1);
  const L = (data.popisky ?? []).map(q => ({ q, l: popisek(q.text, { velky: q.velky }) })), v = new THREE.Vector3(), hod = {};
  const uhel = (kl, p, t) => plos(kl, p) * t / 60 * 2 * Math.PI;
  const scena = {
    tik(p, t, dt) {
      for (const id in M) {
        const h = hod[id] ??= {}, m = M[id]; for (const kk in KL[id]) h[kk] = plos(KL[id][kk], p);
        const s = h.meritko * (.0001 + h.videt); m.g.visible = h.videt > .01; if (!m.g.visible) continue;
        m.g.position.set(h.pos[0], h.pos[1] + h.vznaseni * Math.sin(t * 1.4 + id.length), h.pos[2]); m.g.rotation.set(h.rot[0] * D, h.rot[1] * D, h.rot[2] * D); if (h.naklon) m.g.rotateOnWorldAxis(OSA_Z, h.naklon * D); m.g.scale.setScalar(s); m.obj.rotation.y = uhel(KL[id].toceni, p, t); m.nastav?.(h, t, p, dt);
      }
      for (const { q, l } of L) { const [uid, kot] = typeof q.u === 'string' ? q.u.split('.') : [], m = M[uid]; if (m) { (kot ? m.kotvy[kot] : m.g).getWorldPosition(v); l.pos = [v.x + (q.posun?.[0] ?? 0), v.y + (q.posun?.[1] ?? 0), v.z + (q.posun?.[2] ?? 0)]; } else l.pos = q.u ?? q.posun; l.videt = A.hladce(q.od - .5, q.od - .15, p) * (1 - A.hladce(q.do + .15, q.do + .5, p)) * (q.od <= -1 && p < -.5 ? 1 : A.hladce(q.od - .5, q.od - .15, p) ? 1 : 0) || (q.od <= -1 ? 1 - A.hladce(q.do + .15, q.do + .5, p) : 0); }
    },
    kamera: p => ({ pos: mezi(p, kp), cil: mezi(p, kc) }), modely: M,
  };
  // Záběr: buď přesný {pos, cil}, nebo {na: [id...], smer: [x,y,z], rezerva}. Druhý způsob spočítá vzdálenost tak, aby se modely vešly na mobil.
  let k = { smer: [.35, .35, 1] }; const box = new THREE.Box3(), jeden = new THREE.Box3(), tan = Math.tan(20 * D), POZADI = new Set(['hvezdy', 'teren', 'hladina']);
  stavy.forEach((s, i) => {
    if (s.kamera) k = s.kamera.pos ? { ...(k.pos ? k : {}), ...s.kamera } : { smer: k.smer, ...s.kamera };
    if (k.pos) { kp.push([i - 1, k.pos]); kc.push([i - 1, k.cil ?? [0, 0, 0]]); return; }
    scena.tik(i - 1, 0, 0); skupina.updateMatrixWorld(true); box.makeEmpty(); const kdo = k.na ?? Object.keys(M).filter(id => !POZADI.has(data.modely[id].typ));
    for (const id of kdo) { if (!M[id]) throw new Error('Kamera: neznámý model ' + id); if (!M[id].g.visible) continue; jeden.makeEmpty(); M[id].g.traverse(o => { if (!o.isMesh || !o.visible) return; let q = o; while (q !== M[id].g) { if (!q.visible) return; q = q.parent; } jeden.expandByObject(o); }); if (!jeden.isEmpty() && isFinite(jeden.min.x)) box.union(jeden); }
    if (box.isEmpty()) box.set(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
    const c = box.getCenter(new THREE.Vector3()), z = new THREE.Vector3(...k.smer).normalize(), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x); let d = .5;
    for (let n = 0; n < 8; n++) { v.set(n & 1 ? box.max.x : box.min.x, n & 2 ? box.max.y : box.min.y, n & 4 ? box.max.z : box.min.z).sub(c); d = Math.max(d, v.dot(z) + Math.max(Math.abs(v.dot(x)), Math.abs(v.dot(y))) / tan); }
    d *= k.rezerva ?? 1.12; kp.push([i - 1, c.clone().addScaledVector(z, d).toArray()]); kc.push([i - 1, c.toArray()]);
  });
  return scena;
}
// barva u hotového modelu přebarví jeho hlavní barvu
const obarvi = (d, b) => { if (!b) return d; const n = {}; d.forEach(x => { const [, c, , r = [1, 1, 1]] = x; n[c] = (n[c] ?? 0) + r[0] * r[1] * r[2]; }); const h = Object.entries(n).sort((x, y) => y[1] - x[1])[0][0]; return d.map(x => x[1] === h ? [x[0], b, ...x.slice(2)] : x); };
const OSA_Z = { x: 0, y: 0, z: 1 };
const VYCHOZI = {
  globus: { voda: 0, naklon: 0, delka: 0 }, sipka: { od: [0, 0, 0], do: [1, 0, 0], tl: .04 }, sipky: { od: [[0, 0, 0]], do: [[1, 0, 0]], tl: .035 }, vlna: { r: 18, vyska: .05, rychlost: 6, lon: -34, lat: 50 },
  proud: { postup: 1, rychlost: .25, tl: .05 }, sloupce: { hodnoty: [1, 2, 3] }, hladina: { vlny: .04, sirka: 8, hloubka: 6 }, kapky: { pocet: 80, rozptyl: 1 },
};
const zaobl = (THREE, w, h, d, r = .06) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); s.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r * .6), bevelEnabled: true, bevelThickness: r * .6, bevelSize: r * .4, bevelSegments: 3, curveSegments: 5 }); g.center(); return g; };
const stin = o => { o.traverse?.(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; }); return o; };
const TVAR = {};
function tvar(THREE, PLNE, t) {
  return TVAR[t] ??= t === 'koule' ? new PLNE.IcosahedronGeometry(.5, 6) : t === 'valec' ? new PLNE.CylinderGeometry(.5, .5, 1, 28) : t === 'kuzel' ? new PLNE.ConeGeometry(.5, 1, 26) : t === 'jehlan' ? new PLNE.ConeGeometry(.7, 1, 4) : t === 'osmihran' ? new PLNE.CylinderGeometry(.36, .5, 1, 24)
    : t === 'kotouc' ? new PLNE.TorusGeometry(.46, .045, 10, 36) : t === 'klin' ? (() => { const s = new PLNE.Shape([new PLNE.Vector2(-.5, -.5), new PLNE.Vector2(.5, -.5), new PLNE.Vector2(0, .5)]), g = new PLNE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })()
    : t === 'kamen' ? (() => { const g = new PLNE.IcosahedronGeometry(.5, 3), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + .13 * Math.sin(x * 17 + y * 11) * Math.cos(z * 13 + y * 5); a.setXYZ(i, x * k, y * k, z * k); } return g; })()
    : t === 'kvadr' ? new PLNE.BoxGeometry(1, 1, 1) : (() => { throw new Error('Neznámý tvar ' + t); })();
}
export const TYPY = {
  slozeny(A, o) { // model z dílů, viz modely.js
    const { THREE, PLNE, material } = A, g = new THREE.Group(), toc = [], mat = {};
    for (const [t, b, pos = [0, 0, 0], roz = [1, 1, 1], rot, x = {}] of o.dily) {
      const kl = b + JSON.stringify(x), m = new THREE.Mesh(tvar(THREE, PLNE, t), mat[kl] ??= material(b, { sviti: x.sviti, pruhlednost: x.pruhlednost })); m.position.set(...pos); m.scale.set(...roz); if (rot) m.rotation.set(rot[0] * D, rot[1] * D, rot[2] * D); let otoc = m; if (x.stred) { otoc = new THREE.Group(); otoc.position.set(...x.stred); m.position.sub(otoc.position); otoc.add(m); } // stred: bod, kolem kterého se díl otáčí
      if (x.toc) toc.push([otoc, x.toc, otoc.rotation.clone()]); g.add(otoc);
    }
    return { obj: stin(g), nastav: toc.length ? (h, t) => toc.forEach(([m, v, r]) => m.rotation.set(r.x + v[0] * t * Math.PI / 30, r.y + v[1] * t * Math.PI / 30, r.z + v[2] * t * Math.PI / 30)) : undefined };
  },
  ostrov({ THREE, PLNE, nahoda }, o) { // kousek krajiny, na kterém může děj stát; povrch je ve výšce 0
    const g = new PLNE.CylinderGeometry(o.polomer ?? 2, (o.polomer ?? 2) * .55, o.vyska ?? .7, 11, 3), a = g.attributes.position, f = nahoda(o.seed ?? 4), M = {}; for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(x => x.toFixed(2)).join(), y = a.getY(i), n = M[k] ??= 1 + (f() - .5) * (y < (o.vyska ?? .7) / 2 - .01 ? .3 : .12); a.setXYZ(i, a.getX(i) * n, y - (o.vyska ?? .7) / 2, a.getZ(i) * n); }
    const m = [new THREE.MeshStandardMaterial({ color: o.boky ?? '#8b5e3c' }), new THREE.MeshStandardMaterial({ color: o.barva ?? '#6fae57' }), new THREE.MeshStandardMaterial({ color: o.boky ?? '#6b4630' })]; g.computeVertexNormals(); return { obj: stin(new THREE.Mesh(g, m)) };
  },
  teren({ THREE, PLNE, nahoda, barvy }, o) { // zvlněná krajina do dálky
    const g = new PLNE.PlaneGeometry(o.sirka ?? 14, o.hloubka ?? 10, 70, 50); g.rotateX(-Math.PI / 2); const a = g.attributes.position, b = new Float32Array(a.count * 3), k = new THREE.Color(), f = nahoda(3), h = o.kopce ?? .35; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.min(1, Math.max(0, Math.hypot(x, z * 1.3) - 1.6) / 3); a.setY(i, h * r * (Math.sin(x * 1.3 + 1) + Math.cos(z * 1.7) + .6 * Math.sin((x + z) * 2.3))); }
    for (let i = 0; i < a.count; i++) { const dal = Math.min(1, Math.hypot(a.getX(i), a.getZ(i)) / 7); k.set(o.barva ?? '#6fae57').offsetHSL(0, 0, a.getY(i) * .12).lerp(new THREE.Color(barvy.pozadi), .28 + .5 * dal); b.set([k.r, k.g, k.b], i * 3); } // krajina ustupuje do pozadí
    g.setAttribute('color', new THREE.BufferAttribute(b, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true })); m.receiveShadow = true; return { obj: m };
  },
  profil({ THREE, PLNE, material }, o) { // vytažený obrys: řez křídlem, čočkou, hrází. body [[x,y]...], hloubka
    const s = new PLNE.Shape(o.body.map(b => new PLNE.Vector2(...b))), g = new PLNE.ExtrudeGeometry(s, { depth: o.hloubka ?? 1, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -(o.hloubka ?? 1) / 2); return { obj: stin(new THREE.Mesh(g, material(o.barva ?? '#dfe4ea', { pruhlednost: o.pruhlednost }))) };
  },

  async globus(A, o) {
    const { THREE, globus, material, misto } = A, g = new THREE.Group(), z = await globus({ more: o.more, pevnina: o.pevnina }); g.add(z);
    const w = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2).copy(new A.PLNE.IcosahedronGeometry(1, 7)), material('#58c7f5', { pruhlednost: .22, drsnost: .08 })); g.add(w);
    const body = (o.body ?? []).map(b => { const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 18, 12), material(b.barva ?? '#ff5a4d', { sviti: 1.1 })); m.position.set(...misto(b.lon, b.lat, b.r ?? 1.02)); z.add(m); return m; });
    // voda: 0 bez vodní slupky, 1 rovnoměrná, 2 natažená do dvou vyvýšenin podél osy x
    return { obj: new THREE.Group().add(g), nastav(h, t) { z.rotation.y = -h.delka * D - 0; const v = Math.min(1, h.voda), n = Math.max(0, h.voda - 1); w.visible = v > .01; w.material.opacity = .2 * v + .12 * n; w.scale.set(1 + .12 * v + .22 * n, 1 + .12 * v - .11 * n, 1 + .12 * v - .11 * n); body.forEach(b => { b.visible = (h.bod ?? 1) > .5; }); this.zeme = z; }, zeme: z };
  },
  async vlna({ THREE, misto, material, naPevnine }, o) { // příliv obíhající v oceánu: záplata na povrchu koule o poloměru 1
    const K = 40, S = 96, g = new THREE.RingGeometry(.0001, 1, S, K), pos = g.attributes.position, zak = [], c = new THREE.Vector3(...misto(o.lon, o.lat)), sev = new THREE.Vector3(0, 1, 0), vych = new THREE.Vector3().crossVectors(sev, c).normalize(), nah = new THREE.Vector3().crossVectors(c, vych), b = new Float32Array(pos.count * 4), q = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) zak.push([Math.hypot(pos.getX(i), pos.getY(i)), Math.atan2(pos.getY(i), pos.getX(i))]);
    g.setAttribute('color', new THREE.BufferAttribute(b, 4)); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: .12, side: THREE.DoubleSide, depthWrite: false }));
    const dol = new THREE.Color('#0a2f6b'), hor = new THREE.Color('#7fe6ff'), k = new THREE.Color();
    const hreben = new THREE.Object3D(), dul = new THREE.Object3D(); m.add(hreben, dul); const bod = (o, f, h) => { const u = h.r * .62 * D; o.position.copy(c).multiplyScalar(Math.cos(u)).addScaledVector(vych, Math.sin(u) * Math.cos(f)).addScaledVector(nah, Math.sin(u) * Math.sin(f)).multiplyScalar(1.09); };
    const naBreh = await naPevnine(), more = zak.map(([r, f]) => { const u = r * o.r * D; q.copy(c).multiplyScalar(Math.cos(u)).addScaledVector(vych, Math.sin(u) * Math.cos(f)).addScaledVector(nah, Math.sin(u) * Math.sin(f)); return naBreh(q) ? 0 : 1; }); // vlna patří jen do moře
    const na = (f, k = 1.03, v = 1.17) => { const u = o.r * k * D; return new THREE.Vector3().copy(c).multiplyScalar(Math.cos(u)).addScaledVector(vych, Math.sin(u) * Math.cos(f)).addScaledVector(nah, Math.sin(u) * Math.sin(f)).multiplyScalar(v); }, bila = material('#ffffff', { sviti: .5 }), obeh = new THREE.Group(), spic = new THREE.Mesh(new THREE.ConeGeometry(.045, .11, 9), bila); // zahnutá šipka: kam vlna obíhá
    obeh.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(12)].map((_, i) => na(.35 + i * .13))), 22, .016, 6), bila), spic); spic.position.copy(na(1.84)); spic.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), na(1.9).sub(na(1.78)).normalize()); m.add(obeh);
    return { obj: m, kotvy: { hreben, dul }, nastav(h, t) { const w = t * h.rychlost / 60 * 2 * Math.PI; obeh.quaternion.setFromAxisAngle(c, w); for (let i = 0; i < pos.count; i++) { const [r, f] = zak[i], u = r * h.r * D, x = Math.cos(f - w), v = r * x; if (!i) { bod(hreben, w, h); bod(dul, w + Math.PI, h); } q.copy(c).multiplyScalar(Math.cos(u)).addScaledVector(vych, Math.sin(u) * Math.cos(f)).addScaledVector(nah, Math.sin(u) * Math.sin(f)).multiplyScalar(1.012 + h.vyska * 1.05 * r + h.vyska * v); pos.setXYZ(i, q.x, q.y, q.z); k.lerpColors(dol, hor, .5 + .5 * Math.sign(v) * Math.abs(v) ** .6); b[i * 4] = k.r; b[i * 4 + 1] = k.g; b[i * 4 + 2] = k.b; b[i * 4 + 3] = more[i] * .93 * (1 - Math.max(0, (r - .82) / .18) ** 2); } pos.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals(); } };
  },
  mesic({ THREE, PLNE, nahoda }) {
    const g = new PLNE.IcosahedronGeometry(1, 9), a = g.attributes.position, v = new THREE.Vector3(), f = nahoda(11), K = [...Array(46)].map(() => { const z = f() * 2 - 1, u = f() * 6.283, s = Math.sqrt(1 - z * z); return [new THREE.Vector3(s * Math.cos(u), z, s * Math.sin(u)), .07 + f() ** 3 * .34]; }), c = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); let r = 1, sv = .74; for (const [k, s] of K) { const d = v.distanceTo(k) / s; if (d < 1.25) { r += d < 1 ? -.05 * s * 3 * (1 - d ** 3) + .012 : .012 * (1.25 - d) * 4; sv -= d < 1 ? .13 * (1 - d * d) : -.04; } } v.multiplyScalar(r); a.setXYZ(i, v.x, v.y, v.z); c.set([sv, sv * .985, sv * .95], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return { obj: stin(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))) };
  },
  slunce({ THREE, material }) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: '#ffd76a' })); g.add(m); for (let i = 1; i < 5; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(1 + i * .12, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffb53d', transparent: true, opacity: .16 / i, depthWrite: false }))); return { obj: g }; },
  hvezdy: A => ({ obj: A.hvezdy(1100) }),
  sipka(A, o) { const s = A.sipka(o.barva ?? A.barvy.akcent, o.tl); return { obj: s, nastav(h) { s.nastav(h.od, h.do, 1); } }; },
  sipky(A, o) { const g = new A.THREE.Group(), S = o.od.map((_, i) => { const s = A.sipka((o.barvy ?? [o.barva ?? A.barvy.akcent])[i % (o.barvy?.length ?? 1)], o.tl); g.add(s); return s; }); return { obj: g, nastav(h) { S.forEach((s, i) => s.nastav(h.od[i], h.do[i], 1)); } }; },
  proud({ THREE, material, barvy }, o) { // trubice s částicemi, které v ní běží: vzduch, voda, krev, elektřina, zboží
    const k = new THREE.CatmullRomCurve3(o.body.map(b => new THREE.Vector3(...b)), !!o.uzavreny), g = new THREE.Group(), N = o.pocet ?? 26, c = o.barva ?? barvy.akcent; const tr = new THREE.Mesh(new THREE.TubeGeometry(k, 90, o.tl ?? .05, 12, !!o.uzavreny), material(c, { pruhlednost: .22 })); const I = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), material(c, { sviti: .7 }), N), m = new THREE.Matrix4(), v = new THREE.Vector3(); I.frustumCulled = false; g.add(tr, I);
    return { obj: g, nastav(h, t) { tr.geometry.setDrawRange(0, Math.floor(tr.geometry.index.count / 72 * h.postup) * 72); for (let i = 0; i < N; i++) { const u = (i / N + t * h.rychlost) % 1, x = (u + 1) % 1, s = x < h.postup ? h.tl * .72 : .0001; k.getPointAt(x, v); m.makeScale(s, s, s).setPosition(v); I.setMatrixAt(i, m); } I.instanceMatrix.needsUpdate = true; } };
  },
  hladina({ THREE, material }, o) { const g = new THREE.PlaneGeometry(o.sirka, o.hloubka, 90, 60); g.rotateX(-Math.PI / 2); const a = g.attributes.position, m = new THREE.Mesh(g, material(o.barva ?? '#1d86b8', { drsnost: .08, kov: .1, pruhlednost: o.pruhlednost ?? .9 })); m.receiveShadow = true; return { obj: m, nastav(h, t) { for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, h.vlny * (Math.sin(x * 1.9 + t * 1.3) + .6 * Math.sin(z * 2.7 - t) + .4 * Math.sin((x + z) * 4.1 + t * 2))); } a.needsUpdate = true; g.computeVertexNormals(); } }; },
  kvadr: ({ THREE, material, barvy }, o) => ({ obj: stin(new THREE.Mesh(zaobl(THREE, ...(o.rozmer ?? [1, 1, 1]), o.hrana ?? .06), material(o.barva ?? barvy.akcent, { drsnost: .5, kov: o.kov }))) }),
  koule: ({ THREE, material, barvy }, o) => ({ obj: stin(new THREE.Mesh(new THREE.SphereGeometry(o.polomer ?? .5, 48, 32), material(o.barva ?? barvy.akcent, { drsnost: .4, pruhlednost: o.pruhlednost, sviti: o.sviti }))) }),
  sloupce({ THREE, material, barvy }, o) { const g = new THREE.Group(), n = o.hodnoty.length, S = o.hodnoty.map((_, i) => { const m = stin(new THREE.Mesh(zaobl(THREE, .5, 1, .5, .05), material(o.barvy?.[i] ?? barvy.akcent, { drsnost: .45 }))); m.position.x = (i - (n - 1) / 2) * .78; g.add(m); return m; }); return { obj: g, nastav(h) { S.forEach((m, i) => { const v = Math.max(.01, h.hodnoty[i]); m.scale.y = v; m.position.y = v / 2; }); } }; },
  clovek({ THREE, material }, o) { const g = new THREE.Group(), s = material(o.barva ?? '#e8633a'), k = material(o.kuze ?? '#e5b48c'), n = material(o.kalhoty ?? '#2f3a56'); const dil = (geo, m, x, y, z = 0, r = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.z = r; g.add(q); return q; }; dil(new THREE.CapsuleGeometry(.17, .3, 8, 18), s, 0, .82); dil(new THREE.SphereGeometry(.15, 24, 18), k, 0, 1.27); const v = dil(new THREE.SphereGeometry(.158, 24, 12, 0, 6.3, 0, 1.5), material(o.vlasy ?? '#3b2a20'), 0, 1.285); v.rotation.x = -.35; const no = [-1, 1].map(i => dil(new THREE.CapsuleGeometry(.07, .4, 6, 12), n, i * .085, .33)), ru = [-1, 1].map(i => dil(new THREE.CapsuleGeometry(.05, .36, 6, 12), s, i * .235, .84, 0, i * .16)); stin(g); return { obj: g, nastav(h, t) { const c = (h.chuze ?? 0) * Math.sin(t * 6) * .5; no[0].rotation.x = c; no[1].rotation.x = -c; ru[0].rotation.x = -c; ru[1].rotation.x = c; } }; },
  strom({ THREE, material }, o) { const g = new THREE.Group(), l = material(o.barva ?? '#4c9a57', { drsnost: .9 }), k = new THREE.Mesh(new THREE.CylinderGeometry(.06, .1, .6, 10), material('#7a5433')); k.position.y = .3; g.add(k); [[0, .95, 0, .42], [.24, .74, .1, .28], [-.24, .78, -.06, .3], [.04, .78, .26, .27]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), l); m.position.set(x, y, z); g.add(m); }); return { obj: stin(g) }; },
  dum({ THREE, material }, o) { const g = new THREE.Group(), z = new THREE.Mesh(zaobl(THREE, 1, .8, .9, .03), material(o.barva ?? '#f1e3cb')); z.position.y = .4; const st = new THREE.Shape([[-.6, 0], [.6, 0], [0, .5]].map(a => new THREE.Vector2(...a))), s = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 1, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), material(o.strecha ?? '#c2512f')); s.position.set(0, .8, -.5); g.add(z, s); const okno = material('#ffdf8a', { sviti: .5 }); [[-.27, .48], [.27, .48]].forEach(([x, y]) => { const m = new THREE.Mesh(zaobl(THREE, .2, .24, .04, .02), okno); m.position.set(x, y, .455); g.add(m); }); const d = new THREE.Mesh(zaobl(THREE, .2, .36, .04, .02), material('#6b3f2a')); d.position.set(0, .18, .455); g.add(d); return { obj: stin(g) }; },
  molekula({ THREE, material }, o) { const g = new THREE.Group(), B = { H: ['#f4f7fa', .22], O: ['#e8473f', .34], C: ['#3b4350', .33], N: ['#4a7be8', .33] }, up = new THREE.Vector3(0, 1, 0); o.atomy.forEach(([e, x, y, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry((B[e] ?? B.C)[1], 32, 24), material((B[e] ?? B.C)[0], { drsnost: .25 })); m.position.set(x, y, z); g.add(m); }); (o.vazby ?? []).forEach(([a, b]) => { const p = new THREE.Vector3(...o.atomy[a].slice(1)), q = new THREE.Vector3(...o.atomy[b].slice(1)), d = q.clone().sub(p), m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, d.length(), 14), material('#b9c2cc')); m.position.copy(p).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(up, d.normalize()); g.add(m); }); return { obj: stin(g) }; },
  vrstvy({ THREE, material }, o) { const g = new THREE.Group(); let y = 0; const S = o.vrstvy.map(([b, h]) => { const m = new THREE.Mesh(zaobl(THREE, o.sirka ?? 3, h, o.hloubka ?? 2, .04), material(b, { drsnost: .85 })); m.position.y = y - h / 2; m.userData.y = m.position.y; y -= h; g.add(m); return m; }); return { obj: stin(g), nastav(h) { S.forEach((m, i) => { m.position.y = m.userData.y - i * (h.mezera ?? 0); }); } }; },
  castice({ THREE, material, barvy, nahoda }, o) { const N = o.pocet ?? 120, I = new THREE.InstancedMesh(new THREE.SphereGeometry(o.velikost ?? .04, 10, 8), material(o.barva ?? barvy.akcent, { sviti: .4 }), N), f = nahoda(o.seed ?? 5), P = [...Array(N)].map(() => [f() - .5, f() - .5, f() - .5, f() * 6.28]), m = new THREE.Matrix4(); I.frustumCulled = false; return { obj: I, nastav(h, t) { const [a, b, c] = h.oblast ?? [2, 2, 2], n = h.neklid ?? .1; P.forEach(([x, y, z, s], i) => { m.makeTranslation(x * a + n * Math.sin(t * 1.7 + s), y * b + n * Math.sin(t * 2.1 + s * 2), z * c + n * Math.cos(t * 1.4 + s)); I.setMatrixAt(i, m); }); I.instanceMatrix.needsUpdate = true; } }; },
};
