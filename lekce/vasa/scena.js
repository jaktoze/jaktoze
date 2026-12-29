// Vasa. 1 jednotka = 10 m, hladina leží v y = 0, příď míří k +z, levý bok k +x. Kroky 0 až 5, úvod je -1.
// Náklon, hladina a střed vztlaku se počítají ze skutečného obrysu průřezu.
export async function scena({ THREE, skupina, barvy, mezi, hladce, material, sipka, nahoda, popisek }) {
  const kolem = (p, i, s = .5) => hladce(i - s, i - s + .35, p) * (1 - hladce(i + s - .15, i + s + .2, p));
  const f = nahoda(7), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = (x, y, z) => new THREE.Vector3(x, y, z), JEDNA = V(1, 1, 1), TMP = V(0, 0, 0), S1 = V(1, 1, 1);
  const mat = (x, y, z, rx = 0, ry = 0, rz = 0, s = JEDNA) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s);
  // spojí mnoho dílů s vlastní barvou do jedné sítě
  const dil = (seznam, g, barva, m) => { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); g.computeVertexNormals(); seznam.push([g, new THREE.Color(barva)]); };
  const sloz = (seznam, o = {}) => {
    let n = 0; for (const [g] of seznam) n += g.attributes.position.count; const p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3); let i = 0;
    for (const [g, b] of seznam) { p.set(g.attributes.position.array, i * 3); q.set(g.attributes.normal.array, i * 3); for (let j = 0; j < g.attributes.position.count; j++) c.set([b.r, b.g, b.b], (i + j) * 3); i += g.attributes.position.count; g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = material('#ffffff', o); m.vertexColors = true; const s = new THREE.Mesh(g, m); s.castShadow = s.receiveShadow = true; return s;
  };

  // ---------- tvar trupu ----------
  const PROFIL = [[0, .03], [.03, .13], [.09, .3], [.18, .45], [.3, .545], [.42, .578], [.54, .585], [.68, .575], [.83, .55], [.96, .515], [1.08, .485], [1.28, .47]], RAH = 1.28, PONOR = .48;
  const sirka = h => { if (h <= 0) return PROFIL[0][1]; for (let i = 1; i < PROFIL.length; i++) if (h <= PROFIL[i][0]) { const [a, x] = PROFIL[i - 1], [b, y] = PROFIL[i]; return x + (y - x) * (h - a) / (b - a); } return .47; };
  const hw = (s, h) => { const a = Math.abs(s), k = Math.min(1, h / 1.05), e = 1.9 + 3.2 * k, w = Math.pow(Math.max(0, 1 - Math.pow(a, e)), .72); return sirka(h) * (s > 0 ? w : w + (1 - .36 * a * a - w) * hladce(.5, .8, h)); };
  const bod = (s, h, st) => { const a = Math.abs(s), sh = (s > 0 ? .13 : .24) * a * a * Math.min(1, h / .5) + .05 * a ** 6 * (1 - Math.min(1, h / .5)); return V(st * hw(s, h), h + sh, 2.15 * s + (s > 0 ? .3 * s ** 5 * h : -.16 * a ** 4 * h)); };
  const vrch = s => s > .5 ? 1.36 : s > -.18 ? RAH : s > -.52 ? 1.44 : s > -.8 ? 1.6 : 1.76;

  const lod = new THREE.Group(), trup = new THREE.Group(), zad = new THREE.Group(), pred = new THREE.Group(); skupina.add(lod); lod.add(trup); trup.add(zad, pred);
  const barvaTrupu = (h, i) => { const b = h < .5 ? '#4a3220' : h < .84 ? '#8a5a31' : h < 1.12 ? '#a8402c' : '#b8482f'; return new THREE.Color(b).offsetHSL(0, 0, (i % 2 ? .012 : -.012)); };
  const plast = (s0, s1) => { // obšívka jedné půlky: prkna jako pruhy, ostré hrany mezi nimi
    const L = [], ns = 36, H = []; for (let i = 0; i <= 26; i++) H.push(i / 26 * RAH);
    for (const st of [1, -1]) for (let i = 0; i < 26; i++) { const p = []; for (let j = 0; j < ns; j++) { const a = s0 + (s1 - s0) * j / ns, b = s0 + (s1 - s0) * (j + 1) / ns, A = bod(a, H[i], st), B = bod(b, H[i], st), C = bod(b, H[i + 1], st), D = bod(a, H[i + 1], st); p.push(...(st > 0 ? [A, C, B, A, D, C] : [A, B, C, A, C, D]).flatMap(v => [v.x, v.y, v.z])); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dil(L, g, barvaTrupu(H[i], i)); }
    for (const st of [1, -1]) { const p = []; for (let j = 0; j < 90; j++) { const a = s0 + (s1 - s0) * j / 90, b = s0 + (s1 - s0) * (j + 1) / 90, h = vrch((a + b) / 2); if (h <= RAH) continue; const A = bod(a, RAH, st), B = bod(b, RAH, st), C = bod(b, h, st), D = bod(a, h, st); p.push(...(st > 0 ? [A, C, B, A, D, C] : [A, B, C, A, C, D]).flatMap(v => [v.x, v.y, v.z])); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dil(L, g, '#a53d2a'); }
    return L;
  };
  const pas = (L, h, s0, s1, r, barva, sm = 1) => { for (const st of [1, -1]) { const b = []; for (let i = 0; i <= 24; i++) { const v = bod(s0 + (s1 - s0) * i / 24, h, st); v.x += st * r * .4 * sm; b.push(v); } dil(L, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b), 30, r, 6), barva); } };
  const paluba = (L, h, s0, s1, barva, k = .97) => { const p = []; for (let j = 0; j < 24; j++) { const a = s0 + (s1 - s0) * j / 24, b = s0 + (s1 - s0) * (j + 1) / 24, A = bod(a, h, -k), B = bod(b, h, -k), C = bod(b, h, k), D = bod(a, h, k); p.push(...[A, B, C, A, C, D].flatMap(v => [v.x, v.y, v.z])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dil(L, g, barva); };
  const valec = (L, a, b, r0, r1, barva, n = 10) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), n); Q.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); dil(L, g, barva, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), Q.clone(), JEDNA)); };

  const PAL = [.58, .83, 1.08], DELA = [-.825, -.675, -.525, -.375, -.225, -.075, .075, .225, .375, .525, .675, .825];
  const zlato = '#e0ad4b', lano = [];
  const stezen = (L, s, vys, sirky, rahna, nap) => {
    const z = bod(s, .3, 0).z; let y = .35; const cl = [vys * .5, vys * .8, vys]; cl.forEach((k, i) => { valec(L, V(0, y, z), V(0, k + .08, z), .055 - i * .016, .045 - i * .016, i ? '#c08a50' : '#9b6a3b', 12); y = k; });
    dil(L, new THREE.CylinderGeometry(.15, .1, .07, 18), '#7d5430', mat(0, vys * .5, z)); dil(L, new THREE.CylinderGeometry(.09, .06, .05, 14), '#7d5430', mat(0, vys * .8, z)); dil(L, new THREE.SphereGeometry(.04, 12, 8), zlato, mat(0, vys + .1, z));
    rahna.forEach((yr, i) => { const w = sirky[i], c = Math.cos(.32), q = Math.sin(.32); valec(L, V(-w * c, yr, z + .08 + w * q), V(w * c, yr, z + .08 - w * q), .022, .022, '#7d5430', 8); if (!nap.includes(i)) dil(L, new THREE.CapsuleGeometry(.035, w * 1.7, 4, 8), '#d9ccb0', new THREE.Matrix4().makeRotationY(.32).setPosition(0, yr + .035, z + .1).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2))); });
    for (const st of [1, -1]) for (let i = 0; i < 6; i++) { const k = bod(s - .09 + i * .03, 1.26, st); lano.push([k, V(st * .1, vys * .5, z)]); if (i < 3) lano.push([V(st * .13, vys * .5, z + (i - 1) * .08), V(st * .03, vys * .8, z)]); if (i) for (let j = 1; j < 6; j++) { const a = bod(s - .09 + i * .03 - .03, 1.26, st).lerp(V(st * .1, vys * .5, z), j / 6), b = k.clone().lerp(V(st * .1, vys * .5, z), j / 6); lano.push([a, b]); } }
  };
  const pulka = (g, s0, s1) => {
    const L = plast(s0, s1), D = [], zd = s0 < 0;
    for (const [h, r, b] of [[.5, .016, '#33210f'], [.6, .02, '#3d2815'], [.8, .02, '#3d2815'], [1.05, .016, zlato], [1.28, .016, zlato]]) pas(L, h, zd ? -.985 : 0, zd ? 0 : .985, r, b);
    PAL.forEach((h, i) => paluba(D, h, zd ? -.94 : 0, zd ? 0 : .9, ['#a9794a', '#b18251', '#c79a63'][i])); paluba(D, .33, zd ? -.8 : 0, zd ? 0 : .75, '#8d6238');
    if (zd) { // zrcadlo zádě, galerie, zlaté sochy
      const st = new THREE.Shape(), a = [0, .15, .3, .45, .6, .75, .9, 1.05, 1.28, 1.5, 1.76]; a.forEach((h, i) => { const v = bod(-1, h, 1); i ? st.lineTo(v.x, v.y) : st.moveTo(v.x, v.y); }); a.slice().reverse().forEach(h => { const v = bod(-1, h, -1); st.lineTo(v.x, v.y); });
      dil(L, new THREE.ExtrudeGeometry(st, { depth: .05, bevelEnabled: false }), '#96392a', mat(0, 0, -2.36)); paluba(D, 1.3, -.98, -.52, '#c79a63'); paluba(D, 1.46, -.98, -.8, '#c79a63');
      for (const y of [1.18, 1.45, 1.72, 1.98]) dil(L, new THREE.CapsuleGeometry(.022, .62, 4, 8), zlato, mat(0, y, -2.4, 0, 0, Math.PI / 2)); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -.27 + i * .108, y = 1.31 + r * .27; dil(L, new THREE.CapsuleGeometry(.02, .1, 4, 8), zlato, mat(x, y - .02, -2.4)); dil(L, new THREE.SphereGeometry(.026, 10, 8), zlato, mat(x, y + .08, -2.4)); if (r < 2 && i < 5) dil(L, new THREE.BoxGeometry(.05, .12, .02), '#20323a', mat(x + .054, y, -2.375)); }
      for (const s of [1, -1]) { dil(L, new THREE.CylinderGeometry(.09, .07, .34, 14), '#b8482f', mat(s * .37, 1.3, -2.12)); dil(L, new THREE.ConeGeometry(.1, .2, 14), zlato, mat(s * .37, 1.57, -2.12)); dil(L, new THREE.ConeGeometry(.07, .14, 14), zlato, mat(s * .37, 1.07, -2.12, Math.PI)); }
      dil(L, new THREE.BoxGeometry(.03, .95, .17), '#4a3220', mat(0, .5, -2.38)); stezen(L, -.06, 4.75, [1.15, .72, .36], [2.35, 3.6, 4.35], [1]); stezen(L, -.66, 3.5, [.62], [2.55], []);
    } else {
      const a = bod(.98, 1.05, 0); valec(L, V(0, 1.12, 1.75), V(0, 2.05, 3.55), .055, .028, '#9b6a3b', 12); // čelen
      for (const st of [1, -1]) dil(L, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(st * .2, 1.02, 2.05), V(st * .11, .98, 2.45), V(st * .02, 1.1, 2.82)]), 16, .022, 6), zlato), dil(L, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(st * .12, .78, 2.15), V(st * .07, .86, 2.45), V(st * .02, 1.03, 2.8)]), 16, .025, 6), '#7a3a22');
      dil(L, new THREE.CapsuleGeometry(.06, .2, 6, 14), zlato, mat(0, 1.15, 2.76, .75)); dil(L, new THREE.SphereGeometry(.075, 16, 12), zlato, mat(0, 1.27, 2.88, 0, 0, 0, V(1, 1.15, 1))); dil(L, new THREE.SphereGeometry(.05, 14, 10), zlato, mat(0, 1.34, 2.95, 0, 0, 0, V(.9, .85, 1.3)));
      for (const st of [1, -1]) dil(L, new THREE.CapsuleGeometry(.022, .13, 4, 8), zlato, mat(st * .045, 1.2, 2.92, 1.2)), dil(L, new THREE.CapsuleGeometry(.03, .12, 4, 8), zlato, mat(st * .06, 1.06, 2.7, .3));
      stezen(L, .56, 4.1, [.95, .6, .3], [2.05, 3.15, 3.8], [0, 1]);
    }
    for (const s of DELA) if (zd === s < 0) for (const h of [.705, .95]) for (const st of [1, -1]) {
      const v = bod(s, h, st), d = bod(s + .02, h, st).sub(bod(s - .02, h, st)), uh = Math.atan2(-d.z, d.x) + (st > 0 ? 0 : Math.PI) + Math.PI / 2 * 0, n = V(d.z * st, 0, -d.x * st).normalize(), ry = Math.atan2(-n.z, n.x);
      const R = m => new THREE.Matrix4().makeRotationY(ry).setPosition(v.x, v.y, v.z).multiply(m);
      dil(L, new THREE.BoxGeometry(.012, .1, .1), '#17100a', R(mat(.004, 0, 0))); dil(L, new THREE.BoxGeometry(.014, .095, .1), h < .8 ? '#8a5a31' : '#c4502f', R(mat(.045, .078, 0, 0, 0, 1.15))); if (h > .8) dil(L, new THREE.SphereGeometry(.018, 8, 6), zlato, R(mat(.055, .088, 0)));
      const zkos = R(mat(.0, -.005, 0, 0, 0, -Math.PI / 2)); dil(D, new THREE.LatheGeometry([[0, -.2], [.024, -.2], [.036, -.17], [.034, -.02], [.026, .1], [.03, .115], [.017, .118]].map(q => new THREE.Vector2(...q)), 12), '#c08d3e', zkos);
      dil(D, new THREE.BoxGeometry(.2, .035, .09), '#6b4526', R(mat(-.13, -.055, 0))); for (const [x, z] of [[-.2, .05], [-.06, .05], [-.2, -.05], [-.06, -.05]]) dil(D, new THREE.CylinderGeometry(.022, .022, .015, 10), '#4a2f18', R(mat(x, -.09, z, Math.PI / 2)));
    }
    const A = sloz(L, { oboustranne: true, drsnost: .62, pruhlednost: 1 }), B = sloz(D, { oboustranne: true, drsnost: .7, pruhlednost: 1 }); for (const m of [A, B]) m.material.depthWrite = true; g.add(A, B); return [A, B];
  };
  const dilyZ = pulka(zad, -1, 0); lano.length && 0; const lanZ = lano.splice(0); const dilyP = pulka(pred, 0, 1), lanP = lano.splice(0);
  lanP.push([V(0, 2.05, 3.55), V(0, 4.0, 1.35)], [V(0, 1.5, 2.5), V(0, 2.05, 1.32)], [V(0, 1.7, 2.9), V(0, 3.3, 1.3)]); lanZ.push([V(0, 2.4, -.1), V(0, 1.4, 1)], [V(0, 1.8, -1.42), V(0, 1.2, -.2)]);
  for (const [l, g] of [[lanZ, zad], [lanP, pred]]) { const m = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(l.flat()), new THREE.LineBasicMaterial({ color: '#e9d9b8', transparent: true, opacity: .55 })); g.add(m); g.lana = m; }
  // plachty
  const matPl = material('#f1e6cc', { drsnost: .9, oboustranne: true, pruhlednost: 1 }); matPl.depthWrite = true; const plachta = (g, z, y0, w0, y1, w1, buk) => { const n = 12, G = new THREE.PlaneGeometry(1, 1, n, n), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = a.getY(i) + .5, w = w0 + (w1 - w0) * v; a.setXYZ(i, u * w, y0 + (y1 - y0) * v + .09 * u * u * (1 - v), buk * (1 - u * u) * Math.sin(Math.PI * (.12 + .8 * (1 - v)))); } G.rotateY(.32); G.translate(0, 0, z + .1); G.computeVertexNormals(); const m = new THREE.Mesh(G, matPl); m.castShadow = true; g.add(m); };
  const zP = bod(.56, .3, 0).z, zM = bod(-.06, .3, 0).z; plachta(pred, zP, 1.5, .86, 2.03, .88, .16); plachta(pred, zP, 2.2, .82, 3.13, .54, .2); plachta(zad, zM, 2.52, 1.0, 3.58, .66, .24);
  { const g = new THREE.BufferGeometry(), z = bod(-.66, .3, 0).z; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.75, z + .75, .12, 1.8, z - .1, 0, 3.2, z - .3, 0, 3.2, z - .3, .12, 1.8, z - .1, 0, 1.85, z - .85], 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, matPl); m.castShadow = true; zad.add(m); }
  const vlajky = [[0, 4.95, zM, zad], [0, 4.3, zP, pred], [0, 2.25, -2.35, zad]].map(([x, y, z, g], i) => { const G = new THREE.PlaneGeometry(i > 1 ? .75 : .7, i > 1 ? .42 : .11, 14, 2); G.translate(i > 1 ? .375 : .35, 0, 0); const m = new THREE.Mesh(G, material(i > 1 ? '#e0ad4b' : '#c4402c', { oboustranne: true, drsnost: .9 })); m.position.set(x, y, z); m.rotation.y = .5; g.add(m); return { a: G.attributes.position, v: i * 2 }; });

  // ---------- řez: stěny, trámy, kamení ----------
  const rez = new THREE.Group(); zad.add(rez);
  const matD = material('#c98f52', { drsnost: .6 }), matH = material('#c98f52', { drsnost: .6 }), T = .05;
  const stena = (h0, h1) => { const a = [], n = 14; for (let i = 0; i <= n; i++) { const h = h0 + (h1 - h0) * i / n; a.push([sirka(h), h]); } return a; };
  const tvar = (b, m) => { const s = new THREE.Shape(b.map(q => new THREE.Vector2(...q))); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelSize: .004, bevelThickness: .006, bevelSegments: 2 }), m); o.position.z = -.045; o.castShadow = o.receiveShadow = true; rez.add(o); };
  { const o = stena(0, .655), vn = o.filter(q => q[1] > .07).map(([x, h]) => [Math.max(.02, x - T - .03 * (1 - h)), h]); const vnl = [...vn].reverse(); tvar([...[...o].reverse().map(([x, h]) => [-x, h]), ...o, ...vnl, [0, .07], ...vn.map(([x, h]) => [-x, h])], matD); }
  for (const st of [1, -1]) for (const [a, b] of [[.755, .9], [1, 1.28]]) { const o = stena(a, b).map(([x, h]) => [st * x, h]), v = stena(a, b).map(([x, h]) => [st * (x - T), h]).reverse(); tvar(st > 0 ? [...o, ...v] : [...o, ...v].reverse(), matH); }
  const tram = (h, m, v = .045) => { const w = sirka(h) - T * .6, s = new THREE.Shape([[-w, h - v], [w, h - v], [w, h], [-w, h]].map(q => new THREE.Vector2(...q))), o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .004, bevelThickness: .005, bevelSegments: 1 }), m); o.position.z = -.045; o.castShadow = true; rez.add(o); };
  tram(.33, matD); PAL.forEach(h => tram(h, matH, .055)); for (const [y, v] of [[.67, .18], [.92, .17]]) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(.02, v, 4, 10), matH); o.position.set(0, y, -.025); rez.add(o); }
  const kam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.036, 1), material('#8d9490', { drsnost: .95, hrany: true }), 230); for (let i = 0; i < 230; i++) { const h = .09 + .13 * f(), x = (f() * 2 - 1) * (sirka(h) - .1), k = .7 + f() * .7; E.set(f() * 6, f() * 6, 0); kam.setMatrixAt(i, M4.compose(V(x, h, -.02 - f() * .8 * (i > 70)), Q.setFromEuler(E), V(k, k * .8, k))); kam.setColorAt(i, new THREE.Color('#8d9490').offsetHSL(0, 0, (f() - .5) * .16)); } kam.receiveShadow = true; zad.add(kam);
  // třicet námořníků, výška 1,7 m
  const lide = [...Array(30)].map((_, i) => ({ x: (i % 3 - 1) * .078 + (f() - .5) * .025, z: -.1 - Math.floor(i / 3) * .096 - (f() - .5) * .02, f: i * 1.7 }));
  const telo = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.026, .075, 5, 10), material('#ffffff', { drsnost: .85 }), 30), hlava = new THREE.InstancedMesh(new THREE.SphereGeometry(.023, 12, 9), material('#e9b98d'), 30), nohy = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.011, .05, 3, 6), material('#33302b'), 60);
  lide.forEach((_, i) => telo.setColorAt(i, new THREE.Color(['#f0e6d0', '#3f7c8a', '#c98a3a', '#dcd2bb', '#7a4a35'][i % 5]))); telo.castShadow = true; for (const m of [telo, hlava, nohy]) { m.frustumCulled = false; trup.add(m); }
  // poslední krok: vedle Vasy druhá, širší loď ze stejných dílů a pod oběma měřítko šířky
  const SIR = 1.093, lod2 = new THREE.Group(), trup2 = zad.clone(); trup2.traverse(o => { o.castShadow = false; if (o.isInstancedMesh) o.count = 90; }); lod2.add(trup2); lod2.visible = false; skupina.add(lod2);
  const mB = new THREE.MeshBasicMaterial({ color: '#f4efe0', transparent: true }), mO = new THREE.MeshBasicMaterial({ color: '#ffb52e', transparent: true }), kota = (x, w, m) => { const g = new THREE.Group(), d = (X, W, H) => { const o = new THREE.Mesh(new THREE.BoxGeometry(W, H, .02), m); o.position.x = X; o.renderOrder = 5; g.add(o); }; d(x + w / 2, w, .035); d(x, .02, .13); d(x + w, .02, .13); return g; };
  const VW = 2 * .585, k1 = new THREE.Group(), k2 = new THREE.Group(); k1.add(kota(-VW / 2, VW, mB)); k2.add(kota(-VW * SIR / 2, VW, mB), kota(VW - VW * SIR / 2, VW * (SIR - 1), mO)); skupina.add(k1, k2);
  // oblouk: směr a velikost otáčení zpátky, délka odpovídá spočítanému rameni
  const OBL = 22, oblG = new THREE.TorusGeometry(.98, .02, 6, OBL, 1.1), oblM = material('#ffffff', { sviti: .5, pruhlednost: 1 }), obl = new THREE.Group(), oblT = new THREE.Mesh(oblG, oblM), oblH = new THREE.Mesh(new THREE.ConeGeometry(.055, .12, 18), oblM); oblT.renderOrder = oblH.renderOrder = 4; obl.add(oblT, oblH); obl.position.z = .1; skupina.add(obl); { const id = []; for (let i = 0; i < OBL; i++) for (let j = 0; j < 6; j++) { const a = j * (OBL + 1) + i, b = (j + 1) * (OBL + 1) + i; id.push(a, b, a + 1, b, b + 1, a + 1); } oblG.setIndex(id); }

  // ---------- hydrostatika průřezu ----------
  const OB = [...[...Array(40)].map((_, i) => { const h = RAH * (1 - i / 39); return [-sirka(h), h]; }), ...[...Array(40)].map((_, i) => { const h = RAH * i / 39; return [sirka(h), h]; })], PX = new Float64Array(80), PY = new Float64Array(80), vys = { A: 0, x: 0, y: 0, c: 0 };
  const orez = c => { let A = 0, X = 0, Y = 0, px = 0, py = 0, ox = 0, oy = 0, n = 0; const pridej = (x, y) => { if (!n++) { ox = px = x; oy = py = y; return; } const k = px * y - x * py; A += k; X += (px + x) * k; Y += (py + y) * k; px = x; py = y; }; for (let i = 0; i < 80; i++) { const j = (i + 1) % 80, a = PY[i] <= c, b = PY[j] <= c; if (a) pridej(PX[i], PY[i]); if (a !== b) { const k = (c - PY[i]) / (PY[j] - PY[i]); pridej(PX[i] + k * (PX[j] - PX[i]), c); } } pridej(ox, oy); vys.A = Math.abs(A / 2); vys.x = X / (3 * A); vys.y = Y / (3 * A); };
  let A0 = 0; const plav = (fi, k) => { const c = Math.cos(fi), s = Math.sin(fi); for (let i = 0; i < 80; i++) { PX[i] = OB[i][0] * k * c + OB[i][1] * s; PY[i] = -OB[i][0] * k * s + OB[i][1] * c; } if (!A0) { orez(PONOR); A0 = vys.A; } let a = -.4, b = 1.4; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; orez(m); vys.A < A0 ? a = m : b = m; } vys.c = (a + b) / 2; return vys; };
  plav(0, 1); const by0 = vys.y; plav(.02, 1); const KM = vys.x / Math.sin(.02), DOBRA = KM - .24, VASA = KM - .04, ST = Math.PI / 180;
  const rameno = (fi, k, kg) => { plav(fi, k); return vys.x - kg * Math.sin(fi); };
  const FV = 17 * ST, moment = rameno(FV, 1, VASA); let FW = 0; { let a = 0, b = FV; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; rameno(m, SIR, VASA) < moment ? a = m : b = m; } FW = b; } const RAM = rameno(20 * ST, 1, DOBRA);

  // poloha jedné lodi ve světě: x0 je vodorovná poloha těžiště
  const stav = () => ({ SC: 1, SS: 0, SX: 0, SY: 0, SK: 1, x0: 0, bx: 0, by: 0, X: new Float64Array(80), Y: new Float64Array(80) }), A = stav(), B = stav();
  const poloz = (L, fi, k, kg, x0, dolu) => { plav(fi, k); L.SC = Math.cos(fi); L.SS = Math.sin(fi); L.SK = k; L.x0 = x0; L.SX = x0 - kg * L.SS; L.SY = -vys.c - dolu; L.bx = vys.x - kg * L.SS; L.by = vys.y + L.SY; for (let i = 0; i < 80; i++) { L.X[i] = PX[i] + L.SX; L.Y[i] = PY[i] + L.SY; } };

  // ---------- voda: hladina s otvorem kolem trupu a čelní řez vodou ----------
  const RM = 7, NZ = 40, NX = 16, more = new THREE.Group(); skupina.add(more);
  const stZ = z => Math.max(-1, Math.min(1, z / 2.2)), okraj = (z, st, L) => { // průsečík boku s hladinou při současném náklonu
    const s = stZ(z); if (Math.abs(s) > .995) return L.x0; let px = 0, py = 0; for (let i = 0; i <= 16; i++) { const h = RAH * i / 16, x = st * hw(s, h) * L.SK, X = x * L.SC + h * L.SS + L.SX, Y = -x * L.SS + h * L.SC + L.SY; if (Y >= 0) { if (!i) return X; const k = py / (py - Y); return px + k * (X - px); } px = X; py = Y; } return px; };

  const hladina = (z0, z1, st, stred = 0) => { const g = new THREE.BufferGeometry(), n = (NZ + 1) * (NX + 1), id = [], c = new Float32Array(n * 4), b = new THREE.Color('#2b8a80'), d = new THREE.Color('#1c665f'); for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NX; j++) { const q = i * (NX + 1) + j, k = (j / NX) ** 1.7, z = z0 + (z1 - z0) * i / NZ, r = Math.hypot(stred ? 0 : k * Math.sqrt(Math.max(0, RM * RM - z * z)), z) / RM, bb = b.clone().lerp(d, r); c.set([bb.r, bb.g, bb.b, 1 - hladce(.72, 1, r)], q * 4); if (i < NZ && j < NX) id.push(...((z1 > z0) === (st > 0) ? [q, q + NX + 1, q + 1, q + 1, q + NX + 1, q + NX + 2] : [q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1])); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); g.setIndex(id); const m = material('#ffffff', { drsnost: .42, pruhlednost: .93, oboustranne: true }); m.vertexColors = true; const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = 1; more.add(o); return { o, z0, z1, st, stred }; };
  const vlna = (x, z, t) => .014 * Math.sin(x * 3.1 + t * 1.3) + .012 * Math.sin(z * 4.3 - t * 1.1 + x) + .008 * Math.sin(x * 7 - z * 5 + t * 1.9);
  const hl = [hladina(0, -RM, 1), hladina(0, -RM, -1), hladina(0, RM, 1), hladina(0, RM, -1)], mezera = hladina(0, -RM, 1, 1);
  const vlny = (h, t, dve) => { const a = h.o.geometry.attributes.position, pole = a.array; for (let i = 0; i <= NZ; i++) { const u = (i / NZ) ** 1.4, z = h.z0 + (h.z1 - h.z0) * u, v = Math.sqrt(Math.max(0, RM * RM - z * z)), o = okraj(z, h.st, dve && h.st > 0 && !h.stred ? B : A), e = h.stred ? okraj(z, -1, B) : h.st * v; for (let j = 0; j <= NX; j++) { const k = (j / NX) ** 1.7, x = o + (e - o) * k, q = (i * (NX + 1) + j) * 3; pole[q] = x; pole[q + 1] = vlna(x, z, t) * Math.min(1, k * 14, h.stred ? (1 - k) * 14 : 1) * (.25 + .75 * Math.min(1, Math.abs(z))); pole[q + 2] = z; } } a.needsUpdate = true; h.o.geometry.computeVertexNormals(); };
  const HL = 1.15, SV = 2.6, NR = 34, celoG = new THREE.BufferGeometry(); { const id = [], c = []; const a = new THREE.Color('#39a89a'), b = new THREE.Color('#0d3d3a'); for (let i = 0; i <= NR; i++) { const m = a.clone().lerp(b, i / NR), w = 1 - hladce(.55, 1, i / NR); for (let j = 0; j < 8; j++) c.push(m.r, m.g, m.b, j && j < 7 ? w : 0); if (i < NR) for (const j of [0, 1, 3, 5, 6]) { const q = i * 8 + j; id.push(q, q + 8, q + 1, q + 1, q + 8, q + 9); } } celoG.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NR + 1) * 24), 3)); celoG.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); celoG.setIndex(id); }
  const matC = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }), celo = new THREE.Mesh(celoG, matC); celo.frustumCulled = false; celo.renderOrder = 2; skupina.add(celo);
  const RZ = [0, 0], SL = new Float64Array(8), rezLodi = (L, y) => { let l = 99, r = -99; for (let j = 0; j < 80; j++) { const k = (j + 1) % 80, a = L.Y[j], b = L.Y[k]; if ((a <= y) !== (b <= y)) { const x = L.X[j] + (L.X[k] - L.X[j]) * (y - a) / (b - a); if (x < l) l = x; if (x > r) r = x; } } if (r < l) { let m = 99; for (let j = 0; j < 80; j++) if (L.Y[j] < m) { m = L.Y[j]; l = r = L.X[j]; } } RZ[0] = l; RZ[1] = r; };
  const celni = dve => { const a = celoG.attributes.position.array; for (let i = 0; i <= NR; i++) { const y = -HL * i / NR; rezLodi(A, y); SL[0] = -SV; SL[1] = -SV * .72; SL[2] = RZ[0]; SL[3] = RZ[1]; if (dve) { rezLodi(B, y); SL[4] = RZ[0]; SL[5] = RZ[1]; } else SL[4] = SL[5] = (SL[3] + SV * .72) / 2; SL[6] = Math.max(SV * .72, SL[5] + .3); SL[7] = Math.max(SV, SL[5] + .9); for (let j = 0; j < 8; j++) { const q = (i * 8 + j) * 3; a[q] = SL[j]; a[q + 1] = y; a[q + 2] = -.02; } } celoG.attributes.position.needsUpdate = true; };

  // voda na spodní dělové palubě, osm výšek; počítáno pro náklon v kroku 4
  const F4 = 25 * ST, zatop = []; { const w = h => sirka(h) - T, P = [[-w(.58), .58], [w(.58), .58], [w(.67), .67], [w(.77), .77], [-w(.77), .77]], Y = ([x, y]) => -x * Math.sin(F4) + y * Math.cos(F4), min = Math.min(...P.map(Y)); for (let i = 1; i <= 10; i++) { const c = min + .034 * i, o = []; P.forEach((a, j) => { const b = P[(j + 1) % P.length], ya = Y(a), yb = Y(b); if (ya <= c) o.push(a); if ((ya <= c) !== (yb <= c)) { const k = (c - ya) / (yb - ya); o.push([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])]); } }); if (o.length < 3) continue; const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(o.map(q => new THREE.Vector2(...q))), { depth: .7, bevelEnabled: false }), material('#48c9b8', { pruhlednost: .72, drsnost: .15 })); m.position.z = -.71; m.renderOrder = 3; m.visible = false; trup.add(m); zatop.push(m); } }
  const kap = new THREE.InstancedMesh(new THREE.SphereGeometry(.016, 8, 6), material('#8fe9dc', { drsnost: .1, sviti: .25 }), 90); kap.frustumCulled = false; skupina.add(kap); const KF = [...Array(90)].map(() => [f(), f(), f(), f()]);
  const vitr = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.006, .3, 3, 6).rotateZ(Math.PI / 2), material('#eafff8', { sviti: .5, pruhlednost: .55 }), 26); vitr.frustumCulled = false; skupina.add(vitr); const VF = [...Array(26)].map(() => [f(), f(), f(), .6 + f() * .6]);

  // ---------- síly ----------
  const gb = new THREE.Mesh(new THREE.SphereGeometry(.042, 24, 18), material('#ffb52e', { sviti: .55, drsnost: .3 })), bb = new THREE.Mesh(new THREE.SphereGeometry(.042, 24, 18), material('#7df0ff', { sviti: .6, drsnost: .3 })); skupina.add(gb, bb);
  const sG = sipka('#ffb52e', .024), sB = sipka('#7df0ff', .024); skupina.add(sG, sB); const cara = b => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, 1, 6), new THREE.MeshBasicMaterial({ color: b, transparent: true, opacity: .8 })); skupina.add(m); return m; }, cG = cara('#ffb52e'), cB = cara('#7df0ff');

  const NK = 26, klinG = new THREE.BufferGeometry(); { const id = []; for (let i = 0; i < NK; i++) for (const j of [0, 2]) { const q = i * 4 + j; id.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } klinG.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NK + 1) * 12), 3)); klinG.setIndex(id); }
  const klin = new THREE.Mesh(klinG, new THREE.MeshBasicMaterial({ color: '#2fd0f5', transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); klin.frustumCulled = false; klin.renderOrder = 3; lod.add(klin);
  const klinuj = L => { const a = klinG.attributes.position.array, c = -L.SY; for (let i = 0; i <= NK; i++) { const h = PONOR + .34 * i / NK, x = sirka(h), v = Math.min(x, (h * L.SC - c) / Math.max(.001, L.SS)), g = .06 + .76 * i / NK, y = sirka(g), w = -y * L.SS + g * L.SC < c ? .035 : 0; a.set([v, h, .04, x, h, .04, y, g, .05, y + w, g, .05], i * 12); } klinG.attributes.position.needsUpdate = true; };
  const stary = new THREE.Mesh(new THREE.SphereGeometry(.036, 14, 10), new THREE.MeshBasicMaterial({ color: '#7df0ff', transparent: true, opacity: .45 })), sP = sipka('#7df0ff', .012), sM = sipka('#fff1c4', .026), v1 = sipka('#eafff8', .028), v2 = sipka('#eafff8', .028); skupina.add(stary, sP, v1, v2); lod.add(sM);
  const ZV = 3; // vodorovný posun vztlaku proti těžišti je kvůli čitelnosti trojnásobný, přiznává to popis kroků 2 a 3

  // ---------- břeh ----------
  { const L = []; for (let i = 0; i < 13; i++) { const a = -Math.PI * (.04 + .92 * i / 12), r = 6.1 + f() * .5; dil(L, new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.6), ['#35604a', '#3f6d50', '#2d5545'][i % 3], mat(r * Math.cos(a), -.05, r * Math.sin(a), 0, f() * 3, 0, V(.9 + f() * .6, .28 + f() * .3, .55))); }
    for (let i = 0; i < 34; i++) { const a = -Math.PI * (.08 + .84 * f()), r = 5.45 + f() * .25, w = .13 + f() * .1, v = .13 + f() * .12, x = r * Math.cos(a), z = r * Math.sin(a), o = Math.atan2(-x, -z); dil(L, new THREE.BoxGeometry(w, v, .13), ['#b5533a', '#d9a860', '#e3d3b0', '#a8442f'][i % 4], mat(x, v / 2, z, 0, o)); dil(L, new THREE.CylinderGeometry(.001, w * .74, .1, 4, 1), '#5c3426', mat(x, v + .05, z, 0, o + Math.PI / 4)); }
    dil(L, new THREE.BoxGeometry(.2, .62, .2), '#c98f63', mat(-3.3, .5, -4.6)); dil(L, new THREE.ConeGeometry(.16, .75, 4), '#3f7268', mat(-3.3, 1.18, -4.6, 0, .78)); const b = sloz(L, { drsnost: .95 }); b.castShadow = false; skupina.add(b); }

  const P = (cs, en, o) => popisek({ cs, en }, o), N = { tiha: P('tíha', 'weight'), vztlak: P('vztlak', 'buoyancy'), kamen: P('kamení', 'ballast stone'), dela: P('děla', 'guns'), tezky: P('těžký vršek', 'heavy top'), vitr: P('vítr', 'wind'), muzi: P('30 mužů', '30 men'), voda: P('voda teče dovnitř', 'water pours in'), sirsi: P('o metr širší', 'a metre wider'), vasa: P('Vasa', 'Vasa', { velky: true }), dalsi: P('další loď', 'next ship', { velky: true }), stejny: P('stejný vítr', 'same wind'), hloub: P('víc pod vodou', 'deeper side'), zpet: P('vrací se', 'turning back') };
  const poryv = (t, c, a, b, d, e) => { const x = t % c; return hladce(a, b, x) * (1 - hladce(d, e, x)); };
  const seda = new THREE.Color('#c98f52'), oranz = new THREE.Color('#ff7a2e'), nul = new THREE.Color('#000000'), sviti = new THREE.Color('#b03c08');
  const nastavCaru = (m, x, y0, y1, v) => { m.visible = v > .02; m.position.set(x, (y0 + y1) / 2, .075); m.scale.y = Math.max(.01, y1 - y0); m.material.opacity = v * .8; };

  return {
    tik(p, t) {
      const cut = hladce(-.85, -.1, p), w = [0, 1, 2, 3, 4, 5].map(i => Math.max(0, 1 - Math.abs(p - i))), uv = Math.max(0, -p);
      // náklony jednotlivých kroků
      const g1 = poryv(t, 7, .6, 2.6, 4.9, 6.3), g2 = poryv(t, 10, 1, 3, 6, 9.6), tc = (t + 2.5) % 13, xm = mezi(tc, [[.4, -1], [2.2, 1], [3.9, 1], [5.7, -1], [7.4, -1], [9.2, 1], [10.6, 1], [12.8, -1]]), nk = mezi(tc, [[.7, 0], [2.4, 6], [3.9, 4], [5.9, -10], [7.4, -7], [9, 15], [10.6, 13], [11.8, -3], [12.7, 0]]), beh3 = [[.4, 2.2], [3.9, 5.7], [7.4, 9.2]].map(([a, b]) => hladce(a, a + .3, tc) * (1 - hladce(b + .3, b + .8, tc))), sm = beh3[1] > 0 ? -1 : 1, vb = Math.max(...beh3), pl = hladce(1.2, 9, t % 14) * (1 - hladce(13, 14, t % 14)), g5 = poryv(t + 6.5, 9, .4, 2, 7.4, 9);
      const fi = ST * (uv * (2.2 * Math.sin(t * .8) + 2) + w[0] * .8 * Math.sin(t * .9) + w[1] * 20 * g1 + w[2] * 13 * g2 + w[3] * nk + w[4] * (15 + 10 * hladce(0, 1.8, t % 14) * (1 - hladce(13.2, 14, t % 14)) + .6 * Math.sin(t))) + w[5] * FV * (g5 + .02 * Math.sin(t));
      const kg = mezi(p, [[1.2, DOBRA], [1.9, VASA]]), dve = p > 4.12;
      poloz(A, fi, 1, kg, mezi(p, [[4.3, 0], [4.95, -.82]]), w[4] * .05 * pl); const { SC, SS, SX, SY } = A, Bx = A.bx * ZV, By = A.by, Gy = kg * SC + SY;
      lod.position.set(SX, SY, 0); lod.rotation.z = -fi; lod2.visible = dve; kam.count = dve ? 90 : 230; // zadní kameny nejsou vidět
      if (dve) { poloz(B, w[5] * FW * (g5 + .02 * Math.sin(t)), SIR, VASA, mezi(p, [[4.12, 2.8], [4.95, .84]]), 0); lod2.position.set(B.SX, B.SY, 0); lod2.rotation.z = -Math.asin(B.SS); trup2.scale.x = SIR; }
      // rozříznutí: přední půlka odpluje a zmizí
      const vp = 1 - hladce(.25, .95, cut); pred.visible = vp > .01; pred.position.z = cut * 1.6; for (const m of dilyP) { m.material.opacity = vp; m.castShadow = vp > .5; } pred.lana.material.opacity = .55 * vp; matPl.opacity = 1 - hladce(.3, .95, cut) * .999; matPl.visible = matPl.opacity > .01; rez.visible = cut > .02;
      hl[2].o.material.opacity = hl[3].o.material.opacity = .93 * (1 - hladce(.1, .8, cut)); hl[2].o.visible = hl[3].o.visible = cut < .79; matC.opacity = .8 * hladce(.3, .9, cut); celo.visible = cut > .3;
      for (const h of hl) if (h.o.visible) { h.o.receiveShadow = cut < .5; vlny(h, t, dve); } mezera.o.visible = dve; if (dve) vlny(mezera, t, dve); kam.visible = cut > .3; if (celo.visible) celni(dve);
      for (const { a, v } of vlajky) { for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, .1 * x * Math.sin(x * 9 - t * 5 + v)); } a.needsUpdate = true; }
      // těžký vršek
      const o = kolem(p, 2, .55); matH.color.copy(seda).lerp(oranz, o); matH.emissive.copy(nul).lerp(sviti, o * (.75 + .25 * Math.sin(t * 2.2))); matH.emissiveIntensity = o;
      // muži
      const vm = hladce(2.45, 2.9, p) * (1 - hladce(3.35, 3.75, p)); for (const m of [telo, hlava, nohy]) m.visible = vm > .01;
      if (vm > .01) { const beh = Math.abs(xm) < .995 ? 1 : 0, sk = (tc > 10.6 ? -.4 : sm) * beh; for (let i = 0; i < 30; i++) { const l = lide[i], x = xm * .27 + l.x, kr = Math.sin(t * 13 + l.f), y = 1.08 + .012 * Math.abs(kr) * beh; Q.setFromEuler(E.set(0, 0, -.32 * sk)); telo.setMatrixAt(i, M4.compose(TMP.set(x, y + .1 * vm, l.z), Q, S1.setScalar(vm))); hlava.setMatrixAt(i, M4.compose(TMP.set(x + .028 * sk, y + .176 * vm, l.z), Q, S1)); for (const s of [0, 1]) { Q.setFromEuler(E.set(0, 0, (s ? 1 : -1) * kr * .6 * beh)); nohy.setMatrixAt(i * 2 + s, M4.compose(TMP.set(x + (s ? 1 : -1) * kr * .014 * beh, y + .034 * vm, l.z + (s ? .013 : -.013)), Q, S1)); } } telo.instanceMatrix.needsUpdate = hlava.instanceMatrix.needsUpdate = nohy.instanceMatrix.needsUpdate = true; }
      { const v = vm * vb, k = xm * .27 - sm * .17; sM.nastav([-sm * .4, 1.17, .03], [k, 1.17, .03], (k + sm * .4) * sm > .12 ? v : 0); }
      // zatopení
      const v4 = hladce(3.7, 3.95, p) * (1 - hladce(4.1, 4.4, p)), ur = Math.round(pl * zatop.length) - 1; zatop.forEach((m, i) => { m.visible = v4 > .5 && i === ur; });
      kap.visible = v4 > .5; if (kap.visible) for (let i = 0; i < 90; i++) { const [a, b, c, d] = KF[i], u = (a + t * (.8 + .5 * b)) % 1, x = .6 - u * (.22 + .3 * c), y = .7 + .05 * (b - .5) + u * .05 - u * u * (.1 + .05 * c), wx = x * SC + y * SS + SX, wy = -x * SS + y * SC + SY; Q.identity(); kap.setMatrixAt(i, M4.compose(TMP.set(wx, wy, -.03 - .16 * d), Q, S1.setScalar((.7 + b) * (t % 14 > 1.2 && t % 14 < 13 ? 1 : .001)))); } kap.instanceMatrix.needsUpdate = true;
      // vítr
      const vv = w[1] * poryv(t, 7, .2, 1.4, 3.8, 5) + w[2] * poryv(t, 10, .4, 1.8, 4.5, 6) + w[4] * (.4 + .6 * poryv(t, 14, .1, 1, 12, 13.8)) + w[5] * poryv(t + 6.5, 9, .1, 1.4, 6.6, 8); vitr.visible = vv > .02; vitr.material.opacity = .55 * vv; if (vitr.visible) for (let i = 0; i < 26; i++) { const [a, b, c, d] = VF[i], x = -2 + ((a + t * .42 * d) % 1) * 4; Q.identity(); vitr.setMatrixAt(i, M4.compose(TMP.set(x, .75 + b * 1.05, .25 - c * 1.2), Q, S1.setScalar(Math.sin(Math.PI * (x + 2) / 4)))); } vitr.instanceMatrix.needsUpdate = true;
      // síly
      const vs = hladce(-.3, 0, p) * (1 - hladce(2.4, 2.75, p)); gb.visible = bb.visible = vs > .02; gb.scale.setScalar(Math.max(.001, vs)); bb.scale.setScalar(Math.max(.001, vs)); gb.position.set(0, Gy, .075); bb.position.set(Bx, By, .075);
      sG.nastav([0, Gy + .56, .075], [0, Gy + .05, .075], vs); sB.nastav([Bx, By - .56, .075], [Bx, By - .05, .075], vs); nastavCaru(cG, 0, By - .3, Gy, vs * hladce(.5, .9, p)); nastavCaru(cB, Bx, By, Gy + .3, vs * hladce(.5, .9, p));
      const vk = kolem(p, 1, .55) * hladce(.03, .2, SS); klin.visible = vk > .02; if (klin.visible) { klinuj(A); klin.material.opacity = vk * (.82 + .12 * Math.sin(t * 2.4)); }
      const ox = (by0 - kg) * SS, oy = by0 * SC + SY; stary.visible = vk > .02; stary.material.opacity = .5 * vk; stary.position.set(ox, oy, .075); sP.nastav([ox, oy, .075], [Bx - .04, By, .075], vk);
      const ob = Math.min(1, w[1] + w[2]) * hladce(.35, .7, Math.max(w[1], w[2])), kus = Math.max(0, Math.min(1, A.bx / RAM)) * ob; obl.visible = kus > .03; if (obl.visible) { const n = Math.max(1, Math.round(OBL * kus)), u = 1.1 * n / OBL; oblG.setDrawRange(0, n * 36); obl.rotation.z = .02; oblH.position.set(.98 * Math.cos(u + .05), .98 * Math.sin(u + .05), 0); oblH.rotation.z = u + .05; oblH.scale.setScalar(.55 + .45 * kus); }
      const v5 = hladce(4.6, 5, p); k1.visible = k2.visible = v5 > .02; mB.opacity = mO.opacity = v5; k1.position.set(A.x0, -.68, .1); k2.position.set(B.x0, -.68, .1); { const v = v5 * (.45 + .55 * g5), d = .04 * Math.sin(t * 2.6); v1.nastav([A.x0 - .7 + d, 1.22, .12], [A.x0 - .22 + d, 1.22, .12], v); v2.nastav([B.x0 - .7 + d, 1.22, .12], [B.x0 - .22 + d, 1.22, .12], v); }
      // popisky
      const lab = (l, x, y, z, v) => { l.pos[0] = x; l.pos[1] = y; l.pos[2] = z; l.videt = v; }, vL = vs;
      lab(N.tiha, -.21, Gy + .46, .1, vL); lab(N.vztlak, Bx - .25, By - .42, .1, vL); lab(N.kamen, .62, -.42, .1, kolem(p, 0)); lab(N.dela, .82, .27, .1, kolem(p, 0)); lab(N.tezky, -.78, .72, 0, kolem(p, 2)); lab(N.vitr, -.8, .98, 0, Math.max(0, Math.min(1, w[4] * 1.4 - .3))); { const x = xm * .34, y = 1.56; lab(N.muzi, x * SC + y * SS + SX, -x * SS + y * SC + SY, -.5, kolem(p, 3)); } lab(N.voda, .86, -.17, .1, kolem(p, 4));
      lab(N.hloub, .93, -.32, .1, vk); lab(N.vasa, A.x0, -.86, .1, v5); lab(N.dalsi, B.x0 - .12, -.86, .1, v5); lab(N.sirsi, B.x0 + .5, -1.1, .1, v5); lab(N.stejny, A.x0 - .4, 1.44, .12, v5); lab(N.zpet, .95, mezi(p, [[1, .75], [2, -.1]]), .1, Math.min(1, kus * 6));
    },
    kamera: (p) => ({ pos: mezi(p, [[-1, [4.7, 2.0, 7.6]], [0, [.45, .75, 3.7]], [1, [.2, .5, 2.95]], [2, [.32, .66, 3.35]], [3, [0, 1.8, 2.75]], [4, [.6, .72, 2.85]], [5, [0, .75, 4.55]]]), cil: mezi(p, [[-1, [.15, 1.55, .35]], [0, [0, .16, 0]], [1, [.1, .14, 0]], [2, [.06, .2, 0]], [3, [0, .55, -.1]], [4, [.12, .2, 0]], [5, [0, .2, 0]]]) }),
  };
}
