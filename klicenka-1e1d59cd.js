// Přihlášení správce na 30 dní v tomhle zařízení. Klíč od trezoru leží v databázi prohlížeče jako neexportovatelný: jde s ním odemknout, ale nejde přečíst ani zkopírovat. Heslo se neukládá. Čtenářům se tenhle soubor nenačítá.
export const DNI = 30;
const z64 = x => Uint8Array.from(atob(x), c => c.charCodeAt(0)), lhuta = p => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('databáze neodpovídá')), 2500))]);
const baze = (mod, f) => lhuta(new Promise((ok, ne) => {
  const o = indexedDB.open('jaktoze-spravce', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = o.onblocked = () => ne(o.error);
  o.onsuccess = () => { const D = o.result, t = D.transaction('k', mod), q = f(t.objectStore('k')); t.oncomplete = () => { D.close(); ok(q.result); }; t.onerror = t.onabort = () => { D.close(); ne(t.error); }; };
}));
export const zaznam = () => baze('readonly', s => s.get('spravce')).catch(() => undefined);
export const smaz = () => baze('readwrite', s => s.delete('spravce')).catch(() => {});
export async function zapamatuj(k, s) { try { const klic = await crypto.subtle.importKey('raw', z64(k), 'AES-GCM', false, ['encrypt', 'decrypt']); await baze('readwrite', q => q.put({ klic, s, do: Date.now() + DNI * 864e5 }, 'spravce')); } catch {} }
export const plati = z => !!z?.klic && z.do > Date.now() && z.do <= Date.now() + (DNI + 1) * 864e5;
/* po otevření webu: když přihlášení ještě platí, odemkne trezor bez hesla */
export async function vrat() {
  const z = await zaznam(); if (!z) return null; if (!plati(z)) { if (z.klic) await baze('readwrite', q => q.put({ do: 0 }, 'spravce')).catch(() => {}); return null; }
  try { const t = JSON.parse(localStorage.getItem('spravce-sejf')); if (t.s !== z.s) return null; return { ...JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: z64(t.iv) }, z.klic, z64(t.d)))), s: t.s }; } catch { return null; }
}
