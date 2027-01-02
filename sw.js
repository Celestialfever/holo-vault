// Phone copy only: lets the Card checker open with no signal. The internet always comes first; the stored copy is
// used only when there's none or it's too slow. The files are put in the store by CheckerView.vue.
const STORE = 'hv-offline'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), base = new URL(self.registration.scope).pathname
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(base)) return
  const page = r.mode === 'navigate', kept = page ? base : u.pathname
  e.respondWith((async () => {
    const have = await (await caches.open(STORE)).match(kept)
    if (!have) return fetch(r)
    if (u.pathname.startsWith(base + 'assets/')) return have      // these never change under the same name
    const slow = new Promise(ok => setTimeout(() => ok(have), 5000))
    return Promise.race([fetch(r).catch(() => have), slow])
  })())
})
