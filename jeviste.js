// 3D jeviště společné všem lekcím. Scéna je čistá funkce postupu p a času t.
import * as PLNE from './three.module.min.js';
// Styl vynucuje jádro: jednoduché tvary, ale hladké. Oblé je oblé, hranaté je hranaté, žádné trojúhelníky na povrchu.
const mez = (n, min, max) => Math.max(min, Math.min(max, n));
const THREE = { ...PLNE,
  SphereGeometry: class extends PLNE.SphereGeometry { constructor(r = 1, a = 32, b = 16, ...z) { super(r, mez(a, 16, 48), mez(b, 11, 32), ...z); } },
  IcosahedronGeometry: class extends PLNE.IcosahedronGeometry { constructor(r = 1, d = 0) { super(r, d < 1 ? 0 : d < 2 ? 2 : mez(d + 1, 3, 9)); } },
  CylinderGeometry: class extends PLNE.CylinderGeometry { constructor(a = 1, b = 1, h = 1, n = 32, ...z) { super(a, b, h, n <= 4 ? n : mez(n, 12, 48), ...z); } },
  ConeGeometry: class extends PLNE.ConeGeometry { constructor(r = 1, h = 1, n = 32, ...z) { super(r, h, n <= 4 ? n : mez(n, 14, 36), ...z); } },
  MeshStandardMaterial: class extends PLNE.MeshStandardMaterial { constructor(o = {}) { super({ ...o, flatShading: false, roughness: Math.max(.16, o.roughness ?? .6) }); } },
  MeshPhysicalMaterial: class extends PLNE.MeshPhysicalMaterial { constructor(o = {}) { super({ ...o, flatShading: false }); } },
};
import { postav } from './stavebnice.js';
const V = (a) => new THREE.Vector3(...a);
const hladce = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k;
// klice: [[p, hodnota], ...] seřazené podle p; hodnota je číslo nebo pole čísel
const mezi = (p, klice) => {
  if (p <= klice[0][0]) return klice[0][1];
  for (let i = 1; i < klice.length; i++) if (p <= klice[i][0]) return lerp(klice[i - 1][1], klice[i][1], hladce(klice[i - 1][0], klice[i][0], p));
  return klice.at(-1)[1];
};
const nahoda = (s = 1) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const material = (barva, o = {}) => new THREE.MeshStandardMaterial({ color: barva, roughness: o.drsnost ?? .5, metalness: o.kov ?? 0, transparent: o.pruhlednost != null, opacity: o.pruhlednost ?? 1, emissive: o.sviti ? barva : 0, emissiveIntensity: o.sviti ?? 0, side: o.oboustranne ? THREE.DoubleSide : THREE.FrontSide, depthWrite: o.pruhlednost == null });
function sipka(barva, tl = .035) {
  const g = new THREE.Group(), m = material(barva, { sviti: .45, pruhlednost: 1 }); m.depthWrite = true;
  const a = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 14), m), b = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 20), m); g.add(a, b);
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  // od, do: pole [x,y,z]; videt 0..1
  g.nastav = (od, kam, videt = 1) => {
    d.set(kam[0] - od[0], kam[1] - od[1], kam[2] - od[2]); const L = d.length(); g.visible = videt > .01 && L > .02; if (!g.visible) return;
    m.opacity = videt; const h = Math.min(tl * 5, L * .55); g.position.set(...od); g.quaternion.setFromUnitVectors(up, d.normalize());
    a.scale.set(tl, L - h, tl); a.position.y = (L - h) / 2; b.scale.set(tl * 2.6, h, tl * 2.6); b.position.y = L - h / 2;
  };
  return g;
}
let pevnina, povrch;
// povrch Země a mraky jsou předpočítané obrázky (upec.py), telefon nic nepočítá
const obraz = n => new Promise((ok, ne) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ne(Error('Nenačteno ' + n)); i.src = new URL('./' + n, import.meta.url); });
const ovzdusi = o => new THREE.Mesh(new PLNE.SphereGeometry(1.16, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { b: { value: new THREE.Color(o.ovzdusi ?? '#5fb8ff') } },
  vertexShader: 'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,v;uniform vec3 b;void main(){float k=pow(clamp(dot(-n,v)*1.9,0.,1.),2.6);gl_FragColor=vec4(b,k*.85);}' }));
