// Vředy: řez žaludkem -> řez jeho stěnou s hlenem a kyselinou -> porovnání dvou skupin pacientů. Kroky 0 až 5, úvod -1.
export async function scena({ THREE, skupina, mezi, hladce, nahoda, material, popisek }) {
  const R = 1.9, Z0 = -.3, ZF = .75, ZB = Z0 - R, CX = .42, HLEN = .86, VRCH = 2.05, f = nahoda(7);
  const o3 = new THREE.Object3D(), b1 = new THREE.Color(), b2 = new THREE.Color(), nula = new THREE.Matrix4().makeScale(0, 0, 0);
  const kolem = (p, a, b, s = .3) => hladce(a - s, a, p) * (1 - hladce(b, b + s, p));
  const sirka = z => Math.sqrt(Math.max(0, R * R - (z - Z0) ** 2));

  // ---------- úvod: žaludek v řezu ----------
  const zal = new THREE.Group(); skupina.add(zal); const zalMat = [];
  {
    const osa = new THREE.CatmullRomCurve3([[.6, 1.42], [.64, 1.0], [.68, .4], [.6, -.15], [.3, -.62], [-.2, -.78], [-.68, -.58], [-.98, -.22], [-1.24, -.16], [-1.42, -.45], [-1.45, -.95]].map(a => new THREE.Vector3(...a, 0)));
    const pol = u => mezi(u, [[0, .03], [.012, .2], [.03, .32], [.06, .43], [.11, .53], [.2, .62], [.38, .6], [.52, .5], [.62, .4], [.7, .24], [.745, .13], [.79, .2], [.86, .23], [1, .22]]);
    const NU = 130, NF = 46, T = new THREE.Vector3(), C = new THREE.Vector3();
    const plocha = (tl, vras, otoc) => {
      const v = [], ix = []; for (let i = 0; i <= NU; i++) { const u = i / NU; osa.getPointAt(u, C); osa.getTangentAt(u, T); for (let j = 0; j <= NF; j++) {
        const a = Math.PI + Math.PI * j / NF, vr = vras * hladce(.02, .12, u) * (1 - .5 * hladce(.66, .74, u)), r = Math.max(.01, pol(u) + tl - vr * (.5 + .5 * Math.sin(a * 13 + 1.6 * Math.sin(u * 23) + .8 * Math.sin(u * 51))) * Math.min(1, pol(u) * 2.4));
        v.push(C.x + r * Math.cos(a) * T.y, C.y - r * Math.cos(a) * T.x, r * Math.sin(a)); } }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NF; j++) { const a = i * (NF + 1) + j, b = a + NF + 1; otoc ? ix.push(a, b, a + 1, b, b + 1, a + 1) : ix.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
    };
    const m = (barva, o = {}) => { const x = material(barva, { pruhlednost: 1, oboustranne: true, ...o }); x.depthWrite = true; x.userData.z = o.pruhlednost ?? 1; zalMat.push(x); return x; };
    const vn = new THREE.Mesh(plocha(0, .085, false), m('#e0705f', { drsnost: .38 })), ven = new THREE.Mesh(plocha(.085, 0, true), m('#b9483f')); vn.receiveShadow = true; ven.castShadow = true; zal.add(vn, ven);
    // zaoblený okraj řezu po obou stranách
    for (const s of [-1, 1]) { const b = []; for (let i = 0; i <= 64; i++) { const u = i < 6 ? i * .006 : .03 + .97 * (i - 5) / 59; osa.getPointAt(u, C); osa.getTangentAt(u, T); const r = pol(u) + .035; b.push(new THREE.Vector3(C.x + s * r * T.y, C.y - s * r * T.x, 0)); }
      const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b), 150, .062, 10), m('#f3a184', { drsnost: .5 })); t.castShadow = true; zal.add(t); }
    const jicen = new THREE.Mesh(new THREE.LatheGeometry([[.13, 0], [.15, .1], [.145, .5], [.15, .95], [.2, .95], [.205, .5], [.2, .1], [.24, -.02]].map(a => new THREE.Vector2(...a)), 40), m('#d1604f')); jicen.position.set(.3, .93, -.16); jicen.rotation.z = .2; zal.add(jicen);
    // kyselina na dně
    const L = -.42, ob = []; for (const s of [-1, 1]) { const c = []; for (let i = 0; i <= 90; i++) { const u = .1 + .62 * i / 90; osa.getPointAt(u, C); osa.getTangentAt(u, T); const r = pol(u) - .01; c.push([C.x + s * r * T.y, C.y - s * r * T.x]); } ob.push(...(s < 0 ? c : c.reverse())); }
    const kl = []; ob.forEach((a, i) => { const b = ob[(i + 1) % ob.length], A = a[1] <= L, B = b[1] <= L; if (A) kl.push(a); if (A !== B) { const k = (L - a[1]) / (b[1] - a[1]); kl.push([a[0] + (b[0] - a[0]) * k, L]); } });
    const x0 = Math.min(...kl.filter(a => a[1] > L - .02).map(a => a[0])), x1 = Math.max(...kl.filter(a => a[1] > L - .02).map(a => a[0]));
    const celo = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(kl.map(a => new THREE.Vector2(...a)))), m('#c9e84a', { pruhlednost: .62, sviti: .3, drsnost: .1 })); celo.position.z = -.012;
    const hl = new THREE.CircleGeometry(1, 60, Math.PI, Math.PI); hl.rotateX(-Math.PI / 2); hl.scale(1, 1, -1); const hlad = new THREE.Mesh(hl, m('#e6ff7a', { pruhlednost: .75, sviti: .35, drsnost: .05 })); hlad.scale.set((x1 - x0) / 2, 1, .46); hlad.position.set((x0 + x1) / 2, L, -.012); zal.add(celo, hlad); zal.userData.hlad = hlad;
  }
  { const c = new THREE.Mesh(new THREE.SphereGeometry(.075, 20, 14), zalMat[2]); c.position.set(.6, 1.44, -.01); c.scale.set(1.5, .85, 1); zal.add(c); }
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 12, 8), material('#f4ffb0', { sviti: .6 }), 16); zal.add(bub);

  // ---------- stěna žaludku ----------
  const stena = new THREE.Group(); skupina.add(stena);
  const jamky = [[-1.35, -.5], [-.98, .62], [-.72, -.85], [-.5, -.15], [-.05, -1.3], [.05, -.55], [1.02, -.75], [1.28, .2], [1.15, .68], [-1.15, .1], [.62, -1.35], [-.75, -1.55]];
  const jam = (x, z) => { let y = 0; for (const [a, b] of jamky) y -= .2 * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / .012); return y; };
  const vdal = (x, z) => Math.hypot(x - CX, z - ZF);
  const vyska = (x, z, c) => { const d = vdal(x, z); return jam(x, z) * (1 - c * (1 - hladce(.5, .8, d))) - c * .92 * (1 - hladce(.12, .66, d)) + c * .09 * Math.exp(-((d - .76) ** 2) / .012); };
  const vlna = (x, z, t, c) => HLEN + .025 * Math.sin(x * 3 + t * .8) + .02 * Math.sin(z * 4 - t * .6 + x) - c * 1.0 * (1 - hladce(.1, .95, vdal(x, z)));
  // těleso nad půdorysem kruhu useknutého vpředu: horní plocha a plášť, obojí se přepočítá podle výšek
  function teleso(NX, NZ, NY, mTop, mBok) {
    const vt = [], ixt = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const z = ZB + (ZF - ZB) * Math.sin(j / NZ * Math.PI / 2), x = (2 * i / NX - 1) * sirka(z); vt.push(x, 0, z); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ixt.push(a, b, a + 1, b, b + 1, a + 1); }
    const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.Float32BufferAttribute(vt, 3)); gt.setIndex(ixt); gt.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(vt.length).fill(1), 3));
    const ob = [], w = sirka(ZF), a0 = Math.atan2(ZF - Z0, w); for (let i = 0; i <= NX; i++) ob.push([-w + 2 * w * i / NX, ZF, 0, 1, -w + 2 * w * i / NX]); const NA = 40; for (let i = 0; i <= NA; i++) { const a = a0 - (Math.PI + 2 * a0) * i / NA; ob.push([R * Math.cos(a), Z0 + R * Math.sin(a), Math.cos(a), Math.sin(a), w + R * (a0 - a)]); }
    const vb = [], nb = [], uv = [], ixb = []; for (const q of ob) for (let k = 0; k <= NY; k++) { vb.push(q[0], 0, q[1]); nb.push(q[2], 0, q[3]); uv.push(q[4] / 3.8 + .5, 0); }
    for (let i = 0; i < ob.length - 1; i++) { if (i === NX) continue; for (let k = 0; k < NY; k++) { const a = i * (NY + 1) + k, b = a + NY + 1; ixb.push(a, b, a + 1, b, b + 1, a + 1); } }
    const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(vb, 3)); gb.setAttribute('normal', new THREE.Float32BufferAttribute(nb, 3)); gb.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gb.setIndex(ixb);
    const g = new THREE.Group(), T = new THREE.Mesh(gt, mTop), B = new THREE.Mesh(gb, mBok); T.frustumCulled = B.frustumCulled = false; g.add(T, B); g.T = T; g.B = B;
    g.nastav = (dole, hore) => { const p = gt.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hore(p.getX(i), p.getZ(i))); p.needsUpdate = true; gt.computeVertexNormals();
      const q = gb.attributes.position, U = gb.attributes.uv; for (let i = 0; i < q.count; i++) { const k = i % (NY + 1) / NY, x = q.getX(i), z = q.getZ(i), d = dole(x, z), y = d + (Math.max(d, hore(x, z)) - d) * k; q.setY(i, y); U.setY(i, (y + 1.3) / 1.5); } q.needsUpdate = U.needsUpdate = true; };
    return g;
  }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const X = cv.getContext('2d'), yy = y => 400 - (y + 1.3) / 1.5 * 400;
  { const vr = (a, b, c) => { X.fillStyle = c; X.fillRect(0, yy(a), 1024, yy(b) - yy(a)); }; vr(.2, -.44, '#e58a7a'); vr(-.44, -.56, '#8f2b33'); vr(-.56, -1.02, '#f0b7a0'); vr(-1.02, -1.3, '#a53a3c');
    for (let i = 0; i < 1500; i++) { const y = -1.28 + 1.4 * f(), x = f() * 1024; X.globalAlpha = .16 + .2 * f(); X.fillStyle = y > -.44 ? (f() < .5 ? '#b8485a' : '#ffc4b0') : y > -.56 ? '#5c1622' : y > -1.02 ? (f() < .5 ? '#fff0dc' : '#d98973') : '#6d1d26'; X.beginPath(); X.ellipse(x, yy(y), 3 + 9 * f(), 1.5 + 2 * f(), (f() - .5) * .5, 0, 7); X.fill(); }
    X.globalAlpha = 1; }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping;
  const mBok = material('#ffffff', { drsnost: .8 }); mBok.map = tx; const mTop = material('#ffffff', { drsnost: .55 }); mTop.vertexColors = true;
  const tkan = teleso(90, 34, 16, mTop, mBok); tkan.T.receiveShadow = tkan.B.receiveShadow = true; stena.add(tkan);
  // buňky výstelky
  const bun = []; { const s = .115; let r = 0; for (let z = ZB + .06; z < ZF - .02; z += s * .87, r++) for (let x = -R; x < R; x += s) { const a = x + (r % 2) * s / 2; if (Math.abs(a) < sirka(z) - .045) bun.push([a, z, f()]); } }
  const gB = new THREE.LatheGeometry([[0, .235], [.03, .23], [.05, .205], [.061, .15], [.06, 0]].map(a => new THREE.Vector2(...a)).reverse(), 7);
  const bunky = new THREE.InstancedMesh(gB, material('#ffffff', { drsnost: .42 }), bun.length); bunky.receiveShadow = true; bunky.frustumCulled = false; bun.forEach((_, i) => bunky.setColorAt(i, b1.set('#fff'))); stena.add(bunky);
  const cevy = new THREE.MeshStandardMaterial({ color: '#d3202f', roughness: .3 }); for (const b of [[[-1.62, -.72], [-1.1, -.82], [-.6, -.7], [-.35, -.42], [-.42, -.16]], [[1.55, -.8], [1.25, -.68], [1.12, -.4], [1.22, -.15]], [[-1.1, -.82], [-1.05, -.45], [-1.2, -.15]]]) stena.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b.map(a => new THREE.Vector3(...a, ZF))), 40, .034, 9), cevy));
  // hlen, vlákna v hlenu a kyselina nad ním
  const mHl = material('#7fe0d2', { pruhlednost: .2, drsnost: .08, oboustranne: true }), hlen = teleso(44, 18, 3, mHl, mHl); hlen.T.renderOrder = hlen.B.renderOrder = 2; stena.add(hlen);
  const mKy = material('#c6e23c', { pruhlednost: .13, drsnost: .1, oboustranne: true, sviti: .25 }), kysel = teleso(44, 18, 2, mKy, mKy); kysel.T.renderOrder = kysel.B.renderOrder = 3; stena.add(kysel);
  const cesta = s => [mezi(s, [[.3, 2.7], [1, .1], [1.5, .3], [2, -.18], [3, -.42]]), mezi(s, [[.3, 2.2], [1, 1.42], [1.5, 1.0], [2, .56], [3, .335]]), mezi(s, [[.3, .1], [1, .5], [2, .56], [3, .52]])];
  const vzor = [...Array(90)].map((_, i) => { const s = 1 + 2 * i / 89; return [s, ...cesta(s)]; });
  const vl = [...Array(330)].map(() => { const z = ZB + .2 + (ZF - ZB - .22) * Math.sqrt(f()), x = (2 * f() - 1) * (sirka(z) - .1), y = .27 + .54 * f(); let s = 99; for (const q of vzor) if (Math.hypot(q[1] - x, q[2] - y, (q[3] - z) * .75) < .34) { s = q[0]; break; } return { x, y, z, a: f() * 6.28, b: (f() - .5) * 1.4, l: .7 + .7 * f(), s }; });
  const vlak = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0065, .0065, .27, 5), material('#5fc4b6', { drsnost: .5 }), vl.length); vlak.frustumCulled = false; stena.add(vlak);
  const ky = [...Array(230)].map(() => { const z = ZB + .15 + (ZF - ZB - .2) * Math.sqrt(f()); return { x: (2 * f() - 1) * (sirka(z) - .08), y: f(), z, r: .6 + .7 * f(), f: f() * 6.28, dol: f() < .24 }; });
  const kap = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.03, 1), material('#d8f542', { sviti: .65 }), ky.length); kap.frustumCulled = false; stena.add(kap);

  // ---------- bakterie ----------
  // poměry podle měření: tělo 4,3 × 0,9, bičíky 3,2 mikrometru
  const mTel = material('#ff8f2e', { drsnost: .28, sviti: .2 }), mBic = material('#ffc98a', { sviti: .25 });
  const sroub = (n, rad, stoup, delka, faze) => new THREE.CatmullRomCurve3([...Array(n)].map((_, i) => { const k = i / (n - 1), a = k * delka / stoup * 6.283 + faze, r = rad * Math.min(1, k * 5); return new THREE.Vector3(k * delka, r * Math.cos(a), r * Math.sin(a)); }));
  const gTel = (() => { const D = 1, c = new THREE.CatmullRomCurve3([...Array(40)].map((_, i) => { const k = i / 39, a = k * 1.55 * 6.283; return new THREE.Vector3(k * D - D / 2, .075 * Math.cos(a), .075 * Math.sin(a)); })), g = new THREE.TubeGeometry(c, 48, .105, 12), p = g.attributes.position, q = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i <= 48; i++) { c.getPointAt(i / 48, q); const k = Math.pow(1 - Math.pow(Math.abs(2 * i / 48 - 1), 7), .5); for (let j = 0; j <= 12; j++) { w.fromBufferAttribute(p, i * 13 + j).sub(q).multiplyScalar(Math.max(.02, k)).add(q); p.setXYZ(i * 13 + j, w.x, w.y, w.z); } } g.computeVertexNormals(); return g; })();
  const gBic = [0, 1, 2, 3, 4].map(i => new THREE.TubeGeometry(sroub(34, .085 + .012 * i, .49, .74, i * .42), 30, .011, 4));
  const bakterie = (mt = mTel, mb = mBic) => { const g = new THREE.Group(), t = new THREE.Mesh(gTel, mt), b = new THREE.Group(); t.castShadow = true; for (const x of gBic) b.add(new THREE.Mesh(x, mb)); b.position.x = .47; g.add(t, b); g.toc = a => { t.rotation.x = -a * .35; b.rotation.x = a; }; return g; };
  const hlav = bakterie(); skupina.add(hlav); const dalsi = [[-.95, .36, .3, .5, .72], [-.15, .33, .12, -.6, .66], [-1.25, .35, -.25, 2.7, .62], [-.55, .35, -.55, .2, .62], [.95, .36, -.2, 2.2, .64]].map(a => { const g = bakterie(); g.d = a; stena.add(g); return g; });
  const zar = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshBasicMaterial({ color: '#7df0ff', transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })); zar.renderOrder = 5; const zar2 = new THREE.Mesh(zar.geometry, new THREE.MeshBasicMaterial({ color: '#c8fbff', transparent: true, opacity: .2, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending })); zar2.renderOrder = 4; skupina.add(zar, zar2);
  const cpv = [...Array(26)].map((_, i) => { const z = 2 * f() - 1, a = f() * 6.28, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a), i / 26]; }), cpav = new THREE.InstancedMesh(new THREE.SphereGeometry(.024, 10, 7), material('#bdf6ff', { sviti: .8 }), 26); cpav.frustumCulled = false; skupina.add(cpav);
  // jiné bakterie, které kyselinu nepřežijí
  const jine = [...Array(6)].map((_, i) => { const g = new THREE.Group(), m = material('#69a8ff', { drsnost: .35, sviti: .12 }), t = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .24, 8, 18), m); t.castShadow = true; g.add(t); const mv = material('#a9ccff'); for (let k = 0; k < 12; k++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .1, 4), mv), a = k * 2.4, y = -.15 + .3 * k / 11; h.position.set(.13 * Math.cos(a), y, .13 * Math.sin(a)); h.rotation.set(Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57); g.add(h); } stena.add(g); return { g, m, x: [-1.15, -.55, -.05, .45, .95, 1.3][i], z: [.2, .45, -.1, .5, .1, -.4][i], i }; }); const modra = new THREE.Color('#69a8ff'), seda = new THREE.Color('#56605c');
  // bílé krvinky v řezu
  const kr = [[-.42, -.2, 0], [-.6, -.35, .3], [-.25, -.3, .55], [-.85, -.25, .2], [-.05, -.35, .7], [-1.05, -.4, .85], [-.45, -.4, .45], [.12, -.3, .1], [-.7, -.12, .65], [-.2, -.1, .9]];
  const krO = new THREE.InstancedMesh(new THREE.SphereGeometry(.082, 20, 14), material('#f7f3ff', { drsnost: .35, sviti: .15 }), kr.length), krJ = new THREE.InstancedMesh(new THREE.SphereGeometry(.031, 10, 8), material('#7b45b8', { drsnost: .5 }), kr.length * 3); krO.frustumCulled = krJ.frustumCulled = false; stena.add(krO, krJ);

  // ---------- srovnání dvou skupin po 100 lidech ----------
  const srov = new THREE.Group(); skupina.add(srov);
  const zr = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; };
  const deskaG = new THREE.ExtrudeGeometry(zr(.8, 1.02, .16), { depth: .08, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 4 }); deskaG.rotateX(-Math.PI / 2);
  for (const s of [-1, 1]) { const d = new THREE.Mesh(deskaG, material('#1d7a73', { drsnost: .5 })); d.position.set(s * .92, -.12, 0); d.receiveShadow = true; srov.add(d); }
  const gP = new THREE.LatheGeometry([[.052, 0], [.054, .02], [.04, .05], [.03, .1], [.034, .125], [.018, .14], [.034, .158], [.041, .185], [.034, .212], [.014, .226], [0, .228]].map(a => new THREE.Vector2(...a)), 9);
  const lide = new THREE.InstancedMesh(gP, material('#ffffff', { drsnost: .4 }), 200); lide.castShadow = true; lide.frustumCulled = false; for (let i = 0; i < 200; i++) lide.setColorAt(i, b1.set('#fff')); srov.add(lide);
  const poradi = [0, 1].map(() => { const a = [...Array(100).keys()]; for (let i = 99; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const b = []; a.forEach((x, i) => { b[x] = i; }); return b; }), kolik = [64, 13];
  const mD = material('#ff8f2e', { drsnost: .3, sviti: .2, pruhlednost: 1 }), mD2 = material('#ffc98a', { sviti: .3, pruhlednost: 1 }); mD.depthWrite = mD2.depthWrite = true; const bL = bakterie(), bP = bakterie(mD, mD2); srov.add(bL, bP);
  const kriz = new THREE.Group(), gK = new THREE.CapsuleGeometry(.035, .62, 6, 12), mK = material('#ff5a3c', { sviti: .5 }); for (const s of [-1, 1]) { const k = new THREE.Mesh(gK, mK); k.rotation.z = s * .95; kriz.add(k); } srov.add(kriz);

  const L = { kys: popisek({ cs: 'kyselina', en: 'acid' }), hlen: popisek({ cs: 'hlen', en: 'mucus' }), st: popisek({ cs: 'stěna žaludku', en: 'stomach wall' }), neu: popisek({ cs: 'kyselina zneškodněná', en: 'acid neutralised' }), rid: popisek({ cs: 'hlen řídne', en: 'mucus thins' }), zan: popisek({ cs: 'zánět', en: 'inflammation' }), kre: popisek({ cs: 'bílé krvinky', en: 'white blood cells' }), vred: popisek({ cs: 'vřed', en: 'ulcer' }),
    a: popisek({ cs: 'bakterie neléčená', en: 'bacteria untreated' }), b: popisek({ cs: 'léčba proti bakterii', en: 'bacterium treated' }), na: popisek({ cs: '64 ze 100', en: '64 in 100' }, { velky: true }), nb: popisek({ cs: '13 ze 100', en: '13 in 100' }, { velky: true }) };
  const zdr = new THREE.Color('#ffab93'), zap = new THREE.Color('#d6283a'), povlak = new THREE.Color('#ffc56b'), okraj = new THREE.Color('#c42234'), tkB = new THREE.Color('#e58a7a'), bily = new THREE.Color('#d9f2ea'), cerv = new THREE.Color('#ff4a2a');
  let posl = -1;
  return {
    tik(p, t) {
      // úvod a přiblížení
      const zoom = hladce(-1, -.3, p), pr = 1 - hladce(-.62, -.28, p); zal.visible = pr > .01; const zs = 1 + zoom * 5; zal.scale.setScalar(zs); zal.position.set(-.0 * zs, -.05 + zoom * 4.6, -zoom * 1.5);
      if (zal.visible) { for (const m of zalMat) m.opacity = m.userData.z * pr; zal.userData.hlad.position.y = -.42 + .008 * Math.sin(t * 1.4);
        for (let i = 0; i < 16; i++) { const k = (t * .12 + i * .377) % 1; o3.position.set(-.55 + ((i * .618) % 1) * 1.15, -.85 + .42 * k + .1 * Math.abs(((i * .618) % 1) - .45), -.1 - .16 * ((i * .37) % 1)); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.sin(k * Math.PI) * pr * (.5 + ((i * .73) % 1))); o3.updateMatrix(); bub.setMatrixAt(i, o3.matrix); } bub.instanceMatrix.needsUpdate = true; }
      const uk = hladce(-.85, -.2, p), pryc = hladce(4.15, 4.75, p); stena.visible = uk > .01 && pryc < .99; stena.scale.setScalar(Math.max(.001, uk * (1 - .4 * pryc))); stena.position.y = -5 * pryc;
      const c = hladce(3.25, 3.95, p), zn = hladce(2.35, 2.95, p);
      const s = Math.min(3, Math.max(.3, p)), H = cesta(s);
      if (stena.visible) {
        const klic = c * 7 + zn * 100; if (klic !== posl) { posl = klic; tkan.nastav(() => -1.25, (x, z) => vyska(x, z, c)); const K = tkan.T.geometry.attributes, P = K.position;
          for (let i = 0; i < P.count; i++) { const d = vdal(P.getX(i), P.getZ(i)); b1.copy(tkB).lerp(okraj, c * hladce(.85, .6, d)).lerp(povlak, c * hladce(.52, .34, d)); K.color.setXYZ(i, b1.r, b1.g, b1.b); } K.color.needsUpdate = true;
          bun.forEach(([x, z, n], i) => { const d = vdal(x, z), v = 1 - c * hladce(.7, .56, d); o3.position.set(x, vyska(x, z, c) - .01, z); o3.rotation.set(0, n * 6, 0); o3.scale.set(Math.max(.001, v), Math.max(.001, v) * (.92 + .16 * n), Math.max(.001, v)); o3.updateMatrix(); bunky.setMatrixAt(i, o3.matrix);
            const e = zn * Math.exp(-(((x + .25) / 1.15) ** 2 + ((z - .4) / 1.1) ** 2)); b1.copy(zdr).offsetHSL(0, 0, (n - .5) * .07).lerp(zap, Math.min(1, e * (.75 + .5 * n))); bunky.setColorAt(i, b1); }); bunky.instanceMatrix.needsUpdate = bunky.instanceColor.needsUpdate = true; }
        hlen.nastav((x, z) => vyska(x, z, c) + .1 * (1 - c * hladce(.7, .5, vdal(x, z))), (x, z) => vlna(x, z, t, c)); kysel.nastav((x, z) => vlna(x, z, t, c) + .012, (x, z) => VRCH + .03 * Math.sin(x * 2.4 - t) + .025 * Math.sin(z * 3 + t * 1.3));
        vl.forEach((v, i) => { const d = Math.hypot(v.x - CX, v.z - ZF), k = (1 - hladce(v.s - .14, v.s + .1, s)) * (1 - c * hladce(1.0, .75, d)); o3.position.set(v.x + .012 * Math.sin(t * .7 + v.a), v.y, v.z); o3.rotation.set(v.b, v.a, 1.57 + v.b * .7); o3.scale.set(k, v.l * k, k); o3.updateMatrix(); vlak.setMatrixAt(i, k < .02 ? nula : o3.matrix); }); vlak.instanceMatrix.needsUpdate = true;
        const vliv = hladce(.75, 1, p) * (1 - hladce(1.9, 2.3, p));
        ky.forEach((q, i) => { let x = q.x + .07 * Math.sin(t * .5 + q.f), z = q.z + .05 * Math.cos(t * .43 + q.f), h = HLEN - .02 + (VRCH - HLEN - .06) * ((q.y + t * .018 * (1 + q.r)) % 1), y = h, k = q.r * Math.min(1, (VRCH - .05 - h) * 9, (h - HLEN + .05) * 9);
          if (q.dol) { const w = (t * .13 + q.f) % 1, a = q.f * 3.7, rr = .1 + .34 * q.y; const X2 = CX + rr * Math.cos(a) * (1.25 - .5 * w), Z2 = ZF - .06 - rr * Math.abs(Math.sin(a)) * (1.25 - .5 * w), y2 = 1.5 - w * (1.5 - vyska(X2, Z2, c) - .06); x += (X2 - x) * c; z += (Z2 - z) * c; y += (y2 - y) * c; k += (q.r * Math.min(1, w * 6, (1 - w) * 6) - k) * c; }
          const dd = Math.hypot(x - H[0], y - H[1], z - H[2]); k *= 1 - vliv * (1 - hladce(.72, .98, dd)); o3.position.set(x, y, z); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.max(.001, k)); o3.updateMatrix(); kap.setMatrixAt(i, o3.matrix); }); kap.instanceMatrix.needsUpdate = true;
        const vj = kolem(p, 0, .3, .35); for (const j of jine) { const w = (t * .085 + j.i * .19) % 1, k = vj * Math.min(1, w * 8, (1 - w) * 5); j.g.visible = k > .01; if (!j.g.visible) continue; j.g.position.set(j.x + .05 * Math.sin(t + j.i), 1.86 - .85 * w, j.z); j.g.rotation.set(.5 * j.i + t * .15, 0, 1 + j.i * .9 + w); const u = hladce(.35, .8, w); j.g.scale.set(k * (1 - .35 * u), k * (1 - .5 * u), k * (1 - .35 * u)); j.m.color.copy(modra).lerp(seda, u); }
        kr.forEach(([x, y, n], i) => { const k = zn * hladce(2.35 + n * .3, 2.6 + n * .3, p) * (1 - c * hladce(.95, .8, Math.hypot(x - CX, y * .8))), yy = y - .35 * (1 - k) + .03 * Math.sin(t * 1.1 + i * 2); o3.position.set(x + .02 * Math.sin(t * .8 + i), yy, ZF + .015); o3.rotation.set(0, 0, i); o3.scale.setScalar(Math.max(.001, k)); o3.updateMatrix(); krO.setMatrixAt(i, o3.matrix); const X3 = o3.position.x;
          for (let q = 0; q < 3; q++) { const a = i + q * 1.7 + t * .3; o3.position.set(X3 + .034 * Math.cos(a), yy + .034 * Math.sin(a), ZF + .075); o3.updateMatrix(); krJ.setMatrixAt(i * 3 + q, o3.matrix); } }); krO.instanceMatrix.needsUpdate = krJ.instanceMatrix.needsUpdate = true;
        const vd = hladce(2.3, 2.85, p); dalsi.forEach((g, i) => { const [x, y, z, a, m] = g.d; g.visible = vd > .02; g.scale.setScalar(m * Math.max(.01, vd)); g.position.set(x + .04 * Math.sin(t * .5 + i), y + .5 * (1 - vd) + .02 * Math.sin(t + i), z); g.rotation.set(0, a + .15 * Math.sin(t * .4 + i), 0); g.toc(t * 7 + i); });
      }
      // hlavní bakterie
      const vh = hladce(.35, .7, p) * (1 - hladce(4.1, 4.4, p)); hlav.visible = vh > .01; const vel = mezi(p, [[1, 1], [2, .95], [3, .78]]);
      hlav.scale.setScalar(Math.max(.01, vh * vel)); hlav.position.set(H[0] + .05 * Math.sin(t * .6), H[1] + .035 * Math.sin(t * .9) * (1 - .6 * hladce(2.3, 3, p)), H[2]); hlav.rotation.set(0, mezi(p, [[1, -.3], [2, -.35], [3, .25]]) + .1 * Math.sin(t * .5), mezi(p, [[1, .22], [1.5, .55], [2, .5], [3, .03]]) + .05 * Math.sin(t * .7)); hlav.toc(t * 9);
      const zv = vh * hladce(.7, 1, p) * mezi(p, [[1, 1], [2, .75], [2.8, 0]]), zr2 = .8 + .03 * Math.sin(t * 1.6); zar.visible = zar2.visible = zv > .01; zar.position.copy(hlav.position); zar.scale.setScalar(zr2 * .82); zar.material.opacity = .08 * zv; zar2.position.copy(hlav.position); zar2.scale.setScalar(zr2); zar2.material.opacity = .12 * zv;
      cpv.forEach(([x, y, z, n], i) => { const w = (t * .22 + n * 3.7) % 1, r = .16 + .6 * w; o3.position.set(hlav.position.x + x * r * (1.35 - .35 * w), hlav.position.y + y * r, hlav.position.z + z * r); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.max(.001, zv * Math.sin(Math.PI * w))); o3.updateMatrix(); cpav.setMatrixAt(i, o3.matrix); }); cpav.instanceMatrix.needsUpdate = true;
      // srovnání
      const q = hladce(4.35, 4.9, p); srov.visible = q > .01; srov.position.y = -2.5 * (1 - q); srov.scale.setScalar(Math.max(.01, .5 + .5 * q));
      if (srov.visible) { for (let g = 0; g < 2; g++) for (let i = 0; i < 100; i++) { const n = poradi[g][i], je = n < kolik[g] ? hladce(4.55 + .35 * n / 100, 4.65 + .35 * n / 100, p) : 0, x = (g ? .92 : -.92) + ((i % 10) - 4.5) * .152, z = (Math.floor(i / 10) - 4.5) * .2; o3.position.set(x, 0, z); o3.rotation.set(0, 0, 0); const m = 1 + je * (.12 + .05 * Math.sin(t * 2.4 + n)); o3.scale.set(m, m, m); o3.updateMatrix(); lide.setMatrixAt(g * 100 + i, o3.matrix); lide.setColorAt(g * 100 + i, b1.copy(bily).lerp(cerv, je)); } lide.instanceMatrix.needsUpdate = lide.instanceColor.needsUpdate = true;
        bL.position.set(-.98, 1.02 + .03 * Math.sin(t), -.75); bL.scale.setScalar(.75); bL.rotation.set(0, -.2, .12); bL.toc(t * 8); bP.position.set(.82, 1.02, -.75); bP.scale.setScalar(.75); bP.rotation.set(0, -.2, .12); bP.toc(0); mD.opacity = mD2.opacity = .38; kriz.position.set(.92, 1.02, -.5); }
      // popisky
      const k0 = kolem(p, 0, .3); L.kys.pos = [-1.2, 1.9, .5]; L.kys.videt = k0; L.hlen.pos = [-1.3, .56, ZF]; L.hlen.videt = Math.max(k0, kolem(p, 1, 1.2)); L.st.pos = [0, -.27, ZF + .05]; L.st.videt = k0;
      L.neu.pos = [H[0] + .1, H[1] + .72, H[2]]; L.neu.videt = kolem(p, 1, 1.15); L.rid.pos = [-.75, .98, ZF]; L.rid.videt = kolem(p, 2, 2.15); L.zan.pos = [-.62, .02, ZF + .1]; L.zan.videt = kolem(p, 3, 3.15); L.kre.pos = [.42, -.52, ZF + .1]; L.kre.videt = kolem(p, 3, 3.15); L.vred.pos = [CX, -.98, ZF + .1]; L.vred.videt = kolem(p, 4, 4.1);
      const v5 = hladce(4.8, 5, p); L.a.pos = [-.92, 1.52, -.75]; L.b.pos = [.92, 1.52, -.75]; L.na.pos = [-.92, -.2, 1.35]; L.nb.pos = [.92, -.2, 1.35]; L.a.videt = L.b.videt = L.na.videt = L.nb.videt = v5;
    },
    kamera: (p, t) => ({ pos: mezi(p, [[-1, [-.8, .75, 5.7]], [-.3, [-.1, 1.7, 5.4]], [0, [.35, 1.75, 5.5]], [1, [.3, 1.9, 4.7]], [2, [-.4, 1.35, 3.9]], [3, [-.25, 1.35, 3.9]], [4, [.75, 2.1, 4.1]], [5, [0, 3.5, 5.3]]]).map((x, i) => i ? x : x + .12 * Math.sin(t * .22)), cil: mezi(p, [[-1, [-.22, -.05, 0]], [-.3, [0, .2, 0]], [0, [0, .3, 0]], [1, [.08, .72, .2]], [2, [-.02, .3, .4]], [3, [-.22, -.02, .4]], [4, [.2, -.2, .4]], [5, [0, -.12, 0]]]) }),
  };
}
