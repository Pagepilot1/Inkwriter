// InkWriters Author Hub service worker: keeps the app shell available offline.
const CACHE = "inkwriters-app-v10";
const SHELL = ["/app/", "/app/index.html", "/app/manifest.webmanifest", "/app/icon-192.png", "/app/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith("/app/") || u.pathname.startsWith("/api/")) return;
  // Network first, so a new version shows as soon as it's deployed; the cache is the offline fallback.
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("/app/index.html"))));
});

// Alerts: show a notification for each alert the server sends, and open the right screen when tapped.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  const go = String(d.go || "feed").replace(/[^a-z0-9:_-]/gi, "");
  const tasks = [self.registration.showNotification(d.title || "InkWriters", {
    body: d.body || "You have a new update.",
    icon: "/app/icon-192.png",
    badge: "/app/icon-192.png",
    tag: d.ref && (d.ref.chat || d.ref.thread) ? String(d.ref.chat || d.ref.thread) : undefined,
    renotify: true,
    data: { url: "/app/#" + go }
  })];
  if (self.navigator && "setAppBadge" in self.navigator && typeof d.badge === "number") tasks.push(d.badge > 0 ? self.navigator.setAppBadge(d.badge).catch(() => {}) : self.navigator.clearAppBadge().catch(() => {}));
  e.waitUntil(Promise.all(tasks));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/app/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.includes("/app")) { c.focus(); if ("navigate" in c) return c.navigate(url); return; }
    return self.clients.openWindow(url);
  }));
});
