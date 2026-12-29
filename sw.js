// Uloží web do telefonu: příště se otevře hned a funguje i bez signálu.
const V = 'jaktoze-2612291348', OBRAZKY = /\.(woff2|ttf|webp|jpg|png)$|zeme(110)?\.json$|\/(d3-|fontkit|pdf-lib|pptxgen)[^/]*\.js$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/testy/')) return; // testy vždy čerstvé
  const verze = /\.(js|css)$/.test(u.pathname) && u.searchParams.has('v'); // soubor s otiskem obsahu se nikdy nezmění
  e.respondWith(caches.open(V).then(async c => {
    const mam = await c.match(e.request, { ignoreSearch: !verze }); if (mam && verze) return mam;
    const sit = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (mam && OBRAZKY.test(u.pathname)) { e.waitUntil(sit.catch(() => {})); return mam; } // hned z paměti, na pozadí se obnoví
    try { return await Promise.race([sit, new Promise((_, ne) => setTimeout(ne, mam ? 2500 : 60000))]); } catch { if (mam) return mam; return sit; } // stránka a lekce: nejdřív čerstvé
  }));
});
