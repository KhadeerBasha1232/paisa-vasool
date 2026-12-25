// Keeps pages that were opened once working without internet. Never touches /api.
const VERSION = "v1"
const PAGES = `pages-${VERSION}`
const FILES = `files-${VERSION}`

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add("/"))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => ![PAGES, FILES].includes(name)).map((name) => caches.delete(name)))
      )
      .then(() => self.clients.claim())
  )
})

/** File names change with their content, so a saved one is always right. */
async function savedFirst(request) {
  const cache = await caches.open(FILES)
  const saved = await cache.match(request)
  if (saved) return saved
  const response = await fetch(request)
  // A server may answer a missing file with the home page, which must not be saved in its place
  const isPage = response.headers.get("content-type")?.includes("text/html")
  if (response.ok && !isPage) await cache.put(request, response.clone())
  return response
}

/** The newest version when online, and the saved one otherwise. */
async function newestFirst(request, cacheName, key) {
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(key, response.clone())
    return response
  } catch (error) {
    const saved = await cache.match(key)
    if (saved) return saved
    throw error
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== location.origin) return
  if (url.pathname.startsWith("/api/")) return
  // Every page is the same file, so one saved copy opens them all
  if (request.mode === "navigate") event.respondWith(newestFirst(request, PAGES, "/"))
  else if (url.pathname.startsWith("/assets/")) event.respondWith(savedFirst(request))
  else if (/^\/(data|characters)\//.test(url.pathname))
    event.respondWith(newestFirst(request, FILES, request))
})
