/* BodyEvolve service worker — runtime caching (works with Vite's hashed asset names).
   Media (img/gif) cache-first; everything else network-first with offline fallback. */
const CACHE = 'opengym-rt-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    // Only this app's own: behind RTM Hub, the other apps' caches live at the same origin.
    Promise.all(keys.filter(k => k.startsWith('opengym-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()))
})
self.addEventListener('push', e => {
  const data = e.data ? e.data.json() : {}
  e.waitUntil(self.registration.showNotification(data.title || 'BodyEvolve', {
    body: data.body || '',
    icon: 'icon-512.png',
    badge: 'icon-180.png',
    tag: data.tag || 'opengym',
    renotify: true
  }))
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(clients => {
    const c = clients.find(c => 'focus' in c)
    return c ? c.focus() : self.clients.openWindow('./')
  }))
})

// A build with no server of its own pulls the 1324 exercise animations off a CDN, and a gym
// basement is exactly where the signal goes. They are immutable — the URL pins a commit — so
// caching them cross-origin is safe, and it means an exercise you have looked at once is
// there for good.
const MEDIA_CDN = ['cdn.jsdelivr.net']

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET') return
  const sameOrigin = url.origin === location.origin
  const isMedia =
    (sameOrigin && (url.pathname.includes('/img/') || url.pathname.includes('/gif/'))) ||
    (MEDIA_CDN.includes(url.hostname) && /\.(png|jpe?g|gif|webp|mp4)$/i.test(url.pathname))
  if (!sameOrigin && !isMedia) return
  if (url.pathname.startsWith('/api/')) return    // never cache auth/data

  if (isMedia) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(hit =>
      hit || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res })
    )))
  } else {
    e.respondWith(fetch(e.request).then(res => {
      if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()))
      return res
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))))
  }
})
