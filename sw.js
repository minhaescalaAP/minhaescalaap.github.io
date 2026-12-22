// Escala AP: guarda a página no celular para abrir sem internet (só para consulta).
// A escala em si fica salva no aparelho pelo próprio site; aqui guardamos os arquivos da página.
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
