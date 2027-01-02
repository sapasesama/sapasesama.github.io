/* Snapshot settings terakhir yang dimuat dari server. Simpan hanya mengirim
   kunci yang berubah dari snapshot, dan muat ulang mempertahankan isian
   yang belum disimpan, supaya bagian pengaturan tidak saling menimpa. */
let _settingsSnapshot=null;
const PETA_FIELD_SETTINGS={sTersalurkan:"dana_tersalurkan",sPixelMeta:"pixel_meta",sTagGoogle:"tag_google",sMotto:"motto",sWhatsapp:"kontak_whatsapp",sEmail:"kontak_email",sFacebook:"sosial_facebook",sInstagram:"sosial_instagram",sTiktok:"sosial_tiktok",sYoutube:"sosial_youtube",sPengumuman:"pengumuman",sPengumumanAktif:"pengumuman_aktif",sLogoUrl:"logo_url",sSlogan:"slogan_yayasan",sAlamat:"alamat_yayasan",sSejarah:"tentang_sejarah",sVisi:"tentang_visi",sMisi:"tentang_misi",sLegalitas:"tentang_legalitas",sStatTerkumpul:"stat_terkumpul_manual",sStatCampaign:"stat_campaign_manual",sStatDonatur:"stat_donatur_manual",sStatTerbantu:"stat_terbantu",sStatProgram:"stat_program",sTampilVideo:"tampil_video",sTampilCara:"tampil_cara",sTampilLaporan:"tampil_laporan",sTampilProfil:"tampil_profil",sKabarCairJudul:"kabar_cair_judul",sKabarCairIsi:"kabar_cair_isi",sKabarOptimasiJudul:"kabar_optimasi_judul",sKabarOptimasiIsi:"kabar_optimasi_isi",sKabarIklanJudul:"kabar_iklan_judul",sKabarIklanIsi:"kabar_iklan_isi",sKabarBerakhirJudul:"kabar_berakhir_judul",sKabarBerakhirIsi:"kabar_berakhir_isi",sTerimaKasihJudul:"terima_kasih_judul",sTerimaKasihIsi:"terima_kasih_isi",sKegiatanBergerak:"kegiatan_relawan_bergerak",sKabarBergerak:"kabar_relawan_bergerak",sBatasUnggulan:"unggulan_batas"};
function fieldSettingsKotor(){
  const kotor={};
  if(!_settingsSnapshot) return kotor;
  Object.entries(PETA_FIELD_SETTINGS).forEach(([id,kunci])=>{
    const el=document.getElementById(id);
    if(el&&String(el.value??"")!==String(_settingsSnapshot[kunci]??"")) kotor[id]=el.value;
  });
  return kotor;
}
function daftarDinamisKotor(selektor,kunci){
  if(!_settingsSnapshot) return false;
  const sekarang=Array.from(document.querySelectorAll(selektor)).map(i=>i.value.trim()).filter(Boolean).join("\n");
  return sekarang!==String(_settingsSnapshot[kunci]||"").split(/\n+/).filter(Boolean).join("\n");
}
async function muatPengaturan(){
  const kotor=fieldSettingsKotor();
  const videoKotor=daftarDinamisKotor(".tautan-video","video_daftar");
  const unggulanKotor=daftarDinamisKotor(".tautan-gambar-unggulan","unggulan_segera_gambar");
  const mediaKotor=daftarDinamisKotor(".tautan-gambar-media","media_informasi_gambar");
  const kegiatanKotor=daftarDinamisKotor(".tautan-gambar-kegiatan","kegiatan_relawan_gambar");
  const { data, error } = await sb.from("settings").select("kunci,nilai");
  if(error){ pesan("panelPesan","Pengaturan belum bisa dimuat. Isian di layar tidak diubah; muat ulang halaman.",false); return; }
  const m = {}; (data||[]).forEach(r=>m[r.kunci]=r.nilai);
  _settingsSnapshot={...m};
  const isi=(id,nilai)=>{
    const el=document.getElementById(id); if(!el) return;
    if(nilai!==undefined&&nilai!==null&&nilai!=="") el.value=nilai;
    else if(el.tagName!=="SELECT") el.value="";
  };
  isi("sTersalurkan",m.dana_tersalurkan);
  isi("sPixelMeta",m.pixel_meta); isi("sTagGoogle",m.tag_google); isi("sMotto",m.motto); isi("sWhatsapp",m.kontak_whatsapp); isi("sEmail",m.kontak_email);
  isi("sFacebook",m.sosial_facebook); isi("sInstagram",m.sosial_instagram);
  isi("sTiktok",m.sosial_tiktok); isi("sYoutube",m.sosial_youtube);
  isi("sPengumuman",m.pengumuman); isi("sPengumumanAktif",m.pengumuman_aktif);
  isi("sLogoUrl",m.logo_url); isi("sSlogan",m.slogan_yayasan); isi("sAlamat",m.alamat_yayasan);
  isi("sSejarah",m.tentang_sejarah); isi("sVisi",m.tentang_visi);
  isi("sMisi",m.tentang_misi); isi("sLegalitas",m.tentang_legalitas);
  isi("sStatTerkumpul",m.stat_terkumpul_manual); isi("sStatCampaign",m.stat_campaign_manual); isi("sStatDonatur",m.stat_donatur_manual); isi("sStatTerbantu",m.stat_terbantu); isi("sStatProgram",m.stat_program);
  isi("sTampilVideo",m.tampil_video); isi("sTampilCara",m.tampil_cara);
  isi("sTampilLaporan",m.tampil_laporan); isi("sTampilProfil",m.tampil_profil);
  window.kataKabar=m;
  isi("sKabarCairJudul",m.kabar_cair_judul); isi("sKabarCairIsi",m.kabar_cair_isi);
  isi("sKabarOptimasiJudul",m.kabar_optimasi_judul); isi("sKabarOptimasiIsi",m.kabar_optimasi_isi);
  isi("sKabarIklanJudul",m.kabar_iklan_judul); isi("sKabarIklanIsi",m.kabar_iklan_isi);
  isi("sKabarBerakhirJudul",m.kabar_berakhir_judul); isi("sKabarBerakhirIsi",m.kabar_berakhir_isi);
  if(!videoKotor) gambarDaftarVideo(String(m.video_daftar || m.video_url || "").split(/\n+/).filter(Boolean));
  if(!unggulanKotor) gambarDaftarGambarUnggulan(String(m.unggulan_segera_gambar || "").split(/\n+/).filter(Boolean));
  if(!mediaKotor) gambarDaftarGambarMedia(String(m.media_informasi_gambar || "").split(/\n+/).filter(Boolean));
  if(!kegiatanKotor) gambarDaftarGambarKegiatan(String(m.kegiatan_relawan_gambar || "").split(/\n+/).filter(Boolean));
  let kabarRelawan=[]; try{ kabarRelawan=JSON.parse(m.kabar_relawan||"[]")||[]; }catch(e){ console.warn("Kabar relawan tersimpan tidak terbaca:",e.message); }
  const kabarRelawanKotor=Array.from(document.querySelectorAll("#daftarKabarRelawan .kr-judul")).some((el,i)=>el.value.trim()!==String((kabarRelawan[i]||{}).judul||""));
  if(!kabarRelawanKotor) gambarDaftarKabarRelawan(kabarRelawan);
  isi("sTerimaKasihJudul",m.terima_kasih_judul); isi("sTerimaKasihIsi",m.terima_kasih_isi);
  isi("sKegiatanBergerak",m.kegiatan_relawan_bergerak); isi("sKabarBergerak",m.kabar_relawan_bergerak);
  isi("sBatasUnggulan",m.unggulan_batas);
  gambarProgramKemanusiaan(m.program_kemanusiaan);
  await muatBagianBeranda(m);
  const va = document.getElementById("videoAktif");
  if (va) va.textContent = m.video_sumber === "file" ? "Video aktif: unggahan manual." :
    m.video_sumber === "youtube" ? "Video aktif: YouTube." : "Video aktif: belum ada (tampil sampul Segera Hadir).";
  /* Pulihkan isian yang belum disimpan agar tidak tertimpa muat ulang. */
  Object.entries(kotor).forEach(([id,nilai])=>{ const el=document.getElementById(id); if(el) el.value=nilai; });
}
/* Kirim hanya kunci yang berubah dari snapshot; perbarui snapshot sesudahnya. */
async function simpanSettingsBerubah(baris){
  if(!_settingsSnapshot){
    const {data,error}=await sb.from("settings").select("kunci,nilai");
    if(error) return {error,berubah:0};
    _settingsSnapshot={}; (data||[]).forEach(r=>_settingsSnapshot[r.kunci]=r.nilai);
  }
  const berubah=baris.filter(b=>String(_settingsSnapshot[b.kunci]??"")!==String(b.nilai??""));
  if(!berubah.length) return {error:null,berubah:0};
  const {error}=await sb.from("settings").upsert(berubah);
  if(!error) berubah.forEach(b=>{ _settingsSnapshot[b.kunci]=b.nilai; });
  return {error,berubah:berubah.length};
}
function gambarDaftarVideo(daftar){
  const wadah=document.getElementById("daftarVideo"); if(!wadah) return;
  wadah.innerHTML="";
  (daftar.length?daftar:[""]).forEach(u=>tambahBarisVideo(u));
}
function tambahBarisVideo(nilai){
  const wadah=document.getElementById("daftarVideo"); if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;margin-top:8px";
  baris.innerHTML='<input class="tautan-video" type="url" placeholder="https://www.youtube.com/watch?v=..." style="flex:1"><button class="btn" style="background:#fdecec;color:#b3261e;padding:10px 14px" title="Hapus video ini">Hapus</button>';
  baris.querySelector("input").value=nilai||"";
  baris.querySelector("button").onclick=()=>{ if(wadah.children.length>1) baris.remove(); else baris.querySelector("input").value=""; };
  wadah.appendChild(baris);
}
async function simpanPixel(){
  if(!wajibJobdesk(["tampilan"],"menyimpan pixel iklan")) return;
  const pixel=document.getElementById("sPixelMeta").value.trim();
  const tag=document.getElementById("sTagGoogle").value.trim();
  if(pixel&&!/^\d{5,20}$/.test(pixel)) return pesan("panelPesan","ID Pixel Meta harus angka saja (5-20 digit).",false);
  if(tag&&!/^(AW-|G-|GTM-)[A-Za-z0-9-]+$/.test(tag)) return pesan("panelPesan","ID Tag Google harus diawali AW-, G-, atau GTM-.",false);
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const {error}=await simpanSettingsBerubah([
    {kunci:"pixel_meta",nilai:document.getElementById("sPixelMeta").value.trim()},
    {kunci:"tag_google",nilai:document.getElementById("sTagGoogle").value.trim()}]);
  pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":"Pixel iklan tersimpan dan terpasang di website.",!error);
}
function idYoutube(url){
  try{
    const u=new URL(String(url||"").trim());
    if(u.protocol!=="https:"&&u.protocol!=="http:") return null;
    const host=u.hostname.replace(/^www\./,"").replace(/^m\./,"");
    let id=null;
    if(host==="youtu.be") id=u.pathname.split("/").filter(Boolean)[0];
    else if(host==="youtube.com"||host==="youtube-nocookie.com"){
      if(u.pathname==="/watch") id=u.searchParams.get("v");
      else { const m=u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/); if(m) id=m[1]; }
    }
    return id&&/^[A-Za-z0-9_-]{6,20}$/.test(id)?id:null;
  }catch(e){ return null; }
}
async function simpanVideoYoutube(){
  if(!wajibJobdesk(["tampilan"],"menyimpan video beranda")) return;
  const daftar = Array.from(document.querySelectorAll(".tautan-video")).map(i=>i.value.trim()).filter(Boolean);
  if (!daftar.length) return pesan("panelPesan", "Isi tautan YouTube dulu.", false);
  const tidakValid=daftar.filter(u=>!idYoutube(u));
  if(tidakValid.length) return pesan("panelPesan", "Tautan ini bukan video YouTube yang valid: "+tidakValid[0]+" — pakai tautan youtube.com/watch?v=..., youtu.be/..., atau youtube.com/shorts/...", false);
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const url = daftar.join("\n");
  const { error } = await simpanSettingsBerubah([
    { kunci:"video_daftar", nilai:url }, { kunci:"video_url", nilai:url.split(/\n+/)[0] }, { kunci:"video_sumber", nilai:"youtube" }
  ]);
  pesan("panelPesan", error ? "Gagal disimpan. Coba lagi." : "Video YouTube terpasang di beranda.", !error);
  muatPengaturan();
}
async function simpanVideoFile(){
  if(!wajibJobdesk(["tampilan"],"mengunggah video beranda")) return;
  const berkas=document.getElementById("sVideoFile").files[0];
  if (!berkas) return pesan("panelPesan", "Pilih file video dulu.", false);
  const jenisOk=["video/mp4","video/webm","video/quicktime","video/x-m4v"].includes(berkas.type)||/\.(mp4|webm|mov|m4v)$/i.test(berkas.name);
  if(!jenisOk) return pesan("panelPesan", "File harus video MP4, WebM, atau MOV. File yang dipilih: "+berkas.name, false);
  if(berkas.size>50*1024*1024) return pesan("panelPesan", "File video "+berkas.name+" berukuran "+(berkas.size/1024/1024).toFixed(1)+" MB, melebihi batas 50 MB. Perkecil dulu videonya.", false);
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  try {
    const url = await unggahFoto("sVideoFile");
    if (!url) return pesan("panelPesan", "Pilih file video dulu.", false);
    const { error } = await simpanSettingsBerubah([
      { kunci:"video_file", nilai:url }, { kunci:"video_sumber", nilai:"file" }
    ]);
    pesan("panelPesan", error ? "Gagal disimpan. Coba lagi." : "Video unggahan terpasang di beranda.", !error);
    muatPengaturan();
  } catch(e){ pesan("panelPesan", e.message, false); }
}
function gambarDaftarGambarUnggulan(daftar){
  const wadah=document.getElementById("daftarGambarUnggulan"); if(!wadah) return;
  wadah.innerHTML="";
  (daftar.length?daftar:["","",""]).forEach(u=>tambahBarisGambarUnggulan(u));
}
function tambahBarisGambarUnggulan(nilai){
  const wadah=document.getElementById("daftarGambarUnggulan"); if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap";
  baris.innerHTML='<input class="tautan-gambar-unggulan" type="url" placeholder="Alamat gambar (URL), atau unggah di sebelah kanan" style="flex:1;min-width:220px"><input class="file-gambar-unggulan" type="file" accept="image/*" style="max-width:220px"><button class="btn" style="background:#fdecec;color:#b3261e;padding:10px 14px" title="Hapus gambar ini">Hapus</button>';
  baris.querySelector(".tautan-gambar-unggulan").value=nilai||"";
  baris.querySelector("button").onclick=()=>{ if(wadah.children.length>1) baris.remove(); else baris.querySelector(".tautan-gambar-unggulan").value=""; };
  wadah.appendChild(baris);
}
async function simpanGambarUnggulan(){
  if(!wajibJobdesk(["tampilan"],"menyimpan gambar unggulan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  try{
    const baris=Array.from(document.querySelectorAll("#daftarGambarUnggulan > div"));
    const daftar=[];
    for(const b of baris){
      const berkas=b.querySelector(".file-gambar-unggulan");
      let url=b.querySelector(".tautan-gambar-unggulan").value.trim();
      if(berkas.files[0]){
        const f=await mampatkanFoto(berkas.files[0]);
        if(f.size>1024*1024) throw new Error("Foto "+berkas.files[0].name+" masih lebih dari 1 MB sesudah dimampatkan. Perkecil dulu fotonya, lalu coba lagi.");
        const nama=Date.now()+"-"+f.name.replace(/[^a-zA-Z0-9.]+/g,"-");
        const {error}=await sb.storage.from("media").upload(nama,f,{upsert:true});
        if(error) throw new Error("Unggah gambar gagal: "+"terjadi kesalahan");
        url=sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
      }
      if(url&&!urlAman(url)) throw new Error("Alamat gambar harus diawali http://, https://, atau assets/: "+url);
      if(url) daftar.push(url);
    }
    const {error}=await simpanSettingsBerubah([{kunci:"unggulan_segera_gambar",nilai:daftar.join("\n")}]);
    pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":(daftar.length?"Gambar Program Unggulan Segera Hadir tersimpan ("+daftar.length+" gambar).":"Gambar dikosongkan, website memakai gambar bawaan."),!error);
    muatPengaturan();
  }catch(e){ pesan("panelPesan",e.message,false); }
}
async function simpanBatasUnggulan(){
  if(!wajibJobdesk(["tampilan"],"menyimpan batas unggulan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const nilai=document.getElementById("sBatasUnggulan").value.trim()||"0";
  if(!/^\d+$/.test(nilai)) return pesan("panelPesan","Batas Program Unggulan harus angka rupiah 0 atau lebih, tanpa titik/koma.",false);
  const {error}=await simpanSettingsBerubah([{kunci:"unggulan_batas",nilai}]);
  pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":"Batas Program Unggulan tersimpan: campaign dengan terkumpul minimal Rp"+Number(nilai).toLocaleString("id-ID")+" tampil di Program Unggulan.",!error);
  muatPengaturan();
}
async function simpanKataKabar(){
  if(!wajibJobdesk(["tampilan"],"menyimpan pemberitahuan campaign")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const ambil=id=>document.getElementById(id).value.trim();
  const { error } = await simpanSettingsBerubah([
    { kunci:"kabar_cair_judul", nilai: ambil("sKabarCairJudul") },
    { kunci:"kabar_cair_isi", nilai: ambil("sKabarCairIsi") },
    { kunci:"kabar_optimasi_judul", nilai: ambil("sKabarOptimasiJudul") },
    { kunci:"kabar_optimasi_isi", nilai: ambil("sKabarOptimasiIsi") },
    { kunci:"kabar_iklan_judul", nilai: ambil("sKabarIklanJudul") },
    { kunci:"kabar_iklan_isi", nilai: ambil("sKabarIklanIsi") },
    { kunci:"kabar_berakhir_judul", nilai: ambil("sKabarBerakhirJudul") },
    { kunci:"kabar_berakhir_isi", nilai: ambil("sKabarBerakhirIsi") }
  ]);
  pesan("panelPesan", error ? "Gagal disimpan. Coba lagi." : "Kata-kata pemberitahuan campaign tersimpan.", !error);
  muatPengaturan();
}
async function simpanPengaturan(){
  if(!wajibJobdesk(["tampilan"],"menyimpan pengaturan tampilan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const ambil=id=>document.getElementById(id).value.trim();
  let hasilSimpan;
  try{ hasilSimpan=await simpanSettingsBerubah([
    { kunci:"dana_tersalurkan", nilai: document.getElementById("sTersalurkan").value || "0" },
    { kunci:"motto", nilai: ambil("sMotto") },
    { kunci:"kontak_whatsapp", nilai: ambil("sWhatsapp") },
    { kunci:"kontak_email", nilai: ambil("sEmail") },
    { kunci:"sosial_facebook", nilai: ambil("sFacebook") },
    { kunci:"sosial_instagram", nilai: ambil("sInstagram") },
    { kunci:"sosial_tiktok", nilai: ambil("sTiktok") },
    { kunci:"sosial_youtube", nilai: ambil("sYoutube") },
    { kunci:"pengumuman", nilai: ambil("sPengumuman") },
    { kunci:"pengumuman_aktif", nilai: ambil("sPengumumanAktif") },
    { kunci:"logo_url", nilai: (await unggahFoto("sLogoFile")) || ambil("sLogoUrl") },
    { kunci:"slogan_yayasan", nilai: ambil("sSlogan") },
    { kunci:"alamat_yayasan", nilai: ambil("sAlamat") },
    { kunci:"tentang_sejarah", nilai: ambil("sSejarah") },
    { kunci:"tentang_visi", nilai: ambil("sVisi") },
    { kunci:"tentang_misi", nilai: ambil("sMisi") },
    { kunci:"tentang_legalitas", nilai: ambil("sLegalitas") },
    { kunci:"stat_terkumpul_manual", nilai: ambil("sStatTerkumpul") },
    { kunci:"stat_campaign_manual", nilai: ambil("sStatCampaign") },
    { kunci:"stat_donatur_manual", nilai: ambil("sStatDonatur") },
    { kunci:"stat_terbantu", nilai: ambil("sStatTerbantu") },
    { kunci:"stat_program", nilai: ambil("sStatProgram") },
    { kunci:"tampil_video", nilai: ambil("sTampilVideo") },
    { kunci:"tampil_cara", nilai: ambil("sTampilCara") },
    { kunci:"tampil_laporan", nilai: ambil("sTampilLaporan") },
    { kunci:"tampil_profil", nilai: ambil("sTampilProfil") },
  ]); }catch(e){ pesan("panelPesan", e.message||"Pengaturan gagal disimpan. Coba lagi.", false); return; }
  const {error}=hasilSimpan;
  pesan("panelPesan", error ? "Gagal disimpan. Coba lagi." : "Pengaturan tersimpan.", !error);
  if(!error) await muatPengaturan();
}

(async()=>{ const { data } = await sb.auth.getSession(); if (data.session) tampilPanel(); })();
let semuaPengguna=[];
/* Ubah/hapus profil lewat RPC agar filter email tidak memaksa hak SELECT
   kolom email dibuka ke semua pengguna masuk pada Tahap 2. */
async function ubahProfilAdmin(email,isi){
  const hasil=await bacaRpcAdmin("profil_admin_ubah",{p_email:email,p_isi:isi},async()=>{
    const r=await sb.from("profil_penggalang").update(isi).eq("email",email).select("email");
    return {data:!!(r.data&&r.data.length),error:r.error};
  });
  return {data:hasil.data===true?[{email}]:[],error:hasil.error};
}
async function hapusProfilAdmin(email){
  const hasil=await bacaRpcAdmin("profil_admin_hapus",{p_email:email},async()=>{
    const r=await sb.from("profil_penggalang").delete().eq("email",email).select("email");
    return {data:!!(r.data&&r.data.length),error:r.error};
  });
  return {data:hasil.data===true?[{email}]:[],error:hasil.error};
}
async function muatPengguna(){
  const {data,error}=await bacaRpcAdmin("profil_penggalang_admin",{},()=>sb.rpc("profil_semua_admin"));
  if(data) data.sort((a,b)=>new Date(b.dibuat||0)-new Date(a.dibuat||0));
  const el=document.getElementById("daftarPengguna");
  if(error){ el.textContent="Gagal memuat. Coba lagi."; return; }
  const hasilRingkasan=await bacaRpcAdmin("ringkasan_pengguna_admin",{},async()=>{
    const [rPengajuan,rCampaigns,rDonasi,rAdmins]=await Promise.all([
      sb.from("pengajuan").select("email"),
      sb.from("campaigns").select("email_pengaju"),
      /* Status donasi berhasil di sistem ini "sukses" (Midtrans), bukan "berhasil". */
      sb.from("donations").select("email").eq("status","sukses"),
      sb.from("admin_peran").select("email,jabatan"),
    ]);
    const gagal=[rPengajuan,rCampaigns,rDonasi,rAdmins].find(r=>r.error);
    if(gagal) return {data:null,error:gagal.error};
    const peta=new Map();
    const baris=email=>{ const kunci=String(email||"").toLowerCase(); if(!kunci) return null;
      if(!peta.has(kunci)) peta.set(kunci,{email:kunci,pernah_galang:false,pernah_donasi:false,jabatan_admin:null});
      return peta.get(kunci); };
    [...(rPengajuan.data||[]).map(x=>x.email),...(rCampaigns.data||[]).map(x=>x.email_pengaju)]
      .forEach(email=>{ const r=baris(email); if(r) r.pernah_galang=true; });
    (rDonasi.data||[]).forEach(x=>{ const r=baris(x.email); if(r) r.pernah_donasi=true; });
    (rAdmins.data||[]).forEach(a=>{ const r=baris(a.email); if(r) r.jabatan_admin=a.jabatan; });
    return {data:[...peta.values()],error:null};
  });
  if(hasilRingkasan.error) console.warn("Sebagian data pengguna gagal dimuat:",hasilRingkasan.error.message);
  const ringkasanPerEmail=new Map((hasilRingkasan.data||[]).map(r=>[String(r.email||"").toLowerCase(),r]));
  const penggalang=new Set([...ringkasanPerEmail.values()].filter(r=>r.pernah_galang).map(r=>r.email));
  const donatur=new Set([...ringkasanPerEmail.values()].filter(r=>r.pernah_donasi).map(r=>r.email));
  const petaAdmin=Object.fromEntries([...ringkasanPerEmail.values()].filter(r=>r.jabatan_admin).map(r=>[r.email,r.jabatan_admin]));
  semuaPengguna=(data||[]).filter(u=>!petaAdmin[String(u.email||"").toLowerCase()]).map(u=>{ const kunci=String(u.email||"").toLowerCase();
    return {...u,pernahDonasi:donatur.has(kunci),pernahGalang:penggalang.has(kunci),status:penggalang.has(kunci)?"Penggalang Dana":(donatur.has(kunci)?"Donatur":"Calon Donatur")}; });
  saringPengguna("semua");
  muatPermintaanHapusAkun();
}
async function muatPermintaanHapusAkun(){
  const el=document.getElementById("permintaanHapusAkun");
  if(!el) return;
  const {data,error}=await bacaRpcAdmin("kanal_admin_semua",{},()=>
    sb.from("kanal_admin").select("*").order("id",{ascending:false}).limit(100));
  if(error){ el.innerHTML=""; return; }
  const daftar=(data||[]).filter(k=>k.jenis==="Permintaan Hapus Akun"&&k.status==="menunggu");
  if(!daftar.length){ el.innerHTML=""; return; }
  el.innerHTML="<div style='background:#fdf3e7;border:1px solid #f0d9b5;border-radius:12px;padding:12px 14px;margin-bottom:12px'>"
    +"<b>Permintaan Hapus Akun menunggu pemeriksaan ("+daftar.length+")</b>"
    +daftar.map(k=>"<div style='border-top:1px solid #f0d9b5;margin-top:10px;padding-top:10px'>"
      +"<span style='font-size:13px;color:#5a7182'>Dari "+esc(k.dari_email||"-")+" · "+(k.dibuat?new Date(k.dibuat).toLocaleString("id-ID"):"")+"</span>"
      +"<p style='font-size:13.5px;margin:8px 0;white-space:pre-line'>"+esc(k.isi)+"</p>"
      +"<div style='display:flex;gap:8px;flex-wrap:wrap'>"
      +"<button class='btn btn-kecil' onclick=\"putuskanPermintaanHapusAkun("+Number(k.id)+",'disetujui',"+argJs(k.dari_email||"")+")\">Setujui Permintaan</button>"
      +"<button class='btn btn-abu btn-kecil' onclick=\"putuskanPermintaanHapusAkun("+Number(k.id)+",'ditolak',"+argJs(k.dari_email||"")+")\">Tolak Permintaan</button>"
      +"</div></div>").join("")
    +"<p style='font-size:13px;color:#5a7182;margin:10px 0 0'>Persetujuan di sini tidak menghapus akun otomatis. Periksa galang dana aktif, donasi, dan dana yang belum selesai; bila disetujui, lanjutkan dengan tombol Hapus Pengguna pada baris pengguna dan hubungi pengguna lewat WhatsApp/email.</p></div>";
}
async function putuskanPermintaanHapusAkun(id,status,email){
  if(!wajibJobdesk(["campaign"],status==="disetujui"?"menyetujui permintaan hapus akun":"menolak permintaan hapus akun")) return;
  if(!await konfirmasiSapa((status==="disetujui"?"Setujui":"Tolak")+" permintaan hapus akun "+email+"? Akun tidak terhapus otomatis oleh keputusan ini.",(status==="disetujui"?"Ya, Setujui":"Ya, Tolak"))) return;
  const {data,error}=await sb.from("kanal_admin").update({status:status,dibaca:true}).eq("id",id).eq("status","menunggu").select("id");
  if(error||!data||!data.length){ alert("Keputusan gagal disimpan atau permintaan sudah diputuskan admin lain. Muat ulang Pengguna Terdaftar."); return; }
  if(email) await ubahProfilAdmin(email,{permintaan_hapus_akun_status:status});
  alert(status==="disetujui"
    ?"Permintaan disetujui. Lanjutkan pemeriksaan akhir, lalu Hapus Pengguna bila semua kewajiban dana sudah beres dan hubungi pengguna."
    :"Permintaan ditolak. Hubungi pengguna lewat WhatsApp/email untuk menyampaikan alasannya.");
  await muatPengguna();
}
async function ubahJenisPengguna(email,jenis){
  if(!wajibJobdesk(["campaign"],"mengubah jenis pengguna")) return;
  if(!["pribadi","lembaga","komunitas","relawan individu"].includes(jenis)){ alert("Jenis pengguna tidak dikenal."); return; }
  const kuota=jenis==="pribadi"?1:999;
  const {data:terubah,error}=await ubahProfilAdmin(email,{jenis,kuota});
  if(!error&&!terubah.length) alert("Gagal. Muat ulang daftar pengguna lalu coba lagi.");
  if(error) alert("Gagal. Coba lagi, atau hubungi Founder bila masih gagal.");
  muatPengguna();
}
async function kunciProfil(email,terkunci){
  if(!wajibJobdesk(["campaign"],terkunci?"mengunci identitas pengguna":"membuka akses perbaikan identitas")) return;
  if(!await konfirmasiSapa((terkunci?"Kunci identitas ":"Buka akses perbaikan identitas ")+email+"?"+(terkunci?"":" Pengguna dapat mengubah nama, NIK, dan alamat di Profil Saya; sesudah disimpan lengkap, identitas terkunci lagi otomatis."),(terkunci?"Ya, Kunci":"Ya, Buka Akses"))) return;
  const {data,error}=await ubahProfilAdmin(email,{identitas_terkunci:!!terkunci,profil_terkunci:false,wilayah_terkunci:!!terkunci});
  if(error||!data||!data.length) alert("Gagal mengubah kunci identitas. Muat ulang daftar pengguna lalu coba lagi.");
  await muatPengguna();
}
async function naikkanRelawan(email){
  if(!wajibJobdesk(["campaign"],"menaikkan pengguna menjadi relawan")) return;
  if(!await konfirmasiSapa("Naikkan "+email+" menjadi relawan? Kuota campaign-nya menjadi bebas.","Ya, Naikkan")) return;
  const {data,error}=await ubahProfilAdmin(email,{jenis:"relawan individu",kuota:999});
  if(error||!data||!data.length) alert("Gagal. Muat ulang daftar pengguna lalu coba lagi, atau hubungi Founder bila masih gagal.");
  await muatPengguna();
}
let penggunaDiedit=null;
async function bolehKelolaPengguna(){
  if(!bolehTulis("campaign")) return false;
  const {data:sesi}=await sb.auth.getSession();
  if(!sesi.session) return false;
  const {data,error}=await peranRingkasSatu(sesi.session.user.email);
  if(error) return false;
  return !!data && data.tingkat<=2;
}
async function editPengguna(email){
  if(!await bolehKelolaPengguna()){ alert("Hanya Founder sampai Pengawas dengan jobdesk Campaign/Pusat yang dapat mengubah data pengguna."); return; }
  const u=semuaPengguna.find(x=>x.email===email);
  if(!u) return;
  penggunaDiedit=email;
  const el=document.getElementById("daftarPengguna");
  const kolom=(label,id,nilai)=>"<label style='display:grid;gap:3px;font-size:13px;font-weight:600'>"+esc(label)+"<input id='"+esc(id)+"' value='"+esc(nilai||"")+"' style='padding:8px 10px;border:1px solid #cfdde6;border-radius:8px'></label>";
  el.innerHTML="<div style='display:grid;gap:7px'>"
    +"<b>Ubah Data Pengguna</b>"
    +((u.jenis==="lembaga"||u.jenis==="komunitas")
      ? kolom("Nama lembaga/komunitas","epNamaLembaga",u.nama_lembaga||u.nama_tampil)
        +kolom("Nomor SK/Akta pendirian","epNomorSk",u.nomor_sk)
        +"<b style='margin-top:6px'>Penanggung jawab</b>"
        +kolom("Nama lengkap penanggung jawab","epNama",u.nama_penanggung_jawab||u.nama)
      : kolom("Nama lengkap","epNama",u.nama))
    +kolom("Nama tampil publik","epNamaTampil",u.nama_tampil)
    +kolom("Email","epEmail",u.email)
    +kolom("Nomor telepon / WhatsApp","epWa",u.whatsapp)
    +kolom("NIK","epNik",u.nik)
    +kolom("Alamat lengkap","epAlamat",u.alamat||u.alamat_lengkap)
    +kolom("Wilayah","epWilayah",u.wilayah)
    +kolom("Bio singkat","epBio",u.bio)
    +"<label style='display:grid;gap:3px;font-size:13px;font-weight:600'>Jenis pengaju<select id='epJenis' style='padding:8px 10px;border:1px solid #cfdde6;border-radius:8px'>"
    +["pribadi","lembaga","komunitas","relawan individu"].map(j=>"<option value='"+j+"'"+((u.jenis||"pribadi")===j?" selected":"")+">"+j+"</option>").join("")
    +"</select></label>"
    +"<label style='display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600'><input id='epMinatRelawan' type='checkbox'"+(u.minat_relawan?" checked":"")+"> Berminat menjadi relawan (calon relawan)</label>"
    +"<p id='epPesan' style='margin:0;font-size:14px'></p>"
    +"<div style='display:flex;gap:8px;flex-wrap:wrap'><button class='tombol' onclick='simpanPengguna()'>Simpan Perubahan</button>"
    +"<button class='tombol tombol-abu' onclick='muatPengguna()'>Batal</button></div></div>";
  window.scrollTo({top:0,behavior:"smooth"});
}
async function simpanPengguna(){
  if(!penggunaDiedit){ alert("Tidak ada pengguna yang sedang diubah."); return; }
  if(!await bolehKelolaPengguna()){ alert("Hanya Founder sampai Pengawas dengan jobdesk Campaign/Pusat yang dapat mengubah data pengguna."); return; }
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const pesanEl=document.getElementById("epPesan");
  const ambil=id=>document.getElementById(id).value.trim();
  const nama=ambil("epNama"), emailBaru=ambil("epEmail").toLowerCase();
  if(!nama||!emailBaru){ pesanEl.style.color="#8a5a12"; pesanEl.textContent="Belum bisa disimpan: nama lengkap dan email wajib diisi."; return; }
  const nik=ambil("epNik");
  if(nik&&!/^\d{16}$/.test(nik)){ pesanEl.style.color="#8a5a12"; pesanEl.textContent="Belum bisa disimpan: NIK harus 16 digit angka sesuai KTP."; return; }
  const jenis=document.getElementById("epJenis").value;
  const lembaga=jenis==="lembaga"||jenis==="komunitas";
  const isi={nama,nama_lembaga:lembaga?(ambil("epNamaLembaga")||null):null,nomor_sk:lembaga?(ambil("epNomorSk")||null):null,nama_penanggung_jawab:lembaga?nama:null,nama_tampil:lembaga?(ambil("epNamaLembaga")||null):(ambil("epNamaTampil")||null),whatsapp:ambil("epWa")||null,nik:nik||null,alamat:ambil("epAlamat")||null,alamat_lengkap:ambil("epAlamat")||null,wilayah:ambil("epWilayah")||null,bio:ambil("epBio")||null,minat_relawan:document.getElementById("epMinatRelawan").checked,jenis,kuota:jenis==="pribadi"?1:999};
  if(emailBaru!==penggunaDiedit) isi.email=emailBaru;
  let hasilUbah=await ubahProfilAdmin(penggunaDiedit,isi);
  let error=hasilUbah.error||(!hasilUbah.data.length?new Error("profil tidak ditemukan"):null);
  if(error&&!hasilUbah.error){
    const isi2={...isi}; delete isi2.alamat_lengkap;
    hasilUbah=await ubahProfilAdmin(penggunaDiedit,isi2);
    error=hasilUbah.error||(!hasilUbah.data.length?new Error("profil tidak ditemukan"):null);
  }
  if(error){ pesanEl.style.color="#9c1f1f"; pesanEl.textContent=error.code==="23505"||/nomor whatsapp sudah terdaftar/i.test(error.message||"")?"Belum bisa disimpan: nomor telepon/WhatsApp ini sudah terdaftar pada akun lain. Pakai nomor lain.":"Data pengguna gagal disimpan. Coba lagi, atau periksa apakah email baru sudah dipakai pengguna lain."; return; }
  penggunaDiedit=null;
  await muatPengguna();
}
async function hapusPengguna(email){
  if(!await bolehKelolaPengguna()){ alert("Hanya Founder sampai Pengawas dengan jobdesk Campaign/Pusat yang dapat menghapus pengguna."); return; }
  if(!await konfirmasiSapa("Hapus pengguna "+email+"? Data profilnya hilang dari Pengguna Terdaftar. Galang dana dan donasi yang sudah ada tidak ikut terhapus.","Ya, Hapus")) return;
  const {data:terhapus,error}=await hapusProfilAdmin(email);
  if(!error&&!terhapus.length) alert("Pengguna gagal dihapus. Muat ulang daftar pengguna lalu coba lagi.");
  if(error){ alert("Pengguna gagal dihapus. Coba lagi."); return; }
  await muatPengguna();
}
let saringanPenggunaAktif="semua";
const NAMA_SARINGAN_PENGGUNA={semua:"Semua Pengguna",donatur:"Donatur",calon:"Calon Donatur",pribadi:"Penggalang Dana Pribadi",lembaga:"Penggalang Dana Lembaga & Komunitas",relawan:"Relawan Individu","relawan-bergabung":"Calon Relawan",siap:"Siap Menggalang Dana","belum-lengkap":"Belum Lengkap Profil"};
function penggunaSiapMenggalang(u){
  const jenis=String(u.jenis||"").trim().toLowerCase();
  const lembaga=jenis==="lembaga"||jenis==="komunitas";
  return ["pribadi","lembaga","komunitas","relawan individu","relawan"].includes(jenis)
    &&(!lembaga||String(u.nama_lembaga||"").trim())
    &&String(u.nama||"").trim()
    &&/^\d{16}$/.test(String(u.nik||"").trim())
    &&String(u.alamat||u.alamat_lengkap||"").trim()
    &&String(u.whatsapp||"").trim();
}
function statusProfilPengguna(u){ return penggunaSiapMenggalang(u)?"Siap Menggalang Dana":"Belum Lengkap Profil"; }
function daftarPenggunaTersaring(f){
  let daftar=semuaPengguna;
  if(f==="donatur") daftar=daftar.filter(u=>u.pernahDonasi);
  if(f==="calon") daftar=daftar.filter(u=>!u.pernahDonasi&&!u.pernahGalang);
  if(f==="pribadi") daftar=daftar.filter(u=>(u.jenis||"")==="pribadi");
  if(f==="lembaga") daftar=daftar.filter(u=>u.jenis==="lembaga"||u.jenis==="komunitas");
  if(f==="relawan") daftar=daftar.filter(u=>(u.jenis||"").includes("relawan"));
  if(f==="siap") daftar=daftar.filter(u=>penggunaSiapMenggalang(u));
  if(f==="belum-lengkap") daftar=daftar.filter(u=>!penggunaSiapMenggalang(u));
  if(f==="relawan-bergabung") daftar=daftar.filter(u=>u.minat_relawan&&!(u.jenis||"").includes("relawan"));
  return daftar;
}
function selCsvPengguna(v,teksAngka){
  let isi=String(v??"");
  /* Nomor WhatsApp/NIK ditulis sebagai teks agar angka 0 di depan dan
     16 digit NIK tidak berubah saat dibuka di Excel. */
  if(teksAngka && /^[0-9+ -]+$/.test(isi) && isi.trim()) return '"=""'+isi.replace(/"/g,'""')+'"""';
  /* Cegah isi pengguna ditafsirkan Excel sebagai rumus. */
  if(/^[=+\-@\t\r]/.test(isi)) isi="'"+isi;
  return '"'+isi.replace(/"/g,'""')+'"';
}
function unduhCsvPengguna(daftar,namaBerkas){
  if(!punyaAksesDataPenuh()){ alert("Tidak bisa mengunduh data pengguna. Unduhan berisi WhatsApp, NIK, dan alamat lengkap, khusus Founder–Pengawas atau admin yang dicentang Akses Data Penuh oleh Founder–Pengawas."); return; }
  if(!daftar.length){ alert("Tidak ada pengguna pada saringan ini, jadi tidak ada yang diunduh."); return; }
  const kolom=[
    ["Nama",u=>u.nama],["Nama Tampil",u=>u.nama_tampil],["Email",u=>u.email],
    ["Status",u=>u.status],["Status Profil",u=>statusProfilPengguna(u)],["Jenis Pengaju",u=>u.jenis||"belum memilih"],["Minat Relawan",u=>u.minat_relawan?"Ya":"Tidak"],
    ["WhatsApp",u=>u.whatsapp,true],["NIK",u=>u.nik,true],
    ["Alamat Lengkap",u=>u.alamat||u.alamat_lengkap],["Wilayah",u=>u.wilayah],
    ["Nama Lembaga/Komunitas",u=>u.nama_lembaga],["Nomor SK/Akta",u=>u.nomor_sk],
    ["Nama Penanggung Jawab",u=>u.nama_penanggung_jawab],["Bio",u=>u.bio],
    ["Kuota Galang Dana",u=>u.kuota],["Identitas Terkunci",u=>(u.identitas_terkunci||u.profil_terkunci)?"Ya":"Tidak"],
    ["Pernah Berdonasi",u=>u.pernahDonasi?"Ya":"Tidak"],
    ["Pernah Menggalang Dana",u=>u.pernahGalang?"Ya":"Tidak"],
    ["Tanggal Terdaftar",u=>{ const t=u.dibuat||u.created_at; return t?new Date(t).toLocaleString("id-ID"):""; }]
  ];
  const isi="\ufeff"+[kolom.map(k=>selCsvPengguna(k[0])).join(";")]
    .concat(daftar.map(u=>kolom.map(k=>selCsvPengguna(k[1](u),k[2])).join(";"))).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([isi],{type:"text/csv;charset=utf-8"}));
  a.download=namaBerkas; a.click();
  URL.revokeObjectURL(a.href);
}
function unduhPenggunaTersaring(){
  const daftar=daftarPenggunaTersaring(saringanPenggunaAktif);
  const tanggal=new Date().toISOString().slice(0,10);
  unduhCsvPengguna(daftar,"pengguna-"+saringanPenggunaAktif+"-sapa-sesama-"+tanggal+".csv");
}
function unduhPenggunaSatu(email){
  const u=semuaPengguna.find(x=>x.email===email);
  if(!u){ alert("Pengguna tidak ditemukan. Muat ulang daftar pengguna lalu coba lagi."); return; }
  const tanggal=new Date().toISOString().slice(0,10);
  const nama=String(u.nama||u.email||"pengguna").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"pengguna";
  unduhCsvPengguna([u],"pengguna-"+nama+"-sapa-sesama-"+tanggal+".csv");
}
function saringPengguna(f){
  saringanPenggunaAktif=NAMA_SARINGAN_PENGGUNA[f]?f:"semua";
  const daftar=daftarPenggunaTersaring(saringanPenggunaAktif);
  const aksesPenuh=punyaAksesDataPenuh();
  const btn=document.getElementById("btnUnduhPengguna");
  const info=document.getElementById("infoUnduhPengguna");
  if(btn){
    btn.textContent="Unduh CSV "+NAMA_SARINGAN_PENGGUNA[saringanPenggunaAktif]+" ("+daftar.length+")";
    btn.disabled=!aksesPenuh||!daftar.length;
    btn.style.opacity=btn.disabled?"0.55":"";
    btn.title=aksesPenuh?"Unduh pengguna pada saringan ini sebagai CSV untuk Excel":"Khusus Founder–Pengawas atau admin yang dicentang Akses Data Penuh";
  }
  if(info) info.textContent=aksesPenuh
    ? "Menampilkan "+daftar.length+" pengguna. Unduhan mengikuti saringan yang sedang dipilih; tombol Unduh di tiap baris hanya mengunduh satu pengguna."
    : "Menampilkan "+daftar.length+" pengguna. WhatsApp, NIK, alamat lengkap, dan unduhan khusus Founder–Pengawas atau admin yang dicentang Akses Data Penuh.";
  const el=document.getElementById("daftarPengguna");
  const gayaTombol="padding:2px 10px;font-size:12px;border:1px solid #cfdde6;border-radius:99px;background:#fff;color:#0a5a84;cursor:pointer";
  el.innerHTML=daftar.length?daftar.map(u=>"<div style='padding:12px 0;border-bottom:1px solid #e3edf3'><b>"+esc(u.nama||"-")+"</b> · "+esc(u.email)+" <span style='background:#e8f2f7;color:#0a5a84;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700'>"+esc(u.status)+"</span> <span style='background:#eef7f1;color:#1faa6b;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700'>"+esc(u.jenis||"belum memilih jenis")+"</span> <span style='background:"+(penggunaSiapMenggalang(u)?"#e7f6ec;color:#146c2e":"#fff8e6;color:#8a6d1a")+";padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700'>"+statusProfilPengguna(u)+"</span><br><span style='color:#5a7184'>"
    +(aksesPenuh
      ? "WhatsApp: "+esc(u.whatsapp||"-")+" · NIK: "+esc(u.nik||"belum diisi")+"<br>Alamat: "+esc(u.alamat||u.alamat_lengkap||"belum diisi")
      : "WhatsApp, NIK, dan alamat lengkap khusus akses data penuh.")
    +"</span> <span style='display:inline-flex;gap:6px;vertical-align:middle;flex-wrap:wrap'>"
    +(aksesPenuh?"<button style='"+gayaTombol+"' onclick=\"unduhPenggunaSatu("+argJs(u.email)+")\">Unduh</button>":"")
    +"<button style='"+gayaTombol+"' onclick=\"editPengguna("+argJs(u.email)+")\">Ubah Data</button><button style='padding:2px 10px;font-size:12px;border:1px solid #f0c9c9;border-radius:99px;background:#fff;color:#9c1f1f;cursor:pointer' onclick=\"hapusPengguna("+argJs(u.email)+")\">Hapus Pengguna</button><button style='padding:2px 10px;font-size:12px;border:1px solid #f0d9a0;border-radius:99px;background:#fff8e6;color:#8a6d1a;cursor:pointer' onclick=\"kunciProfil("+argJs(u.email)+","+(!(u.identitas_terkunci||u.profil_terkunci))+")\">"+((u.identitas_terkunci||u.profil_terkunci)?"Buka Akses Perbaikan Identitas":"Kunci Identitas")+"</button>"+((u.identitas_terkunci||u.profil_terkunci)?" <span style='background:#fff8e6;color:#8a6d1a;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:700'>Identitas Terkunci</span>":"")+"</span></div>").join(""):"Tidak ada pengguna pada saringan ini.";
}
gambarEditorRincian();

function gambarDaftarGambarMedia(daftar){
  const wadah=document.getElementById("daftarGambarMedia"); if(!wadah) return;
  wadah.innerHTML="";
  (daftar.length?daftar:[""]).forEach(u=>tambahBarisGambarMedia(u));
}
function tambahBarisGambarMedia(nilai){
  const wadah=document.getElementById("daftarGambarMedia"); if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap";
  baris.innerHTML='<input class="tautan-gambar-media" type="url" placeholder="Alamat gambar (URL), atau unggah di sebelah kanan" style="flex:1;min-width:220px"><input class="file-gambar-media" type="file" accept="image/*" style="max-width:220px"><button class="btn" style="background:#fdecec;color:#b3261e;padding:10px 14px" title="Hapus gambar ini">Hapus</button>';
  baris.querySelector(".tautan-gambar-media").value=nilai||"";
  baris.querySelector("button").onclick=()=>{ if(wadah.children.length>1) baris.remove(); else baris.querySelector(".tautan-gambar-media").value=""; };
  wadah.appendChild(baris);
}
async function simpanGambarMedia(){
  if(!wajibJobdesk(["tampilan"],"menyimpan gambar media")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  try{
    const baris=Array.from(document.querySelectorAll("#daftarGambarMedia > div"));
    const daftar=[];
    for(const b of baris){
      const berkas=b.querySelector(".file-gambar-media");
      let url=b.querySelector(".tautan-gambar-media").value.trim();
      if(berkas.files[0]){
        const f=await mampatkanFoto(berkas.files[0]);
        const nama=Date.now()+"-"+f.name.replace(/[^a-zA-Z0-9.]+/g,"-");
        const {error}=await sb.storage.from("media").upload(nama,f,{upsert:true});
        if(error) throw new Error("Unggah gambar gagal: "+"terjadi kesalahan");
        url=sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
      }
      if(url&&!urlAman(url)) throw new Error("Alamat gambar harus diawali http://, https://, atau assets/: "+url);
      if(url) daftar.push(url);
    }
    const {error}=await simpanSettingsBerubah([{kunci:"media_informasi_gambar",nilai:daftar.join("\n")}]);
    pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":(daftar.length?"Gambar Media Informasi Beranda tersimpan ("+daftar.length+" gambar).":"Gambar dikosongkan, website memakai gambar Cara Berdonasi bawaan."),!error);
    muatPengaturan();
  }catch(e){ pesan("panelPesan",e.message,false); }
}

function gambarDaftarGambarKegiatan(daftar){
  const wadah=document.getElementById("daftarGambarKegiatan"); if(!wadah) return;
  wadah.innerHTML="";
  (daftar.length?daftar:[""]).forEach(u=>tambahBarisGambarKegiatan(u));
}
function tambahBarisGambarKegiatan(nilai){
  const wadah=document.getElementById("daftarGambarKegiatan"); if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap";
  baris.innerHTML='<input class="tautan-gambar-kegiatan" type="url" placeholder="Alamat foto (URL), atau unggah di sebelah kanan" style="flex:1;min-width:220px"><input class="file-gambar-kegiatan" type="file" accept="image/*" style="max-width:220px"><button class="btn" style="background:#fdecec;color:#b3261e;padding:10px 14px" title="Hapus foto ini">Hapus</button>';
  baris.querySelector(".tautan-gambar-kegiatan").value=nilai||"";
  baris.querySelector("button").onclick=()=>{ if(wadah.children.length>1) baris.remove(); else baris.querySelector(".tautan-gambar-kegiatan").value=""; };
  wadah.appendChild(baris);
}
async function simpanGambarKegiatan(){
  if(!wajibJobdesk(["tampilan"],"menyimpan foto kegiatan relawan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  try{
    const baris=Array.from(document.querySelectorAll("#daftarGambarKegiatan > div"));
    const daftar=[];
    for(const b of baris){
      const berkas=b.querySelector(".file-gambar-kegiatan");
      let url=b.querySelector(".tautan-gambar-kegiatan").value.trim();
      if(berkas.files[0]){
        const f=await mampatkanFoto(berkas.files[0]);
        const nama=Date.now()+"-"+f.name.replace(/[^a-zA-Z0-9.]+/g,"-");
        const {error}=await sb.storage.from("media").upload(nama,f,{upsert:true});
        if(error) throw new Error("Unggah foto gagal: "+"terjadi kesalahan");
        url=sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
      }
      if(url&&!urlAman(url)) throw new Error("Alamat gambar harus diawali http://, https://, atau assets/: "+url);
      if(url) daftar.push(url);
    }
    const bergerak=document.getElementById("sKegiatanBergerak").value;
    const {error}=await simpanSettingsBerubah([
      {kunci:"kegiatan_relawan_gambar",nilai:daftar.join("\n")},
      {kunci:"kegiatan_relawan_bergerak",nilai:bergerak}
    ]);
    pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":(daftar.length?"Foto Kegiatan Relawan tersimpan ("+daftar.length+" foto).":"Foto dikosongkan, bagian Kegiatan Relawan disembunyikan."),!error);
    muatPengaturan();
  }catch(e){ pesan("panelPesan",e.message,false); }
}

function gambarDaftarKabarRelawan(daftar){
  const wadah=document.getElementById("daftarKabarRelawan"); if(!wadah) return;
  wadah.innerHTML="";
  (daftar.length?daftar:[{}]).forEach(k=>tambahBarisKabarRelawan(k));
}
function tambahBarisKabarRelawan(k){
  const wadah=document.getElementById("daftarKabarRelawan"); if(!wadah) return;
  k=k||{};
  const baris=document.createElement("div");
  baris.style.cssText="border:1px solid #e0edf1;border-radius:12px;padding:14px;margin-top:12px";
  baris.innerHTML='<label>Judul kabar</label><input class="kr-judul" placeholder="mis. Kunjungan ke Rumah Penerima Manfaat">'
    +'<label>Tanggal</label><input class="kr-tanggal" placeholder="mis. 13 Des 2026">'
    +'<label>Isi kabar</label><textarea class="kr-isi" style="min-height:90px"></textarea>'
    +'<label>Foto (maksimal 1 MB, dimampatkan otomatis)</label>'
    +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="kr-foto-url" type="url" placeholder="Alamat foto (URL), atau unggah di sebelah kanan" style="flex:1;min-width:220px"><input class="kr-foto-file" type="file" accept="image/*" style="max-width:220px"></div>'
    +'<button class="btn" style="background:#fdecec;color:#b3261e;padding:10px 14px;margin-top:12px" title="Hapus kabar ini">Hapus Kabar</button>';
  baris.querySelector(".kr-judul").value=k.judul||"";
  baris.querySelector(".kr-tanggal").value=k.tanggal||"";
  baris.querySelector(".kr-isi").value=k.isi||"";
  baris.querySelector(".kr-foto-url").value=k.foto||"";
  baris.querySelector("button").onclick=()=>{ if(wadah.children.length>1) baris.remove();
    else baris.querySelectorAll("input,textarea").forEach(el=>el.value=""); };
  wadah.appendChild(baris);
}
async function simpanKabarRelawan(){
  if(!wajibJobdesk(["tampilan"],"menyimpan kabar relawan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  try{
    const baris=Array.from(document.querySelectorAll("#daftarKabarRelawan > div"));
    const daftar=[];
    for(const b of baris){
      const judul=b.querySelector(".kr-judul").value.trim();
      const tanggal=b.querySelector(".kr-tanggal").value.trim();
      const isi=b.querySelector(".kr-isi").value.trim();
      let foto=b.querySelector(".kr-foto-url").value.trim();
      const berkas=b.querySelector(".kr-foto-file");
      if(berkas.files[0]){
        const f=await mampatkanFoto(berkas.files[0]);
        if(f.size>1024*1024) throw new Error("Foto "+berkas.files[0].name+" masih lebih dari 1 MB sesudah dimampatkan. Perkecil dulu fotonya, lalu coba lagi.");
        const nama="kabar-relawan-"+Date.now()+"-"+f.name.replace(/[^a-zA-Z0-9.]+/g,"-");
        const {error}=await sb.storage.from("media").upload(nama,f,{upsert:true});
        if(error) throw new Error("Unggah foto gagal: "+"terjadi kesalahan");
        foto=sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
      }
      if(foto&&!urlAman(foto)) throw new Error("Alamat foto kabar relawan harus diawali http://, https://, atau assets/: "+foto);
      if(judul||isi||foto) daftar.push({judul,tanggal,isi,foto});
    }
    const bergerak=document.getElementById("sKabarBergerak").value;
    const {error}=await simpanSettingsBerubah([
      {kunci:"kabar_relawan",nilai:JSON.stringify(daftar)},
      {kunci:"kabar_relawan_bergerak",nilai:bergerak}
    ]);
    pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":(daftar.length?"Kabar Relawan tersimpan ("+daftar.length+" kabar).":"Kabar Relawan dikosongkan, bagian Kabar Relawan disembunyikan."),!error);
    muatPengaturan();
  }catch(e){ pesan("panelPesan",e.message,false); }
}
async function simpanTerimaKasih(){
  if(!wajibJobdesk(["tampilan"],"menyimpan ucapan terima kasih")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  try{
    const judul=document.getElementById("sTerimaKasihJudul").value.trim();
    const isi=document.getElementById("sTerimaKasihIsi").value.trim();
    const {error}=await simpanSettingsBerubah([
      {kunci:"terima_kasih_judul",nilai:judul},
      {kunci:"terima_kasih_isi",nilai:isi}
    ]);
    pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":"Ucapan terima kasih tersimpan.",!error);
    muatPengaturan();
  }catch(e){ pesan("panelPesan",e.message,false); }
}

let pilihanProgramSapaManual=[];
let campaignProgramSapaManual=[];
async function muatPilihanProgramSapaManual(nilai){
  pilihanProgramSapaManual=String(nilai||"").split(",").map(x=>x.trim()).filter(Boolean);
  const {data,error}=await sb.from("campaigns").select("id,judul,slug,penggalang,status").eq("penggalang","SAPA Sesama").eq("status","aktif").order("id");
  if(error){ pesan("panelPesan","Daftar campaign Program SAPA Sesama gagal dimuat.",false); return; }
  campaignProgramSapaManual=data||[];
  gambarPilihanProgramSapaManual();
}
function gambarPilihanProgramSapaManual(){
  const wadah=document.getElementById("daftarProgramSapaManual"); if(!wadah) return;
  const cari=(document.getElementById("cariProgramSapaManual")?.value||"").toLowerCase();
  const aman=esc;
  const daftar=campaignProgramSapaManual.filter(c=>!cari||(c.judul+" "+(c.slug||"")).toLowerCase().includes(cari));
  wadah.innerHTML=daftar.length?daftar.map(c=>'<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid #eef3f6;font-weight:400"><input type="checkbox" class="pilihan-program-sapa-manual" value="'+aman(c.slug||c.id)+'" '+(pilihanProgramSapaManual.includes(String(c.slug||c.id))?"checked":"")+' onchange="ubahPilihanProgramSapaManual(this)" style="margin-top:3px"><span><b>'+aman(c.judul)+'</b><br><small style="color:#5a7182">/'+aman(c.slug||c.id)+'</small></span></label>').join(""):"Tidak ada campaign yang cocok.";
  const jumlah=document.getElementById("jumlahProgramSapaManual");
  if(jumlah) jumlah.textContent=pilihanProgramSapaManual.length?pilihanProgramSapaManual.length+" campaign dipilih manual.":"Belum ada pilihan manual: beranda memakai otomatis semua campaign SAPA Sesama.";
}
function ubahPilihanProgramSapaManual(el){
  if(el.checked && !pilihanProgramSapaManual.includes(el.value)) pilihanProgramSapaManual.push(el.value);
  if(!el.checked) pilihanProgramSapaManual=pilihanProgramSapaManual.filter(x=>x!==el.value);
  gambarPilihanProgramSapaManual();
}
async function simpanProgramSapaManual(){
  if(!wajibJobdesk(["tampilan"],"menyimpan pilihan program SAPA Sesama")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const nilai=pilihanProgramSapaManual.join(",");
  const {error}=await simpanSettingsBerubah([{kunci:"program_sapa_manual",nilai}]);
  pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":(nilai?"Pilihan manual Program SAPA Sesama tersimpan ("+pilihanProgramSapaManual.length+" campaign).":"Pilihan manual kosong, beranda memakai otomatis semua campaign SAPA Sesama."),!error);
  muatPengaturan();
}
async function kosongkanProgramSapaManual(){
  pilihanProgramSapaManual=[];
  gambarPilihanProgramSapaManual();
  await simpanProgramSapaManual();
}

const BAGIAN_BERANDA=[
 {kunci:"prioritas",nama:"Program Prioritas"},
 {kunci:"sapa",nama:"Program SAPA Sesama"},
 {kunci:"unggulan",nama:"Program Unggulan"},
 {kunci:"panjang",nama:"Program Jangka Panjang"}
];
let aturBagianBeranda={urutan:["prioritas","sapa","unggulan","panjang"]};
let campaignBagianBeranda=[];
async function muatBagianBeranda(m){
  aturBagianBeranda={urutan:String(m.beranda_urutan||"prioritas,sapa,unggulan,panjang").split(",").map(x=>x.trim()).filter(x=>BAGIAN_BERANDA.some(b=>b.kunci===x))};
  BAGIAN_BERANDA.forEach(b=>{ if(!aturBagianBeranda.urutan.includes(b.kunci)) aturBagianBeranda.urutan.push(b.kunci);
    aturBagianBeranda[b.kunci]={mode:m["beranda_"+b.kunci+"_mode"]||"otomatis",manual:String(m["beranda_"+b.kunci+"_manual"]||(b.kunci==="sapa"?m.program_sapa_manual||"":"")).split(",").map(x=>x.trim()).filter(Boolean),cari:""};
  });
  const {data,error}=await sb.from("campaigns").select("id,judul,slug,penggalang,status").eq("status","aktif").order("id");
  if(error){ pesan("panelPesan","Daftar campaign untuk bagian beranda gagal dimuat.",false); return; }
  campaignBagianBeranda=data||[];
  gambarBagianBeranda();
}
function amanBagian(s){return esc(s);}
function gambarBagianBeranda(){
  const wadahUrutan=document.getElementById("urutanBagianBeranda");
  if(wadahUrutan) wadahUrutan.innerHTML=aturBagianBeranda.urutan.map((k,i)=>{
    const b=BAGIAN_BERANDA.find(x=>x.kunci===k);
    return '<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #eef3f6"><b style="flex:1">'+(i+1)+'. '+b.nama+'</b><button class="btn btn-kecil" onclick="geserUrutanBagianBeranda('+i+',-1)">Naik</button><button class="btn btn-kecil" onclick="geserUrutanBagianBeranda('+i+',1)">Turun</button></div>';
  }).join("");
  const wadah=document.getElementById("pengaturanBagianBeranda"); if(!wadah) return;
  wadah.innerHTML=BAGIAN_BERANDA.map(b=>{
    const atur=aturBagianBeranda[b.kunci];
    const sumber=b.kunci==="sapa"?campaignBagianBeranda.filter(c=>c.penggalang==="SAPA Sesama"):campaignBagianBeranda;
    const daftar=sumber.filter(c=>!atur.cari||(c.judul+" "+(c.slug||"")).toLowerCase().includes(atur.cari.toLowerCase()));
    const terpilih=atur.manual.map(k=>campaignBagianBeranda.find(c=>String(c.slug||c.id)===k)).filter(Boolean);
    return '<div style="border:1px solid #e0edf1;border-radius:12px;padding:14px;margin-top:16px">'
      +'<h4 style="margin-top:0">'+b.nama+'</h4>'
      +'<label>Mode tampil</label><select onchange="aturBagianBeranda.'+b.kunci+'.mode=this.value;gambarBagianBeranda()">'
      +[["otomatis","Otomatis"],["manual","Manual"],["nonaktif","Nonaktif"]].map(o=>'<option value="'+o[0]+'"'+(atur.mode===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select>'
      +(atur.mode==="manual"
        ? '<label>Cari campaign</label><input value="'+amanBagian(atur.cari)+'" placeholder="Ketik judul atau link campaign" oninput="aturBagianBeranda.'+b.kunci+'.cari=this.value;gambarBagianBeranda()">'
          +'<p style="font-size:13px;color:#5a7182">'+(terpilih.length?terpilih.length+" campaign dipilih manual. Urutan tampil sesuai urutan terpilih di bawah.":"Belum ada pilihan manual: tampil otomatis.")+'</p>'
          +(terpilih.length?'<div style="margin:10px 0">'+terpilih.map((c,i)=>'<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #eef3f6"><span style="flex:1"><b>'+(i+1)+'.</b> '+amanBagian(c.judul)+'</span><button class="btn btn-kecil" onclick="geserManualBagianBeranda(\''+b.kunci+'\','+i+',-1)">Naik</button><button class="btn btn-kecil" onclick="geserManualBagianBeranda(\''+b.kunci+'\','+i+',1)">Turun</button></div>').join("")+'</div>':"")
          +'<div style="max-height:280px;overflow:auto;border:1px solid #e0edf1;border-radius:12px;padding:10px">'
          +(daftar.length?daftar.map(c=>'<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid #eef3f6;font-weight:400"><input type="checkbox" value="'+amanBagian(c.slug||c.id)+'" '+(atur.manual.includes(String(c.slug||c.id))?"checked":"")+' onchange="ubahManualBagianBeranda(\''+b.kunci+'\',this)" style="margin-top:3px"><span><b>'+amanBagian(c.judul)+'</b><br><small style="color:#5a7182">/'+amanBagian(c.slug||c.id)+' · '+amanBagian(c.penggalang)+'</small></span></label>').join(""):"Tidak ada campaign yang cocok.")
          +'</div>'
        : '<p style="font-size:13px;color:#5a7182">'+(atur.mode==="nonaktif"?"Bagian ini tidak tampil di beranda.":"Bagian ini tampil otomatis sesuai aturan beranda.")+'</p>')
      +'</div>';
  }).join("");
}
function geserUrutanBagianBeranda(i,arah){
  const j=i+arah; if(j<0||j>=aturBagianBeranda.urutan.length) return;
  [aturBagianBeranda.urutan[i],aturBagianBeranda.urutan[j]]=[aturBagianBeranda.urutan[j],aturBagianBeranda.urutan[i]];
  gambarBagianBeranda();
}
function ubahManualBagianBeranda(kunci,el){
  const manual=aturBagianBeranda[kunci].manual;
  if(el.checked&&!manual.includes(el.value)) manual.push(el.value);
  if(!el.checked) aturBagianBeranda[kunci].manual=manual.filter(x=>x!==el.value);
  gambarBagianBeranda();
}
function geserManualBagianBeranda(kunci,i,arah){
  const manual=aturBagianBeranda[kunci].manual,j=i+arah;
  if(j<0||j>=manual.length) return;
  [manual[i],manual[j]]=[manual[j],manual[i]];
  gambarBagianBeranda();
}
async function simpanBagianBeranda(){
  if(!wajibJobdesk(["tampilan"],"menyimpan bagian beranda")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const baris=[{kunci:"beranda_urutan",nilai:aturBagianBeranda.urutan.join(",")}];
  BAGIAN_BERANDA.forEach(b=>{
    baris.push({kunci:"beranda_"+b.kunci+"_mode",nilai:aturBagianBeranda[b.kunci].mode});
    baris.push({kunci:"beranda_"+b.kunci+"_manual",nilai:aturBagianBeranda[b.kunci].manual.join(",")});
  });
  baris.push({kunci:"program_sapa_manual",nilai:aturBagianBeranda.sapa.manual.join(",")});
  const {error}=await simpanSettingsBerubah(baris);
  pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":"Pengaturan bagian beranda tersimpan.",!error);
  muatPengaturan();
}

/* ===== Program Kemanusiaan SAPA =====
   Satu kunci settings "program_kemanusiaan" (JSON per slug program).
   Isian kosong = bawaan website. Teks disimpan sebagai teks biasa. */
const FOTO_PROGRAM_ADMIN=n=>"https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/kegiatan-relawan-"+String(n).padStart(2,"0")+".jpg";
const PROGRAM_KEMANUSIAAN_BAWAAN={
"gerbang-pelosok":{judul:"#GERBANGPELOSOK",sub:"Bantu Warga Pelosok Melanjutkan Perjalanan Pengobatannya",
 ringkas:"Gerakan Bantu Warga Pelosok: mengiringi warga dhuafa melanjutkan perjalanan pengobatannya, dari kampung hingga rumah sakit rujukan.",
 logo:"/assets/logo-relawan-sapa.svg",logoAlt:"Logo Volunteer SAPA Foundation",foto:[2,3,4,6].map(FOTO_PROGRAM_ADMIN),
 isiTeks:"#SahabatSAPA, bagi sebagian warga dhuafa di pelosok, berobat bukan hanya soal sampai ke rumah sakit. Ada perjalanan puluhan bahkan ratusan kilometer, rujukan berjenjang dari rumah sakit daerah hingga rumah sakit rujukan nasional, kendaraan dan pendamping, serta kebutuhan hidup selama jauh dari rumah. Memiliki BPJS pun bukan berarti seluruh kebutuhan perjalanan pengobatan itu terpenuhi.\n\nDi titik inilah relawan SAPA hadir melalui Gerakan Bantu Warga Pelosok #GERBANGPELOSOK: mengiringi warga yang membutuhkan agar perjalanan menuju, menjalani, dan melanjutkan pengobatan tidak berhenti hanya karena mereka tidak mampu melanjutkannya seorang diri. Sebagian sudah kami dampingi sejak sebelum Yayasan SAPA berdiri formal, dan pendampingan itu berlanjut sampai hari ini.",
 kisah:[["wahyu","8 Tahun Perjuangan Wahyu","Didampingi relawan sejak sekitar 2018, dari rumah sakit daerah hingga RSUP Dr. Hasan Sadikin Bandung, melewati beberapa operasi hingga amputasi pada 2025. Ibunya yang sepuh berjualan sapu lidi dan bakul keliling."],["givar","Givar dan Kelainan Matanya","Mengalami masalah mata sejak lahir, dirujuk dari Tasikmalaya ke RS Cicendo Bandung. Satu matanya harus diangkat dan kini memakai mata prostetik yang perlu diganti seiring pertumbuhannya."],["putri","Putri Berobat Sejak Lahir","Ditinggal ayah sejak lahir dan diperjuangkan ibunya seorang diri. Jarak ke rumah sakit daerah saja sekitar 170 km, dan pengobatannya membutuhkan pendampingan berkelanjutan."]],
 bantuan:["Pendampingan perjalanan dan proses pengobatan, dari daerah hingga rujukan nasional","Dukungan transportasi menuju fasilitas kesehatan atau rumah sakit rujukan","Penempatan di Rumah Singgah SAPA selama pengobatan","Alat bantu kesehatan dan kebutuhan pendukung sesuai hasil asesmen relawan","Dukungan nutrisi atau kebutuhan khusus sesuai rekomendasi tenaga kesehatan","Menghubungkan pasien dan keluarga dengan relawan, donatur, fasilitas, atau mitra yang dapat membantu"],
 penutupTeks:"Wahyu, Givar, dan Putri hanyalah sebagian dari warga yang sedang berjuang. Donasi melalui program ini tidak hanya untuk satu orang, melainkan untuk warga rentan yang sedang dalam pendampingan kami, disalurkan sesuai kebutuhan, urgensi, dan ketersediaan dana, lalu dilaporkan terbuka.\n\nKarena mereka tidak meminta untuk dikasihani. Mereka hanya membutuhkan dukungan agar perjalanan mereka tidak berhenti di tengah jalan.",
 donasiSlug:"antar-jemput-pasien",donasiLabel:"Donasi Sekarang",waTeks:"Halo Admin SAPA, saya ingin bertanya tentang program #GERBANGPELOSOK.",waLabel:"Hubungi Admin SAPA",
 terkait:[["antar-jemput-pasien","Antar Jemput Pasien"],["biaya-pengobatan","Biaya Pengobatan untuk Sesama"],["rumah-singgah-pasien","Rumah Singgah Pasien"]]},
"rumah-singgah-sapa":{judul:"Rumah Singgah SAPA",sub:"Berteduh, Berjuang, Sehat Bersama",
 ringkas:"Tempat berteduh sementara bagi pasien dan keluarga yang berobat jauh dari rumah. Berteduh, Berjuang, Sehat Bersama.",
 logo:"/assets/logo-rumah-singgah.svg",logoAlt:"Logo Rumah Singgah SAPA",foto:[7,8,9,10].map(FOTO_PROGRAM_ADMIN),
 isiTeks:"Pasien dari pelosok yang dirujuk ke rumah sakit kota sering harus menunggu jadwal pemeriksaan atau tindakan berhari-hari, jauh dari rumah dan tanpa tempat menginap yang terjangkau. Keluarga pun ikut mendampingi dengan biaya yang tidak sedikit.\n\nRumah Singgah SAPA menjadi tempat berteduh sementara bagi pasien dan keluarganya selama menjalani pengobatan, agar mereka bisa beristirahat dengan layak, tetap dekat dengan rumah sakit, dan tidak putus di tengah jalan hanya karena tidak punya tempat tinggal sementara.",
 kisah:[],bantuan:["Tempat tinggal sementara bagi pasien dan keluarga pendamping","Dapur dan kebutuhan makan selama singgah","Pendampingan relawan selama proses pengobatan","Informasi dan bantuan administrasi rujukan","Koneksi ke program #GERBANGPELOSOK dan Layanan Ambulans SAPA bila dibutuhkan"],
 penutupTeks:"Donasi untuk Rumah Singgah SAPA membantu biaya sewa, operasional, dan kebutuhan harian pasien yang singgah. Penyalurannya dilaporkan terbuka di SAPA Sesama.",
 donasiSlug:"rumah-singgah-pasien",donasiLabel:"Donasi Sekarang",waTeks:"Halo Admin SAPA, saya ingin bertanya tentang Rumah Singgah SAPA.",waLabel:"Hubungi Admin SAPA",
 terkait:[["rumah-singgah-pasien","Rumah Singgah Pasien"],["antar-jemput-pasien","Antar Jemput Pasien"]]},
"layanan-ambulans-sapa":{judul:"Layanan Ambulans SAPA",sub:"Siaga 24 Jam untuk Sesama",
 ringkas:"Layanan ambulans 24 jam. Gratis bagi yang tidak mampu, kontribusi sukarela bagi yang mampu agar layanan tetap berjalan.",
 logo:"/assets/logo-ambulans-tamu.svg",logoAlt:"Logo Tasikmalaya Ambulance Medical Utama",foto:[11,12,13,14].map(FOTO_PROGRAM_ADMIN),
 isiTeks:"Dalam keadaan darurat, kecepatan sampai ke rumah sakit bisa menentukan segalanya. Layanan Ambulans SAPA bersama Tasikmalaya Ambulance Medical Utama siaga 24 jam untuk mengantar pasien dari rumah atau kampung menuju fasilitas kesehatan dan rumah sakit rujukan.\n\nLayanan ini gratis bagi yang tidak mampu. Bagi yang mampu, kontribusi sukarela sangat membantu agar bahan bakar, perawatan, dan kesiagaan ambulans tetap berjalan untuk warga berikutnya yang membutuhkan.",
 kisah:[],bantuan:["Antar jemput pasien darurat menuju fasilitas kesehatan","Pengantaran pasien rujukan antar rumah sakit","Pendampingan relawan selama perjalanan","Prioritas bagi warga dhuafa dan pelosok yang tidak mampu"],
 penutupTeks:"Butuh ambulans sekarang? Hubungi Admin SAPA melalui WhatsApp. Ingin ikut menjaga layanan ini tetap siaga? Titipkan donasi melalui galang dana terkait di bawah ini.",
 donasiSlug:"ambulans",donasiLabel:"Donasi Sekarang",waTeks:"Halo Admin SAPA, saya membutuhkan Layanan Ambulans SAPA.",waLabel:"Panggil Ambulans via WhatsApp",
 terkait:[["ambulans","Ambulans Siaga untuk Sesama"],["perawatan-ambulans","Perawatan Ambulans"],["antar-jemput-pasien","Antar Jemput Pasien"]]},
"santunan-sapa":{judul:"Santunan SAPA",sub:"Berbagi untuk Yatim, Lansia, dan Keluarga Rentan",
 ringkas:"Santunan untuk anak yatim, lansia, dan keluarga rentan, disalurkan langsung oleh relawan dan dilaporkan terbuka.",
 logo:"",logoAlt:"",foto:[5,15,16,17].map(FOTO_PROGRAM_ADMIN),
 isiTeks:"Di sekitar kita ada anak yatim yang kehilangan sandaran, lansia yang hidup sendiri di usia senja, dan keluarga rentan yang berjuang memenuhi kebutuhan sehari-hari. Santunan SAPA menyalurkan bantuan langsung kepada mereka melalui relawan, dari pintu ke pintu.\n\nSetiap santunan disesuaikan dengan kebutuhan penerima, baik berupa uang santunan, paket sembako, maupun kebutuhan khusus lainnya, dan penyalurannya dilaporkan terbuka agar donatur tahu ke mana kebaikannya sampai.",
 kisah:[],bantuan:["Santunan anak yatim dan yatim piatu","Paket sembako dan santunan lansia dhuafa","Bantuan kebutuhan mendesak keluarga rentan","Penyaluran langsung oleh relawan dengan dokumentasi dan laporan terbuka"],
 penutupTeks:"Satu santunan dari kita bisa menjadi alasan mereka tersenyum hari ini. Bila berkenan, titipkan donasi terbaikmu melalui galang dana terkait di bawah ini.",
 donasiSlug:"santunan-yatim",donasiLabel:"Donasi Sekarang",waTeks:"Halo Admin SAPA, saya ingin bertanya tentang Santunan SAPA.",waLabel:"Hubungi Admin SAPA",
 terkait:[["santunan-yatim","Santunan Yatim Piatu"],["sembakolansia","Paket Sembako untuk Lansia Dhuafa"],["santunan-lebaran","Santunan Lebaran"]]}
};
function gambarProgramKemanusiaan(nilai){
  const wadah=document.getElementById("daftarProgramKemanusiaan"); if(!wadah) return;
  let tersimpan={}; try{ tersimpan=JSON.parse(nilai||"{}")||{}; }catch(e){}
  wadah.innerHTML=Object.entries(PROGRAM_KEMANUSIAAN_BAWAAN).map(([slug,bawaan])=>{
    const p={...bawaan,...(tersimpan[slug]||{})};
    const kolom=(label,kelas,nilaiKolom,petunjuk)=>'<label>'+label+'</label><input class="'+kelas+'" value="'+esc(nilaiKolom||"")+'" placeholder="'+esc(petunjuk||"")+'">';
    const area=(label,kelas,nilaiKolom,tinggi,petunjuk)=>'<label>'+label+'</label><textarea class="'+kelas+'" style="min-height:'+(tinggi||80)+'px" placeholder="'+esc(petunjuk||"")+'">'+esc(nilaiKolom||"")+'</textarea>';
    return '<div class="program-kemanusiaan-admin" data-slug="'+esc(slug)+'" style="border:1px solid #e0edf1;border-radius:12px;padding:16px;margin-top:16px">'
      +'<h4 style="margin-top:0">'+esc(bawaan.judul)+' <small style="color:#5a7182;font-weight:400">/'+esc(slug)+'</small></h4>'
      +kolom("Judul program","pk-judul",p.judul)
      +kolom("Subjudul","pk-sub",p.sub)
      +area("Teks kartu di Tentang Kami","pk-ringkas",p.ringkas,64)
      +area("Isi program — pisahkan antarparagraf dengan baris kosong","pk-isi",p.isiTeks,150)
      +area("Bentuk bantuan — satu poin per baris","pk-bantuan",(p.bantuan||[]).join("\n"),110)
      +area("Penutup / ajakan — pisahkan antarparagraf dengan baris kosong","pk-penutup",p.penutupTeks,100)
      +area("Kisah terkait — format: link-galangan | Judul | Ringkasan (satu per baris, boleh kosong)","pk-kisah",(p.kisah||[]).map(k=>k.join(" | ")).join("\n"),80,"wahyu | 8 Tahun Perjuangan Wahyu | Ringkasan kisah")
      +area("Foto kegiatan — alamat URL, satu per baris (foto pertama tampil di kartu)","pk-foto",(p.foto||[]).join("\n"),90,"https://…")
      +'<label>Tambah foto kegiatan — unggah berkas (boleh beberapa)</label><input class="pk-foto-file" type="file" accept="image/*" multiple>'
      +kolom("Logo — alamat URL (kosongkan bila tanpa logo)","pk-logo",p.logo,"/assets/logo-… atau https://…")
      +'<label>atau unggah logo</label><input class="pk-logo-file" type="file" accept="image/*">'
      +kolom("Keterangan logo","pk-logo-alt",p.logoAlt)
      +'<div class="grid2"><div>'+kolom("Link galang dana tombol donasi","pk-donasi-slug",p.donasiSlug,"antar-jemput-pasien")+'</div>'
      +'<div>'+kolom("Tulisan tombol donasi","pk-donasi-label",p.donasiLabel,"Donasi Sekarang")+'</div></div>'
      +area("Galang dana terkait — format: link-galangan | Nama tampil (satu per baris)","pk-terkait",(p.terkait||[]).map(t=>t.join(" | ")).join("\n"),80,"antar-jemput-pasien | Antar Jemput Pasien")
      +kolom("Tulisan tombol WhatsApp","pk-wa-label",p.waLabel,"Hubungi Admin SAPA")
      +area("Pesan WhatsApp terisi otomatis","pk-wa-teks",p.waTeks,56)
      +'</div>';
  }).join("");
}
async function unggahGambarProgramKemanusiaan(berkas,awalan){
  const f=await mampatkanFoto(berkas);
  if(f.size>1024*1024) throw new Error("Foto "+berkas.name+" masih lebih dari 1 MB sesudah dimampatkan. Perkecil dulu fotonya, lalu coba lagi.");
  const nama=awalan+"-"+Date.now()+"-"+f.name.replace(/[^a-zA-Z0-9.]+/g,"-");
  const {error}=await sb.storage.from("media").upload(nama,f,{upsert:true});
  if(error) throw new Error("Unggah gambar gagal. Coba lagi.");
  return sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
}
async function simpanProgramKemanusiaan(){
  if(!wajibJobdesk(["tampilan"],"menyimpan program kemanusiaan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const slugOk=v=>/^[a-z0-9][a-z0-9-]{0,80}$/.test(v);
  try{
    const hasil={};
    for(const kotak of document.querySelectorAll(".program-kemanusiaan-admin")){
      const slug=kotak.dataset.slug;
      const ambil=kelas=>kotak.querySelector("."+kelas).value.trim();
      const judul=ambil("pk-judul");
      if(!judul) throw new Error("Judul program "+slug+" wajib diisi.");
      const foto=ambil("pk-foto").split(/\n+/).map(x=>x.trim()).filter(Boolean);
      for(const berkas of kotak.querySelector(".pk-foto-file").files)
        foto.push(await unggahGambarProgramKemanusiaan(berkas,"program-"+slug));
      const fotoTidakValid=foto.find(u=>!urlAman(u));
      if(fotoTidakValid) throw new Error("Alamat foto "+slug+" harus diawali http://, https://, atau assets/: "+fotoTidakValid);
      let logo=ambil("pk-logo");
      const berkasLogo=kotak.querySelector(".pk-logo-file").files[0];
      if(berkasLogo) logo=await unggahGambarProgramKemanusiaan(berkasLogo,"logo-"+slug);
      if(logo&&!urlAman(logo)) throw new Error("Alamat logo "+slug+" harus diawali http://, https://, atau assets/: "+logo);
      const donasiSlug=ambil("pk-donasi-slug");
      if(!slugOk(donasiSlug)) throw new Error("Link galang dana tombol donasi "+slug+" harus huruf kecil, angka, dan tanda hubung, contoh antar-jemput-pasien.");
      const bacaBaris=(kelas,jumlah,nama)=>{
        const baris=ambil(kelas).split(/\n+/).map(x=>x.trim()).filter(Boolean)
          .map(x=>x.split("|").map(y=>y.trim()));
        const salah=baris.find(b=>b.length<jumlah||!slugOk(b[0])||!b[1]);
        if(salah) throw new Error(nama+" "+slug+" formatnya belum benar: "+salah.join(" | "));
        return baris.map(b=>b.slice(0,jumlah));
      };
      hasil[slug]={
        judul,sub:ambil("pk-sub"),ringkas:ambil("pk-ringkas"),
        isiTeks:ambil("pk-isi"),penutupTeks:ambil("pk-penutup"),
        bantuan:ambil("pk-bantuan").split(/\n+/).map(x=>x.trim()).filter(Boolean),
        kisah:bacaBaris("pk-kisah",3,"Kisah terkait"),
        foto,logo,logoAlt:ambil("pk-logo-alt"),
        donasiSlug,donasiLabel:ambil("pk-donasi-label")||"Donasi Sekarang",
        terkait:bacaBaris("pk-terkait",2,"Galang dana terkait"),
        waLabel:ambil("pk-wa-label")||"Hubungi Admin SAPA",waTeks:ambil("pk-wa-teks")
      };
    }
    const {error}=await simpanSettingsBerubah([{kunci:"program_kemanusiaan",nilai:JSON.stringify(hasil)}]);
    pesan("panelPesan",error?"Gagal disimpan. Coba lagi.":"Program Kemanusiaan SAPA tersimpan dan tampil di website.",!error);
    if(!error) await muatPengaturan();
  }catch(e){ pesan("panelPesan",e.message,false); }
}