async function globus(o = {}) { // koule se skutečnými kontinenty, poloměr 1, osa y, Greenwich míří k +x
  if (!o.kresli && o.realna !== false) {
    const [a, b, c] = await (povrch ??= Promise.all(['zeme-povrch.jpg', 'zeme-relief.jpg', 'zeme-mraky.jpg'].map(obraz)).catch(e => { povrch = null; throw e; })), tx = (i, barva) => { const t = new THREE.Texture(i); if (barva) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };
    const m = new THREE.Mesh(new PLNE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: tx(a, 1), bumpMap: tx(b), bumpScale: 2.2, roughness: .55, color: '#ffffff' })); m.material.color.setScalar(1.25); m.add(new THREE.Mesh(new PLNE.SphereGeometry(1.013, 72, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', alphaMap: tx(c), transparent: true, depthWrite: false, roughness: 1, opacity: .85 })));
    if (o.ovzdusi !== false) m.add(ovzdusi(o)); return m;
  }
  pevnina ??= await (await fetch(new URL('./zeme.json', import.meta.url))).json();
  const c = document.createElement('canvas'); c.width = 4096; c.height = 2048; const x = c.getContext('2d'); x.scale(2, 2);
  const cesta = new Path2D(); for (const r of pevnina) { const b = []; let pos = 0, pres = false; for (let i = 0; i < r.length; i += 2) { if (i && Math.abs(r[i] - r[i - 2]) > 180) { pos -= 360 * Math.sign(r[i] - r[i - 2]); pres = true; } b.push([(r[i] + pos + 180) / 360 * 2048, (90 - r[i + 1]) / 180 * 1024]); }
    if (Math.abs(pos) > 1) { const u = b[0][1] > 900 ? 1030 : -6; b.push([b.at(-1)[0], u], [b[0][0], u]); } // pevnina kolem pólu
    for (const o of pres ? [-2048, 0, 2048] : [0]) { b.forEach((q, i) => i ? cesta.lineTo(q[0] + o, q[1]) : cesta.moveTo(q[0] + o, q[1])); cesta.closePath(); } }
  const more = new THREE.Color(o.more ?? '#1766a6'), zem = new THREE.Color(o.pevnina ?? '#7fb069'), h = (k, l, s = 0) => '#' + k.clone().offsetHSL(0, s, l).getHexString();
  x.fillStyle = h(more, 0); x.fillRect(0, 0, 2048, 1024); x.lineJoin = 'round';
  for (const [w, l] of [[26, .025], [16, .05], [7, .085]]) { x.strokeStyle = h(more, l); x.lineWidth = w; x.stroke(cesta); } // mělčina u břehu
  x.save(); x.clip(cesta, 'evenodd'); const pr = x.createLinearGradient(0, 0, 0, 1024); for (const [y, l] of [[0, .1], [.2, -.02], [.36, .05], [.5, -.05], [.64, .05], [.85, .02], [1, .1]]) pr.addColorStop(y, h(zem, l)); x.fillStyle = pr; x.fillRect(0, 0, 2048, 1024);
  if (o.led !== false) { x.fillStyle = '#f1f6f8'; x.fillRect(0, 0, 2048, 62); x.fillRect(0, 868, 2048, 160); x.beginPath(); x.ellipse(1024 - 41 * 5.69, (90 - 73) * 5.69, 78, 62, 0, 0, 7); x.fill(); } x.restore();
  o.kresli?.(x, (lon, lat) => [(lon + 180) / 360 * 2048, (90 - lat) / 180 * 1024]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new PLNE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: t, roughness: .7 })); if (o.ovzdusi !== false) m.add(ovzdusi(o)); return m;
}
let souse; // je bod na povrchu koule pevnina?
async function naPevnine() {
  if (souse) return souse; const c = document.createElement('canvas'); c.width = 720; c.height = 360; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(await obraz('zeme-maska.png'), 0, 0); const px = x.getImageData(0, 0, 720, 360).data; return souse = v => { const l = v.length(), u = Math.min(719, Math.floor((Math.atan2(-v.z, v.x) / Math.PI / 2 + .5) * 720)), w = Math.min(359, Math.floor((.5 - Math.asin(v.y / l) / Math.PI) * 360)); return px[(w * 720 + u) * 4] > 127; };
}
// bod na globusu z délky a šířky ve stupních
const misto = (lon, lat, r = 1) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a)]; };
function hvezdy(n = 900, r = 40, seed = 3) {
  const f = nahoda(seed), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const z = f() * 2 - 1, u = f() * 6.283, s = Math.sqrt(1 - z * z); a.set([r * s * Math.cos(u), r * z, r * s * Math.sin(u)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: .75 }));
}

