// Vybere podle lekce správné jeviště: styl „skicak“ kreslí ploché jeviště, všechno ostatní normální 3D.
import { Platno } from './platno.js';
export class Obraz {
  constructor(el) { this.el = el; this._j = 'cs'; }
  get jazyk() { return this._j; } set jazyk(x) { this._j = x; for (const q of [this.p2, this.p3]) if (q) q.jazyk = x; }
  async nahraj(L, barvy) {
    const g = this.g = (this.g || 0) + 1, plochy = L.styl === 'skicak'; let q; const obal = tr => { const d = document.createElement('div'); d.className = tr; d.style.cssText = 'position:absolute;inset:0'; this.el.append(d); return d; };
    if (plochy) q = this.p2 ??= new Platno(obal('ploche')); else { const { Jeviste } = await import('./jeviste.js'); q = this.p3 ??= new Jeviste(obal('prostor')); } if (g !== this.g) return;
    for (const x of [this.p2, this.p3]) if (x) { x.el.hidden = x !== q; x.aktivni = x === q; } this.q = q; q.jazyk = this._j; this.okraj = this.o; await (plochy ? q.nahraj(L.nakres.kresba, barvy) : q.nahraj(L.nakres.scena ?? `./lekce/${L.id}/scena.js`, barvy)); if (g !== this.g) return; if (this.k) q.krok(...this.k); q.velikost?.();
  }
  // volné místo pro děj: [nahoře, vpravo, dole, vlevo] v pixelech, zbytek patří textu
  set okraj(x) { this.o = x; if (this.p2) this.p2.okraj = x; if (this.p3) this.p3.el.style.inset = (x ?? [0, 0, 0, 0]).map(v => v + 'px').join(' '); }
  krok(i, hned) { this.k = [i, hned]; if (this.q) this.q.krok(i, hned); }
  velikost() { this.q?.velikost?.(); } obrazek(...a) { return this.q?.obrazek?.(...a) ?? ''; }
  hybatko() { return this.q?.hyb?.() ?? null; } get u() { return this.q?.u ?? 0; } set u(x) { this.q?.nastavU?.(x); }
}
