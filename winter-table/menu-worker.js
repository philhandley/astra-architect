// Only handle Winter Table. The parent site's cache uses a different update policy.
const root = self.registration.scope
const menuCache = 'winter-table-menu-v1'
const pages = new Set(['', 'index.html', 'planner.html'])
const files = new Set(['app.js','kitchen.js','dinners.js','specials.js','style.css',
  'icon.png','pot.png','meals.jpg','plates.jpg','food.jpg','manifest.webmanifest'])
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(root)) return
  const file = req.url.slice(root.length).split('?')[0]
  if (!pages.has(file) && !files.has(file)) return
  const key = pages.has(file) ? root + 'planner.html' : req.url
  event.respondWith((async () => {
    let res
    try {
      res = await fetch(req, {cache: pages.has(file) ? 'reload' : 'default'})
    } catch (error) {
      const saved = await caches.open(menuCache).then(cache => cache.match(key))
      if (saved) return saved
      throw error
    }
    if (res.status === 200) {
      try {
        const cache = await caches.open(menuCache)
        await cache.put(key, res.clone())
      } catch { /* Browsing still works with storage disabled. */ }
    }
    return res
  })())
})
