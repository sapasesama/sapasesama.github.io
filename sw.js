/* SAPA Sesama — Service Worker (PWA)
   Aturan cache (privasi): HANYA aset statis same-origin yang boleh
   disimpan. Respons Supabase (REST/auth/storage/signed URL), Midtrans,
   CDN, dan semua lintas-origin TIDAK pernah di-cache — versi lama
   menyimpan semua GET termasuk data pribadi & token. Cache lama
   dibersihkan saat aktivasi (nama cache diganti). */
const CACHE = "sapa-sesama-v563";
const INTI = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/logo.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/impor-word.js?v=563",
  "./assets/utama.js?v=563",
  "./assets/info.js?v=540",
  "./assets/tahap2.js?v=562"
];
const EKSTENSI_STATIS = /\.(?:html|js|css|png|jpe?g|webp|gif|svg|ico|webmanifest|woff2?)$/i;
/* Query yang menandakan tautan bertanda tangan / sesi / sekali pakai. */
const QUERY_SENSITIF = /(?:^|[?&])(?:token|access_token|refresh_token|signature|expires|code|auth|session|key)=/i;

function bolehDiCache(url) {
  if (url.origin !== self.location.origin) return false; // Supabase, Midtrans, CDN, dll.
  if (/^\/(?:auth|rest|storage|functions)\//.test(url.pathname)) return false;
  if (/\/(?:admin|kanal-admin)\.html$/.test(url.pathname)) return false;
  if (QUERY_SENSITIF.test(url.search)) return false;
  /* Query hanya diterima untuk aset berversi (?v=...); query lain
     (mis. callback masuk ?code=...) tidak disimpan. */
  if (url.search && !/^\?v=[\w.-]+$/.test(url.search)) return false;
  return url.pathname === "/" || EKSTENSI_STATIS.test(url.pathname);
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  let url;
  try { url = new URL(e.request.url); } catch (err) { return; }
  const navigasi = e.request.mode === "navigate";
  /* Navigasi alamat bersih (mis. /noval) tetap ditangani agar saat
     offline bisa jatuh ke index.html; responsnya sendiri hanya
     disimpan bila sukses dan tanpa query (lihat di bawah). */
  const navigasiAman = navigasi && url.origin === self.location.origin
    && !QUERY_SENSITIF.test(url.search)
    && !/\/(?:admin|kanal-admin)\.html$/.test(url.pathname);
  if (!bolehDiCache(url) && !navigasiAman) return; // jaringan langsung, tanpa cache

  const berversi = /^\?v=[\w.-]+$/.test(url.search);

  /* Runtime cache hanya untuk aset berversi (?v=...): cache dulu,
     karena versi berubah bila isi berubah. Aset tanpa versi tidak
     disimpan saat runtime (hanya yang sudah di-precache di INTI,
     yang ikut terpurge tiap CACHE diganti) agar foto sampul yang
     diganti dengan nama sama tidak basi. */
  if (!navigasi && berversi) {
    e.respondWith(
      caches.match(e.request).then((tersimpan) => tersimpan || fetch(e.request).then((res) => {
        if (res.ok) {
          const salinan = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, salinan));
        }
        return res;
      }))
    );
    return;
  }

  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((res) => {
        /* Navigasi hanya disimpan untuk beranda: halaman pratinjau
           campaign (/<slug>) berisi meta berbagi + pemuat aplikasi,
           tidak boleh menimpa salinan index.html untuk offline. */
        const simpan = res.ok && ((navigasi && !url.search && (url.pathname === "/" || url.pathname === "/index.html")) || url.pathname.endsWith("/manifest.webmanifest"));
        if (simpan) {
          const salinan = res.clone();
          caches.open(CACHE).then((c) => c.put(navigasi ? "./index.html" : e.request, salinan));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((tersimpan) =>
        tersimpan || (navigasi ? caches.match("./index.html") : undefined)))
  );
});
