// Ưu tiên mạng để luôn có bản mới, mất mạng thì dùng bản đã lưu trên máy
const CACHE = "mf-v29-1";
const SHELL = ["./", "app-mobile.css", "app-mobile.js", "cloud.js", "assets/vendor/qrcode.js", "manifest.json", "icon-192.png",
  ...["bank", "bar-chart", "folder-chart", "megaphone", "phone-pay", "pie-chart", "receipt", "scale", "search-doc", "vault", "wallet-card", "wallet-coin"].map((n) => `assets/icons/ico-${n}.png`)];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mf-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || !url.protocol.startsWith("http")) return;
  if (url.hostname.endsWith(".supabase.co") || url.hostname === "img.vietqr.io") return; // không lưu dữ liệu người dùng
  const page = request.mode === "navigate";
  e.respondWith(fetch(request).then((r) => {
    if (r.ok || r.type === "opaque") {
      const copy = r.clone();
      if (!page) e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
      else if (r.ok && !url.search && url.origin === location.origin) e.waitUntil(caches.open(CACHE).then((c) => c.put("./", copy)));
    }
    return r;
  }).catch(async () => (await caches.match(page ? "./" : request)) || Response.error()));
});
