#!/usr/bin/env node
/* Membuat halaman pratinjau statis per galang dana: <slug>/index.html
   dan sitemap.xml (rute utama + semua galang dana tampil) untuk SEO.
   GitHub Pages melayani /<slug> dari berkas itu, jadi crawler
   Facebook/WhatsApp membaca banner, judul, dan keterangan galang
   dana yang benar (bukan meta beranda dari index.html SPA).
   Pengunjung manusia tetap masuk detail: halaman kecil ini memuat
   index.html yang sama tanpa mengubah alamat, lalu router situs
   membuka detail dari slug di alamat.
   Dijalankan berkala oleh GitHub Actions agar galang dana baru,
   perubahan judul/banner, dan campaign selesai otomatis terikut. */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITUS = "https://sapasesama.github.io";
const SUPABASE_URL = "https://ltnzgftbhkhnxokbqyem.supabase.co";
/* Kunci publishable yang sama dengan yang dipakai situs publik;
   hanya membaca view campaign_publik (tanpa data pribadi). */
const SUPABASE_ANON_KEY = "sb_publishable_kJN92pUB20UKvT4pCFbInQ_YTm4YRKC";
const PENANDA = "<!-- pratinjau-galang-otomatis -->";
const PENANDA_RUTE = "<!-- halaman-rute-statis -->";
/* Slug yang sudah dipakai rute/halaman situs, tidak boleh ditimpa. */
const RUTE_DIKENAL = new Set([
  "index", "404", "admin", "kanal-admin", "akun", "daftar", "donasi",
  "semua-galang-dana", "semua-campaign", "daftar-galang-dana", "laporan",
  "relawan", "tentang-kami", "kontak", "syarat", "privasi", "faq",
  "program-mendesak", "program-unggulan", "program-jangka-panjang",
  "gerbang-pelosok", "rumah-singgah-sapa", "layanan-ambulans-sapa",
  "santunan-sapa",
]);

const esc = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

