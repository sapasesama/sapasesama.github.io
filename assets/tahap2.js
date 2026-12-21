/* ===== Keamanan data publik =====
   Data dari database (judul, nama donatur, pesan, laporan, kabar) tampil
   lewat innerHTML di script utama, jadi dibersihkan di sini sebelum masuk:
   - teksAman: buang < > " ` \ agar tidak bisa menyuntik tag/atribut.
     Karakter & dan ' dipertahankan (kategori "Anak & Yatim" dan
     "Al-Qur'an & Kitab" tetap tampil & cocok dengan pohon kategori
     di textContent/judul tab); entitas HTML tidak pernah menjadi tag.
   - escTeks: escape penuh, untuk HTML yang dibangun di file ini sendiri.
   - urlAman: hanya http(s) atau path relatif tanpa spasi/kutip/kurung,
     menolak javascript:, data:, dan sejenisnya. */
function teksAman(s){ return String(s==null?"":s).replace(/[<>"`\\]/g,""); }
function escTeks(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function urlAman(u){
  const s=String(u==null?"":u).trim();
  if(!s||/[\s<>"'`\\()]/.test(s)) return "";
  if(/^https?:\/\//i.test(s)) return s;
  if(/^[a-z][a-z0-9+.-]*:/i.test(s)) return ""; // skema lain ditolak
  if(s.startsWith("//")) return ""; // protocol-relative ditolak
  if(s.startsWith("assets/")) return "/"+s;
  return s; // path relatif lain
}
function daftarUrlAman(daftar){ return (Array.isArray(daftar)?daftar:[]).map(urlAman).filter(Boolean); }
function rincianAman(rincian){
  if(!Array.isArray(rincian)) return [];
  return rincian.filter(r=>Array.isArray(r)).map(r=>[
    teksAman(r[0]), Number(r[1])||0,
    Array.isArray(r[2]) ? r[2].filter(x=>Array.isArray(x)).map(x=>{
      const harga=x[2]==null?(Number(x[1])||0):Math.max(0,Number(x[2])||0);
      const banyak=x[3]==null?1:Math.max(0,Number(x[3])||0);
      return [teksAman(x[0]),Math.round(harga*banyak),harga,banyak];
    }) : []
  ]);
}

function pasangPixelIklan(daftar){
  const m={}; (daftar||[]).forEach(r=>m[r.kunci]=r.nilai);
  if(m.pixel_meta&&!/^[\w-]+$/.test(String(m.pixel_meta))) delete m.pixel_meta;
  if(m.tag_google&&!/^[\w-]+$/.test(String(m.tag_google))) delete m.tag_google;
  if(m.pixel_meta&&!window.fbq){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init',m.pixel_meta); fbq('track','PageView');
  }
  if(m.tag_google&&!window.gtag){
    const sc=document.createElement('script'); sc.async=true;
    sc.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(m.tag_google);
    document.head.appendChild(sc);
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);};
    gtag('js',new Date()); gtag('config',m.tag_google);
  }
}
/* ============================================================
   SAPA Sesama — Integrasi Tahap 2 (Supabase)
   Dimuat SETELAH script utama situs. Bila database belum aktif
   atau gagal dijangkau, situs tetap memakai data bawaan (Tahap 1).
   ============================================================ */
const SUPABASE_URL = "https://ltnzgftbhkhnxokbqyem.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kJN92pUB20UKvT4pCFbInQ_YTm4YRKC";
const SNAP_AKTIF = true; // diaktifkan setelah Edge Functions + Server Key siap

(async function integrasiTahap2(){
  if (SUPABASE_ANON_KEY.startsWith("ISI_")) return; // belum dikonfigurasi
  try {
    const sb = klienPublik();
    const batasWaktu=(janji,ms=8000)=>Promise.race([Promise.resolve(janji),new Promise(r=>setTimeout(()=>r({data:null,error:new Error("timeout")}),ms))]);
    try{
      const {data:videoSetelan}=await batasWaktu(sb.from("settings").select("kunci,nilai").in("kunci",["video_daftar","video_url","video_sumber","video_file","video_poster"]),3000);
      const videoMap={}; (videoSetelan||[]).forEach(x=>videoMap[x.kunci]=x.nilai);
      pasangVideo(videoMap);
    }catch(e){}
    /* Kolom publik eksplisit: JANGAN select("*") — tabel campaigns juga
       memuat data pribadi (email/NIK/KK/alamat penggalang & penerima,
       nomor BPJS, telepon) yang tidak boleh terkirim ke pengunjung. */
    const KOLOM_CAMPAIGN="id,judul,kategori,subkategori,penggalang,target,terkumpul,donatur,sisa_hari,tanggal_berakhir,prioritas,foto,slug,galeri,cerita,rincian,terverifikasi,tingkat_verifikasi,status,dicairkan,iklan_terpakai,admin_bank_terpotong,kunci_yayasan,kunci_platform,jenis_pengaju,jenis_campaign,nama_penerima,diagnosis,diagnosa,ajakan_singkat,usia_penerima,wilayah_tampil,dibuat_pada,pixel_meta,tag_google";
    const KOLOM_CAMPAIGN_VIEW=KOLOM_CAMPAIGN+",nama_tampil_penggalang,foto_penggalang";
    const KOLOM_CAMPAIGN_INTI="id,judul,kategori,penggalang,target,terkumpul,sisa_hari,tanggal_berakhir,foto,slug,cerita,status";
    const ambilCampaign=async()=>{
      let terbaik=null;
      for(let percobaan=0;percobaan<2;percobaan++){
        const hasil=await batasWaktu(bacaViewPublik("campaign_publik",KOLOM_CAMPAIGN_VIEW,()=>
          sb.from("campaigns").select(KOLOM_CAMPAIGN).in("status",["aktif","selesai"]).order("id")),8000);
        if(hasil.data&&hasil.data.length&&(!terbaik||hasil.data.length>terbaik.data.length)) terbaik=hasil;
        /* View/session dapat mengembalikan sebagian kecil saja; jangan
           terima hasil <= data bawaan sebelum membandingkan REST publik. */
        if(terbaik&&terbaik.data.length>6) return terbaik;
        for(const kolom of [KOLOM_CAMPAIGN,KOLOM_CAMPAIGN_INTI]){
          try{
            const resp=await fetch(SUPABASE_URL+"/rest/v1/campaigns?select="+encodeURIComponent(kolom)+"&status=in.(aktif,selesai)&order=id",{cache:"no-store",headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY}});
            if(resp.ok){
              const data=await resp.json();
              if(data&&data.length&&(!terbaik||data.length>terbaik.data.length)) terbaik={data,error:null};
              if(terbaik&&terbaik.data.length>6) return terbaik;
            }
          }catch(e){}
        }
        if(percobaan===0) await new Promise(r=>setTimeout(r,600));
      }
      if(terbaik) return terbaik;
      throw new Error("campaign gagal dimuat");
    };
    const [cmp, bnr, lap, setelan, don, rel] = await Promise.all([
      ambilCampaign(),
      batasWaktu(sb.from("banners").select("campaign_id,foto,urutan,campaigns(foto)").eq("aktif",true).order("urutan")),
      batasWaktu(sb.from("reports").select("id,judul,kategori,tanggal,foto,campaign_id,ringkasan").order("id",{ascending:false})),
      batasWaktu(sb.from("settings").select("kunci,nilai")).then(r=>{ try{ pasangPixelIklan(r.data||[]); }catch(e){} return r; }),
      batasWaktu((async()=>{
        const view=await sb.from("donasi_publik").select("id,campaign_id,nama_tampil,jumlah,pesan").order("id",{ascending:false}).limit(300);
        if(!view.error) return view;
        const pesan=String(view.error.message||"");
        if(view.error.code==="42P01"||view.error.code==="PGRST205"||/donasi_publik.*(schema cache|does not exist|not found|could not find)/i.test(pesan))
          return sb.from("donations").select("id,campaign_id,nama_tampil,jumlah,pesan").eq("status","sukses").order("id",{ascending:false}).limit(300);
        return view;
      })()),
      batasWaktu((async()=>{
        const view=await sb.from("profil_publik").select("jenis").ilike("jenis","%relawan%");
        if(!view.error) return view;
        const pesan=String(view.error.message||"");
        if(view.error.code==="42P01"||view.error.code==="PGRST205"||/profil_publik.*(schema cache|does not exist|not found|could not find)/i.test(pesan))
          return sb.from("profil_penggalang").select("jenis").ilike("jenis","%relawan%");
        return view;
      })()),
    ]);
    // Banner dari database dipasang lebih dulu agar tetap bergerak
    // walaupun bagian lain gagal.
    try{ if (bnr.data && bnr.data.length) pasangBannerDB(bnr.data); }catch(e){}
    if (cmp.error || !cmp.data || !cmp.data.length) throw new Error("campaign publik kosong/gagal");

    const donaturPer = {};
    (don.data||[]).forEach(d=>{
      (donaturPer[d.campaign_id] = donaturPer[d.campaign_id] || []);
      if (donaturPer[d.campaign_id].length < 10)
        donaturPer[d.campaign_id].push([teksAman(d.nama_tampil)||"Hamba Allah", Number(d.jumlah)||0, teksAman(d.pesan||""), d.id]);
    });

    /* Profil penggalang dicocokkan lewat nama tampil publik, bukan email:
       email pengaju tidak lagi diambil/dikirim ke pengunjung. Bila nama
       penggalang tidak sama persis dengan nama_tampil profil, tampilannya
       kembali ke nama penggalang + foto baku (perilaku cadangan lama). */
    const namaPenggalang=[...new Set(cmp.data.map(c=>c.penggalang).filter(Boolean))];
    const profilPerNama={};
    if(namaPenggalang.length){
      try{
        const hasilProfil=await bacaViewPublik("profil_publik","nama_tampil,foto_profil",()=>
          sb.from("profil_penggalang").select("nama_tampil,foto_profil").in("nama_tampil",namaPenggalang));
        const profilPenggalang=(hasilProfil.data||[]).filter(p=>namaPenggalang.includes(p.nama_tampil));
        (profilPenggalang||[]).forEach(p=>{ profilPerNama[p.nama_tampil]=p; });
      }catch(e){}
    }
    CAMPAIGNS.length = 0;
    const hariIni=new Date(); hariIni.setHours(0,0,0,0);
    cmp.data.forEach(c=>{
      let sisaHari=c.sisa_hari, status=c.status;
      if(c.tanggal_berakhir){
        sisaHari=Math.round((new Date(c.tanggal_berakhir+"T00:00:00")-hariIni)/86400000);
        if(status==="aktif" && sisaHari<0){ status="selesai"; sisaHari=0; }
      }
      CAMPAIGNS.push({
      id: Number(c.id), judul: teksAman(c.judul), kategori: teksAman(c.kategori), penggalang: teksAman(c.penggalang),
      target: Number(c.target)||0, terkumpul: Number(c.terkumpul)||0, sisaHari: c.tanggal_berakhir?sisaHari:null, tanpaBatas: !c.tanggal_berakhir, tanggalBerakhir: c.tanggal_berakhir||"",
      darurat: c.prioritas || [8,9,10,11,12,13].includes(c.id), warna: "linear-gradient(120deg,#0a5a84,#0aa6bd)",
      foto: urlAman(c.foto), slug: teksAman(c.slug||"").replace(/['\s]+/g,"-"), galeri: daftarUrlAman(c.galeri), cerita: c.cerita || "",
      donatur: donaturPer[c.id] || [], rincian: rincianAman(c.rincian), emailPengaju: null,
      namaTampilPenggalang: teksAman(c.nama_tampil_penggalang || (profilPerNama[c.penggalang]||{}).nama_tampil || ""),
      fotoPenggalang: urlAman(c.foto_penggalang || (profilPerNama[c.penggalang]||{}).foto_profil || ""),
      jumlahDonatur: Number(c.donatur)||0, pixelMeta: c.pixel_meta||"", tagGoogle: c.tag_google||"", terverifikasi: !!c.terverifikasi, tingkatVerifikasi: c.tingkat_verifikasi || (c.terverifikasi?"optimasi":"belum"), statusCampaign: status, dicairkan: Number(c.dicairkan)||0, iklanTerpakai: Number(c.iklan_terpakai)||0, adminBankTerpotong: Number(c.admin_bank_terpotong)||0, kunciYayasan: c.kunci_yayasan, kunciPlatform: c.kunci_platform,
      jenisPengaju: teksAman(c.jenis_pengaju||""), jenisCampaign: teksAman(c.jenis_campaign||""), namaPenerima: teksAman(c.nama_penerima||""), diagnosis: teksAman(c.diagnosis || c.diagnosa || ""), ajakanSingkat: teksAman(c.ajakan_singkat||""), subkategori: teksAman(c.subkategori||""), usiaPenerima: teksAman(c.usia_penerima||""), wilayahTampil: teksAman(c.wilayah_tampil||""), dibuatPada: c.dibuat_pada || "",
    });});

    window.__campaignPublikDimuat=true;
    window.__campaignPublikGagal=false;
    try{ renderKategori(); }catch(e){}
    try{ renderCampaign(); }catch(e){}
    try{ renderDaftar(); }catch(e){}

    if (lap.data && lap.data.length) {
      LAPORAN.length = 0;
      lap.data.forEach(r=>LAPORAN.push({
        judul: teksAman(r.judul), kategori: teksAman(r.kategori), tanggal: teksAman(r.tanggal),
        foto: String(r.foto||"").split("\n").map(urlAman).filter(Boolean).join("\n"),
        campaign: Number(r.campaign_id)||0, ringkas: escTeks(r.ringkasan || ""),
      }));
    }

    try{ if(typeof selesaikanRuteAwal==="function") selesaikanRuteAwal(true); }catch(e){}
    /* Real-time: donasi sukses baru memperbarui angka TANPA membuka ulang
       halaman detail — pengguna yang sedang mengisi formulir donasi/akun
       tidak ditarik keluar, tab & posisi gulir tidak direset. Render
       katalog hanya bila halaman katalog/beranda yang sedang tampil. */
    let timerSegarkanKatalog=null;
    try{ sb.channel("donasi-live")
      .on("postgres_changes", { event:"UPDATE", schema:"public", table:"donations", filter:"status=eq.sukses" }, async (payload)=>{
        const d = payload.new;
        const c = CAMPAIGNS.find(x=>x.id===Number(d.campaign_id));
        if (!c) return;
        const hasilSegar=await bacaViewPublik("campaign_publik","id,terkumpul",()=>
          sb.from("campaigns").select("id,terkumpul").eq("id",d.campaign_id));
        const segar=(hasilSegar.data||[]).find(x=>x.id===d.campaign_id);
        if (segar) c.terkumpul = Number(segar.terkumpul)||c.terkumpul;
        c.donatur = c.donatur || [];
        const donaturBaru=[teksAman(d.nama_tampil)||"Hamba Allah", Number(d.jumlah)||0, teksAman(d.pesan||""), d.id];
        if (!c.donatur.some(x=>x[3]===d.id)) c.donatur.unshift(donaturBaru);
        const halamanAktif=(document.querySelector(".halaman.tampil")||{}).id||"";
        if (halamanAktif==="hal-detail" && typeof campaignAktif!=="undefined" && campaignAktif && campaignAktif.id===c.id){
          const persen=c.target?Math.min(100,Math.round(c.terkumpul/c.target*100)):0;
          const atur=(id,nilai)=>{ const el=document.getElementById(id); if(el) el.textContent=nilai; };
          atur("dTerkumpul",rp(c.terkumpul)); atur("dPersen",persen+"%");
          const bar=document.getElementById("dBar"); if(bar) bar.style.width=persen+"%";
          const jalur=document.getElementById("jalurDoa");
          if(jalur && !jalur.querySelector('[data-donasi="'+d.id+'"]')){
            const kartu=document.createElement("div"); kartu.className="kartu-doa"; kartu.dataset.donasi=d.id;
            const atas=document.createElement("div"); atas.className="doa-atas";
            const avatar=document.createElement("div"); avatar.className="avatar";
            avatar.textContent=(donaturBaru[0].trim()[0]||"H").toUpperCase();
            const ket=document.createElement("div");
            const nama=document.createElement("b"); nama.textContent=donaturBaru[0];
            const jumlah=document.createElement("span");
            jumlah.style.cssText="color:var(--abu);font-size:13px";
            jumlah.textContent="berdonasi "+rp(donaturBaru[1]);
            ket.append(nama,document.createElement("br"),jumlah);
            atas.append(avatar,ket); kartu.appendChild(atas);
            if(donaturBaru[2]){ const p=document.createElement("p"); p.textContent="\u201c"+donaturBaru[2]+"\u201d"; kartu.appendChild(p); }
            jalur.prepend(kartu);
          }
          return;
        }
        if (["hal-beranda","hal-daftar","hal-mendesak","hal-unggulan","hal-panjang"].includes(halamanAktif)){
          clearTimeout(timerSegarkanKatalog);
          timerSegarkanKatalog=setTimeout(()=>{ renderCampaign(); renderDaftar(); },600);
        }
        // Halaman lain (formulir donasi, akun, galang dana): data di
        // memori sudah segar, tampilan tidak disentuh sama sekali.
      })
      .subscribe(); }catch(e){}
    // Setelan dibaca sebelum render pertama agar slider/katalog cukup
    // dirender sekali (sebelumnya renderSlider diulang 2x sesudahnya).
    const setMap = {}; (setelan.data||[]).forEach(s=>setMap[s.kunci]=s.nilai);
    window.berandaAtur={urutan:String(setMap.beranda_urutan||"prioritas,sapa,unggulan,panjang").split(",").map(x=>x.trim()).filter(Boolean)};
    ["prioritas","sapa","unggulan","panjang"].forEach(k=>{
      window.berandaAtur[k]={mode:setMap["beranda_"+k+"_mode"]||"otomatis",manual:String(setMap["beranda_"+k+"_manual"]||(k==="sapa"?setMap.program_sapa_manual||"":"")).split(",").map(x=>x.trim()).filter(Boolean)};
    });
    if(setMap.unggulan_batas!==undefined&&setMap.unggulan_batas!=="")
      window.batasUnggulan=Number(setMap.unggulan_batas)||0;
    try{ renderKategori(); }catch(e){}
    try{ renderCampaign(); }catch(e){}
    try{ renderDaftar(); }catch(e){}
    try{ renderSlider(); }catch(e){}
    try{ renderLaporan(); }catch(e){}
    try{ renderProgram(); }catch(e){}
    const pc=new URLSearchParams(location.search).get("galang dana");
    if(pc) bukaCampaign(Number(pc));

    // Statistik nyata: hilangkan label "(contoh)" & pakai dana tersalurkan dari database
    const elTersalur = document.getElementById("stat-tersalurkan");
    if (elTersalur && setMap.dana_tersalurkan !== undefined)
      elTersalur.textContent = rp(Number(setMap.dana_tersalurkan||0));
    // Koreksi manual statistik: kosong = otomatis
    const koreksi=(id,kunci,format)=>{ const el=document.getElementById(id);
      if(el&&setMap[kunci]) el.textContent=format(setMap[kunci]); };
    koreksi("stat-terkumpul","stat_terkumpul_manual",v=>rp(Number(v||0)));
    koreksi("stat-galang dana","stat_campaign_manual",v=>v);
    koreksi("stat-donatur","stat_donatur_manual",v=>v+"+");
    // Otomatis dari data SAPA Sesama; isian manual admin mengoreksinya bila diisi
    const terbantuOtomatis = CAMPAIGNS.filter(c=>(c.dicairkan||0)>0).length;
    const programOtomatis = CAMPAIGNS.length;
    ["stat-terbantu","stat-terbantu-relawan"].forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.textContent = setMap.stat_terbantu ? setMap.stat_terbantu : terbantuOtomatis;
    });
    ["stat-program","stat-program-relawan"].forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.textContent = setMap.stat_program ? setMap.stat_program : programOtomatis;
    });
    ["stat-relawan","stat-relawan-laporan"].forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.textContent=(rel&&rel.data?rel.data.length:0);
    });
    const pasang=(id,nilai)=>{ const el=document.getElementById(id); const u=urlAman(nilai); if(el&&/^https:\/\//i.test(u)) el.href=u; };
    if(setMap.motto){ const el=document.getElementById("mottoSitus"); if(el) el.textContent=setMap.motto; }
    pasang("sosialFacebook",setMap.sosial_facebook);
    pasang("sosialInstagram",setMap.sosial_instagram);
    pasang("sosialTiktok",setMap.sosial_tiktok);
    pasang("sosialYoutube",setMap.sosial_youtube);
    if(setMap.kontak_whatsapp){ const el=document.getElementById("kontakWhatsapp");
      if(el){ const nomor=setMap.kontak_whatsapp.replace(/[^0-9]/g,"").replace(/^0/,"62");
        el.href="https://wa.me/"+nomor; el.textContent=setMap.kontak_whatsapp; } }
    if(setMap.kontak_email&&/^[^\s<>"']+@[^\s<>"']+$/.test(setMap.kontak_email)){ const el=document.getElementById("kontakEmail");
      if(el){ el.href="mailto:"+setMap.kontak_email; el.textContent=setMap.kontak_email; } }
    const teks=(id,nilai)=>{ const el=document.getElementById(id); if(el&&nilai) el.textContent=nilai; };
    const daftar=(id,nilai)=>{ const el=document.getElementById(id);
      if(el&&nilai) el.innerHTML=nilai.split("\n").filter(Boolean).map(x=>"<li>"+escTeks(x)+"</li>").join(""); };
    teks("tentangSejarah",setMap.tentang_sejarah);
    teks("tentangVisi",setMap.tentang_visi);
    daftar("tentangMisi",setMap.tentang_misi);
    daftar("tentangLegalitas",setMap.tentang_legalitas);
    teks("alamatYayasan",setMap.alamat_yayasan);
    if(setMap.slogan_yayasan) teks("sloganYayasan","\u201c"+setMap.slogan_yayasan+"\u201d");
    if(urlAman(setMap.logo_url)) document.querySelectorAll(".logoSitus").forEach(el=>el.src=urlAman(setMap.logo_url));
    if(setMap.pengumuman_aktif==="ya"&&setMap.pengumuman){
      const el=document.getElementById("pengumumanSitus");
      if(el){ el.textContent=setMap.pengumuman; el.classList.remove("sembunyi"); } }
    [["seksi-video","tampil_video"],["seksi-cara","tampil_cara"],["seksi-laporan","tampil_laporan"],["seksi-profil","tampil_profil"]]
      .forEach(([id,kunci])=>{ if(setMap[kunci]==="tidak"){ const el=document.getElementById(id); if(el) el.style.display="none"; } });
    if (window.sesuaikanStat) sesuaikanStat();
    document.querySelectorAll(".stat small").forEach(sm=>{
      sm.textContent = sm.textContent.replace(" (contoh)", "");
    });

    if(setMap.kegiatan_relawan_gambar){
      const daftarKegiatan=setMap.kegiatan_relawan_gambar.split(/\n+/).map(x=>urlAman(x)).filter(Boolean);
      if(daftarKegiatan.length) pasangKegiatanRelawan(daftarKegiatan,setMap.kegiatan_relawan_bergerak!=="tidak");
    }
    pasangKabarRelawan(setMap);
    pasangTerimaKasih(setMap);
    if(setMap.program_kemanusiaan&&typeof terapkanPengaturanProgramKemanusiaan==="function") terapkanPengaturanProgramKemanusiaan(setMap.program_kemanusiaan);
    try{ pasangVideo(setMap); }catch(e){}
    if(setMap.media_informasi_gambar){
      const daftarMedia=setMap.media_informasi_gambar.split(/\n+/).map(x=>urlAman(x)).filter(Boolean);
      if(daftarMedia.length) pasangMediaInformasi(daftarMedia);
    }
    if(setMap.unggulan_segera_gambar){
      const daftar=setMap.unggulan_segera_gambar.split(/\n+/).map(x=>urlAman(x)).filter(Boolean);
      if(daftar.length){
        window.gambarUnggulanSegera=daftar;
        const g=document.getElementById("gambarUnggulanSegera");
        if(g){ g.loading="lazy"; g.decoding="async"; g.src=daftar[0]; }
      }
    }

    window.__sb = sb;
  } catch(e) {
    if(!window.__campaignPublikDimuat){
      window.__campaignPublikGagal=true;
      try{ renderCampaign(); }catch(err){}
      try{ renderDaftar(); }catch(err){}
      try{ renderSlider(); }catch(err){}
      try{ renderLaporan(); }catch(err){}
      try{ if(typeof selesaikanRuteAwal==="function") selesaikanRuteAwal(true); }catch(err){}
    }
  }
})();

function pasangBannerDB(daftar){
  const wadah = document.getElementById("bannerUtama");
  const titik = document.getElementById("bannerTitik");
  if (!wadah || !titik) return;
  wadah.querySelectorAll(".banner-slide").forEach(el=>el.remove());
  titik.innerHTML = "";
  const daftarValid=(daftar||[]).filter(b=>urlAman(b.campaigns?.foto||b.foto));
  if(!daftarValid.length) return;
  daftarValid.forEach((b,i)=>{
    const d = document.createElement("div");
    d.className = "banner-slide" + (i===0 ? " aktif" : "");
    const gambar=document.createElement("img");
    gambar.src=urlAman(b.campaigns?.foto||b.foto);
    gambar.alt="Banner galang dana SAPA Sesama";
    gambar.decoding="async";
    if(i>0) gambar.loading="lazy";
    gambar.onerror=()=>{ d.remove(); };
    d.appendChild(gambar);
    if (b.campaign_id) d.onclick = ()=>bukaCampaign(Number(b.campaign_id));
    wadah.insertBefore(d, titik);
    const t = document.createElement("button");
    if (i===0) t.classList.add("aktif");
    t.setAttribute("aria-label","Banner "+(i+1));
    t.onclick = e=>{ e.stopPropagation(); keBannerDB(i); };
    titik.appendChild(t);
  });
  daftar=daftarValid;
  titik.classList.toggle("sembunyi", daftar.length < 2);
  let bi = 0, slides = wadah.querySelectorAll(".banner-slide");
  let timer = null;
  const mulai = ()=>{ if (daftar.length > 1 && !timer) timer = setInterval(()=>window.keBannerDB(bi+1), 3000); };
  const berhenti = ()=>{ if (timer){ clearInterval(timer); timer = null; } };
  window.keBannerDB = i=>{
    slides[bi].classList.remove("aktif"); titik.children[bi].classList.remove("aktif");
    bi = (i + daftar.length) % daftar.length;
    slides[bi].classList.add("aktif"); titik.children[bi].classList.add("aktif");
  };
  if (daftar.length > 1) {
    wadah.style.touchAction = "pan-y";
    let x0 = null, terseret = false;
    wadah.addEventListener("pointerdown", e=>{ x0 = e.clientX; terseret = false; berhenti(); });
    wadah.addEventListener("pointermove", e=>{ if (x0 !== null && Math.abs(e.clientX - x0) > 10) terseret = true; });
    const lepas = e=>{
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) window.keBannerDB(bi + (dx < 0 ? 1 : -1));
      mulai();
    };
    wadah.addEventListener("pointerup", lepas);
    wadah.addEventListener("pointercancel", ()=>{ x0 = null; mulai(); });
    wadah.addEventListener("click", e=>{ if (terseret){ e.stopPropagation(); e.preventDefault(); terseret = false; } }, true);
    mulai();
  }
}

/* ===== Donasi Snap per-galang dana (diaktifkan pada langkah pembayaran) =====
   Menggantikan kirimDonasi bawaan HANYA bila SNAP_AKTIF = true.
   Butuh: Edge Functions midtrans-create & midtrans-notify terpasang,
   secret MIDTRANS_SERVER_KEY terisi, dan Snap.js dimuat di index.html. */
if (SNAP_AKTIF) {
  window.kirimDonasi = async function(){
    const namaEl = document.getElementById("dNama");
    const jumlahEl = document.getElementById("dNominal");
    const sembunyiEl = document.getElementById("dSembunyi");
    const jumlah = Number(jumlahEl?.value || 0);
    if (!campaignAktif || jumlah < 1000) { alert("Isi nominal donasi minimal Rp1.000 terlebih dahulu."); return; }
    try {
      const r = await fetch(SUPABASE_URL + "/functions/v1/midtrans-create", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({
          campaign_id: campaignAktif.id, jumlah,
          nama: sembunyiEl?.checked ? (document.getElementById("dNamaSamaran")?.value || "Hamba Allah") : (namaEl?.value || ""),
          sembunyikan_nama: false,
          pesan: document.getElementById("dPesan")?.value || "",
          email: await (async()=>{ try{ const {data}=await klienPublik().auth.getSession(); return data.session?data.session.user.email:null; }catch(e){ return null; } })(),
        }),
      });
      const hasil = await r.json();
      if (!hasil.token) throw new Error(hasil.error || "Gagal membuat transaksi");
      const idDonasi = campaignAktif.id;
      window.snap.pay(hasil.token, {
        onSuccess: ()=>{
          alert("Terima kasih! Donasi Anda berhasil.");
          setTimeout(()=>location.reload(), 2500);
        },
        onPending: ()=>{ alert("Pembayaran menunggu penyelesaian. Selesaikan sesuai petunjuk Midtrans ya."); },
        onError:   ()=>{ alert("Pembayaran gagal. Silakan coba lagi."); },
      });
    } catch(e) { alert("Maaf, donasi belum bisa diproses: " + e.message); }
  };
}

function pasangVideo(setMap){
  const panel = document.getElementById("panelVideo");
  if (!panel) return;
  const tombol = '<button class="tombol-putar" aria-label="Putar video"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>';
  const daftar = String(setMap.video_daftar || setMap.video_url || "").split(/\n+/).map(x=>urlAman(x)).filter(Boolean);
  const ids = daftar.map(u=>{ const m=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/); return m?m[1]:null; }).filter(Boolean);
  if (setMap.video_sumber === "file" && urlAman(setMap.video_file)) {
    panel.innerHTML = tombol;
    if(urlAman(setMap.video_poster)){
      const poster=document.createElement("img");
      poster.className="sampul-video"; poster.loading="lazy"; poster.decoding="async";
      poster.alt="Sampul video SAPA Sesama"; poster.src=urlAman(setMap.video_poster);
      panel.prepend(poster);
    }
    panel.querySelector(".tombol-putar").onclick = () => {
      const video=document.createElement("video");
      video.controls=true; video.autoplay=true; video.playsInline=true;
      video.src=urlAman(setMap.video_file);
      panel.replaceChildren(video);
    };
    return;
  }
  if (!ids.length) return;
  panel.style.overflow="hidden";
  panel.innerHTML = '<div id="jalurVideo" style="display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none">'
    + ids.map(id=>'<div style="position:relative;min-width:100%;height:100%;scroll-snap-align:start">'
      + '<img class="sampul-video" loading="lazy" decoding="async" src="https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg\'" alt="Sampul video SAPA Sesama">'
      + '<button class="tombol-putar" data-video="'+id+'" aria-label="Putar video"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button></div>').join("")
    + '</div>';
  panel.querySelectorAll(".tombol-putar").forEach(b=>b.onclick=()=>{
    panel.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/'+b.dataset.video+'?autoplay=1&rel=0" title="Video SAPA Sesama" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  });
  const jalur=document.getElementById("jalurVideo");
  if (jalur && ids.length>1){
    let ditahan=false;
    jalur.addEventListener("pointerdown",()=>ditahan=true);
    ["pointerup","pointercancel","pointerleave"].forEach(ev=>jalur.addEventListener(ev,()=>setTimeout(()=>ditahan=false,3000)));
    setInterval(()=>{
      if(ditahan || !document.getElementById("jalurVideo")) return;
      if(jalur.scrollLeft+jalur.clientWidth>=jalur.scrollWidth-10) jalur.scrollTo({left:0,behavior:"smooth"});
      else jalur.scrollBy({left:jalur.clientWidth,behavior:"smooth"});
    },4000);
  }
}

async function muatTahapPencairan(campaignId){
  const el=document.getElementById("rincianTahap"); if(!el) return;
  const hasilPencairan=await bacaViewPublik("pencairan_publik","id,campaign_id,nominal,keperluan,pos,rincian_pos,tanggal_cair,dibuat,admin_bank_transfer",()=>
    klienPublik().from("pencairan").select("id,campaign_id,nominal,keperluan,pos,rincian_pos,tanggal_cair,dibuat,admin_bank_transfer").eq("campaign_id",campaignId).eq("status","disetujui").order("id"));
  const data=(hasilPencairan.data||[]).filter(x=>x.campaign_id===campaignId), error=hasilPencairan.error;
  if(error||!data||!data.length){ el.innerHTML='<p style="color:var(--abu);font-size:13.5px;margin:8px 0 0">Belum ada realisasi pencairan. Setiap tahap pencairan akan tampil di sini.</p>'; return; }
  const c=campaignAktif;
  const bersih=Math.max(0,c.terkumpul-(c.iklanTerpakai||0)-(c.adminBankTerpotong||0));
  const terkunci=c.statusCampaign==="selesai";
  const yayasan=(terkunci&&c.kunciYayasan!=null)?c.kunciYayasan:Math.round(bersih*0.10);
  const platform=(terkunci&&c.kunciPlatform!=null)?c.kunciPlatform:Math.round(bersih*0.05);
  let sisa=bersih-yayasan-platform;
  const rencana=rincianCampaign(c).filter(r=>!["Operasional Yayasan SAPA (maks 10%)","Operasional Yayasan SAPA Tasikmalaya (maks 10%)","Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)","Estimasi Biaya Optimasi/Iklan"].includes(r[0]));
  const tebakPos=p=>{ if(p.pos) return p.pos; const k=(p.keperluan||"").toLowerCase();
    if(k.includes("transportasi")||k.includes("akomodasi")) return "Operasional Pengobatan";
    if(k.includes("kaki palsu")||k.includes("penunjang")) return "Kebutuhan Penunjang Pengobatan";
    if(k.includes("pendamping")) return "Operasional Lembaga/Relawan Pendamping";
    if(k.includes("subsidi")) return "Subsidi Silang Program";
    return "Biaya Rumah Sakit"; };
  const blok=data.map((p,i)=>{
    const cair={}, subCair={};
    (Array.isArray(p.rincian_pos)&&p.rincian_pos.length?p.rincian_pos:[[tebakPos(p),p.nominal]]).forEach(r=>{
      cair[r[0]]=(cair[r[0]]||0)+(Number(r[1])||0);
      if(Array.isArray(r[2])&&r[2].length) subCair[r[0]]=(subCair[r[0]]||[]).concat(r[2]);
    });
    const sisaAwal=sisa;
    sisa-=(Number(p.nominal)||0)+(Number(p.admin_bank_transfer)||0);
    const barisPos=rencana.map(r=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-top:1px solid #e6f0f4;font-size:13.5px">
      <span>${escTeks(r[0])}${(subCair[r[0]]||[]).map((x,j)=>`<br><small style="color:#3c4f5e;padding-left:14px">${String.fromCharCode(97+j)}. ${escTeks(x[0])} — ${rp(Number(x[1])||0)}</small>`).join("")}</span>
      <b style="white-space:nowrap">${rp(cair[r[0]]||0)}</b></div>`).join("");
    return `<div class="blok-tahap" style="display:${i===data.length-1?"block":"none"}">
      <h4 style="color:var(--biru-gelap);margin:12px 0 2px;font-size:15px">Realisasi Tahap ${i+1}</h4>
      <div style="color:var(--abu);font-size:12.5px;margin-bottom:4px">${escTeks(p.keperluan)} · ${(()=>{ const t=new Date(p.tanggal_cair?p.tanggal_cair+"T00:00:00":p.dibuat); return isNaN(t)?"":t.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}); })()}</div>
      <div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;font-size:13.5px"><span>Sisa dana bersih${i===0?" (dari Total Capaian Program)":" tahap "+i}</span><b style="white-space:nowrap">${rp(Math.max(0,sisaAwal))}</b></div>
      ${barisPos}
      <div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-top:1px solid #e6f0f4;font-size:13.5px"><span>Biaya Admin Bank untuk Transfer</span><b style="white-space:nowrap">${rp(Number(p.admin_bank_transfer)||0)}</b></div>
      <div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0 2px;font-size:14px"><b>Sisa dana bersih tahap ${i+1}</b><b style="color:var(--biru-gelap);white-space:nowrap">${rp(Math.max(0,sisa))}</b></div>
    </div>`;}).join("");
  el.innerHTML=blok+(data.length>1?`<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
    ${data.map((_,i)=>`<button onclick="geserTahap(${i})" class="tombol-tahap" style="padding:7px 14px;border-radius:999px;border:1px solid #cfdde6;background:${i===data.length-1?"var(--biru-gelap)":"#fff"};color:${i===data.length-1?"#fff":"var(--biru-gelap)"};font-weight:700;cursor:pointer">Tahap ${i+1}</button>`).join("")}
  </div>`:"");
}
function geserTahap(i){
  document.querySelectorAll(".blok-tahap").forEach((b,j)=>b.style.display=j===i?"block":"none");
  document.querySelectorAll(".tombol-tahap").forEach((b,j)=>{ b.style.background=j===i?"var(--biru-gelap)":"#fff"; b.style.color=j===i?"#fff":"var(--biru-gelap)"; });
}

function renderCerita(teks){
  let t=String(teks||"");
  // Cerita lama tersimpan dalam beberapa format: teks biasa, markdown
  // ([[foto:url]], [teks](url), ![alt](url)), dan HTML dari editor
  // (<p>, <div>, <img>, <a>). Semuanya dinormalkan dulu ke teks+markdown,
  // baru di-escape dan dirender, supaya tidak ada kode mentah yang tampil.
  if(/&lt;(div|p|img|br|a|b|strong|span|h3|blockquote|li)[\s&gt;]/.test(t)){
    t=t.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");
  }
  t=t.replace(/<span\b[^>]*data-jeda-paragraf[^>]*>\s*<\/span>/gi,"\n\n");
  t=t.replace(/\[\[foto:\s*\]\]/g,""); /* penanda foto kosong tidak tampil */
  t=t.replace(/!\[[^\]]*\]\((https?:[^)\s]+)\)/g,"\n\n[[foto:$1]]\n\n");
  t=t.replace(/<img[^>]*\ssrc=["']([^"']+)["'][^>]*>/gi,"\n\n[[foto:$1]]\n\n");
  t=t.replace(/<a[^>]*\shref=["'](https?:[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,function(m,url,isi){
    const label=isi.replace(/<[^>]+>/g,"").trim()||url;
    return "["+label+"]("+url+")";
  });
  /* Span ukuran dari editor penggalang menjadi penanda teks baku;
     hanya data-ukuran dikenal / font-size persis daftar baku. */
  const petaPx={"13":"kecil","14":"kecil","15":"normal","16":"normal","18":"besar","20":"besar","22":"judul","24":"judul"};
  let sebelumUkuran;
  do{
    sebelumUkuran=t;
    t=t.replace(/<span\b[^>]*?(?:data-ukuran=["'](kecil|normal|besar|judul)["']|style=["'][^"']*font-size\s*:\s*(13|14|15|16|18|20|22|24)px[^"']*["'])[^>]*>((?:(?!<\/?span\b)[\s\S])*?)<\/span>/gi,
      function(m,dariData,px,isi){ return "[[ukuran:"+(dariData||petaPx[px])+"]]"+isi+"[[/ukuran]]"; });
  }while(t!==sebelumUkuran);
  t=t.replace(/<(b|strong)>([\s\S]*?)<\/\1>/gi,"**$2**")
     .replace(/<(i|em)>([\s\S]*?)<\/\1>/gi,"*$2*")
     .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi,"\n\n## $1\n\n")
     .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi,"\n\n> $1\n\n")
     .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi,"\n- $1")
     .replace(/<br\s*\/?>/gi,"\n")
     .replace(/<\/(p|div|ul|ol)>/gi,"\n\n")
     .replace(/<[^>]+>/g,"");
  t=t.replace(/&nbsp;/g," ").replace(/&amp;/g,"&");
  // URL foto telanjang sebaris menjadi gambar; URL lain menjadi tautan.
  // Tautan/foto markdown yang sudah jadi dilindungi dulu agar URL di
  // dalamnya tidak diubah lagi.
  const terlindung=[];
  t=t.replace(/\[\[foto:[^\]]+\]\]|\[[^\]]+\]\(https?:[^)]+\)/g,function(m){
    terlindung.push(m); return "\u0001"+(terlindung.length-1)+"\u0002";
  });
  t=t.replace(/^\s*(https?:\/\/\S+\.(?:jpg|jpeg|png|webp|gif)(?:\?\S*)?)\s*$/gim,"\n\n[[foto:$1]]\n\n");
  t=t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,function(m,awal,url){
    return awal+"["+url+"]("+url+")";
  });
  t=t.replace(/\u0001(\d+)\u0002/g,function(m,i){ return terlindung[Number(i)]; });
  t=t.replace(/\n{3,}/g,"\n\n").trim();
  // Escape penuh (termasuk kutip) sebelum markdown menjadi HTML, dan URL
  // foto/tautan divalidasi agar tidak bisa keluar dari atribut src/href.
  const hasil=t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")
    .replace(/\[\[foto:((?:https?:\/\/|assets\/)[^\]]+)\]\]/g,function(m,urlMentah){
      const url=urlAman(urlMentah.replace(/&amp;/g,"&"));
      if(!url) return "";
      const src=escTeks(url);
      if(url.includes("/sampul-ilustrasi/"))
        return '<figure style="margin:8px auto"><img src="'+src+'" alt="Ilustrasi program" loading="lazy" decoding="async" style="max-width:100%;border-radius:12px;display:block"><figcaption style="color:var(--abu);font-size:13px;margin-top:6px">Ilustrasi program SAPA Sesama, bukan foto dokumentasi penerima.</figcaption></figure>';
      return '<img src="'+src+'" alt="Dokumentasi galang dana" loading="lazy" decoding="async" style="max-width:100%;border-radius:12px;margin:8px auto;display:block">';
    })
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,function(m,label,urlMentah){
      const url=urlAman(urlMentah.replace(/&amp;/g,"&"));
      if(!url) return label;
      return '<a href="'+escTeks(url)+'" target="_blank" rel="noopener" style="color:var(--biru-gelap);font-weight:700;text-decoration:underline">'+label+'</a>';
    })
    .replace(/^## (.+)$/gm,'<span style="display:block;font-size:17px;font-weight:800;color:var(--biru-gelap);margin:8px 0">$1</span>')
    .replace(/^&gt; (.+)$/gm,'<span style="display:block;border-left:4px solid #0aa6bd;background:#f4f8fb;padding:10px 14px;margin:8px 0;font-style:italic">$1</span>')
    .replace(/^- (.+)$/gm,'<span style="display:block;padding-left:18px;text-indent:-12px">• $1</span>')
    .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>');
  /* Penanda ukuran dirender hanya dengan gaya tetap daftar baku;
     penanda tutup berlebih dibuang, yang belum tertutup ditutup. */
  const gaya={kecil:"font-size:14px;line-height:1.55",normal:"font-size:16px;line-height:1.65",
    besar:"font-size:20px;line-height:1.55",
    judul:"display:block;font-size:24px;line-height:1.35;font-weight:800;color:var(--biru-gelap);margin:8px 0"};
  let keluar="",terakhir=0; const tumpukan=[];
  const pola=/\[\[ukuran:(kecil|normal|besar|judul)\]\]|\[\[\/ukuran\]\]/g;
  let cocok;
  while((cocok=pola.exec(hasil))){
    keluar+=hasil.slice(terakhir,cocok.index);
    if(cocok[1]){ tumpukan.push(cocok[1]); keluar+='<span style="'+gaya[cocok[1]]+'">'; }
    else if(tumpukan.length){ tumpukan.pop(); keluar+="</span>"; }
    terakhir=pola.lastIndex;
  }
  keluar+=hasil.slice(terakhir);
  while(tumpukan.length){ tumpukan.pop(); keluar+="</span>"; }
  const jeda='<span data-jeda-paragraf style="display:block;height:8px"></span>';
  keluar=keluar.replace(/\n\n/g,jeda)
    .replace(new RegExp(jeda.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=<img|<figure|<span style=\"display:block)","g"),"")
    .replace(/(<\/figure>|<img[^>]*>)\s*<span data-jeda-paragraf[^>]*><\/span>/g,"$1")
    .replace(/(<span style="display:block[^"]*">(?:(?!<span\b)[\s\S])*?<\/span>)<span data-jeda-paragraf[^>]*><\/span>/g,"$1");
  return keluar;
}

function pasangKegiatanRelawan(daftar,bergerak){
  daftar=daftarUrlAman(daftar);
  if(!daftar.length) return;
  const seksi=document.getElementById("seksiKegiatanRelawanHalaman");
  if(seksi) seksi.classList.remove("sembunyi");
  pasangSlideRelawan(document.getElementById("kegiatanRelawanHalaman"),daftar,0,bergerak,"Kegiatan relawan SAPA Sesama");
  const geserKanan=daftar.length>1?Math.ceil(daftar.length/2):0;
  pasangSlideRelawan(document.getElementById("kotakKegiatanRelawanKiri"),daftar,0,bergerak,"Kunjungan dan pendampingan relawan SAPA Sesama");
  pasangSlideRelawan(document.getElementById("kotakKegiatanRelawanKanan"),daftar,geserKanan,bergerak,"Penyaluran bantuan relawan SAPA Sesama");
}
/* Pergantian foto Relawan mengikuti banner utama: slide bertumpuk,
   meredup perlahan 0,9 detik, berganti tiap 3 detik, dapat digeser,
   dan berhenti sesaat ketika disentuh. */
function pasangSlideRelawan(wadah,daftar,awal,bergerak,alt){
  if(!wadah||!daftar.length) return;
  const kunci=daftar.join("\n")+"|"+awal+"|"+(bergerak===false?"diam":"bergerak");
  if(wadah.dataset.slideRelawan===kunci) return;
  wadah.dataset.slideRelawan=kunci;
  wadah.querySelectorAll(".relawan-slide").forEach(el=>el.remove());
  const label=wadah.querySelector(".relawan-kotak-label");
  const slides=daftar.map((src,i)=>{
    const gambar=document.createElement("img");
    gambar.className="relawan-slide"+(i===awal?" aktif":"");
    gambar.src=src;
    gambar.alt=alt;
    gambar.decoding="async";
    if(i!==awal) gambar.loading="lazy";
    gambar.onerror=()=>gambar.remove();
    wadah.insertBefore(gambar,label||null);
    return gambar;
  });
  if(daftar.length<2) return;
  let urut=awal,timer=null,jeda=false,awalX=null,terseret=false;
  const tampil=i=>{
    const hidup=slides.filter(el=>el.isConnected);
    if(hidup.length<2) return;
    slides[urut]?.classList.remove("aktif");
    urut=(i+daftar.length)%daftar.length;
    if(!slides[urut].isConnected) urut=daftar.indexOf(hidup[0].src);
    slides[urut]?.classList.add("aktif");
  };
  const mulai=()=>{ if(bergerak!==false&&!timer) timer=setInterval(()=>{ if(!jeda&&!document.hidden) tampil(urut+1); },3000); };
  const berhenti=()=>{ if(timer){ clearInterval(timer); timer=null; } };
  wadah.addEventListener("pointerdown",e=>{ awalX=e.clientX; terseret=false; jeda=true; berhenti(); });
  wadah.addEventListener("pointermove",e=>{ if(awalX!==null&&Math.abs(e.clientX-awalX)>10) terseret=true; });
  const lepas=e=>{
    if(awalX===null) return;
    const geser=e.clientX-awalX; awalX=null;
    if(Math.abs(geser)>40) tampil(urut+(geser<0?1:-1));
    setTimeout(()=>{ jeda=false; mulai(); },3000);
  };
  wadah.addEventListener("pointerup",lepas);
  wadah.addEventListener("pointercancel",()=>{ awalX=null; setTimeout(()=>{ jeda=false; mulai(); },3000); });
  wadah.addEventListener("click",e=>{
    if(terseret){ e.preventDefault(); e.stopPropagation(); terseret=false; return; }
    if(wadah.id==="kegiatanRelawanHalaman"){ jeda=true; berhenti(); tampil(urut+1); setTimeout(()=>{ jeda=false; mulai(); },3000); }
  },true);
  mulai();
}
function pasangFotoKegiatan(idSeksi,idWadah,idGambar,daftar,bergerak){
  const seksi=document.getElementById(idSeksi);
  const wadah=document.getElementById(idWadah);
  const gambar=document.getElementById(idGambar);
  if(!seksi||!wadah||!gambar||!daftar.length) return;
  seksi.classList.remove("sembunyi");
  pasangFotoBergilir(wadah,gambar,daftar,bergerak);
}
function pasangMediaInformasi(daftar){
  const wadah=document.getElementById("mediaInformasi");
  const gambar=document.getElementById("gambarMediaInformasi");
  if(!wadah||!gambar||!daftar.length) return;
  pasangFotoBergilir(wadah,gambar,daftar,true);
}
/* Satu mesin foto bergilir untuk kegiatan relawan & media informasi
   (sebelumnya dua salinan identik). Dipanggil dua kali dengan daftar
   yang sama tidak memasang interval/pendengar ganda. */
function pasangFotoBergilir(wadah,gambar,daftar,bergerak){
  daftar=daftarUrlAman(daftar);
  if(!daftar.length) return;
  const kunci=daftar.join("\n");
  if(gambar.dataset.sumberFoto===kunci) return;
  gambar.dataset.sumberFoto=kunci;
  gambar.loading="lazy"; gambar.decoding="async";
  let urut=0, jeda=false;
  function tampil(i){
    urut=(i+daftar.length)%daftar.length;
    gambar.style.opacity="0";
    setTimeout(()=>{ gambar.src=daftar[urut]; gambar.style.opacity="1"; },250);
  }
  gambar.src=daftar[0];
  if(daftar.length>1){
    if(bergerak!==false) setInterval(()=>{ if(!jeda&&!document.hidden) tampil(urut+1); },4000);
    let awalX=null;
    wadah.addEventListener("pointerdown",e=>{ awalX=e.clientX; jeda=true; });
    wadah.addEventListener("pointerup",e=>{
      if(awalX===null) return;
      const geser=e.clientX-awalX; awalX=null;
      if(Math.abs(geser)>40) tampil(urut+(geser<0?1:-1));
      setTimeout(()=>{ jeda=false; },4000);
    });
    wadah.addEventListener("pointerleave",()=>{ awalX=null; setTimeout(()=>{ jeda=false; },4000); });
    gambar.addEventListener("click",()=>{ jeda=true; tampil(urut+1); setTimeout(()=>{ jeda=false; },4000); });
  }
}
function pasangKabarRelawan(setMap){
  if(!setMap.kabar_relawan) return;
  let daftarKabar=[]; try{ daftarKabar=JSON.parse(setMap.kabar_relawan)||[]; }catch(e){}
  if(!Array.isArray(daftarKabar)||!daftarKabar.length) return;
  const seksi=document.getElementById("seksiKabarRelawan");
  const jalur=document.getElementById("jalurRelawan");
  if(jalur) jalur.innerHTML=daftarKabar.map(k=>{
    const foto=urlAman(k&&k.foto);
    return `
   <article class="laporan-kartu" style="cursor:default">
     ${foto?`<div class="lap-foto" style="background-image:url(&quot;${escTeks(foto)}&quot;)">${k.tanggal?`<span class="lap-tgl">${escTeks(k.tanggal)}</span>`:""}</div>`:""}
     <div class="lap-isi">
       <span class="lap-kat">Kabar Relawan</span>
       <h3>${escTeks(k&&k.judul)}</h3>
       <p>${escTeks(k&&k.isi)}</p>
     </div>
   </article>`;}).join("");
  if(seksi) seksi.classList.remove("sembunyi");
  if(jalur&&setMap.kabar_relawan_bergerak!=="tidak"&&typeof geserOtomatisLaporan==="function"&&!jalur.dataset.geserOtomatis){
    jalur.dataset.geserOtomatis="1"; geserOtomatisLaporan(jalur);
  }
}
function pasangTerimaKasih(setMap){
  if(setMap.terima_kasih_judul){ const el=document.getElementById("terimaKasihJudul"); if(el) el.textContent=setMap.terima_kasih_judul; }
  if(setMap.terima_kasih_isi){
    const wadah=document.getElementById("terimaKasihIsi");
    if(wadah) wadah.innerHTML=String(setMap.terima_kasih_isi).split(/\n\s*\n/).filter(Boolean).map(p=>
      '<p style="color:#3c4f5e;max-width:680px;margin:10px auto">'+escTeks(p)+'</p>').join("");
  }
}

/* Foto, kabar, dan ucapan terima kasih halaman Relawan dimuat tersendiri,
   supaya tetap tampil walau pemuatan data galang dana gagal. */
(async function muatHalamanRelawan(){
  try{
    const sb = klienPublik();
    const { data } = await sb.from("settings").select("kunci,nilai")
      .in("kunci",["kegiatan_relawan_gambar","kegiatan_relawan_bergerak","kabar_relawan","kabar_relawan_bergerak","terima_kasih_judul","terima_kasih_isi","program_kemanusiaan"]);
    const m={}; (data||[]).forEach(r=>m[r.kunci]=r.nilai);
    if(m.kegiatan_relawan_gambar){
      const daftar=m.kegiatan_relawan_gambar.split(/\n+/).map(x=>urlAman(x)).filter(Boolean);
      if(daftar.length) pasangKegiatanRelawan(daftar,m.kegiatan_relawan_bergerak!=="tidak");
    }
    pasangKabarRelawan(m);
    pasangTerimaKasih(m);
    if(m.program_kemanusiaan&&typeof terapkanPengaturanProgramKemanusiaan==="function") terapkanPengaturanProgramKemanusiaan(m.program_kemanusiaan);
  }catch(e){}
})();

/* ===== Meta berbagi/SEO dinamis + salin tautan =====
   Hook dipasang membungkus tampilHalaman/bagikanCampaign dari script
   utama (tanpa mengubah struktur/menu/login). Catatan: crawler media
   sosial umumnya tidak menjalankan JS, jadi pratinjau tautan tetap
   memakai meta statis di index.html; meta dinamis ini melayani judul
   tab, lembar berbagi di perangkat, dan crawler yang merender JS. */
(function pasangHookMetaBagikan(){
  if(window.__sapaHookMeta) return;
  window.__sapaHookMeta=true;
  const META_BAKU={
    judul:"SAPA Sesama \u2014 Mari Peduli, Mari Berbagi | Yayasan SAPA Tasikmalaya",
    deskripsi:"SAPA Sesama adalah platform donasi dan galang dana Yayasan Sahabat Amal Peduli Sesama Tasikmalaya. Berdonasi untuk kesehatan, kemanusiaan, pendidikan, dan pemberdayaan. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama.",
    gambar:"https://sapasesama.github.io/assets/logo.png",
    url:"https://sapasesama.github.io/"
  };
  const aturMeta=(kunci,isi,properti)=>{
    let el=document.head.querySelector('meta['+(properti?"property":"name")+'="'+kunci+'"]');
    if(!el){ el=document.createElement("meta"); el.setAttribute(properti?"property":"name",kunci); document.head.appendChild(el); }
    el.setAttribute("content",isi);
  };
  const aturKanonik=(url)=>{
    let el=document.head.querySelector('link[rel="canonical"]');
    if(!el){ el=document.createElement("link"); el.rel="canonical"; document.head.appendChild(el); }
    el.href=url;
  };
  const terapkanMeta=(judul,deskripsi,gambar,url,indeks=true)=>{
    document.title=judul;
    aturMeta("description",deskripsi);
    aturMeta("robots",indeks?"index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1":"noindex,nofollow,noarchive");
    aturMeta("og:locale","id_ID",true); aturMeta("og:site_name","SAPA Sesama",true);
    aturMeta("og:image:alt",judul,true); aturMeta("twitter:image:alt",judul);
    aturMeta("og:title",judul,true); aturMeta("og:description",deskripsi,true);
    aturMeta("og:image",gambar,true); aturMeta("og:url",url,true); aturMeta("og:type","website",true);
    aturMeta("twitter:card","summary_large_image");
    aturMeta("twitter:title",judul); aturMeta("twitter:description",deskripsi);
    aturMeta("twitter:image",gambar);
    aturKanonik(url);
  };
  const ringkasCerita=(c)=>{
    const sumber=String(c.ajakanSingkat||c.cerita||"")
      .replace(/\[\[foto:[^\]]+\]\]/g," ")
      .replace(/!?\[[^\]]*\]\([^)]+\)/g," ")
      .replace(/<[^>]+>/g," ")
      .replace(/[#>*_`]/g," ")
      .replace(/\s+/g," ").trim();
    return sumber.length>160 ? sumber.slice(0,157).trimEnd()+"\u2026" : (sumber||META_BAKU.deskripsi);
  };
  const META_HALAMAN={
    beranda:[META_BAKU.judul,META_BAKU.deskripsi,""],
    tentang:["Tentang Kami | SAPA Sesama","Mengenal Yayasan Sahabat Amal Peduli Sesama Tasikmalaya, program kemanusiaan, relawan, dan SAPA Sesama sebagai platform donasi serta galang dana.","tentang-kami"],
    galang:["Galang Dana | SAPA Sesama","Buat galang dana untuk kesehatan, kemanusiaan, pendidikan, dan pemberdayaan bersama SAPA Sesama.","daftar-galang-dana"],
    daftar:["Semua Galang Dana | SAPA Sesama","Pilih galang dana kesehatan, kemanusiaan, pendidikan, dan pemberdayaan yang dapat dibantu melalui SAPA Sesama.","semua-galang-dana"],
    donasi:["Donasi | SAPA Sesama","Berdonasi melalui SAPA Sesama untuk galang dana kesehatan, kemanusiaan, pendidikan, dan pemberdayaan.","donasi"],
    laporan:["Laporan | SAPA Sesama","Laporan donasi, penyaluran, dan kegiatan Yayasan Sahabat Amal Peduli Sesama Tasikmalaya melalui SAPA Sesama.","laporan"],
    relawan:["Relawan SAPA | SAPA Sesama","Kegiatan relawan Yayasan SAPA Tasikmalaya: kunjungan, pendampingan pasien, penyaluran bantuan, dan aksi kemanusiaan.","relawan"],
    mendesak:["Program Mendesak | SAPA Sesama","Galang dana mendesak yang membutuhkan bantuan segera melalui SAPA Sesama.","program-mendesak"],
    unggulan:["Program Unggulan | SAPA Sesama","Program unggulan SAPA Sesama yang sedang berjalan untuk kesehatan, kemanusiaan, pendidikan, dan pemberdayaan.","program-unggulan"],
    panjang:["Program Jangka Panjang | SAPA Sesama","Program jangka panjang SAPA Sesama untuk keberlanjutan bantuan kesehatan, kemanusiaan, pendidikan, dan pemberdayaan.","program-jangka-panjang"],
    program:["Program Kemanusiaan SAPA | SAPA Sesama","Program kemanusiaan Yayasan SAPA Tasikmalaya untuk warga pelosok, pasien, lansia, yatim, dan keluarga rentan.","tentang-kami"],
    info:["Informasi | SAPA Sesama","Informasi SAPA Sesama, platform donasi dan galang dana Yayasan Sahabat Amal Peduli Sesama Tasikmalaya.",""],
    ajukan:["Akun Saya | SAPA Sesama","Masuk atau daftar akun SAPA Sesama.","akun",false]
  };
  window.perbaruiMetaHalaman=function(nama){
    const jalur=location.pathname.replace(/^\/+|\/+$/g,"");
    if(jalur==="daftar"){ terapkanMeta("Daftar Akun | SAPA Sesama","Daftar akun SAPA Sesama untuk berdonasi dan menggalang dana.",META_BAKU.gambar,location.origin+"/daftar",false); return; }
    if(nama==="program"&&typeof programAktif!=="undefined"&&programAktif&&typeof PROGRAM_SAPA!=="undefined"&&PROGRAM_SAPA[programAktif]){
      const pr=PROGRAM_SAPA[programAktif];
      terapkanMeta(pr.judul+" | SAPA Sesama",pr.ringkas||pr.sub||META_BAKU.deskripsi,META_BAKU.gambar,location.origin+"/"+programAktif);
      return;
    }
    const m=META_HALAMAN[nama]||META_HALAMAN.beranda;
    terapkanMeta(m[0],m[1],META_BAKU.gambar,location.origin+"/"+m[2],m[3]!==false);
  };
  window.perbaruiMetaCampaign=function(c){
    if(!c){ terapkanMeta(META_BAKU.judul,META_BAKU.deskripsi,META_BAKU.gambar,META_BAKU.url); return; }
    const url=location.origin+"/"+(c.slug||c.id);
    let gambar=META_BAKU.gambar;
    if(urlAman(c.foto)){ try{ gambar=new URL(c.foto,location.origin+"/").href; }catch(e){} }
    terapkanMeta(c.judul+" | SAPA Sesama",ringkasCerita(c),gambar,url);
  };
  if(typeof tampilHalaman==="function"){
    const tampilAsli=tampilHalaman;
    window.tampilHalaman=function(nama,lewatKembali){
      const hasil=tampilAsli.apply(this,arguments);
      try{
        if(["detail","rincian","penggalang","donasi"].includes(nama)&&typeof campaignAktif!=="undefined"&&campaignAktif) perbaruiMetaCampaign(campaignAktif);
        else if(nama!=="detail") perbaruiMetaHalaman(nama);
      }catch(e){}
      return hasil;
    };
  }
  window.salinTautanCampaign=async function(){
    if(typeof campaignAktif==="undefined"||!campaignAktif) return false;
    const url=location.origin+"/"+(campaignAktif.slug||campaignAktif.id);
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){
        await navigator.clipboard.writeText(url);
        alert("Tautan galang dana tersalin: "+url);
        return true;
      }
    }catch(e){}
    prompt("Salin tautan galang dana ini:",url);
    return false;
  };
  try{
    const jalurAwal=location.pathname.replace(/^\/+|\/+$/g,"");
    const petaAwal={"":"beranda","tentang-kami":"tentang","akun":"ajukan","daftar":"ajukan","daftar-galang-dana":"galang","semua-galang-dana":"daftar","semua-campaign":"daftar","donasi":"donasi","laporan":"laporan","relawan":"relawan","program-mendesak":"mendesak","program-unggulan":"unggulan","program-jangka-panjang":"panjang","gerbang-pelosok":"program","rumah-singgah-sapa":"program","layanan-ambulans-sapa":"program","santunan-sapa":"program","kontak":"info","syarat":"info","privasi":"info","faq":"info"};
    if(jalurAwal in petaAwal) perbaruiMetaHalaman(petaAwal[jalurAwal]);
  }catch(e){}
  if(typeof bagikanCampaign==="function"){
    window.bagikanCampaign=async function(){
      if(typeof campaignAktif==="undefined"||!campaignAktif) return;
      const url=location.origin+"/"+(campaignAktif.slug||campaignAktif.id);
      const teks=campaignAktif.ajakanSingkat||(campaignAktif.judul+" \u2014 bantu lewat SAPA Sesama.");
      perbaruiMetaCampaign(campaignAktif);
      if(navigator.share){
        try{ await navigator.share({title:campaignAktif.judul,text:teks,url}); return; }
        catch(e){ if(e&&e.name==="AbortError") return; }
      }
      // Tanpa lembar berbagi: salin tautan; bila clipboard pun tidak
      // tersedia/ditolak, kembali ke WhatsApp seperti perilaku lama.
      try{
        if(navigator.clipboard&&navigator.clipboard.writeText){
          await navigator.clipboard.writeText(url);
          alert("Tautan galang dana tersalin: "+url);
          return;
        }
      }catch(e){}
      window.open("https://wa.me/?text="+encodeURIComponent(teks+" "+url),"_blank");
    };
  }
})();
