// Escala AP: guarda a página no celular para abrir sem internet (só para consulta)
// e mostra os avisos (fechamento, escala atualizada) mesmo com o site fechado.
const CACHE = "escala-ap-v1";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const proprio = url.origin === self.location.origin;
  const biblioteca = url.hostname === "cdn.jsdelivr.net" || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!proprio && !biblioteca) return; // banco de dados e login sempre pela internet
  // Primeiro tenta a internet (para pegar a versão nova); sem internet, usa a cópia guardada
  e.respondWith(
    fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque")) { const c = res.clone(); caches.open(CACHE).then(k => k.put(req, c)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
// Aviso que chega do robô (mesmo com o site fechado e o celular bloqueado)
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { corpo: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Escala AP", { body: d.corpo || "Novidade na escala.", icon: "icone-192.png", badge: "icone-192.png" }));
});
// Tocar no aviso abre o site
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(lista => {
    for (const c of lista) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow(new URL("teste-login.html", self.registration.scope).href);
  }));
});