function studio(r) { // měkké odrazy ze světelných ploch, spočítá se jednou
  const s = new THREE.Scene(), pl = (b, i, p, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(b).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color('#20262e'); pl('#ffffff', 9, [4, 7, 4], 6, 4); pl('#bcd8ff', 3, [-7, 2, 3], 4, 7); pl('#ffd9b0', 3, [6, 0, -6], 5, 5); pl('#ffffff', 1.2, [0, -7, 0], 12, 12);
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, .05).texture; g.dispose(); return t;
}
export class Jeviste {
  constructor(el) {
    this.el = el; this.p = -1; this.cil = -1; this.t = 0; this.jazyk = 'cs'; this.tazeni = [0, 0];
    this.klid = matchMedia('(prefers-reduced-motion: reduce)');
    try { this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { el.classList.add('bez3d'); return; }
    this.uroven = matchMedia('(pointer: coarse)').matches ? 1 : 0; this.jemnost(); this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.05;
    this.r.shadowMap.enabled = true; this.r.shadowMap.autoUpdate = false; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.r.domElement.setAttribute('aria-hidden', 'true');
    el.append(this.r.domElement); this.lab = document.createElement('div'); this.lab.className = 'popisky'; el.append(this.lab); if (!document.getElementById('popisky-styl')) { const c = document.createElement('style'); c.id = 'popisky-styl'; c.textContent = '.popisky span{padding:2px 8px;border-radius:9px;background:color-mix(in srgb,var(--podklad,#111) 72%,transparent)}'; document.head.append(c); } // podklad pod písmem, aby šlo přečíst na čemkoli
    this.odrazy = studio(this.r); this.k = new THREE.PerspectiveCamera(40, 1, .05, 200);
    this.ro = new ResizeObserver(() => this.velikost()); this.ro.observe(el);
    this.io = new IntersectionObserver(e => { this.vidi = e.at(-1).isIntersecting; }); this.io.observe(el);
    let z = null; const c = this.r.domElement;
    c.addEventListener('pointerdown', e => { z = [e.clientX, e.clientY, ...this.tazeni]; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (z) this.tazeni = [z[2] + (e.clientX - z[0]) * .008, Math.max(-.7, Math.min(.7, z[3] + (e.clientY - z[1]) * .005))]; });
    for (const u of ['pointerup', 'pointercancel']) c.addEventListener(u, () => { z = null; });
    this.drzi = () => z; let m = performance.now();
    const f = n => { const ms = n - m, dt = Math.min(.05, ms / 1000); m = n; if (this.sc && this.vidi !== false && !document.hidden && this.aktivni !== false && !this.el.hidden) { this.snimek(dt); this.hlidej(ms); } requestAnimationFrame(f); }; requestAnimationFrame(f); document.fonts?.ready.then(() => this.mereni++);
  }
  jemnost() { this.r.setPixelRatio(Math.min(devicePixelRatio, [2, 1.5, 1.2, 1][this.uroven])); }
  hlidej(ms) { // když telefon nestíhá, sám ubere jemnost obrazu a stíny přepočítává méně často
    if (ms > 250) return; this.sber = (this.sber ?? 0) + ms; this.pocet = (this.pocet ?? -30) + 1; if (this.pocet <= 0) { this.sber = 0; return; } if (this.pocet < 45) return;
    const prum = this.sber / this.pocet; this.sber = this.pocet = 0; if (prum > 23 && this.uroven < 3) { this.uroven++; this.jemnost(); this.velikost(); this.pocet = -20; }
  }
  velikost() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h || !this.r) return; this.mereni = (this.mereni ?? 0) + 1; this.r.setSize(w, h, false);
    const a = w / h; this.k.aspect = a; this.k.fov = a >= 1 ? 40 : 2 * Math.atan(Math.tan(20 * Math.PI / 180) / a) * 180 / Math.PI; this.k.updateProjectionMatrix();
  }
  async nahraj(zdroj, barvy) { // zdroj: adresa modulu, nebo data pro stavebnici
    if (!this.r) return; const cislo = this.cislo = (this.cislo || 0) + 1;
    const mod = typeof zdroj === 'string' ? await import(zdroj) : { scena: A => postav(zdroj, A) }; if (cislo !== this.cislo) return;
    const s = new THREE.Scene(), skupina = new THREE.Group(), popisky = []; s.add(skupina); s.environment = this.odrazy; s.environmentIntensity = .62;
    s.add(new THREE.HemisphereLight('#ffffff', barvy.pozadi, .55)); const sv = new THREE.DirectionalLight('#fff6e8', 2.3); sv.position.set(4, 6, 5); sv.castShadow = true;
    sv.shadow.mapSize.set(1024, 1024); Object.assign(sv.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 20 }); sv.shadow.bias = -.0008; sv.shadow.normalBias = .03; s.add(sv);
    const zadni = new THREE.DirectionalLight(barvy.akcent, 1.6); zadni.position.set(-5, 2, -5); s.add(zadni);
    // popisek: drží se bodu .pos (pole) nebo objektu .objekt, .videt 0..1
    const popisek = (text, o = {}) => { const d = document.createElement('span'); if (o.velky) d.className = 'velky'; const p = { text, d, pos: o.pos ?? [0, 0, 0], objekt: o.objekt, videt: 0 }; popisky.push(p); return p; };
    this.lab.style.setProperty('--podklad', barvy.pozadi);
    const scena = await mod.scena({ naPevnine, THREE, PLNE, skupina, barvy, svetlo: sv, hladce, mezi, nahoda, material, sipka, globus, misto, hvezdy, popisek });
    if (cislo !== this.cislo) return; try { await this.r.compileAsync(s, this.k); } catch {} if (cislo !== this.cislo) return; this.stara?.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose(); }); });
    this.stara = s; this.s = s; this.sc = scena; this.popisky = popisky; this.lab.replaceChildren(...popisky.map(p => p.d)); this.p = this.cil = -1; this.t = 0; this.tazeni = [0, 0]; this.velikost(); this.snimek(0);
  }
  krok(i, hned) { this.cil = i; if (hned || this.klid.matches) this.p = i; }
  snimek(dt) {
    if (!this.sc) return; const d = this.cil - this.p; this.p = Math.abs(d) < .002 ? this.cil : this.p + Math.sign(d) * Math.min(Math.abs(d), Math.max(.12, Math.min(1.1, Math.abs(d) * 2.4)) * dt);
    if (!this.klid.matches) this.t += dt; if (!this.drzi()) this.tazeni = this.tazeni.map(x => x * Math.exp(-dt * .9));
    this.sc.tik(this.p, this.t, dt); const { pos, cil } = this.sc.kamera(this.p, this.t), c = V(cil), sm = V(pos).sub(c), q = new THREE.Spherical().setFromVector3(sm);
    q.theta -= this.tazeni[0]; q.phi = Math.min(3, Math.max(.1, q.phi - this.tazeni[1])); this.k.position.setFromSpherical(q).add(c); this.k.lookAt(c); if (!dt || (this.cis = (this.cis ?? 0) + 1) % (1 + this.uroven) === 0) this.r.shadowMap.needsUpdate = true; this.r.render(this.s, this.k);
    const w = this.el.clientWidth, h = this.el.clientHeight, v = new THREE.Vector3();
    const ven = [];
    for (const p of this.popisky) {
      if (p.videt < .02) { p.d.style.display = 'none'; continue; }
      p.objekt ? p.objekt.getWorldPosition(v) : v.set(...p.pos); v.project(this.k); const t = p.text[this.jazyk]; if (p.t !== t) { p.d.textContent = p.t = t; p.m = -1; }
      p.d.style.display = ''; if (p.m !== this.mereni || !p.sir0) { p.sir0 = p.d.offsetWidth; p.vys0 = p.d.offsetHeight; p.m = this.mereni; } const sir = p.sir0 / 2 + 6, vys = p.vys0 / 2 + 1; ven.push({ p, sir, vys, x: Math.min(w - sir, Math.max(sir, (v.x + 1) / 2 * w)), y: Math.min(h - vys - 4, Math.max(vys + 4, (1 - v.y) / 2 * h)), z: v.z });
    }
    // popisky se samy rozestoupí, aby se nikdy nekryly
    ven.sort((a, b) => a.y - b.y); for (let n = 0; n < 4; n++) for (let i = 0; i < ven.length; i++) for (let q = i + 1; q < ven.length; q++) { const a = ven[i], b = ven[q]; if (Math.min(a.p.videt, b.p.videt) < .3 || Math.abs(a.x - b.x) >= a.sir + b.sir - 6) continue; const o = a.vys + b.vys - (b.y - a.y); if (o > 0) { a.y -= o / 2; b.y += o / 2; } }
    for (const a of ven) { a.p.d.style.opacity = a.z < 1 ? a.p.videt : 0; a.p.d.style.transform = `translate(${a.x}px,${a.y}px) translate(-50%,-50%)`; a.p.misto = [a.x, a.y, a.sir, a.vys]; }
  }
  obrazek(p, w = 640, h = 360) { // náhled scény pro karty videí
    if (!this.sc) return ''; const a = this.p, z = this.tazeni; this.tazeni = [0, 0]; const pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.k.aspect = w / h; this.k.fov = 40; this.k.updateProjectionMatrix();
    this.sc.tik(p, 2, 0); const { pos, cil } = this.sc.kamera(p, 2); this.k.position.set(...pos); this.k.lookAt(...cil); this.r.shadowMap.needsUpdate = true; this.r.render(this.s, this.k); const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(this.r.domElement, 0, 0); const u = q.toDataURL('image/webp', .85);
    this.r.setPixelRatio(pr); this.p = a; this.tazeni = z; this.velikost(); this.snimek(0); return u;
  }
}
