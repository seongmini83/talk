/* 인터넷이 되면 새 파일을 받고, 안 되거나 3초 넘게 걸리면 저장해 둔 파일을 쓴다. */
const C = 'talk-edu', F = ['./', 'index.html', 'app.js', 'lessons.json', 'manifest.webmanifest', 'icon-180.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = fetch(u.href, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await (await caches.open(C)).put(u.origin + u.pathname, r.clone()); return r; });
  const old = async () => { const r = await caches.match(u.origin + u.pathname); if (!r) return null; const h = new Headers(r.headers); h.set('x-saved', '1'); return new Response(await r.blob(), { status: 200, headers: h }); };
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net.then((r) => (r.ok ? r : Promise.reject(r))), new Promise((_, no) => setTimeout(no, 3000))]).catch(async () => (await old()) || net));
});
