// Ưu tiên mạng, mất mạng thì dùng bản đã lưu
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).hostname.endsWith(".supabase.co")) return; // không cache dữ liệu người dùng
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone();
    caches.open("mf-v26-automation-pro").then((c) => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});