function ringkas(c) {
  const sumber = String(c.ajakan_singkat || c.cerita || "")
    .replace(/\[\[foto:[^\]]+\]\]/g, " ")
    .replace(/!?\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`]/g, " ")
    .replace(/\s+/g, " ").trim();
  if (!sumber) return "Bantu galang dana ini lewat SAPA Sesama. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama.";
  return sumber.length > 160 ? sumber.slice(0, 157).trimEnd() + "…" : sumber;
}

function gambarAman(foto) {
  try {
    const u = new URL(String(foto || ""), SITUS + "/");
    return u.protocol === "https:" ? u.href : SITUS + "/assets/logo.png";
  } catch {
    return SITUS + "/assets/logo.png";
  }
}

function dataTerstruktur(c, judul, deskripsi, gambar, url) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url + "#webpage",
        url,
        name: judul + " | SAPA Sesama",
        description: deskripsi,
        inLanguage: "id-ID",
        isPartOf: { "@id": SITUS + "/#website" },
        about: { "@id": SITUS + "/#yayasan" },
        primaryImageOfPage: { "@type": "ImageObject", url: gambar },
        potentialAction: { "@type": "DonateAction", target: url, name: "Donasi Sekarang" }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "SAPA Sesama", item: SITUS + "/" },
          { "@type": "ListItem", position: 2, name: "Semua Galang Dana", item: SITUS + "/semua-galang-dana" },
          { "@type": "ListItem", position: 3, name: judul, item: url }
        ]
      }
    ]
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function halamanPratinjau(c) {
  const judul = String(c.judul || "Galang Dana SAPA Sesama").trim();
  const judulMeta = judul + " | SAPA Sesama";
  const deskripsi = ringkas(c);
  const gambar = gambarAman(c.foto);
  const url = SITUS + "/" + c.slug;
  return `<!DOCTYPE html>
${PENANDA}
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(judulMeta)}</title>
<meta name="description" content="${esc(deskripsi)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="SAPA Sesama">
<meta property="og:title" content="${esc(judulMeta)}">
<meta property="og:description" content="${esc(deskripsi)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(gambar)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(judulMeta)}">
<meta name="twitter:description" content="${esc(deskripsi)}">
<meta name="twitter:image" content="${esc(gambar)}">
<meta property="og:image:alt" content="${esc(judulMeta)}">
<meta name="twitter:image:alt" content="${esc(judulMeta)}">
<script type="application/ld+json">${dataTerstruktur(c, judul, deskripsi, gambar, url)}</script>
<link rel="icon" type="image/png" href="/assets/logo.png">
<style>body{font-family:system-ui,-apple-system,Roboto,Arial,sans-serif;background:#f4f8fb;color:#22303c;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px;text-align:center}img{width:72px;height:72px;object-fit:contain}a{color:#0a5a84;font-weight:600}</style>
</head>
<body>
<main>
<img src="/assets/logo.png" alt="SAPA Sesama">
<p>Memuat galang dana…</p>
<p><a href="${esc(url)}">${esc(judul)}</a></p>
</main>
<script>
/* Bersihkan alamat menjadi /${esc(c.slug)} lalu muat aplikasi utama
   yang sama, supaya router membuka detail galang dana ini. */
try{ history.replaceState(null,"","/${esc(c.slug)}"+location.search); }catch(e){}
fetch("/index.html",{cache:"no-cache"}).then(function(r){
  if(!r.ok) throw new Error("gagal");
  return r.text();
}).then(function(html){
  document.open(); document.write(html); document.close();
}).catch(function(){
  document.querySelector("main p").textContent="Galang dana belum dapat dimuat. Periksa koneksi internetmu, lalu muat ulang halaman ini.";
});
</script>
</body>
</html>
`;
}

/* Rute utama yang tercantum di sitemap. Tanpa berkas statis,
   GitHub Pages melayani rute ini lewat 404.html dengan status 404,
   sehingga Google enggan mengindeksnya walau isinya tampil normal
   di browser. Cangkang statis ini membuat statusnya 200 dengan meta
   halaman yang benar (judul/deskripsi sama dengan META_HALAMAN di
   assets/tahap2.js dan ringkasan program di assets/utama.js),
   lalu memuat aplikasi utama yang sama seperti pratinjau campaign. */
const RUTE_HALAMAN = [
  ["semua-galang-dana", "Semua Galang Dana | SAPA Sesama", "Pilih galang dana kesehatan, kemanusiaan, pendidikan, dan pemberdayaan yang dapat dibantu melalui SAPA Sesama."],
  ["donasi", "Donasi | SAPA Sesama", "Berdonasi melalui SAPA Sesama untuk galang dana kesehatan, kemanusiaan, pendidikan, dan pemberdayaan."],
  ["tentang-kami", "Tentang Kami | SAPA Sesama", "Mengenal Yayasan Sahabat Amal Peduli Sesama Tasikmalaya, program kemanusiaan, relawan, dan SAPA Sesama sebagai platform donasi serta galang dana."],
  ["daftar-galang-dana", "Galang Dana | SAPA Sesama", "Buat galang dana untuk kesehatan, kemanusiaan, pendidikan, dan pemberdayaan bersama SAPA Sesama."],
  ["laporan", "Laporan | SAPA Sesama", "Laporan donasi, penyaluran, dan kegiatan Yayasan Sahabat Amal Peduli Sesama Tasikmalaya melalui SAPA Sesama."],
  ["relawan", "Relawan SAPA | SAPA Sesama", "Kegiatan relawan Yayasan SAPA Tasikmalaya: kunjungan, pendampingan pasien, penyaluran bantuan, dan aksi kemanusiaan."],
  ["program-mendesak", "Program Mendesak | SAPA Sesama", "Galang dana mendesak yang membutuhkan bantuan segera melalui SAPA Sesama."],
  ["program-unggulan", "Program Unggulan | SAPA Sesama", "Program unggulan SAPA Sesama yang sedang berjalan untuk kesehatan, kemanusiaan, pendidikan, dan pemberdayaan."],
  ["program-jangka-panjang", "Program Jangka Panjang | SAPA Sesama", "Program jangka panjang SAPA Sesama untuk keberlanjutan bantuan kesehatan, kemanusiaan, pendidikan, dan pemberdayaan."],
  ["gerbang-pelosok", "#GERBANGPELOSOK | SAPA Sesama", "Gerakan Bantu Warga Pelosok: mengiringi warga dhuafa melanjutkan perjalanan pengobatannya, dari kampung hingga rumah sakit rujukan."],
  ["rumah-singgah-sapa", "Rumah Singgah SAPA | SAPA Sesama", "Tempat berteduh sementara bagi pasien dan keluarga yang berobat jauh dari rumah. Berteduh, Berjuang, Sehat Bersama."],
  ["layanan-ambulans-sapa", "Layanan Ambulans SAPA | SAPA Sesama", "Layanan ambulans 24 jam. Gratis bagi yang tidak mampu, kontribusi sukarela bagi yang mampu agar layanan tetap berjalan."],
  ["santunan-sapa", "Santunan SAPA | SAPA Sesama", "Santunan untuk anak yatim, lansia, dan keluarga rentan, disalurkan langsung oleh relawan dan dilaporkan terbuka."],
  ["kontak", "Kontak Kami | SAPA Sesama", "Hubungi Admin SAPA untuk pertanyaan donasi, penggalangan dana, dan laporan SAPA Sesama."],
  ["faq", "Tanya Jawab | SAPA Sesama", "Cara berdonasi, donasi manual, donasi tanpa nama, biaya operasional, dan cara menggalang dana di SAPA Sesama."],
  ["syarat", "Syarat & Ketentuan | SAPA Sesama", "Syarat dan ketentuan penggunaan SAPA Sesama, platform donasi dan galang dana Yayasan Sahabat Amal Peduli Sesama Tasikmalaya."],
  ["privasi", "Kebijakan Privasi | SAPA Sesama", "Kebijakan privasi SAPA Sesama: data yang dikumpulkan, penggunaan dan perlindungan data pribadi pengguna."]
];

function halamanRute(slug, judul, deskripsi) {
  const url = SITUS + "/" + slug;
  const gambar = SITUS + "/assets/logo.png";
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url + "#webpage",
        url,
        name: judul,
        description: deskripsi,
        inLanguage: "id-ID",
        isPartOf: { "@id": SITUS + "/#website" },
        about: { "@id": SITUS + "/#yayasan" }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "SAPA Sesama", item: SITUS + "/" },
          { "@type": "ListItem", position: 2, name: judul.replace(/ \| SAPA Sesama$/, ""), item: url }
        ]
      }
    ]
  };
  return `<!DOCTYPE html>
${PENANDA_RUTE}
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(judul)}</title>
<meta name="description" content="${esc(deskripsi)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="SAPA Sesama">
<meta property="og:title" content="${esc(judul)}">
<meta property="og:description" content="${esc(deskripsi)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(gambar)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(judul)}">
<meta name="twitter:description" content="${esc(deskripsi)}">
<meta name="twitter:image" content="${esc(gambar)}">
<meta property="og:image:alt" content="${esc(judul)}">
<meta name="twitter:image:alt" content="${esc(judul)}">
<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<link rel="icon" type="image/png" href="/assets/logo.png">
<style>body{font-family:system-ui,-apple-system,Roboto,Arial,sans-serif;background:#f4f8fb;color:#22303c;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px;text-align:center}img{width:72px;height:72px;object-fit:contain}a{color:#0a5a84;font-weight:600}</style>
</head>
<body>
<main>
<img src="/assets/logo.png" alt="SAPA Sesama">
<p>Memuat halaman…</p>
<p><a href="${esc(url)}">${esc(judul)}</a></p>
</main>
<script>
try{ history.replaceState(null,"","/${esc(slug)}"+location.search); }catch(e){}
fetch("/index.html",{cache:"no-cache"}).then(function(r){
  if(!r.ok) throw new Error("gagal");
  return r.text();
}).then(function(html){
  document.open(); document.write(html); document.close();
}).catch(function(){
  document.querySelector("main p").textContent="Halaman belum dapat dimuat. Periksa koneksi internetmu, lalu muat ulang halaman ini.";
});
</script>
</body>
</html>
`;
}

async function ambilCampaign() {
  const kolom = "slug,judul,foto,ajakan_singkat,cerita,status,dibuat_pada";
  const resp = await fetch(
    SUPABASE_URL + "/rest/v1/campaign_publik?select=" + kolom +
      "&status=in.(aktif,selesai)&order=id&limit=1000",
    { headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY } }
  );
  if (!resp.ok) throw new Error("campaign_publik HTTP " + resp.status);
  const data = await resp.json();
  if (!Array.isArray(data) || data.length === 0) throw new Error("campaign_publik kosong");
  return data;
}

const campaigns = await ambilCampaign();
const dibuat = new Set();
let ditulis = 0;
for (const c of campaigns) {
  const slug = String(c.slug || "").trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || RUTE_DIKENAL.has(slug)) continue;
  c.slug = slug;
  dibuat.add(slug);
  const isi = halamanPratinjau(c);
  let lama = null;
  try { lama = await readFile(join(AKAR, slug, "index.html"), "utf8"); } catch {}
  if (lama !== isi) {
    await mkdir(join(AKAR, slug), { recursive: true });
    await writeFile(join(AKAR, slug, "index.html"), isi);
    ditulis++;
  }
}

/* Cangkang statis rute utama sitemap (status 200, bukan 404 SPA). */
let ruteDitulis = 0;
for (const [slug, judul, deskripsi] of RUTE_HALAMAN) {
  dibuat.add(slug);
  const isi = halamanRute(slug, judul, deskripsi);
  let lama = null;
  try { lama = await readFile(join(AKAR, slug, "index.html"), "utf8"); } catch {}
  if (lama !== isi) {
    await mkdir(join(AKAR, slug), { recursive: true });
    await writeFile(join(AKAR, slug, "index.html"), isi);
    ruteDitulis++;
  }
}

/* Hapus pratinjau lama yang campaign-nya sudah tidak tampil. */
let dihapus = 0;
for (const entri of await readdir(AKAR, { withFileTypes: true })) {
  if (!entri.isDirectory() || dibuat.has(entri.name)) continue;
  const isi = await readFile(join(AKAR, entri.name, "index.html"), "utf8").catch(() => "");
  if (isi.includes(PENANDA)) { await rm(join(AKAR, entri.name), { recursive: true }); dihapus++; }
}
/* Sitemap SEO: rute publik utama + campaign yang tampil. Dibuat ulang
   pada pemicu yang sama dengan pratinjau, jadi campaign baru/berhenti
   tampil otomatis ikut tanpa langkah manual. */
const RUTE_SITEMAP = [
  ["", "daily", "1.0"], ["semua-galang-dana", "daily", "0.9"],
  ["donasi", "daily", "0.9"], ["tentang-kami", "monthly", "0.8"],
  ["daftar-galang-dana", "monthly", "0.8"], ["laporan", "weekly", "0.8"],
  ["relawan", "weekly", "0.7"], ["program-mendesak", "daily", "0.8"],
  ["program-unggulan", "daily", "0.8"], ["program-jangka-panjang", "weekly", "0.7"],
  ["gerbang-pelosok", "monthly", "0.8"], ["rumah-singgah-sapa", "monthly", "0.7"],
  ["layanan-ambulans-sapa", "monthly", "0.7"], ["santunan-sapa", "monthly", "0.7"],
  ["kontak", "yearly", "0.5"], ["faq", "monthly", "0.5"],
  ["syarat", "yearly", "0.4"], ["privasi", "yearly", "0.4"]
];
const entriSitemap = RUTE_SITEMAP.map(([jalur, frekuensi, prioritas]) =>
  `  <url><loc>${esc(SITUS + "/" + jalur)}</loc><changefreq>${frekuensi}</changefreq><priority>${prioritas}</priority></url>`);
for (const c of campaigns) {
  if (!dibuat.has(c.slug)) continue;
  const tanggal = String(c.dibuat_pada || "").slice(0, 10);
  const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(tanggal) ? `<lastmod>${tanggal}</lastmod>` : "";
  entriSitemap.push(`  <url><loc>${esc(SITUS + "/" + c.slug)}</loc>${lastmod}<changefreq>weekly</changefreq><priority>0.8</priority></url>`);
}
const isiSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entriSitemap.join("\n")}
</urlset>
`;
let sitemapLama = null;
try { sitemapLama = await readFile(join(AKAR, "sitemap.xml"), "utf8"); } catch {}
let sitemapDitulis = 0;
if (sitemapLama !== isiSitemap) { await writeFile(join(AKAR, "sitemap.xml"), isiSitemap); sitemapDitulis = 1; }

console.log(`Pratinjau galang dana: ${dibuat.size - RUTE_HALAMAN.length} campaign, ${ditulis} ditulis, ${dihapus} dihapus. Rute utama: ${RUTE_HALAMAN.length}, ${ruteDitulis} ditulis. Sitemap: ${entriSitemap.length} URL, ${sitemapDitulis} ditulis.`);
