const CACHE_NAME = 'focusos-shell-v1'
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest', '/focus-mark.svg', '/pwa-192.svg', '/pwa-512.svg']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('focusos-') && key !== CACHE_NAME).map(key => caches.delete(key)))),
  )
  self.clients.claim()
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone()
      void caches.open(CACHE_NAME).then(cache => cache.put('/index.html', copy))
      return response
    }).catch(async () => (await caches.match('/index.html')) || Response.error()))
    return
  }

  event.respondWith(caches.match(request).then(cached => {
    const fresh = fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone()
        void caches.open(CACHE_NAME).then(cache => cache.put(request, copy))
      }
      return response
    })
    return cached || fresh
  }))
})
