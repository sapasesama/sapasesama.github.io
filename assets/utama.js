/* ============================================================
   PENGATURAN — isi dua baris ini agar donasi & formulir aktif:
   1) TAUTAN_MIDTRANS : tautan Payment Link dari dashboard Midtrans
      (contoh bentuk: https://app.midtrans.com/payment-links/xxxx)
   2) NOMOR_WA_YAYASAN: nomor WhatsApp pengurus, format 628xx
   Kosongkan dulu tidak apa-apa; website tetap tampil penuh.
   ============================================================ */
const TAUTAN_MIDTRANS = "https://app.midtrans.com/payment-links/donasi-sapa-sesama-xI0mBH8w";
const NOMOR_WA_YAYASAN = "6281214444922";
/* Rekening donasi manual (transfer langsung) yayasan. */
const REKENING_MANUAL = {bank:"BRI", nomor:"010001002052560", nama:"SAHABAT AMAL PEDULI SESAMA TASIKMALAYA"};
const DANA_TERSALURKAN = 0; // total dana yang sudah disalurkan yayasan (diperbarui manual lewat Juno)
/* Client Key Midtrans (kunci publik, aman tampil di website) — dipakai pada Tahap 2 untuk pembayaran Snap per galang dana. */
const MIDTRANS_CLIENT_KEY = "Mid-client-VwQzDBTEvQ64uux1";

const POHON_KATEGORI = {
  "Kesehatan": ["Pengobatan Bayi & Anak","Pengobatan Remaja & Dewasa","Pengobatan Lansia","Ibu & Persalinan","Alat Bantu Medis","Operasi","Rawat Inap","Pengobatan Kanker","Cuci Darah","Kesehatan Jiwa","Fasilitas Umum","Layanan Kesehatan","Rumah Singgah"],
  "Peduli Lansia": ["Lansia Sebatang Kara","Lansia Pejuang Nafkah","Perawatan & Pengobatan Lansia","Rumah Layak Lansia"],
  "Anak & Yatim": ["Santunan Yatim Piatu","Beasiswa Anak Yatim","Gizi & Perlengkapan Sekolah","Anak Terlantar","Anak Sebatang Kara","Anak Pejuang","Yatim","Piatu","Yatim Piatu"],
  "Pendidikan": ["Beasiswa Pendidikan","Sarana Belajar","Guru Honorer","Bangunan Sekolah","Pesantren & Madrasah"],
  "Bencana & Kemanusiaan": ["Tanggap Darurat","Pemulihan Pasca Bencana","Rumah Layak Huni","Kebakaran","Banjir","Kekeringan & Air Bersih Darurat"],
  "Ekonomi & UMKM": ["Modal Usaha","Pelatihan & Pendampingan","Petani & Nelayan","Gerobak & Alat Usaha"],
  "Fasilitas Umum": ["Air Bersih","Masjid & Mushola","Jembatan & Jalan","Sumur & MCK","Penerangan Jalan"],
  "Keagamaan": ["Wakaf","Zakat","Sarana Dakwah","Pembangunan Masjid","Al-Qur'an & Kitab"],
  "Lingkungan": ["Penghijauan","Pengelolaan Sampah","Konservasi Air"],
  "Difabel": ["Alat Bantu & Aksesibilitas","Pendampingan & Pelatihan Difabel","Kursi Roda & Kaki Palsu","Difabel Produktif","Difabel Pejuang Nafkah"],
  "Inovasi Anak Bangsa": ["Robotik","Energi Terbarukan","Alat Tepat Guna","Karya Rumahan"],
  "Kelestarian Budaya": ["Seni Tradisional","Musik & Tari Daerah","Kerajinan Tradisional","Bahasa Daerah","Situs & Bangunan Bersejarah","Festival Budaya"],
  "Hewan & Satwa": ["Penyelamatan Satwa","Pakan & Perawatan Hewan Terlantar","Konservasi Satwa Langka"],
  "Olahraga & Kepemudaan": ["Atlet Berprestasi","Sarana Olahraga Kampung","Pembinaan Pemuda"],
  "Teknologi & Digital": ["Akses Internet Desa","Perangkat Belajar Digital","Literasi Digital"]
};
function indukKategori(k){
  if(POHON_KATEGORI[k]) return k;
  for(const induk in POHON_KATEGORI) if(POHON_KATEGORI[induk].includes(k)) return induk;
  return k;
}
/* Kategori induk campaign: kolom kategori yang berisi induk selalu menang.
   Ini penting untuk subkategori Kesehatan "Fasilitas Umum", yang namanya
   sama dengan kategori induk Fasilitas Umum. Data lama yang kolom
   kategorinya berisi subkategori tetap dikenali lewat indukKategori(). */
function indukCampaign(c){
  if(!c) return "";
  if(POHON_KATEGORI[c.kategori]) return c.kategori;
  return indukKategori(c.subkategori||c.kategori);
}
function normalKategori(k){ return k==="Infrastruktur"?"Fasilitas Umum":k; }
function cocokKategori(c, aktif){
  aktif=normalKategori(aktif);
  if(aktif==="Lansia & Difabel")
    return ["Peduli Lansia","Difabel"].includes(indukCampaign(c));
  /* Pilihan subkategori yang namanya sama dengan kategori induk dikirim
     sebagai "Induk::Subkategori" agar filternya tidak tertukar. */
  if(String(aktif).includes("::")){
    const [induk,sub]=String(aktif).split("::");
    return indukCampaign(c)===induk && (c.subkategori||c.kategori)===sub;
  }
  if(aktif==="Fasilitas Umum") return indukCampaign(c)===aktif;
  return aktif==="Semua" || c.kategori===aktif || c.subkategori===aktif || indukCampaign(c)===aktif;
}
const KATEGORI = ["Semua", ...Object.keys(POHON_KATEGORI)];

/* Sengaja kosong: campaign hanya tampil dari database agar data lama/ID salah tidak pernah tampil atau bisa didonasi sebelum data segar tiba. */
const CAMPAIGNS = [];

const PROGRAM = [
 ["Sosial & Kemanusiaan","Bantuan sosial, santunan, perlindungan dan pendampingan masyarakat, serta bantuan korban bencana."],
 ["Pendidikan & SDM","Pendidikan formal/nonformal, beasiswa, literasi, pelatihan, dan peningkatan kapasitas relawan."],
 ["Kesehatan","Edukasi kesehatan, donor darah, khitanan massal, dan dukungan pelayanan kesehatan."],
 ["Ekonomi & Pemberdayaan","Pemberdayaan ekonomi keluarga, UMKM, pertanian, peternakan, perikanan, dan kewirausahaan."],
 ["Teknologi & Informasi","Literasi teknologi dan pemanfaatan media untuk kegiatan sosial kemanusiaan."],
 ["Kesenian & Kebudayaan","Pelestarian seni, budaya, tradisi, dan kearifan lokal masyarakat."],
 ["Keagamaan","Kegiatan sosial keagamaan dan penguatan kerukunan antarumat beragama."],
 ["Hukum & Advokasi","Edukasi hukum, pendampingan pemenuhan hak, dan bantuan administrasi kependudukan."],
 ["Perempuan & Keluarga","Pemberdayaan perempuan, perlindungan perempuan dan anak, serta kesejahteraan keluarga."],
 ["Lingkungan & Kebencanaan","Penghijauan, edukasi lingkungan, kesiapsiagaan dan tanggap darurat bencana."]
];

const rp = n => "Rp" + (Number(n)||0).toLocaleString("id-ID");
/* Escape semua teks dari pengguna/database sebelum masuk innerHTML. */
function escHTML(v){ return String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function urlAman(v){
  const u=String(v||"").trim();
  if(!u) return "";
  if(/^assets\//.test(u)) return "/"+u;
  if(/^https?:\/\//i.test(u)||/^\/(?!\/)/.test(u)||/^data:image\//i.test(u)) return u;
  return "";
}
function persenCampaign(c){ const t=Number(c&&c.target)||0; return t>0?Math.min(100,Math.max(0,Math.round((Number(c.terkumpul)||0)/t*100))):0; }
/* Baca data pemilik lewat RPC SECURITY DEFINER yang membatasi baris ke
   email JWT. Cadangan tabel langsung HANYA bila RPC belum terpasang di
   database (PGRST202); error izin TIDAK dialihkan ke cadangan, supaya
   penolakan server tidak ditutupi jalur lama. Sesudah SQL tahap 1 terpasang
   dan teruji peran, cadangan ini tidak pernah terpakai. */
function rpcBelumTerpasang(error,nama){
  if(!error) return false;
  const pesan=String(error.message||"");
  return error.code==="PGRST202"||error.code==="42883"||
    (pesan.includes(nama)&&/schema cache|does not exist|not found|could not find/i.test(pesan));
}
async function bacaRpcPemilik(nama,args,cadangan){
  const hasil=await klienPublik().rpc(nama,args||{});
  if(!hasil.error||!rpcBelumTerpasang(hasil.error,nama)) return hasil;
  return cadangan();
}
async function bacaViewPublik(nama,kolom,cadangan){
  const hasil=await klienPublik().from(nama).select(kolom);
  if(!hasil.error) return hasil;
  const pesan=String(hasil.error.message||"");
  if(hasil.error.code==="42P01"||hasil.error.code==="PGRST205"||(pesan.includes(nama)&&/schema cache|does not exist|not found|could not find/i.test(pesan))) return cadangan();
  return hasil;
}
function jumlahDonatur(c){
  if(!c) return 0;
  const tercatat=Math.max(Number(c.jumlahDonatur)||0,Number(c.donaturCount)||0,typeof c.donatur==="number"?c.donatur:0);
  const daftar=Array.isArray(c.donatur)?c.donatur.length:0;
  return Math.max(tercatat,daftar);
}
function sudahDiiklankan(c){ return !!c&&(c.tingkat_verifikasi==="optimasi"||c.tingkatVerifikasi==="optimasi"||(Number(c.iklan_terpakai??c.iklanTerpakai)||0)>0); }
function campaignTerverifikasi(c){ return !!c&&(c.terverifikasi===true||["terverifikasi","optimasi"].includes(c.tingkat_verifikasi||c.tingkatVerifikasi)); }
/* Satu rumus keuangan dipakai di semua tampilan agar fee/saldo konsisten:
   bersih = terkumpul - iklan terpakai - admin bank terpotong;
   yayasan 10% & platform 5% dari bersih (atau nilai terkunci saat berakhir);
   saldo = bersih - yayasan - platform - sudah dicairkan - pencairan menunggu. */
function hitungKeuangan(terkumpul,iklan,bank,dicairkan,menunggu,kunciYayasan,kunciPlatform){
  const kotor=Math.max(0,Number(terkumpul)||0);
  const biayaIklan=Math.max(0,Number(iklan)||0), biayaBank=Math.max(0,Number(bank)||0);
  const bersih=Math.max(0,kotor-biayaIklan-biayaBank);
  const yayasan=kunciYayasan!=null?Math.max(0,Number(kunciYayasan)||0):Math.round(bersih*0.10);
  const platform=kunciPlatform!=null?Math.max(0,Number(kunciPlatform)||0):Math.round(bersih*0.05);
  const cair=Math.max(0,Number(dicairkan)||0), tunggu=Math.max(0,Number(menunggu)||0);
  return {kotor,iklan:biayaIklan,bank:biayaBank,bersih,yayasan,platform,dicairkan:cair,menunggu:tunggu,
    sisaBersih:Math.max(0,bersih-yayasan-platform),
    saldo:Math.max(0,bersih-yayasan-platform-cair-tunggu)};
}
function gayaUkuranCerita(ukuran){
  return {kecil:"font-size:14px;line-height:1.55",normal:"font-size:16px;line-height:1.65",
    besar:"font-size:20px;line-height:1.55",
    judul:"display:block;font-size:24px;line-height:1.35;font-weight:800;color:var(--biru-gelap);margin:8px 0"}[ukuran]||"";
}
/* Tempelan Word/Google Docs/dokumen lain dibangun ulang menjadi format
   baku cerita saja: paragraf, tebal, miring, judul, tautan, dan foto.
   Gaya sumber dibaca untuk menentukan tebal/miring/ukuran yang sebenarnya
   (mis. pembungkus <b style="font-weight:normal"> dari Google Docs dan
   <span style="font-weight:700"> di dalamnya), lalu semua gaya, kelas,
   font, warna, dan jarak dari sumber dibuang. Penanda tersimpan
   [[foto:url]], [[ukuran:...]], **tebal**, dan *miring* juga dibuka
   menjadi tampilan editor; [[foto:]] kosong dibuang, tidak ditampilkan. */
function bersihkanHTMLCerita(html){
  const mentah=String(html||"")
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi,"")
    .replace(/<xml[\s\S]*?<\/xml>/gi,"")
    .replace(/<\/?o:p[^>]*>/gi,"");
  const doc=new DOMParser().parseFromString(mentah,"text/html");
  const blok=[]; let kini=null; const tumpukUkuran=[];
  const urlFotoAman=u=>{
    u=String(u||"").trim();
    return /^(https?:\/\/|assets\/|\/(?!\/)|data:image\/)/i.test(u)?u:"";
  };
  function rapikan(b){
    if(!b||b.jenis==="foto") return b;
    const runs=[];
    b.runs.forEach(r=>{
      if(r.br){ if(runs.length&&!runs[runs.length-1].br) runs.push({br:true}); return; }
      const teks=String(r.teks||"").replace(/[\s\u00a0]+/g," ");
      if(!teks) return;
      const akhir=runs[runs.length-1];
      if(akhir&&!akhir.br&&akhir.bold===r.bold&&akhir.italic===r.italic&&
         akhir.ukuran===r.ukuran&&akhir.href===r.href) akhir.teks+=teks;
      else runs.push({teks,bold:!!r.bold,italic:!!r.italic,ukuran:r.ukuran||"",href:r.href||""});
    });
    while(runs.length&&(runs[0].br||!runs[0].teks.trim())) runs.shift();
    while(runs.length&&(runs[runs.length-1].br||!runs[runs.length-1].teks.trim())) runs.pop();
    if(runs.length&&!runs[0].br) runs[0].teks=runs[0].teks.replace(/^ +/,"");
    if(runs.length&&!runs[runs.length-1].br)
      runs[runs.length-1].teks=runs[runs.length-1].teks.replace(/ +$/,"");
    const isi=runs.filter(r=>!r.br).map(r=>r.teks).join("").trim();
    if(!isi) return null;
    b.runs=runs;
    /* Paragraf pendek yang seluruhnya tebal dan berbentuk judul
       (huruf besar semua / diakhiri tanda tanya) menjadi Judul kecil,
       seperti "KE MANA DONASI AKAN MENGALIR?" dari naskah Word. */
    if(b.jenis==="p"&&isi.length<=90&&runs.every(r=>r.br||r.bold||!r.teks.trim())){
      const huruf=isi.replace(/[^A-Za-zÀ-ÿ]/g,"");
      const besar=huruf.length>=4&&huruf===huruf.toUpperCase();
      if(besar||/\?$/.test(isi)){ b.jenis="h3"; b.runs.forEach(r=>{ if(!r.br) r.bold=false; }); }
    }
    return b;
  }
  function tutup(){
    if(!kini) return;
    const b=rapikan(kini); kini=null;
    if(b) blok.push(b);
  }
  function buka(jenis){ tutup(); kini={jenis:jenis||"p",runs:[]}; }
  function pastikan(){ if(!kini) kini={jenis:"p",runs:[]}; }
  function tambahFoto(src,alt){
    const u=urlFotoAman(src); if(!u) return;
    tutup(); blok.push({jenis:"foto",src:u,alt:String(alt||"").trim()});
  }
  function tambahSegmen(teks,ctx){
    /* Baris kosong memisah paragraf; baris ##, >, - menjadi judul,
       kutipan, dan poin. Baris tunggal lain dipertahankan sebagai
       pindah baris (nanti disambung bila jelas sambungan kalimat). */
    String(teks).split(/\r?\n[ \t]*(?:\r?\n[ \t]*)+/).forEach((bagian,idx)=>{
      if(idx>0) buka("p");
      bagian.split(/\r?\n/).forEach((baris,j)=>{
        if(j>0){
          const penanda=baris.match(/^[ \t]*(##|>|-)[ \t]+/);
          if(penanda){ buka(penanda[1]==="##"?"h3":penanda[1]===">"?"blockquote":"li"); baris=baris.slice(penanda[0].length); }
          else if(kini&&["h3","blockquote","li"].includes(kini.jenis)) buka("p");
          else { pastikan(); kini.runs.push({br:true}); }
        }else{
          const penanda=baris.match(/^[ \t]*(##|>|-)[ \t]+/);
          if(penanda&&(!kini||!kini.runs.length)){
            buka(penanda[1]==="##"?"h3":penanda[1]===">"?"blockquote":"li");
            baris=baris.slice(penanda[0].length);
          }
        }
        if(!baris) return;
        pastikan();
        kini.runs.push({teks:baris,bold:!!ctx.bold,italic:!!ctx.italic,
          ukuran:ctx.ukuran||"",href:ctx.href||""});
      });
    });
  }
  function tambahTeks(teks,ctx){
    const pola=/\[\[foto:([^\]]*)\]\]|!\[([^\]]*)\]\((https?:[^)\s]+)\)|\[([^\]]+)\]\((https?:[^)]+)\)|\[\[ukuran:(kecil|normal|besar|judul)\]\]|\[\[\/ukuran\]\]|\*\*([^*]+)\*\*|\*([^*\n]+)\*/g;
    let akhir=0,cocok;
    const konteks=()=>({...ctx,ukuran:tumpukUkuran.length?tumpukUkuran[tumpukUkuran.length-1]:(ctx.ukuran||"")});
    while((cocok=pola.exec(teks))){
      if(cocok.index>akhir) tambahSegmen(teks.slice(akhir,cocok.index),konteks());
      if(cocok[1]!==undefined) tambahFoto(cocok[1].trim(),"Dokumentasi galang dana");
      else if(cocok[3]) tambahFoto(cocok[3],cocok[2]);
      else if(cocok[5]) tambahSegmen(cocok[4],{...konteks(),href:cocok[5].trim()});
      else if(cocok[6]) tumpukUkuran.push(cocok[6]);
      else if(cocok[0]==="[[/ukuran]]") tumpukUkuran.pop();
      else if(cocok[7]!==undefined) tambahSegmen(cocok[7],{...konteks(),bold:true});
      else if(cocok[8]!==undefined) tambahSegmen(cocok[8],{...konteks(),italic:true});
      akhir=pola.lastIndex;
    }
    if(akhir<teks.length) tambahSegmen(teks.slice(akhir),konteks());
  }
  function gayaPeta(el){
    const peta={};
    String(el.getAttribute&&el.getAttribute("style")||"").split(";").forEach(s=>{
      const i=s.indexOf(":"); if(i<1) return;
      peta[s.slice(0,i).trim().toLowerCase()]=s.slice(i+1).trim().toLowerCase().replace(/!important$/,"").trim();
    });
    return peta;
  }
  function ukuranDariGaya(nilai){
    const m=String(nilai||"").match(/^([\d.]+)\s*(px|pt|em|rem|%)?$/);
    if(!m) return "";
    let n=parseFloat(m[1]); const satuan=m[2]||"px";
    if(satuan==="pt") n=n*4/3; else if(satuan==="em"||satuan==="rem") n=n*16;
    else if(satuan==="%") n=n*16/100;
    if(n<=14) return "kecil";
    if(n<=17) return "";
    if(n<=22) return "besar";
    return "judul";
  }
  function konteksEl(el,ctx){
    const gaya=gayaPeta(el), tag=el.tagName.toLowerCase(), k={...ctx};
    if(gaya["font-weight"]){
      const w=gaya["font-weight"];
      k.bold=/^(bold|bolder)$/.test(w)||(parseInt(w,10)>=600);
    }else if(tag==="b"||tag==="strong") k.bold=true;
    if(gaya["font-style"]) k.italic=/^(italic|oblique)/.test(gaya["font-style"]);
    else if(tag==="i"||tag==="em") k.italic=true;
    const dariData=String(el.getAttribute&&el.getAttribute("data-ukuran")||"").toLowerCase();
    if(gayaUkuranCerita(dariData)) k.ukuran=dariData;
    else if(gaya["font-size"]) k.ukuran=ukuranDariGaya(gaya["font-size"]);
    else if(tag==="small") k.ukuran="kecil";
    else if(tag==="big") k.ukuran="besar";
    if(tag==="a"){
      const href=String(el.getAttribute("href")||"").trim();
      k.href=/^(https?:\/\/|mailto:)/i.test(href)?href:"";
    }
    return k;
  }
  const lewati=new Set(["script","style","head","meta","link","title","noscript",
    "iframe","object","embed","form","button","input","select","textarea",
    "svg","canvas","video","audio","source","track"]);
  function jalan(node,ctx){
    if(node.nodeType===3){ tambahTeks(node.textContent,ctx); return; }
    if(node.nodeType!==1) return;
    const tag=node.tagName.toLowerCase();
    if(lewati.has(tag)) return;
    if(tag==="img"){ tambahFoto(node.getAttribute("src"),node.getAttribute("alt")); return; }
    if(tag==="br"){ pastikan(); kini.runs.push({br:true}); return; }
    if(tag==="hr"){ tutup(); return; }
    if(node.hasAttribute&&node.hasAttribute("data-jeda-paragraf")){ tutup(); return; }
    const k=konteksEl(node,ctx);
    const kelas=String(node.getAttribute&&node.getAttribute("class")||"");
    const gaya=gayaPeta(node);
    const tingkatJudul=
      /^h[1-6]$/.test(tag)?Number(tag[1]):
      /(?:^|[\s_-])(?:mso)?title(?:[\s_-]|$)/i.test(kelas)?1:
      (kelas.match(/(?:mso)?heading[\s_-]*([1-6])/i)||[])[1]?
        Number(kelas.match(/(?:mso)?heading[\s_-]*([1-6])/i)[1]):
      gaya["mso-outline-level"]?Number(gaya["mso-outline-level"]):0;
    const anak=()=>{ [...node.childNodes].forEach(c=>jalan(c,k)); };
    if(tingkatJudul===1){ buka("judul"); k.bold=true; k.ukuran="judul"; anak(); tutup(); return; }
    if(tingkatJudul>=2){ buka("h3"); anak(); tutup(); return; }
    if(tag==="blockquote"){ buka("blockquote"); anak(); tutup(); return; }
    if(tag==="li"){ buka("li"); anak(); tutup(); return; }
    if(tag==="ul"||tag==="ol"){ tutup(); anak(); tutup(); return; }
    if(["p","div","section","article","header","footer","main","figure",
        "figcaption","table","thead","tbody","tfoot","tr","td","th","pre",
        "address","fieldset","details","summary"].includes(tag)){
      buka("p"); anak(); tutup(); return;
    }
    anak();
  }
  [...doc.body.childNodes].forEach(n=>jalan(n,{bold:false,italic:false,ukuran:"",href:""}));
  tutup();
  /* Sambung baris/paragraf yang jelas terpotong di tengah kalimat
     (tidak diakhiri tanda akhir kalimat dan lanjutannya huruf kecil),
     supaya tempelan naskah berbaris keras tidak berubah total. */
  const hasil=[];
  blok.forEach(b=>{
    const sebelum=hasil[hasil.length-1];
    if(b.jenis==="p"&&sebelum&&sebelum.jenis==="p"){
      const teksSebelum=sebelum.runs.filter(r=>!r.br).map(r=>r.teks).join("").trim();
      const teksKini=b.runs.filter(r=>!r.br).map(r=>r.teks).join("").trim();
      if(teksSebelum&&teksKini&&!/[.!?:;…"”')\]]$/.test(teksSebelum)&&/^[a-zà-ÿ]/.test(teksKini)){
        sebelum.runs.push({teks:" ",bold:false,italic:false,ukuran:"",href:""},...b.runs);
        const rapi=rapikan(sebelum); if(rapi) hasil[hasil.length-1]=rapi;
        return;
      }
    }
    if(b.jenis==="p"){
      b.runs=b.runs.map((r,i,arr)=>{
        if(!r.br) return r;
        const teksSebelum=arr.slice(0,i).filter(x=>!x.br).map(x=>x.teks).join("").trim();
        const teksSesudah=arr.slice(i+1).filter(x=>!x.br).map(x=>x.teks).join("").trim();
        return teksSebelum&&teksSesudah&&!/[.!?:;…"”')\]]$/.test(teksSebelum)&&
          /^[a-zà-ÿ]/.test(teksSesudah)
          ? {teks:" ",bold:false,italic:false,ukuran:"",href:""} : r;
      });
      const rapi=rapikan(b); if(rapi) hasil.push(rapi); return;
    }
    hasil.push(b);
  });
  function renderRuns(runs){
    return runs.map(r=>{
      if(r.br) return "<br>";
      let s=escHTML(r.teks);
      if(r.italic) s="<i>"+s+"</i>";
      if(r.bold) s="<b>"+s+"</b>";
      if(r.ukuran&&gayaUkuranCerita(r.ukuran))
        s='<span data-ukuran="'+r.ukuran+'" style="'+gayaUkuranCerita(r.ukuran)+'">'+s+"</span>";
      if(r.href) s='<a href="'+escHTML(r.href)+'" target="_blank" rel="noopener noreferrer">'+s+"</a>";
      return s;
    }).join("");
  }
  let keluar="";
  for(let i=0;i<hasil.length;i++){
    const b=hasil[i];
    if(b.jenis==="foto"){
      keluar+='<img src="'+escHTML(b.src)+'" alt="'+escHTML(b.alt||"Dokumentasi galang dana")+
        '" style="max-width:100%;border-radius:12px;margin:8px auto;display:block">';
    }else if(b.jenis==="li"){
      const butir=[];
      while(i<hasil.length&&hasil[i].jenis==="li"){ butir.push("<li>"+renderRuns(hasil[i].runs)+"</li>"); i++; }
      i--; keluar+="<ul>"+butir.join("")+"</ul>";
    }else if(b.jenis==="judul"){
      keluar+='<p><span data-ukuran="judul" style="'+gayaUkuranCerita("judul")+'">'+
        renderRuns(b.runs.map(r=>r.br?r:{...r,ukuran:"",bold:false}))+"</span></p>";
    }else if(b.jenis==="h3") keluar+="<h3>"+renderRuns(b.runs)+"</h3>";
    else if(b.jenis==="blockquote") keluar+="<blockquote>"+renderRuns(b.runs)+"</blockquote>";
    else keluar+="<p>"+renderRuns(b.runs)+"</p>";
  }
  return keluar;
}
let kategoriAktif = "Semua";
let campaignAktif = null;

const ALAMAT_HALAMAN={beranda:"",tentang:"tentang-kami",ajukan:"akun",galang:"daftar-galang-dana",daftar:"semua-galang-dana",donasi:"donasi",laporan:"laporan",relawan:"relawan",mendesak:"program-mendesak",unggulan:"program-unggulan",panjang:"program-jangka-panjang"};
let riwayatHalaman=[];
let modeDaftarKhusus=null; /* {jenis:"sapa"} untuk Lihat Semua Program SAPA */
let bukaDaftarKhususSesaat=false;
let urutanRiwayatBrowser=0;
const RUTE_DIKENAL=new Set(["","daftar","akun","tentang-kami","relawan","daftar-galang-dana","semua-galang-dana","semua-campaign","donasi","laporan","program-mendesak","program-unggulan","program-jangka-panjang","gerbang-pelosok","rumah-singgah-sapa","layanan-ambulans-sapa","santunan-sapa","kontak","syarat","privasi","faq","index.html"]);
const JUDUL_TAB_BAKU="SAPA Sesama \u2014 Mari Peduli, Mari Berbagi | Yayasan SAPA Tasikmalaya";
function alamatHalaman(nama){
  if(["detail","rincian","penggalang"].includes(nama))
    return campaignAktif?"/"+(campaignAktif.slug||campaignAktif.id):"/";
  if(nama==="donasi")
    return campaignAktif?"/"+(campaignAktif.slug||campaignAktif.id)+"?donasi=1":"/";
  if(nama==="program")
    return programAktif?"/"+programAktif:"/tentang-kami";
  if(nama in ALAMAT_HALAMAN){
    const alamat=ALAMAT_HALAMAN[nama];
    return alamat?"/"+alamat:"/";
  }
  return null; /* info: alamat diatur bukaInfo */
}
function tampilHalaman(nama,lewatKembali){
  const tujuanEl=document.getElementById("hal-"+nama);
  if(!tujuanEl) nama="beranda";
  if(nama!=="detail") document.documentElement.classList.remove("muat-campaign");
  if(nama!=="detail") document.title=JUDUL_TAB_BAKU;
  const aktif=document.querySelector(".halaman.tampil");
  const sebelum=aktif?aktif.id.replace("hal-",""):null;
  if(nama==="daftar"&&sebelum==="daftar"&&!bukaDaftarKhususSesaat&&modeDaftarKhusus){
    modeDaftarKhusus=null; renderCampaign();
  }
  if(nama!=="daftar"&&!["detail","donasi","rincian","penggalang"].includes(nama)) modeDaftarKhusus=null;
  if(!lewatKembali && sebelum && sebelum!==nama)
    riwayatHalaman.push({halaman:sebelum,campaignId:campaignAktif?campaignAktif.id:null,info:typeof infoAktif!=="undefined"?infoAktif:null});
  document.querySelectorAll(".halaman").forEach(h=>h.classList.remove("tampil"));
  document.getElementById("hal-"+nama).classList.add("tampil");
  document.querySelectorAll(".nav-bawah button").forEach(b=>b.classList.toggle("aktif",b.dataset.hal===nama));
  const alamat=alamatHalaman(nama);
  if(alamat){
    const kini=location.pathname+location.search;
    if(lewatKembali||alamat===kini){
      history.replaceState({sapa:urutanRiwayatBrowser,halaman:nama},"",alamat);
    }else{
      urutanRiwayatBrowser++;
      history.pushState({sapa:urutanRiwayatBrowser,halaman:nama},"",alamat);
    }
  }
  window.scrollTo({top:0,behavior:"smooth"});
}
function kembaliSelangkah(){
  if(history.state&&Number(history.state.sapa)>0){ history.back(); return; }
  const tujuan=riwayatHalaman.pop();
  if(!tujuan){ tampilHalaman("beranda",true); return; }
  const nama=typeof tujuan==="string"?tujuan:tujuan.halaman;
  if(typeof tujuan==="string"&&tujuan.indexOf("info:")===0){ bukaInfo(tujuan.slice(5),true); return; }
  if(nama==="info"&&tujuan.info){ bukaInfo(tujuan.info,true); return; }
  if(["detail","donasi","rincian","penggalang"].includes(nama)&&tujuan.campaignId){
    const c=CAMPAIGNS.find(x=>x.id===tujuan.campaignId);
    if(c){ campaignAktif=c; if(nama==="detail"){ bukaCampaign(c.id,true); return; } }
  }
  tampilHalaman(nama||"beranda",true);
}
window.addEventListener("popstate",e=>{
  urutanRiwayatBrowser=e.state&&Number(e.state.sapa)?Number(e.state.sapa):0;
  riwayatHalaman=[];
  const jalur=location.pathname.replace(/^\/+|\/+$/g,"");
  const peta={"":"beranda","tentang-kami":"tentang","akun":"ajukan","daftar-galang-dana":"galang",
    "semua-galang-dana":"daftar","semua-campaign":"daftar","donasi":"daftar","laporan":"laporan",
    "relawan":"relawan","program-mendesak":"mendesak","program-unggulan":"unggulan",
    "program-jangka-panjang":"panjang"};
  if(jalur==="daftar"){ tampilHalaman("ajukan",true); tampilDaftar(); return; }
  if(PROGRAM_SAPA[jalur]){ bukaProgram(jalur,true); return; }
  if(["kontak","syarat","privasi","faq"].includes(jalur)){ bukaInfo(jalur,true); return; }
  if(jalur in peta){ tampilHalaman(peta[jalur],true); if(peta[jalur]==="ajukan") segarkanAkun(); return; }
  let kunci=jalur; try{ kunci=decodeURIComponent(jalur); }catch(err){}
  const c=CAMPAIGNS.find(x=>x.slug===kunci||String(x.id)===kunci);
  if(c){
    bukaCampaign(c.id,true);
    if(new URLSearchParams(location.search).get("donasi")==="1") bukaFormulirDonasi(true);
  }else if(!window.__campaignPublikDimuat&&!window.__campaignPublikGagal){
    document.documentElement.classList.add("muat-campaign");
  }else periksaSlugTakDikenal(kunci);
});
function selesaikanRuteAwal(hanyaCampaign){
  const jalur=location.pathname.replace(/^\/+|\/+$/g,"");
  const h=location.hash.slice(1)||jalur;
  if(!hanyaCampaign){
    if(h.includes("access_token")||h.includes("error=")||h.includes("error_description")){
      bukaAjukan(true);
      if(jalur==="daftar") history.replaceState(null,"","/daftar");
      return;
    }
    /* Rute awal/refresh memakai replaceState: /donasi menjadi
       /semua-galang-dana tanpa entri riwayat tambahan yang menjebak Back. */
    if(h==="daftar"){ bukaDaftar(true); return; }
    if(h.includes("ajukan")||h==="akun"){ bukaAjukan(true); return; }
    if(h==="tentang-kami"){ tampilHalaman("tentang",true); return; }
    if(PROGRAM_SAPA[h]){ bukaProgram(h,true); return; }
    if(h==="relawan"){ tampilHalaman("relawan",true); return; }
    if(h==="daftar-galang-dana"){ tampilHalaman("galang",true); return; }
    if(h==="semua-galang-dana"||h==="semua-campaign"||h==="donasi"){ tampilHalaman("daftar",true); return; }
    if(h==="laporan"){ tampilHalaman("laporan",true); return; }
    if(h==="program-mendesak"){ tampilHalaman("mendesak",true); return; }
    if(h==="program-unggulan"){ tampilHalaman("unggulan",true); return; }
    if(h==="program-jangka-panjang"){ tampilHalaman("panjang",true); return; }
    if(["kontak","syarat","privasi","faq"].includes(h)){ bukaInfo(h,true); return; }
  }
  /* Panggilan sesudah data tiba tidak boleh menafsirkan rute dikenal
     (mis. pengguna sudah pindah ke /donasi) sebagai slug campaign. */
  if(RUTE_DIKENAL.has(h)||h.length<=1||h.includes("access_token")||h.includes("error=")||h.includes("error_description")) return;
  let kunci=h; try{ kunci=decodeURIComponent(h); }catch(e){}
  const c=CAMPAIGNS.find(x=>x.slug===kunci||String(x.id)===kunci);
  if(c){
    bukaCampaign(c.id,true);
    if(new URLSearchParams(location.search).get("donasi")==="1") bukaFormulirDonasi(true);
  }else if(window.__campaignPublikDimuat||window.__campaignPublikGagal){
    periksaSlugTakDikenal(kunci);
  }else{
    document.documentElement.classList.add("muat-campaign");
  }
}
async function periksaSlugTakDikenal(kunci){
  /* Jangan mengubah halaman bila pengguna sudah pindah rute selagi
     pemeriksaan berjalan. */
  const alamatAwal=location.pathname+location.search+location.hash;
  const masihDiSlug=()=>location.pathname+location.search+location.hash===alamatAwal;
  if(!window.__campaignPublikDimuat&&!window.__campaignPublikGagal) return;
  let ditemukan=false, gagalPeriksa=false;
  try{
    const kolom=/^\d+$/.test(kunci)?"id":"slug";
    const nilai=kolom==="id"?Number(kunci):kunci;
    let hasil=await klienPublik().from("campaign_publik").select("id,slug,status").eq(kolom,nilai).maybeSingle();
    if(hasil.error&&(hasil.error.code==="42P01"||hasil.error.code==="PGRST205"||/campaign_publik.*(schema cache|does not exist|not found|could not find)/i.test(String(hasil.error.message||""))))
      hasil=await klienPublik().from("campaigns").select("id,slug,status").eq(kolom,nilai).maybeSingle();
    if(hasil.error) gagalPeriksa=true;
    else if(hasil.data&&["aktif","selesai"].includes(hasil.data.status)){
      ditemukan=true;
      const c=CAMPAIGNS.find(x=>x.id===hasil.data.id);
      if(c&&masihDiSlug()){
        bukaCampaign(c.id,true);
        if(new URLSearchParams(location.search).get("donasi")==="1") bukaFormulirDonasi(true);
      }
      return;
    }
  }catch(e){ gagalPeriksa=true; }
  if(!masihDiSlug()) return;
  tampilHalaman("beranda",true);
  const pengumuman=document.getElementById("pengumumanSitus");
  if(pengumuman){
    pengumuman.textContent=(gagalPeriksa||window.__campaignPublikGagal)
      ? "Galang dana belum dapat dimuat. Periksa koneksi internetmu, lalu muat ulang halaman ini."
      : "Maaf, galang dana dengan link \u201C"+kunci+"\u201D tidak ditemukan atau sudah tidak tampil. Berikut galang dana yang sedang berjalan.";
    pengumuman.classList.remove("sembunyi");
  }
}

/* ===== Program Kemanusiaan SAPA =====
   Halaman program khusus di bawah Tentang Kami. Isi ringkas (garis
   besar), dokumentasi memakai foto Kegiatan Relawan yang sama dengan
   halaman Relawan, donasi terhubung ke galang dana terkait yang sudah
   berjalan. Struktur/menu utama tidak berubah. */
let programAktif=null;
let timerProgram=null;
const FOTO_PROGRAM=n=>"https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/kegiatan-relawan-"+String(n).padStart(2,"0")+".jpg";
const PROGRAM_SAPA={
"gerbang-pelosok":{
  judul:"#GERBANGPELOSOK",
  sub:"Bantu Warga Pelosok Melanjutkan Perjalanan Pengobatannya",
  logo:"/assets/logo-relawan-sapa.svg",logoAlt:"Logo Volunteer SAPA Foundation",
  foto:[2,3,4,6],
  isi:`<p>#SahabatSAPA, bagi sebagian warga dhuafa di pelosok, berobat bukan hanya soal sampai ke rumah sakit. Ada perjalanan puluhan bahkan ratusan kilometer, rujukan berjenjang dari rumah sakit daerah hingga rumah sakit rujukan nasional, kendaraan dan pendamping, serta kebutuhan hidup selama jauh dari rumah. Memiliki BPJS pun bukan berarti seluruh kebutuhan perjalanan pengobatan itu terpenuhi.</p>
  <p>Di titik inilah relawan SAPA hadir melalui <b>Gerakan Bantu Warga Pelosok #GERBANGPELOSOK</b>: mengiringi warga yang membutuhkan agar perjalanan menuju, menjalani, dan melanjutkan pengobatan tidak berhenti hanya karena mereka tidak mampu melanjutkannya seorang diri. Sebagian sudah kami dampingi sejak sebelum Yayasan SAPA berdiri formal, dan pendampingan itu berlanjut sampai hari ini.</p>`,
  kisah:[
    ["wahyu","8 Tahun Perjuangan Wahyu","Didampingi relawan sejak sekitar 2018, dari rumah sakit daerah hingga RSUP Dr. Hasan Sadikin Bandung, melewati beberapa operasi hingga amputasi pada 2025. Ibunya yang sepuh berjualan sapu lidi dan bakul keliling."],
    ["givar","Givar dan Kelainan Matanya","Mengalami masalah mata sejak lahir, dirujuk dari Tasikmalaya ke RS Cicendo Bandung. Satu matanya harus diangkat dan kini memakai mata prostetik yang perlu diganti seiring pertumbuhannya."],
    ["putri","Putri Berobat Sejak Lahir","Ditinggal ayah sejak lahir dan diperjuangkan ibunya seorang diri. Jarak ke rumah sakit daerah saja sekitar 170 km, dan pengobatannya membutuhkan pendampingan berkelanjutan."]
  ],
  bantuan:["Pendampingan perjalanan dan proses pengobatan, dari daerah hingga rujukan nasional","Dukungan transportasi menuju fasilitas kesehatan atau rumah sakit rujukan","Penempatan di Rumah Singgah SAPA selama pengobatan","Alat bantu kesehatan dan kebutuhan pendukung sesuai hasil asesmen relawan","Dukungan nutrisi atau kebutuhan khusus sesuai rekomendasi tenaga kesehatan","Menghubungkan pasien dan keluarga dengan relawan, donatur, fasilitas, atau mitra yang dapat membantu"],
  penutup:`<p>Wahyu, Givar, dan Putri hanyalah sebagian dari warga yang sedang berjuang. Donasi melalui program ini tidak hanya untuk satu orang, melainkan untuk warga rentan yang sedang dalam pendampingan kami, disalurkan sesuai kebutuhan, urgensi, dan ketersediaan dana, lalu dilaporkan terbuka.</p>
  <p><b>Karena mereka tidak meminta untuk dikasihani. Mereka hanya membutuhkan dukungan agar perjalanan mereka tidak berhenti di tengah jalan.</b></p>`,
  donasiSlug:"antar-jemput-pasien",donasiLabel:"Donasi Sekarang",
  waTeks:"Halo Admin SAPA, saya ingin bertanya tentang program #GERBANGPELOSOK.",
  terkait:[["antar-jemput-pasien","Antar Jemput Pasien"],["biaya-pengobatan","Biaya Pengobatan untuk Sesama"],["rumah-singgah-pasien","Rumah Singgah Pasien"]]
},
"rumah-singgah-sapa":{
  judul:"Rumah Singgah SAPA",
  sub:"Berteduh, Berjuang, Sehat Bersama",
  logo:"/assets/logo-rumah-singgah.svg",logoAlt:"Logo Rumah Singgah SAPA",
  foto:[7,8,9,10],
  isi:`<p>Pasien dari pelosok yang dirujuk ke rumah sakit kota sering harus menunggu jadwal pemeriksaan atau tindakan berhari-hari, jauh dari rumah dan tanpa tempat menginap yang terjangkau. Keluarga pun ikut mendampingi dengan biaya yang tidak sedikit.</p>
  <p><b>Rumah Singgah SAPA</b> menjadi tempat berteduh sementara bagi pasien dan keluarganya selama menjalani pengobatan, agar mereka bisa beristirahat dengan layak, tetap dekat dengan rumah sakit, dan tidak putus di tengah jalan hanya karena tidak punya tempat tinggal sementara.</p>`,
  bantuan:["Tempat tinggal sementara bagi pasien dan keluarga pendamping","Dapur dan kebutuhan makan selama singgah","Pendampingan relawan selama proses pengobatan","Informasi dan bantuan administrasi rujukan","Koneksi ke program #GERBANGPELOSOK dan Layanan Ambulans SAPA bila dibutuhkan"],
  penutup:`<p>Donasi untuk Rumah Singgah SAPA membantu biaya sewa, operasional, dan kebutuhan harian pasien yang singgah. Penyalurannya dilaporkan terbuka di SAPA Sesama.</p>`,
  donasiSlug:"rumah-singgah-pasien",donasiLabel:"Donasi Sekarang",
  waTeks:"Halo Admin SAPA, saya ingin bertanya tentang Rumah Singgah SAPA.",
  terkait:[["rumah-singgah-pasien","Rumah Singgah Pasien"],["antar-jemput-pasien","Antar Jemput Pasien"]]
},
"layanan-ambulans-sapa":{
  judul:"Layanan Ambulans SAPA",
  sub:"Terhubung ke Ambulans Terdekat di Kota/Kabupaten Anda",
  logo:"",logoAlt:"",
  foto:[11,12,13,14],
  isi:`<p>SAPA Sesama membantu menghubungkan kebutuhan ambulans dengan ambulans terdekat di kota/kabupaten masing-masing, baik layanan gratis maupun berbayar, sesuai ketersediaan dan kesepakatan dengan penyedia di wilayah tersebut.</p>`,
  bantuan:["Pengantaran pasien menuju fasilitas kesehatan","Pengantaran pasien rujukan antar fasilitas kesehatan","Pengantaran jenazah sesuai ketentuan penyedia","Dihubungkan ke ambulans terdekat di kota/kabupaten Anda"],
  penutup:`<p>Data jaringan ambulans per wilayah sedang kami data ulang. Sampaikan kota/kabupaten dan kebutuhan Anda kepada Admin SAPA, kami bantu carikan yang terdekat.</p>`,
  donasiSlug:"ambulans",donasiLabel:"Donasi Sekarang",
  waTeks:"Halo Admin SAPA, saya membutuhkan layanan ambulans. Kota/kabupaten: ... Kebutuhan: ...",
  waLabel:"Pesan Ambulans via WhatsApp",
  terkait:[["ambulans","Ambulans Siaga untuk Sesama"],["perawatan-ambulans","Perawatan Ambulans"],["antar-jemput-pasien","Antar Jemput Pasien"]]
},
"santunan-sapa":{
  judul:"Santunan SAPA",
  sub:"Berbagi untuk Yatim, Lansia, dan Keluarga Rentan",
  logo:"",logoAlt:"",
  foto:[5,15,16,17],
  isi:`<p>Di sekitar kita ada anak yatim yang kehilangan sandaran, lansia yang hidup sendiri di usia senja, dan keluarga rentan yang berjuang memenuhi kebutuhan sehari-hari. <b>Santunan SAPA</b> menyalurkan bantuan langsung kepada mereka melalui relawan, dari pintu ke pintu.</p>
  <p>Setiap santunan disesuaikan dengan kebutuhan penerima, baik berupa uang santunan, paket sembako, maupun kebutuhan khusus lainnya, dan penyalurannya dilaporkan terbuka agar donatur tahu ke mana kebaikannya sampai.</p>`,
  bantuan:["Santunan anak yatim dan yatim piatu","Paket sembako dan santunan lansia dhuafa","Bantuan kebutuhan mendesak keluarga rentan","Penyaluran langsung oleh relawan dengan dokumentasi dan laporan terbuka"],
  penutup:`<p>Satu santunan dari kita bisa menjadi alasan mereka tersenyum hari ini. Bila berkenan, titipkan donasi terbaikmu melalui galang dana terkait di bawah ini.</p>`,
  donasiSlug:"santunan-yatim",donasiLabel:"Donasi Sekarang",
  waTeks:"Halo Admin SAPA, saya ingin bertanya tentang Santunan SAPA.",
  terkait:[["santunan-yatim","Santunan Yatim Piatu"],["sembakolansia","Paket Sembako untuk Lansia Dhuafa"],["santunan-lebaran","Santunan Lebaran"]]
}};

const PROGRAM_RINGKAS_BAWAAN={
"gerbang-pelosok":"Gerakan Bantu Warga Pelosok: mengiringi warga dhuafa melanjutkan perjalanan pengobatannya, dari kampung hingga rumah sakit rujukan.",
"rumah-singgah-sapa":"Tempat berteduh sementara bagi pasien dan keluarga yang berobat jauh dari rumah. Berteduh, Berjuang, Sehat Bersama.",
"layanan-ambulans-sapa":"SAPA menghubungkan kebutuhan ambulans dengan ambulans terdekat di kota/kabupaten Anda, gratis maupun berbayar sesuai ketersediaan wilayah.",
"santunan-sapa":"Santunan untuk anak yatim, lansia, dan keluarga rentan, disalurkan langsung oleh relawan dan dilaporkan terbuka."};
function fotoProgram(p){
  return (Array.isArray(p.foto)?p.foto:[]).map(f=>typeof f==="number"?FOTO_PROGRAM(f):urlAman(f)).filter(Boolean);
}
function paragrafProgram(teks){
  return String(teks||"").split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)
    .map(x=>"<p>"+escHTML(x).replace(/\n/g,"<br>")+"</p>").join("");
}
function segarkanKartuProgram(){
  Object.entries(PROGRAM_SAPA).forEach(([slug,p])=>{
    document.querySelectorAll('[data-program-chip="'+slug+'"]').forEach(el=>{ el.textContent=p.judul; });
    document.querySelectorAll('[data-program-kartu="'+slug+'"]').forEach(kartu=>{
      const gambar=kartu.querySelector(".program-gambar img");
      const foto=fotoProgram(p)[0];
      if(gambar&&foto) gambar.src=foto;
      const judul=kartu.querySelector("h4"); if(judul) judul.textContent=p.judul;
      const ringkas=kartu.querySelector(".program-isi p"); if(ringkas) ringkas.textContent=p.ringkas||PROGRAM_RINGKAS_BAWAAN[slug]||p.sub;
    });
  });
}
/* Pengaturan admin (settings.program_kemanusiaan, JSON) menimpa isi
   bawaan di atas. Teks admin selalu diperlakukan sebagai teks biasa,
   tautan/foto divalidasi, dan slug galang dana dibatasi formatnya. */
function terapkanPengaturanProgramKemanusiaan(nilai){
  let data=nilai;
  try{ if(typeof data==="string") data=JSON.parse(data||"{}"); }catch(e){ return; }
  if(!data||typeof data!=="object") return;
  const teks=(v,maks)=>typeof v==="string"?v.trim().slice(0,maks):"";
  const slugAman=v=>/^[a-z0-9][a-z0-9-]{0,80}$/.test(String(v||"").trim())?String(v).trim():"";
  Object.entries(PROGRAM_SAPA).forEach(([slug,p])=>{
    const o=data[slug]; if(!o||typeof o!=="object") return;
    ["judul","sub","ringkas","donasiLabel","waLabel"].forEach(k=>{ const v=teks(o[k],200); if(v) p[k]=v; });
    ["isiTeks","penutupTeks"].forEach(k=>{ const v=teks(o[k],12000); if(v) p[k]=v; });
    const wa=teks(o.waTeks,500); if(wa) p.waTeks=wa;
    const logo=urlAman(o.logo); if(logo) p.logo=logo;
    const logoAlt=teks(o.logoAlt,200); if(logoAlt) p.logoAlt=logoAlt;
    if(Array.isArray(o.foto)){
      const foto=o.foto.map(f=>urlAman(f)).filter(Boolean).slice(0,12);
      if(foto.length) p.foto=foto;
    }
    if(Array.isArray(o.bantuan)){
      const bantuan=o.bantuan.map(b=>teks(b,500)).filter(Boolean).slice(0,20);
      if(bantuan.length) p.bantuan=bantuan;
    }
    const donasi=slugAman(o.donasiSlug); if(donasi) p.donasiSlug=donasi;
    if(Array.isArray(o.terkait)){
      const terkait=o.terkait.map(t=>Array.isArray(t)?[slugAman(t[0]),teks(t[1],200)]:null)
        .filter(t=>t&&t[0]&&t[1]).slice(0,12);
      if(terkait.length) p.terkait=terkait;
    }
    if(Array.isArray(o.kisah)){
      const kisah=o.kisah.map(t=>Array.isArray(t)?[slugAman(t[0]),teks(t[1],200),teks(t[2],1000)]:null)
        .filter(t=>t&&t[0]&&t[1]).slice(0,12);
      if(kisah.length) p.kisah=kisah;
    }
  });
  segarkanKartuProgram();
  if(programAktif&&document.getElementById("hal-program")?.classList.contains("tampil"))
    bukaProgram(programAktif,true);
}
function bukaCampaignSlug(slug){
  const c=CAMPAIGNS.find(x=>x.slug===slug);
  if(c){ bukaCampaign(c.id); return; }
  history.pushState(null,"","/"+slug);
  selesaikanRuteAwal(true);
}

function pesanAmbulansWA(){
  const v=id=>(document.getElementById(id)?.value||"").trim();
  const teks=["Halo Admin SAPA, saya membutuhkan layanan ambulans.",
    "Kota/kabupaten: "+(v("ambWilayah")||"..."),
    "Kebutuhan: "+(v("ambKebutuhan")||"..."),
    "Pilihan layanan: "+(v("ambPilihan")||"Gratis atau berbayar, mohon info yang tersedia"),
    "Tujuan: "+(v("ambTujuan")||"..."),
    v("ambCatatan")?"Catatan: "+v("ambCatatan"):""].filter(Boolean).join("\n");
  window.open("https://wa.me/6281214444922?text="+encodeURIComponent(teks),"_blank","noopener");
}
function bukaAmbulans(lewatKembali){
  programAktif="layanan-ambulans-sapa";
  const wadah=document.getElementById("programIsi");
  if(!wadah) return;
  const foto=fotoProgram(PROGRAM_SAPA["layanan-ambulans-sapa"])[0]||"";
  wadah.innerHTML=`
    <div class="amb-hero">
      <span class="amb-chip">LAYANAN AMBULANS SAPA</span>
      <h2>Butuh Ambulans? Kami Bantu Hubungkan ke yang Terdekat</h2>
      <p>SAPA Sesama menghubungkan kebutuhan ambulans Anda dengan ambulans terdekat di kota/kabupaten masing-masing. Ada layanan <b>gratis</b> dan ada yang <b>berbayar</b>; pilihan, biaya, dan ketersediaannya kami sampaikan terbuka sebelum Anda memutuskan, sesuai data penyedia di wilayah tersebut.</p>
      <div class="amb-aksi">
        <a class="amb-wa" href="#" onclick="pesanAmbulansWA();return false;">Pesan via WhatsApp Admin SAPA</a>
        <a class="amb-darurat" href="tel:112">Darurat: Hubungi 112</a>
      </div>
      <p style="margin-top:14px;font-size:14px">Keadaan darurat yang mengancam nyawa: hubungi <b>112</b> atau PSC setempat lebih dulu, jangan menunggu balasan WhatsApp.</p>
    </div>
    ${foto?`<div class="relawan-banner" style="margin-top:16px"><img class="relawan-slide aktif" loading="lazy" decoding="async" src="${escHTML(foto)}" alt="Dokumentasi layanan ambulans SAPA"></div>`:""}
    <div class="kotak-putih" style="margin-top:22px;line-height:1.7;color:#3c4f5e">
      <h3 style="color:var(--biru-gelap)">Pilih Wilayah dan Kebutuhan Anda</h3>
      <p>Isi kota/kabupaten tempat pasien berada, lalu tekan tombol WhatsApp. Pesan Anda terisi otomatis dan Admin SAPA membantu mencarikan ambulans terdekat. Data jaringan per wilayah sedang kami data ulang, jadi nama penyedia dan tarif belum kami tampilkan di halaman ini agar tidak menyesatkan.</p>
      <div class="amb-form">
        <div><label for="ambWilayah">Kota/Kabupaten pasien</label><input id="ambWilayah" placeholder="mis. Kab. Tasikmalaya"></div>
        <div><label for="ambKebutuhan">Kebutuhan</label><select id="ambKebutuhan"><option>Antar pasien ke fasilitas kesehatan</option><option>Rujukan antar fasilitas kesehatan</option><option>Antar jenazah</option><option>Kebutuhan lain</option></select></div>
        <div><label for="ambPilihan">Pilihan layanan</label><select id="ambPilihan"><option>Gratis atau berbayar, mohon info yang tersedia</option><option>Utamakan yang gratis</option><option>Berbayar tidak apa-apa, yang tercepat</option></select></div>
        <div><label for="ambTujuan">Tujuan</label><input id="ambTujuan" placeholder="Nama rumah sakit / alamat tujuan"></div>
        <div class="penuh"><label for="ambCatatan">Catatan</label><textarea id="ambCatatan" rows="2" placeholder="Kondisi pasien, waktu dibutuhkan, dan keterangan lain"></textarea></div>
      </div>
      <div class="amb-aksi"><a class="amb-wa" href="#" onclick="pesanAmbulansWA();return false;">Kirim ke WhatsApp Admin SAPA</a></div>
      <p style="margin-top:10px;font-size:14px">Admin SAPA: <a href="https://wa.me/6281214444922" target="_blank" rel="noopener" style="color:var(--biru-gelap);font-weight:700">+62 812-1444-4922</a></p>
      <h3 style="color:var(--biru-gelap);margin-top:26px">Jaringan Wilayah</h3>
      <div class="amb-grid">
        <div class="amb-kartu"><h3>Ambulans Gratis</h3><p>Untuk warga yang tidak mampu, sesuai syarat dan ketersediaan penyedia di wilayahnya.</p><span class="amb-status">Jaringan wilayah sedang didata</span></div>
        <div class="amb-kartu"><h3>Ambulans Berbayar</h3><p>Biaya disampaikan terbuka oleh penyedia sebelum berangkat, tanpa biaya tersembunyi dari SAPA.</p><span class="amb-status">Jaringan wilayah sedang didata</span></div>
        <div class="amb-kartu"><h3>Antar Kota/Kabupaten</h3><p>Rujukan dan pengantaran jarak jauh dihubungkan ke penyedia terdekat dari titik jemput.</p><span class="amb-status">Jaringan wilayah sedang didata</span></div>
      </div>
      <h3 style="color:var(--biru-gelap);margin-top:26px">Cara Memesan</h3>
      <ol style="padding-left:20px;margin:0">
        <li>Isi kota/kabupaten dan kebutuhan Anda di atas.</li>
        <li>Kirim ke WhatsApp Admin SAPA, pesan terisi otomatis.</li>
        <li>Admin mencarikan ambulans terdekat dan menyampaikan pilihan gratis atau berbayar beserta biayanya.</li>
        <li>Anda memutuskan, lalu dihubungkan langsung dengan penyedianya.</li>
      </ol>
      <div class="program-aksi">
        <button type="button" class="tombol tombol-merah" style="padding:13px 28px;border-radius:99px" onclick="bukaCampaignSlug('ambulans')">Donasi untuk Ambulans</button>
        <a class="tombol" style="padding:13px 28px;border-radius:99px;background:linear-gradient(135deg,#0aa6bd,#1faa6b);color:#fff;font-weight:700" href="#" onclick="pesanAmbulansWA();return false;">Pesan Ambulans via WhatsApp</a>
      </div>
    </div>`;
  tampilHalaman("program",lewatKembali);
  document.title="Layanan Ambulans SAPA | SAPA Sesama";
  if(timerProgram) clearInterval(timerProgram);
}

function bukaProgram(slug,lewatKembali){
  if(slug==="layanan-ambulans-sapa"){ bukaAmbulans(lewatKembali); return; }
  const p=PROGRAM_SAPA[slug];
  if(!p){ tampilHalaman("tentang",lewatKembali); return; }
  programAktif=slug;
  const wadah=document.getElementById("programIsi");
  if(!wadah) return;
  const daftarFoto=fotoProgram(p);
  const slides=daftarFoto.map((src,i)=>`<img class="relawan-slide${i===0?" aktif":""}" loading="lazy" decoding="async" src="${escHTML(src)}" alt="Dokumentasi ${escHTML(p.judul)}">`).join("");
  const kisah=p.kisah?`<h3 style="margin:24px 0 4px">Kisah yang Sedang Kami Iringi</h3><div class="program-kisah">${p.kisah.map(k=>`<button type="button" onclick="bukaCampaignSlug('${k[0]}')"><b>${escHTML(k[1])}</b><span>${escHTML(k[2])}</span><span class="program-tautan" style="display:block;margin-top:8px">Lihat Galang Dananya &rsaquo;</span></button>`).join("")}</div>`:"";
  const galeri=`<h3 style="margin:24px 0 4px">Dokumentasi Kegiatan</h3><div class="program-galeri">${daftarFoto.map(src=>`<img loading="lazy" decoding="async" src="${escHTML(src)}" alt="Dokumentasi kegiatan ${escHTML(p.judul)}">`).join("")}</div>`;
  const terkait=`<h3 style="margin:24px 0 4px">Galang Dana Terkait</h3><div class="program-chip-baris" style="margin-top:10px">${p.terkait.map(t=>`<button class="program-chip" onclick="bukaCampaignSlug('${t[0]}')">${escHTML(t[1])}</button>`).join("")}<button class="program-chip" onclick="tampilHalaman('laporan')">Lihat Laporan Penyaluran</button></div>`;
  wadah.innerHTML=`
    <h2 class="judul-bagian">${escHTML(p.judul)}</h2>
    <p class="subjudul">${escHTML(p.sub)}</p>
    <div class="relawan-banner" id="programBanner" aria-label="Foto kegiatan ${escHTML(p.judul)}">${slides}</div>
    <div class="kotak-putih" style="margin-top:22px;line-height:1.75;color:#3c4f5e">
      ${p.logo?`<img class="program-logo" loading="lazy" decoding="async" src="${escHTML(urlAman(p.logo))}" alt="${escHTML(p.logoAlt)}">`:""}
      ${p.isiTeks?paragrafProgram(p.isiTeks):p.isi}
      ${kisah}
      <h3 style="margin:24px 0 8px">Bentuk Bantuan</h3>
      <ul style="padding-left:20px;margin:0">${p.bantuan.map(b=>`<li>${escHTML(b)}</li>`).join("")}</ul>
      <div style="margin-top:16px">${p.penutupTeks?paragrafProgram(p.penutupTeks):p.penutup}</div>
      ${galeri}
      ${terkait}
      <div class="program-aksi">
        <button type="button" class="tombol tombol-merah" style="padding:13px 28px;border-radius:99px" onclick="bukaCampaignSlug('${p.donasiSlug}')">${escHTML(p.donasiLabel)}</button>
        <a class="tombol" style="padding:13px 28px;border-radius:99px;background:linear-gradient(135deg,#0aa6bd,#1faa6b);color:#fff;font-weight:700" href="https://wa.me/6281214444922?text=${encodeURIComponent(p.waTeks)}" target="_blank" rel="noopener">${escHTML(p.waLabel||"Hubungi Admin SAPA")}</a>
      </div>
    </div>`;
  tampilHalaman("program",lewatKembali);
  document.title=p.judul+" | SAPA Sesama";
  if(timerProgram) clearInterval(timerProgram);
  const banner=document.getElementById("programBanner");
  if(banner&&daftarFoto.length>1){
    let urut=0,jeda=false,awalX=null;
    const gambar=[...banner.querySelectorAll(".relawan-slide")];
    const tampil=i=>{ gambar[urut]?.classList.remove("aktif"); urut=(i+gambar.length)%gambar.length; gambar[urut]?.classList.add("aktif"); };
    timerProgram=setInterval(()=>{ if(!jeda&&!document.hidden&&document.getElementById("hal-program").classList.contains("tampil")) tampil(urut+1); },3000);
    banner.addEventListener("pointerdown",e=>{ awalX=e.clientX; jeda=true; });
    banner.addEventListener("pointerup",e=>{ if(awalX===null) return; const g=e.clientX-awalX; awalX=null; if(Math.abs(g)>40) tampil(urut+(g<0?1:-1)); setTimeout(()=>{jeda=false;},3000); });
  }
}

function gulirKe(sel){
  const el=document.querySelector(sel); if(!el) return;
  if(el.style.display==="none") el.style.display="grid";
  el.scrollIntoView({behavior:"smooth"});
}

function kartuHTML(c){
  const persen=persenCampaign(c);
  const foto=urlAman(c.foto);
  const warna=/^linear-gradient\([#0-9a-zA-Z,()%\.\s-]+\)$/.test(c.warna||"")?c.warna:"linear-gradient(120deg,#0a5a84,#0aa6bd)";
  return `<article class="kartu" onclick="bukaCampaign(${Number(c.id)||0})">
    <div class="sampul" style="background:${warna}">${foto?`<img src="${escHTML(foto)}" alt="Sampul galang dana" loading="lazy" decoding="async" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:escHTML(c.kategori||"SAPA Sesama")}</div>
    <div class="isi">
      <h3>${escHTML(c.judul)}</h3>
      <div class="penggalang">${campaignTerverifikasi(c)?'<span class="verif" title="Terverifikasi SAPA Sesama">&#10003;</span> ':""}<b>${escHTML(c.namaTampilPenggalang||c.penggalang)}</b></div>
      <div class="bar"><i style="width:${persen}%"></i></div>
      <div class="angka"><span><b>${rp(c.terkumpul)}</b> terkumpul</span><span>${persen}%</span></div>
      <div class="angka"><span>${jumlahDonatur(c)} Donatur</span><span>${escHTML(labelSisaHari(c))}</span></div>
    </div></article>`;
}
let timerKatalog=[];
function renderDaftar(){
  const w=document.getElementById("daftarKatalog");
  if(!w) return;
  if(!window.__campaignPublikDimuat&&!window.__campaignPublikGagal){
    w.innerHTML='<div class="katalog-baris" style="margin-top:0"><h3 style="margin:0">Semua Galang Dana <small>memuat\u2026</small></h3><p style="color:var(--abu);margin-top:10px">Memuat seluruh galang dana\u2026</p></div>';
    return;
  }
  if(window.__campaignPublikGagal&&!CAMPAIGNS.length){
    w.innerHTML='<div class="katalog-baris" style="margin-top:0"><h3 style="margin:0">Semua Galang Dana</h3><p style="color:var(--abu);margin-top:10px">Galang dana belum dapat dimuat. Periksa koneksi internetmu, lalu <button type="button" onclick="location.reload()" style="border:none;background:none;color:var(--biru);font-weight:700;cursor:pointer;padding:0">muat ulang halaman</button>.</p></div>';
    return;
  }
  timerKatalog.forEach(t=>clearInterval(t)); timerKatalog=[];
  const perKategori=KATEGORI.filter(k=>k!=="Semua").map(k=>CAMPAIGNS.filter(c=>indukCampaign(c)===k)).filter(a=>a.length);
  const tercampur=[];
  for(let i=0;tercampur.length<CAMPAIGNS.length;i++){
    let ada=false;
    perKategori.forEach(a=>{ if(a[i]){ tercampur.push(a[i]); ada=true; } });
    if(!ada) break;
  }
  const baris=[[],[],[]];
  tercampur.forEach((c,i)=>baris[i%3].push(c));
  w.innerHTML=`<div class="katalog-baris" style="margin-top:0">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <h3 style="margin:0">Semua Galang Dana <small>${CAMPAIGNS.length} galang dana</small></h3>
      </div>
    </div>`+baris.map((isi,i)=>isi.length?`<div class="katalog-baris" style="margin-top:${i?8:14}px">
      <div class="katalog-jalur katalog-otomatis" data-baris="${i}">${isi.map(kartuHTML).join("")}</div>
    </div>`:"").join("");
  w.querySelectorAll(".katalog-otomatis").forEach((jalur,i)=>{
    let berhenti=false;
    const jeda=()=>{berhenti=true;};
    const jalan=()=>{berhenti=false;};
    jalur.addEventListener("pointerdown",jeda);
    jalur.addEventListener("pointerup",jalan);
    jalur.addEventListener("pointercancel",jalan);
    jalur.addEventListener("mouseenter",jeda);
    jalur.addEventListener("mouseleave",jalan);
    timerKatalog.push(setInterval(()=>{
      if(berhenti || !document.body.contains(jalur) || jalur.offsetParent===null) return;
      const kartu=jalur.querySelector(".kartu");
      const langkah=kartu?kartu.offsetWidth+16:288;
      if(jalur.scrollLeft+jalur.clientWidth>=jalur.scrollWidth-8) jalur.scrollTo({left:0,behavior:"smooth"});
      else jalur.scrollBy({left:langkah,behavior:"smooth"});
    },3000+i*700));
  });
}

function geserKatalog(tombol,arah){
  const jalur=tombol.closest(".katalog-baris").querySelector(".katalog-jalur");
  jalur.scrollBy({left:arah*Math.round(jalur.clientWidth*0.8),behavior:"smooth"});
}
function renderKategori(){
  const w=document.getElementById("pilihKategori");
  if(!w) return;
  w.innerHTML = `<option value="Semua">Pilih kategori kebaikanmu</option>` + Object.entries(POHON_KATEGORI).map(([induk,subs])=>
    `<optgroup label="${escHTML(induk)}"><option value="${escHTML(induk)}">Semua ${escHTML(induk)}</option>` +
    subs.map(k=>`<option value="${escHTML(POHON_KATEGORI[k]?induk+"::"+k:k)}">${escHTML(k)}</option>`).join("") + `</optgroup>`).join("");
  w.value = kategoriAktif;
}
function pilihKategori(k,tanpaGulir){
  k=normalKategori(k); modeDaftarKhusus=null;
  kategoriAktif=k; renderKategori(); renderCampaign(); if(k==="Semua") renderDaftar();
  const judul=document.getElementById("judulJembatan");
  if(judul) judul.textContent = k==="Semua" ? "Jembatan Kebaikan" : "Jembatan Kebaikan — "+String(k).split("::").pop();
  if(tanpaGulir) return;
  const bagian=document.getElementById("daftar-galang dana");
  if(bagian) bagian.scrollIntoView({behavior:"smooth",block:"start"});
}

/* Seret mouse untuk jalur Jembatan Kebaikan di desktop/PC saja.
   Di HP tampilannya daftar 2 kartu, jadi penangan ini tidak jalan
   pada lebar HP. Klik kartu sesudah menyeret ditahan agar tidak
   membuka campaign tanpa sengaja. */
function pasangGeserJembatan(grid){
  if(!grid || grid.dataset.geserTerpasang) return;
  grid.dataset.geserTerpasang="1";
  let awalX=null, awalGeser=0, menyeret=false, baruDigeser=false;
  grid.addEventListener("dragstart",e=>e.preventDefault());
  grid.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="mouse" || e.button!==0 || window.innerWidth<=820) return;
    awalX=e.clientX; awalGeser=grid.scrollLeft; menyeret=false;
  });
  grid.addEventListener("pointermove",e=>{
    if(awalX===null || e.pointerType!=="mouse") return;
    const dx=e.clientX-awalX;
    if(!menyeret && Math.abs(dx)>4){
      menyeret=true;
      grid.classList.add("sedang-digeser");
      try{ grid.setPointerCapture(e.pointerId); }catch(err){}
    }
    if(menyeret) grid.scrollLeft=awalGeser-dx;
  });
  const selesai=e=>{
    if(awalX===null) return;
    awalX=null;
    if(menyeret){
      menyeret=false;
      baruDigeser=true;
      grid.classList.remove("sedang-digeser");
      setTimeout(()=>{ baruDigeser=false; },150);
    }
  };
  grid.addEventListener("pointerup",selesai);
  grid.addEventListener("pointercancel",selesai);
  grid.addEventListener("click",e=>{
    if(baruDigeser){ e.stopPropagation(); e.preventDefault(); baruDigeser=false; }
  },true);
}
function renderCampaign(filterTeks=""){
  const grid=document.getElementById("gridCampaign");
  if(!grid) return;
  if(!window.__campaignPublikDimuat&&!window.__campaignPublikGagal){
    const pesan='<p style="color:var(--abu)">Memuat galang dana\u2026</p>';
    grid.innerHTML=pesan;
    const gridSemuaAwal=document.getElementById("gridSemua");
    if(gridSemuaAwal) gridSemuaAwal.innerHTML="";
    return;
  }
  if(window.__campaignPublikGagal&&!CAMPAIGNS.length){
    grid.innerHTML='<p style="color:var(--abu)">Galang dana belum dapat dimuat. Periksa koneksi internetmu, lalu muat ulang halaman.</p>';
    const gridSemuaGagal=document.getElementById("gridSemua");
    if(gridSemuaGagal) gridSemuaGagal.innerHTML="";
    return;
  }
  let daftar;
  if(modeDaftarKhusus&&modeDaftarKhusus.jenis==="sapa"&&!filterTeks){
    daftar=CAMPAIGNS.filter(c=>c.penggalang==="SAPA Sesama");
  }else{
    daftar=CAMPAIGNS.filter(c=>cocokKategori(c,kategoriAktif) && String(c.judul||"").toLowerCase().includes(filterTeks.toLowerCase()));
  }
  const kosong=document.getElementById("hasilKosong");
  if(kosong) kosong.classList.toggle("sembunyi", daftar.length>0);
  grid.innerHTML = daftar.slice(0,6).map(kartuHTML).join("");
  pasangGeserJembatan(grid);
  const gridSemua=document.getElementById("gridSemua");
  const katalog=document.getElementById("daftarKatalog");
  if(gridSemua) gridSemua.innerHTML = daftar.map(kartuHTML).join("");
  if(gridSemua && katalog){
    const semuaKategori = kategoriAktif==="Semua" && !filterTeks && !modeDaftarKhusus;
    gridSemua.style.display = semuaKategori ? "none" : "";
    katalog.style.display = semuaKategori ? "" : "none";
  }
  const aturStat=(id,nilai)=>{ const el=document.getElementById(id); if(el) el.textContent=nilai; };
  aturStat("stat-terkumpul",rp(CAMPAIGNS.reduce((a,c)=>a+(Number(c.terkumpul)||0),0)));
  aturStat("stat-galang dana",CAMPAIGNS.length);
  aturStat("stat-donatur",CAMPAIGNS.reduce((a,c)=>a+jumlahDonatur(c),0) + "+");
  aturStat("stat-tersalurkan",rp(CAMPAIGNS.reduce((a,c)=>a+(Number(c.dicairkan)||0),0)||DANA_TERSALURKAN));
  ["stat-program","stat-program-relawan"].forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent=CAMPAIGNS.length; });
  ["stat-terbantu","stat-terbantu-relawan"].forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent=CAMPAIGNS.filter(c=>(Number(c.dicairkan)||0)>0).length; });
  sesuaikanStat();
}
function sesuaikanStat(){
  document.querySelectorAll(".stat b").forEach(el=>{
    let ukuran = 22;
    el.style.fontSize = ukuran + "px";
    while (el.scrollWidth > el.clientWidth && ukuran > 12) {
      ukuran -= 1;
      el.style.fontSize = ukuran + "px";
    }
  });
}
window.addEventListener("resize", sesuaikanStat);
const RINCIAN_BAWAAN={"Wahyu": [["Kaki palsu & penyesuaian", 21250000], ["Pengobatan & kontrol lanjutan", 10200000], ["Transportasi & akomodasi berobat", 5100000], ["Pendampingan relawan", 3400000], ["Kebutuhan penunjang pemulihan", 2550000], ["Operasional yayasan/lembaga pendamping (maks 10%)", 5000000], ["Pengembangan & pemeliharaan platform SAPA Sesama (5%)", 2500000], ["Biaya optimasi/iklan", 0], ["Biaya admin bank & pembayaran", 0], ["Subsidi silang program", 0]], "Noval": [["Operasi lanjutan & tindakan medis di Bandung", 25500000], ["Obat-obatan & kebutuhan perawatan", 34000000], ["Pendampingan & pemantauan oleh relawan SAPA", 17000000], ["Transportasi, akomodasi & kebutuhan penunjang pemulihan", 11475000], ["Operasional yayasan/lembaga pendamping (maks 10%)", 10350000], ["Pengembangan & pemeliharaan platform SAPA Sesama (5%)", 5175000], ["Biaya optimasi/iklan", 0], ["Biaya admin bank & pembayaran", 0], ["Subsidi silang program", 0]], "Givar": [["Operasi mata", 17000000], ["Bola mata palsu baru", 12750000], ["Transportasi & akomodasi ke Bandung", 6800000], ["Pendampingan selama pengobatan", 5950000], ["Operasional yayasan/lembaga pendamping (maks 10%)", 5000000], ["Pengembangan & pemeliharaan platform SAPA Sesama (5%)", 2500000], ["Biaya optimasi/iklan", 0], ["Biaya admin bank & pembayaran", 0], ["Subsidi silang program", 0]], "Aulia": [["Pengobatan & kemoterapi berkala", 18700000], ["Resep obat di luar BPJS", 8500000], ["Transportasi Tasikmalaya–Bandung", 7650000], ["Kebutuhan selama pengobatan & tempat tinggal sementara", 7650000], ["Operasional yayasan/lembaga pendamping (maks 10%)", 5000000], ["Pengembangan & pemeliharaan platform SAPA Sesama (5%)", 2500000], ["Biaya optimasi/iklan", 0], ["Biaya admin bank & pembayaran", 0], ["Subsidi silang program", 0]], "Rehan": [["Pengobatan & pemeriksaan lanjutan", 12750000], ["Susu khusus rekomendasi dokter", 5100000], ["Pendampingan selama perawatan", 4250000], ["Kebutuhan penunjang lainnya", 3400000], ["Operasional yayasan/lembaga pendamping (maks 10%)", 3000000], ["Pengembangan & pemeliharaan platform SAPA Sesama (5%)", 1500000], ["Biaya optimasi/iklan", 0], ["Biaya admin bank & pembayaran", 0], ["Subsidi silang program", 0]], "Putri": [["Biaya rumah sakit & tindakan medis", 114750000], ["Pengobatan & perawatan lanjutan", 25500000], ["Kebutuhan penunjang pengobatan", 38250000], ["Pendampingan & pemantauan oleh relawan SAPA", 17000000], ["Operasional yayasan/lembaga pendamping (maks 10%)", 23000000], ["Pengembangan & pemeliharaan platform SAPA Sesama (5%)", 11500000], ["Biaya optimasi/iklan", 0], ["Biaya admin bank & pembayaran", 0], ["Subsidi silang program", 0]]};
const POS_RINCIAN_BAKU=["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping","Operasional Yayasan SAPA (maks 10%)","Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)","Estimasi Biaya Optimasi/Iklan"];
/* Standar rincian satu untuk semua campaign: tidak ada pos khusus
   per campaign. Sub rincian pos lama yang namanya khusus program
   dipindah ke poin 1 Kebutuhan Utama Program (bila poin 1 masih
   kosong) atau poin 2 Kebutuhan Lainnya (bila poin 1 sudah terisi);
   campaign kesehatan perorangan mengikuti pos kesehatan baku.
   Nominal dan total tidak berubah. */
function targetPosKhusus(nama,daftar,program){
  const low=String(nama||"").toLowerCase();
  if(program){
    const utama=daftar.find(r=>r[0]==="Kebutuhan Utama Program");
    const nilaiUtama=utama?(Array.isArray(utama[2])&&utama[2].length?utama[2].reduce((a,x)=>a+(Number(x[1])||0),0):(Number(utama[1])||0)):0;
    return nilaiUtama>0?"Kebutuhan Lainnya":"Kebutuhan Utama Program";
  }
  if(low.includes("rumah sakit")||low.includes("operasi")||low.includes("tindakan medis")||low.includes("kemoterapi")) return "Biaya Rumah Sakit";
  if(low.includes("transport")||low.includes("akomodasi")||low.includes("penginapan")||low.includes("makan pendamping")) return "Operasional Pengobatan";
  if(low.includes("penunjang")||low.includes("obat")||low.includes("alat bantu")||low.includes("susu khusus")) return "Kebutuhan Penunjang Pengobatan";
  return "Kebutuhan Lainnya";
}
function kelompokkanRincian(daftar,program){
  daftar=(daftar||[]).filter(r=>Array.isArray(r)).map(r=>r[0]==="Operasional Yayasan SAPA Tasikmalaya (maks 10%)"?["Operasional Yayasan SAPA (maks 10%)",r[1],r[2]]:r);
  const adaSub=daftar.some(r=>Array.isArray(r[2])&&r[2].length);
  const kesehatan=!program;
  const grup={};
  const tambah=(pos,subs,nominal)=>{
    if(!grup[pos]) grup[pos]=[pos,0,[]];
    grup[pos][1]+=nominal;
    (subs||[]).forEach(x=>grup[pos][2].push(normalSubRincian(x)));
  };
  if(adaSub||daftar.some(r=>POS_RINCIAN_BAKU.includes(r[0]))){
    daftar.forEach(r=>{
      const nama=String(r[0]||""), subs=Array.isArray(r[2])?r[2]:[];
      const nominal=subs.length?subs.reduce((a,x)=>a+normalSubRincian(x)[1],0):(Number(r[1])||0);
      let target=nama;
      if(program&&["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(nama)) target=targetPosKhusus(nama,daftar,true);
      else if(kesehatan&&nama==="Kebutuhan Utama Program") target="Kebutuhan Lainnya";
      else if(!POS_RINCIAN_BAKU.includes(nama)) target=targetPosKhusus(nama,daftar,program);
      const subPindah=subs.length?subs:(nominal>0&&target!==nama?[[nama,nominal,nominal,1]]:[]);
      tambah(target,subPindah,nominal);
    });
    return POS_RINCIAN_BAKU.filter(nama=>grup[nama]).map(nama=>grup[nama]);
  }
  daftar.forEach(r=>{
    const n=String(r[0]), low=n.toLowerCase(), v=Number(r[1])||0;
    if(low.includes("operasional yayasan")) tambah("Operasional Yayasan SAPA (maks 10%)",null,v);
    else if(low.includes("platform")) tambah("Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)",null,v);
    else if(low.includes("iklan")) tambah("Estimasi Biaya Optimasi/Iklan",null,v);
    else if(low.includes("admin bank")) { /* realisasi, bukan rencana */ }
    else if(low.includes("subsidi silang")) tambah("Subsidi Silang Program",null,v);
    else if(low.includes("kebutuhan lainnya")) tambah("Kebutuhan Lainnya",null,v);
    else if(low.includes("kebutuhan utama")) tambah(program?"Kebutuhan Utama Program":"Kebutuhan Lainnya",null,v);
    else if(low.includes("pendampingan")||low.includes("relawan")||low.includes("operasional program")) tambah("Operasional Lembaga/Relawan Pendamping",[[n,v,v,1]],v);
    else if(program) tambah("Kebutuhan Utama Program",[[n,v,v,1]],v);
    else tambah(targetPosKhusus(n,daftar,false),[[n,v,v,1]],v);
  });
  return POS_RINCIAN_BAKU.filter(nama=>grup[nama]).map(nama=>grup[nama]);
}
function programCampaign(c,daftar){
  return String(c.jenisCampaign||c.jenis_campaign||"")==="program"||String(c.penggalang||"")==="SAPA Sesama";
}
function normalSubRincian(sub){
  const jumlahLama=Number(sub&&sub[1])||0;
  const harga=sub&&sub[2]!=null?Math.max(0,Number(sub[2])||0):jumlahLama;
  const banyak=sub&&sub[3]!=null?Math.max(0,Number(sub[3])||0):1;
  return [sub?sub[0]||"":"",Math.round(harga*banyak),harga,banyak];
}
function labelSubRincian(sub){
  const x=normalSubRincian(sub);
  return escHTML(x[0])+" ("+rp(x[2])+" × "+x[3]+")";
}
function perbaruiJumlahBaris(baris,hargaKelas,banyakKelas,jumlahKelas){
  if(!baris) return 0;
  const harga=Math.max(0,Number(baris.querySelector("."+hargaKelas)?.value||0));
  const banyak=Math.max(0,Number(baris.querySelector("."+banyakKelas)?.value||0));
  const jumlah=Math.round(harga*banyak);
  const el=baris.querySelector("."+jumlahKelas); if(el) el.value=jumlah;
  return jumlah;
}
function rincianCampaign(c){
  let daftar=[];
  /* Struktur terkunci: kesehatan satu penerima = pos kesehatan;
     program umum & non-kesehatan satu penerima = Kebutuhan Utama/Lainnya. */
  const program=programCampaign(c,c.rincian)||indukCampaign(c)!=="Kesehatan";
  if(c.rincian && c.rincian.length) daftar=kelompokkanRincian(c.rincian,program);
  else for(const k in RINCIAN_BAWAAN) if(c.judul.includes(k)){ daftar=kelompokkanRincian(RINCIAN_BAWAAN[k],false); break; }
  if(!daftar.length) return [];
  const kesehatan=!program&&(indukCampaign(c)==="Kesehatan"||daftar.some(r=>["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(r[0])));
  const pribadi=String(c.jenisPengaju||"").toLowerCase()==="pribadi";
  const baku=kesehatan
    ? ["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping","Operasional Yayasan SAPA (maks 10%)","Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)","Estimasi Biaya Optimasi/Iklan"]
    : ["Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping","Operasional Yayasan SAPA (maks 10%)","Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)","Estimasi Biaya Optimasi/Iklan"];
  const peta={}; daftar.forEach(r=>{ peta[r[0]]=r; });
  return baku.filter(nama=>!(pribadi&&nama==="Operasional Lembaga/Relawan Pendamping"))
             .map(nama=>peta[nama]||[nama,0,[]]);
}

function keteranganHasil(el,jenis,teks){
  if(!el) return;
  const gaya={
    berhasil:"background:#e7f6ec;border:1px solid #a9dcbc;color:#146c2e",
    perbaiki:"background:#fff6e0;border:1px solid #f0d9a0;color:#8a5a12",
    belum:"background:#fff6e0;border:1px solid #f0d9a0;color:#8a5a12",
    gagal:"background:#fde8e8;border:1px solid #f0b4b4;color:#9c1f1f"
  };
  el.style.cssText=(gaya[jenis]||gaya.berhasil)+";border-radius:10px;padding:11px 13px;font-size:14px;margin:0;display:block";
  el.scrollIntoView({behavior:"smooth",block:"center"});
  el.textContent=teks;
}
/* Angka publik disegarkan dari database: jumlah donatur tercatat (bukan
   panjang daftar doa yang dibatasi), terkumpul, dicairkan, fee, verifikasi,
   dan Pixel/Tag per campaign. tahap2.js tidak meneruskan kolom-kolom ini. */
let segarAngkaTerakhir=0, segarAngkaBerjalan=false;
async function segarkanAngkaCampaign(paksa){
  const kini=Date.now();
  if(segarAngkaBerjalan||(!paksa&&kini-segarAngkaTerakhir<30000)) return;
  segarAngkaBerjalan=true;
  try{
    const kolomAngka="id,terkumpul,donatur,dicairkan,iklan_terpakai,admin_bank_terpotong,tingkat_verifikasi,terverifikasi,pixel_meta,tag_google,status";
    const {data,error}=await bacaViewPublik("campaign_publik",kolomAngka,()=>
      klienPublik().from("campaigns").select(kolomAngka).in("status",["aktif","selesai"]));
    if(error||!data) return;
    let berubah=false;
    data.forEach(r=>{
      const c=CAMPAIGNS.find(x=>x.id===r.id); if(!c) return;
      const baru={jumlahDonatur:Number(r.donatur)||0,terkumpul:Number(r.terkumpul)||0,
        dicairkan:Number(r.dicairkan)||0,iklanTerpakai:Number(r.iklan_terpakai)||0,
        adminBankTerpotong:Number(r.admin_bank_terpotong)||0,
        tingkatVerifikasi:r.tingkat_verifikasi||c.tingkatVerifikasi,
        terverifikasi:!!r.terverifikasi,pixelMeta:r.pixel_meta||"",tagGoogle:r.tag_google||""};
      Object.keys(baru).forEach(k=>{ if(c[k]!==baru[k]){ c[k]=baru[k]; berubah=true; } });
    });
    segarAngkaTerakhir=kini;
    if(berubah){ renderCampaign(); renderDaftar(); renderSlider(); }
  }catch(e){}finally{ segarAngkaBerjalan=false; }
}
/* Pixel Meta & Tag Google melekat per campaign (bukan hanya global situs). */
const pixelCampaignTerpasang=new Set(), tagCampaignTerpasang=new Set();
function pasangPixelCampaign(c){
  if(!c) return;
  const pixel=String(c.pixelMeta||c.pixel_meta||"").trim();
  const tag=String(c.tagGoogle||c.tag_google||"").trim();
  if(/^\d{5,20}$/.test(pixel)&&!pixelCampaignTerpasang.has(pixel)){
    pixelCampaignTerpasang.add(pixel);
    const init=()=>{ try{ window.fbq("init",pixel); window.fbq("trackSingle",pixel,"PageView"); }catch(e){} };
    if(window.fbq) init();
    else{
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      init();
    }
  }
  if(/^(AW|G|GT)-[A-Z0-9-]+$/i.test(tag)&&!tagCampaignTerpasang.has(tag)){
    tagCampaignTerpasang.add(tag);
    if(!window.gtag){
      const sc=document.createElement("script"); sc.async=true;
      sc.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(tag);
      document.head.appendChild(sc);
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){ window.dataLayer.push(arguments); };
      window.gtag("js",new Date());
    }
    try{ window.gtag("config",tag); }catch(e){}
  }
}
function lacakEventCampaign(c,namaEvent,nilai){
  if(!c) return;
  pasangPixelCampaign(c);
  const pixel=String(c.pixelMeta||c.pixel_meta||"").trim();
  const tag=String(c.tagGoogle||c.tag_google||"").trim();
  const isi={content_ids:[String(c.id)],content_name:c.judul||"",content_type:"product",
    currency:"IDR",value:Number(nilai)||0};
  try{
    if(window.fbq){
      if(/^\d{5,20}$/.test(pixel)) window.fbq("trackSingle",pixel,namaEvent,isi);
      else window.fbq("track",namaEvent,isi);
    }
  }catch(e){}
  try{
    if(window.gtag){
      const peta={ViewContent:"view_item",InitiateCheckout:"begin_checkout",Purchase:"purchase",Donate:"donate"};
      window.gtag("event",peta[namaEvent]||namaEvent.toLowerCase(),
        Object.assign({send_to:tag||undefined,transaction_id:namaEvent==="Purchase"?"sapa-"+c.id+"-"+Date.now():undefined},isi));
    }
  }catch(e){}
}
let sbPublik=null;
let gagalGoogleAwal=location.hash.includes("error=")||location.hash.includes("error_description");
function klienPublik(){
  if(!sbPublik){
    sbPublik=window.supabase.createClient("https://ltnzgftbhkhnxokbqyem.supabase.co","sb_publishable_kJN92pUB20UKvT4pCFbInQ_YTm4YRKC");
    sbPublik.auth.onAuthStateChange((peristiwa,sesi)=>{
      if(sesi && (peristiwa==="SIGNED_IN"||peristiwa==="INITIAL_SESSION")){
        sessionStorage.setItem("sambutanAkun","1");
        if(location.hash.includes("access_token")) history.replaceState(null,"","/akun");
        setTimeout(()=>segarkanAkun(),0);
      }
    });
  }
  return sbPublik;
}
async function segarkanAkun(){
  let gagalGoogle=gagalGoogleAwal; gagalGoogleAwal=false;
  let {data}=await klienPublik().auth.getSession();
  if(!data.session && location.hash.includes("access_token")){
    const p=new URLSearchParams(location.hash.slice(1));
    const at=p.get("access_token"), rt=p.get("refresh_token");
    if(at&&rt){
      const hasil=await klienPublik().auth.setSession({access_token:at,refresh_token:rt});
      if(hasil.data&&hasil.data.session) data=hasil.data;
    }
  }
  if(location.hash.includes("access_token")){
    const masuk=document.getElementById("akunMasuk"), formulir=document.getElementById("akunFormulir");
    if(formulir) formulir.style.display="none";
    if(masuk){ masuk.style.display="block"; masuk.innerHTML="<div style='background:#e7f6ec;border:1px solid #a9dcbc;color:#146c2e;border-radius:10px;padding:11px 13px;font-size:14px'>Pendaftaran berhasil. Sedang membuka Akun Saya…</div>"; }
    for(let i=0;i<20 && !data.session;i++){
      await new Promise(r=>setTimeout(r,500));
      data=(await klienPublik().auth.getSession()).data;
    }
    if(data.session){
      history.replaceState(null,"","/akun");
      sessionStorage.setItem("sambutanAkun","1");
    } else {
      gagalGoogle=true;
      history.replaceState(null,"",location.pathname==="/daftar"?"/daftar":"/akun");
    }
  }
  const masuk=document.getElementById("akunMasuk"), formulir=document.getElementById("akunFormulir");
  ["kotakFormulirPengajuan","kotakMilikSaya","kotakProfilPublik","kotakDonasiSaya","kotakPengaturan","kotakSedekahRutin","kotakNotifikasi"].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&el.dataset.bagianTerbuka!=="1") el.style.display="none";
  });
  const menuMasuk=document.getElementById("menuMasuk");
  const tombolDaftar=document.getElementById("tombolDaftar");
  if(menuMasuk) menuMasuk.textContent="Akun Saya";
  if(tombolDaftar) tombolDaftar.style.display=data.session?"none":"";
  const judulAkunEl=document.getElementById("judulAkun"), subAkunEl=document.getElementById("subAkun");
  const diDaftar=location.pathname==="/daftar"||document.getElementById("bagianDaftar").style.display==="grid";
  if(judulAkunEl) judulAkunEl.textContent=data.session?"Akun Saya":(diDaftar?"Daftar":"Masuk");
  if(subAkunEl) subAkunEl.textContent=data.session?"Akun untuk berdonasi dan menggalang dana.":(diDaftar?"Daftar untuk kemudahan berdonasi dan menggalang dana.":"Masuk untuk kemudahan berdonasi dan menggalang dana.");
  if(data.session){ if(location.pathname==="/daftar") history.replaceState(null,"","/akun"); masuk.style.display="block"; formulir.style.display="none";
    const sambutan=sessionStorage.getItem("sambutanAkun")==="1";
    if(sambutan) sessionStorage.removeItem("sambutanAkun");
    muatProfil(); muatMilikSaya();
    const emailSaya=data.session.user.email;
    const inisial=emailSaya.slice(0,2).toUpperCase();
    const menu=(label,aksi,warna)=>"<button type='button' onclick=\""+aksi+"\" style='display:flex;justify-content:space-between;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid #e3edf3;padding:14px 4px;color:"+(warna||"var(--biru-gelap)")+";font-weight:600;font-size:15px;cursor:pointer'>"+label+"<span>&rsaquo;</span></button>";
    masuk.innerHTML=
      (sambutan?"<div style='background:#e7f6ec;border:1px solid #a9dcbc;color:#146c2e;border-radius:10px;padding:11px 13px;font-size:14px;margin-bottom:14px'><b>Pendaftaran berhasil.</b> Selamat datang di SAPA Sesama. Akunmu sudah aktif dan kamu sudah masuk.</div>":"")
      +"<div style='display:flex;gap:12px;align-items:center'>"
      +"<div id='akunFotoSaya' style='width:52px;height:52px;border-radius:50%;background:#e8f2f7;color:var(--biru-gelap);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;overflow:hidden;flex:none'>"+escHTML(inisial)+"</div>"
      +"<div><b id='akunNamaSaya' style='font-size:17px'>"+escHTML(emailSaya)+"</b><br><span style='color:var(--abu);font-size:13.5px'>"+escHTML(emailSaya)+"</span></div></div>"
      +"<div style='display:grid;grid-template-columns:1fr 1fr;border:1px solid #e3edf3;border-radius:12px;margin-top:16px;overflow:hidden'>"
      +"<div style='padding:14px;border-right:1px solid #e3edf3'><b id='akunKaliDonasi' style='font-size:18px'>0x</b><br><span style='color:var(--abu);font-size:13px'>Berdonasi</span></div>"
      +"<div style='padding:14px'><b id='akunTotalDonasi' style='font-size:18px'>Rp0</b><br><span style='color:var(--abu);font-size:13px'>Total Donasi Saya</span></div></div>"
      +"<h3 style='margin:20px 0 4px;font-size:16px'>Akun Saya</h3>"
      +"<div style='display:grid'>"
      +menu("Donasi Saya","bukaBagianAkun('kotakDonasiSaya')")
      +menu("Donasi Rutin","bukaBagianAkun('kotakSedekahRutin')")
      +menu("Galang Dana Saya","bukaBagianAkun('kotakMilikSaya')")
      +menu("Notifikasi <span id='lencanaNotifikasi' style='display:none;background:#c0392b;color:#fff;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:800'></span>","bukaBagianAkun('kotakNotifikasi')")
      +menu("Buat Galang Dana Baru","bukaBagianAkun('kotakFormulirPengajuan')")
      +menu("Profil Saya","bukaBagianAkun('kotakProfilPublik')")
      +menu("Pengaturan","bukaBagianAkun('kotakPengaturan')")
      +"</div>"
      +"<h3 style='margin:20px 0 4px;font-size:16px'>Seputar SAPA Sesama</h3>"
      +"<div style='display:grid'>"
      +menu("Tentang Kami","tampilHalaman('tentang')")
      +menu("Kontak Kami","bukaInfo('kontak')")
      +menu("Syarat &amp; Ketentuan","bukaInfo('syarat')")
      +menu("Kebijakan Privasi","bukaInfo('privasi')")
      +menu("Tanya Jawab","bukaInfo('faq')")
      +menu("Keluar","keluarAkun()","#c0392b")
      +"</div>";
    muatDonasiSaya(); muatSedekahRutin(); muatNotifikasiSaya();
  } else {
    masuk.style.display="none"; formulir.style.display="grid";
    document.getElementById("bagianMasuk").style.display=diDaftar?"none":"grid";
    document.getElementById("bagianDaftar").style.display=diDaftar?"grid":"none";
    const pesan=document.getElementById("akPesan");
    if(pesan){
      if(gagalGoogle){
        history.replaceState(null,"",diDaftar?"/daftar":"/akun");
        keteranganHasil(pesan,"gagal",diDaftar?"Pendaftaran dengan Google belum berhasil. Coba lagi, atau daftar dengan email dan kata sandi.":"Masuk dengan Google belum berhasil. Coba lagi, atau masuk dengan email dan kata sandi.");
      } else { pesan.textContent=""; pesan.style.display="none"; }
    }
    const tombolDaftarAkun=document.getElementById("tombolDaftarAkun");
    if(tombolDaftarAkun){ tombolDaftarAkun.disabled=false; tombolDaftarAkun.style.opacity="1"; tombolDaftarAkun.textContent="Daftar Akun"; }
  }
}

function tampilBagianAkun(id){
  const bagian=["kotakDonasiSaya","kotakSedekahRutin","kotakMilikSaya","kotakNotifikasi","kotakFormulirPengajuan","kotakProfilPublik","kotakPengaturan"];
  bagian.forEach(b=>{ const el=document.getElementById(b); if(el){ el.style.display=(b===id)?"grid":"none"; el.dataset.bagianTerbuka=(b===id)?"1":"0"; } });
  const akun=document.getElementById("kotakAkun");
  if(akun) akun.style.display="none";
  const kepala=document.getElementById("kepalaAkun");
  if(kepala) kepala.style.display="none";
  if(id==="kotakPengaturan") kembaliPengaturan(false);
  window.scrollTo({top:0,behavior:"smooth"});
}
async function bukaBagianAkun(id){
  if(id==="kotakFormulirPengajuan"&&!window.ubahCampaignId){
    if(typeof modeFormulirPengajuan!=="undefined"&&modeFormulirPengajuan==="ubah")
      resetFormulirPengajuan();
    /* Buat galang dana baru: identitas Profil Saya harus lengkap dulu. */
    if(!await pastikanIdentitasGalang()) return;
  }
  tampilBagianAkun(id);
}
function kembaliKeAkun(){
  const bagian=["kotakDonasiSaya","kotakSedekahRutin","kotakMilikSaya","kotakNotifikasi","kotakFormulirPengajuan","kotakProfilPublik","kotakPengaturan"];
  bagian.forEach(b=>{ const el=document.getElementById(b); if(el){ el.style.display="none"; el.dataset.bagianTerbuka="0"; } });
  const akun=document.getElementById("kotakAkun");
  if(akun) akun.style.display="";
  const kepala=document.getElementById("kepalaAkun");
  if(kepala) kepala.style.display="";
  window.scrollTo({top:0,behavior:"smooth"});
}
function jatuhTempoSedekah(p){
  const kini=new Date(); kini.setHours(0,0,0,0);
  const terakhir=p.terakhir_dibayar?new Date(p.terakhir_dibayar+"T00:00:00"):null;
  if(p.jadwal==="mingguan"){
    const jumat=new Date(kini); jumat.setDate(kini.getDate()+((5-kini.getDay()+7)%7));
    if(terakhir&&terakhir>=jumat) jumat.setDate(jumat.getDate()+7);
    return jumat;
  }
  const tgl=new Date(kini.getFullYear(),kini.getMonth(),1);
  if(terakhir&&terakhir>=tgl) tgl.setMonth(tgl.getMonth()+1);
  return tgl;
}
async function muatNotifikasiSaya(){
  const el=document.getElementById("notifikasiSaya"); if(!el) return;
  const {data}=await klienPublik().auth.getSession(); if(!data.session) return;
  const email=data.session.user.email;
  const {data:daftar,error}=await bacaRpcPemilik("notifikasi_saya",{},()=>
    klienPublik().from("notifikasi_penggalang")
      .select("id,judul,pesan,dibuat,dibaca_pada,campaign_id,slug")
      .eq("email",email).order("id",{ascending:false}).limit(50));
  if(error){ el.innerHTML="<p style='color:var(--abu);font-size:14px;margin:0'>Notifikasi belum bisa dimuat.</p>"; return; }
  const belum=(daftar||[]).filter(n=>!n.dibaca_pada).length;
  const lencana=document.getElementById("lencanaNotifikasi");
  if(lencana){ lencana.textContent=belum; lencana.style.display=belum?"inline-block":"none"; }
  if(!daftar||!daftar.length){ el.innerHTML="<p style='color:var(--abu);font-size:14px;margin:0'>Belum ada notifikasi. Pemberitahuan dari Admin SAPA Sesama akan tampil di sini.</p>"; return; }
  el.innerHTML=daftar.map(n=>`<div style="border:1px solid ${n.dibaca_pada?"#e3edf3":"#f0d9b5"};background:${n.dibaca_pada?"#fff":"#fdf8ef"};border-radius:12px;padding:12px 14px;margin-top:10px">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <b style="font-size:14.5px;color:#1c2b36">${escHTML(n.judul||"Pemberitahuan")}</b>
      ${n.dibaca_pada?"":"<span style='background:#c0392b;color:#fff;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;white-space:nowrap'>Baru</span>"}
    </div>
    <div style="color:var(--abu);font-size:12.5px;margin-top:2px">${n.dibuat?new Date(n.dibuat).toLocaleString("id-ID",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}):""}</div>
    <p style="white-space:pre-line;color:#3c4f5e;font-size:14px;line-height:1.65;margin:8px 0 0">${escHTML(n.pesan||"")}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      ${n.slug&&/^[a-z0-9-]+$/.test(n.slug)?`<button type="button" class="tombol" style="padding:8px 14px;background:#e8f2f7;color:var(--biru-gelap)" onclick="tandaiNotifikasiDibaca(${Number(n.id)||0},true);history.replaceState(null,'','/${n.slug}');selesaikanRuteAwal(true)">Lihat Galang Dana</button>`:""}
      ${n.dibaca_pada?"":`<button type="button" class="tombol" style="padding:8px 14px;background:#e8f2f7;color:var(--biru-gelap)" onclick="tandaiNotifikasiDibaca(${Number(n.id)||0})">Tandai Sudah Dibaca</button>`}
    </div>
  </div>`).join("");
}
async function tandaiNotifikasiDibaca(id,tanpaMuatUlang){
  await klienPublik().from("notifikasi_penggalang").update({dibaca_pada:new Date().toISOString()}).eq("id",id);
  if(!tanpaMuatUlang) muatNotifikasiSaya();
}
async function muatSedekahRutin(){
  const el=document.getElementById("sedekahRutinSaya"); if(!el) return;
  const {data}=await klienPublik().auth.getSession(); if(!data.session) return;
  const email=data.session.user.email;
  const pilihan=document.getElementById("srCampaign");
  const {data:campaigns}=await klienPublik().from("campaigns").select("id,judul,slug,status").eq("status","aktif").order("id",{ascending:true});
  const pilihanLama=pilihan.value;
  pilihan.innerHTML="<option value=''>Dana umum SAPA Sesama (kebutuhan paling mendesak)</option>"
    +(campaigns||[]).map(c=>`<option value="${Number(c.id)||0}">${escHTML(c.judul)}</option>`).join("");
  if([...pilihan.options].some(o=>o.value===pilihanLama)) pilihan.value=pilihanLama;
  const {data:daftar,error}=await bacaRpcPemilik("rutin_saya",{},()=>
    klienPublik().from("sedekah_rutin")
      .select("id,campaign_id,nominal,jadwal,aktif,terakhir_dibayar,campaigns(judul,slug)")
      .eq("email",email).order("id",{ascending:false}));
  if(error){ el.innerHTML="<p style='color:var(--abu)'>Donasi rutin belum bisa dimuat.</p>"; return; }
  if(!daftar||!daftar.length){ el.innerHTML="<p style='color:var(--abu);font-size:14px;margin:0'>Belum ada donasi rutin. Atur jadwalmu di bawah ini.</p>"; return; }
  const kini=new Date(); kini.setHours(0,0,0,0);
  el.innerHTML=daftar.map(p=>{
    const tempo=jatuhTempoSedekah(p);
    const tiba=p.aktif&&tempo<=kini;
    const tujuan=p.campaigns?p.campaigns.judul:"Dana umum SAPA Sesama";
    return `<div style="border:1px solid ${tiba?"#f0d9b5":"#e3edf3"};background:${tiba?"#fdf3e7":"#fff"};border-radius:12px;padding:12px;margin-top:10px;font-size:14px">
      <b>${rp(p.nominal)}</b> · ${p.jadwal==="mingguan"?"setiap Jumat":"setiap tanggal 1"} · ${p.aktif?"aktif":"berhenti"}<br>
      <span style="color:var(--abu)">${escHTML(tujuan)}</span><br>
      <span style="color:var(--abu)">${tiba?"Sudah waktunya berdonasi hari ini.":"Jadwal berikutnya: "+tempo.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        ${p.aktif?`<button type="button" class="tombol tombol-merah" style="padding:9px 14px" onclick="bayarSedekahRutin(${Number(p.id)||0},'${p.campaigns&&/^[a-z0-9-]+$/.test(p.campaigns.slug||"")?p.campaigns.slug:""}',${Number(p.nominal)||0},${Number(p.campaign_id)||0})">Bayar Sekarang</button>`:""}
        <button type="button" class="tombol" style="padding:9px 14px;background:#e8f2f7;color:var(--biru-gelap)" onclick="tandaiSedekahRutin(${Number(p.id)||0},true)">Sudah Kubayar di Luar Website</button>
        <button type="button" class="tombol" style="padding:9px 14px;background:#e8f2f7;color:var(--biru-gelap)" onclick="ubahAktifSedekahRutin(${Number(p.id)||0},${p.aktif?"false":"true"})">${p.aktif?"Berhenti Sementara":"Aktifkan Lagi"}</button>
        <button type="button" class="tombol" style="padding:9px 14px;background:#fde8e8;color:#9c1f1f" onclick="hapusSedekahRutin(${Number(p.id)||0})">Hapus</button>
      </div></div>`;}).join("");
}
async function simpanSedekahRutin(){
  if(!confirm("Apakah perubahan data ini sudah benar?")) return;
  const pesan=document.getElementById("srPesan");
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ pesan.textContent="Masuk dulu untuk mengatur donasi rutin."; return; }
  const nominal=Math.floor(Number(document.getElementById("srNominal").value||0));
  if(!Number.isFinite(nominal)||nominal<1000){ keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: nominal donasi rutin minimal Rp1.000."); return; }
  const campaignId=document.getElementById("srCampaign").value;
  const {error}=await klienPublik().from("sedekah_rutin").insert({
    email:data.session.user.email,
    campaign_id:campaignId?Number(campaignId):null,
    nominal:nominal,
    jadwal:document.getElementById("srJadwal").value,
    aktif:true
  });
  if(error) keteranganHasil(pesan,"gagal","Donasi rutin gagal disimpan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.");
  else keteranganHasil(pesan,"berhasil","Donasi rutin berhasil disimpan. Pengingat tampil di sini saat jadwalnya tiba; tidak ada penarikan otomatis.");
  if(!error){ document.getElementById("srNominal").value=""; muatSedekahRutin(); }
}
async function tandaiSedekahRutin(id,manual){
  if(manual&&!confirm("Tandai donasi rutin ini sudah dibayar? Tekan OK hanya bila pembayaran benar-benar sudah selesai di luar website.")) return;
  const hariIni=new Date().toLocaleDateString("en-CA");
  const {error}=await klienPublik().from("sedekah_rutin").update({terakhir_dibayar:hariIni}).eq("id",id);
  if(error){ alert("Donasi rutin gagal ditandai sudah dibayar. Coba lagi."); return; }
  muatSedekahRutin();
}
async function ubahAktifSedekahRutin(id,aktif){
  const {error}=await klienPublik().from("sedekah_rutin").update({aktif:aktif}).eq("id",id);
  if(error){ alert("Jadwal donasi rutin gagal diubah. Coba lagi."); return; }
  muatSedekahRutin();
}
async function hapusSedekahRutin(id){
  if(!confirm("Hapus jadwal donasi rutin ini?")) return;
  const {error}=await klienPublik().from("sedekah_rutin").delete().eq("id",id);
  if(error){ alert("Jadwal donasi rutin gagal dihapus. Coba lagi."); return; }
  muatSedekahRutin();
}
function bayarSedekahRutin(id,slug,nominal,campaignId){
  /* Belum lunas: penanda terakhir_dibayar hanya ditulis sesudah pembayaran
     Snap berhasil (lihat pembungkus donasi), bukan saat tombol ditekan. */
  const jumlah=Math.max(1000,Math.floor(Number(nominal)||0));
  sessionStorage.setItem("donasiRutinMenunggu",JSON.stringify({id:Number(id)||0,nominal:jumlah,campaignId:Number(campaignId)||0}));
  const c=CAMPAIGNS.find(x=>(campaignId&&x.id===Number(campaignId))||(slug&&x.slug===slug));
  if(c){
    bukaCampaign(c.id);
    bukaFormulirDonasi();
    const kolom=document.getElementById("dNominal"); if(kolom) kolom.value=jumlah;
    const status=document.getElementById("dStatusDonasi");
    if(status) status.textContent="Donasi rutin "+rp(jumlah)+" untuk galang dana ini. Selesaikan pembayaran; jadwal rutin baru ditandai lunas sesudah pembayaran berhasil.";
    return;
  }
  /* Dana Umum: belum ada campaign tujuan, jadi donatur memilih program
     SAPA Sesama yang paling mendesak; nominal rutin ikut terisi otomatis. */
  lihatProgramSapa();
  const pengumuman=document.getElementById("pengumumanSitus");
  if(pengumuman){
    pengumuman.textContent="Donasi rutin Dana Umum "+rp(jumlah)+": pilih program SAPA Sesama di bawah ini, nominalnya akan terisi otomatis dan jadwal ditandai lunas sesudah pembayaran berhasil.";
    pengumuman.classList.remove("sembunyi");
  }
}
async function muatDonasiSaya(perbaruiFormulirProfil=true){
  const el=document.getElementById("donasiSaya"); if(!el) return;
  const {data}=await klienPublik().auth.getSession(); if(!data.session) return;
  const email=data.session.user.email;
  const {data:barisProfil}=await klienPublik().rpc("profil_saya");
  const profil=(barisProfil||[])[0]||null;
  if(profil){
    const namaAkun=profil.nama_tampil||profil.nama;
    if(namaAkun) document.getElementById("akunNamaSaya").textContent=namaAkun;
    const fotoAkun=document.getElementById("akunFotoSaya");
    if(fotoAkun) fotoAkun.innerHTML="<img src='"+escHTML(urlAman(profil.foto_profil)||FOTO_PROFIL_BAKU)+"' alt='Foto profil' style='width:100%;height:100%;object-fit:cover'>";
    profilSayaTerakhir=profil;
    if(perbaruiFormulirProfil){
      document.getElementById("ppFoto").src=urlAman(profil.foto_profil)||FOTO_PROFIL_BAKU;
      isiProfilSaya(profil);
    }
    muatPengaturanSaya(profil,data.session.user.email);
  }
  const {data:daftar,error}=await bacaRpcPemilik("donasi_saya_lengkap",{},()=>
    klienPublik().from("donations")
      .select("id,jumlah,status,metode,dibuat_pada,campaigns(judul,slug)")
      .eq("email",email).order("id",{ascending:false}).limit(100));
  if(error){ el.innerHTML="<p style='color:var(--abu)'>Riwayat donasi belum bisa dimuat.</p>"; return; }
  const sukses=(daftar||[]).filter(d=>d.status==="sukses");
  document.getElementById("akunKaliDonasi").textContent=sukses.length+"x";
  document.getElementById("akunTotalDonasi").textContent=rp(sukses.reduce((a,d)=>a+(d.jumlah||0),0));
  el.innerHTML=(daftar&&daftar.length)?daftar.map(d=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #e6f0f4;font-size:14px">
      <span><b>${escHTML(d.campaigns?d.campaigns.judul:"Donasi SAPA Sesama")}</b><br><small style="color:var(--abu)">${d.dibuat_pada?new Date(d.dibuat_pada).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}):""} · ${escHTML(d.metode||"-")} · ${escHTML(d.status)}</small></span>
      <b style="white-space:nowrap">${rp(d.jumlah)}</b></div>`).join("")
    :"<p style='color:var(--abu)'>Belum ada donasi dari akun ini. Donasi yang dilakukan saat masuk akun akan tercatat di sini.</p>";
}
/* Simpan profil pemilik lewat fungsi server khusus. Upsert langsung ke
   tabel ditolak pengamanan tahap 2 karena authenticated hanya boleh
   membaca kolom publik profil; RPC ini memeriksa email dari sesi dan
   hanya mengizinkan kolom milik sendiri, tanpa membuka NIK/alamat. */
async function simpanProfilSaya(isi){
  const hasil=await klienPublik().rpc("profil_saya_simpan",{p_isi:isi});
  if(!hasil.error) return hasil;
  if(hasil.error.code==="PGRST202"||hasil.error.code==="42883"){
    /* Cadangan hanya sebelum SQL RPC dijalankan: buat baris baru saja.
       Baris yang sudah ada tidak diubah lewat jalur langsung. */
    const {data}=await klienPublik().auth.getSession();
    if(!data.session) return hasil;
    const sisip={...isi,email:data.session.user.email};
    delete sisip.minat_relawan;
    const langsung=await klienPublik().from("profil_penggalang").insert(sisip);
    if(!langsung.error) return langsung;
  }
  return hasil;
}
let profilSayaTerakhir=null,pengaturanSayaTerakhir=null;
function jenisProfilNormal(jenis){
  const j=String(jenis||"").trim().toLowerCase();
  if(j==="relawan") return "relawan individu";
  return ["pribadi","lembaga","komunitas","relawan individu"].includes(j)?j:"";
}
function namaTampilProfil(profil){
  if(!profil) return "";
  const jenis=jenisProfilNormal(profil.jenis);
  if((jenis==="lembaga"||jenis==="komunitas")&&(profil.nama_lembaga||"").trim())
    return profil.nama_lembaga.trim();
  return (profil.nama||"").trim();
}
function kekuranganProfil(profil){
  const kurang=[];
  if(!profil) return ["jenis pengaju","nama lengkap","NIK 16 digit","alamat lengkap","nomor WhatsApp di Pengaturan → Akun Terhubung"];
  const jenis=jenisProfilNormal(profil.jenis);
  if(!jenis) kurang.push("jenis pengaju");
  if((jenis==="lembaga"||jenis==="komunitas")&&!(profil.nama_lembaga||"").trim())
    kurang.push(jenis==="lembaga"?"nama lembaga":"nama komunitas");
  if(!(profil.nama||"").trim())
    kurang.push((jenis==="lembaga"||jenis==="komunitas")?"nama lengkap penanggung jawab":"nama lengkap");
  if(!/^\d{16}$/.test((profil.nik||"").trim()))
    kurang.push((jenis==="lembaga"||jenis==="komunitas")?"NIK penanggung jawab 16 digit":"NIK 16 digit");
  if(!(profil.alamat||profil.alamat_lengkap||"").trim())
    kurang.push((jenis==="lembaga"||jenis==="komunitas")?"alamat lengkap lembaga/komunitas":"alamat lengkap");
  if(!profil.whatsapp) kurang.push("nomor WhatsApp di Pengaturan → Akun Terhubung");
  return kurang;
}
function identitasProfilLengkap(profil){
  return !!profil&&kekuranganProfil(Object.assign({},profil,{whatsapp:profil.whatsapp||"ada"})).length===0;
}
function siapMenggalangDana(profil){ return !!profil&&kekuranganProfil(profil).length===0; }
function profilDariIsian(){
  const ambil=id=>{const el=document.getElementById(id);return el?el.value.trim():"";};
  return {jenis:jenisProfilNormal(ambil("ppJenis")),nama:ambil("ppNama"),
    nama_lembaga:ambil("ppNamaLembaga"),nik:ambil("ppNik"),alamat:ambil("ppAlamat"),
    wilayah:ambil("ppWilayah"),
    whatsapp:profilSayaTerakhir?profilSayaTerakhir.whatsapp:null};
}
function sesuaikanProfilSaya(){
  const jenisEl=document.getElementById("ppJenis"); if(!jenisEl) return;
  const jenis=jenisProfilNormal(jenisEl.value);
  const lembaga=jenis==="lembaga"||jenis==="komunitas";
  const blok=document.getElementById("ppBlokLembaga");
  if(blok) blok.style.display=lembaga?"grid":"none";
  const labelLembaga=document.getElementById("ppLabelNamaLembaga");
  if(labelLembaga) labelLembaga.innerHTML=(jenis==="komunitas"?"Nama komunitas":"Nama lembaga")+' <span style="color:#c0392b">(wajib diisi)</span>';
  const setLabel=(id,teks)=>{const el=document.getElementById(id);if(el)el.innerHTML=teks;};
  setLabel("ppLabelNama",(lembaga?"Nama lengkap penanggung jawab sesuai KTP":"Nama lengkap sesuai KTP")+' <span style="color:#c0392b">(wajib diisi)</span>');
  setLabel("ppLabelNik",lembaga?"NIK penanggung jawab":"NIK");
  setLabel("ppLabelAlamat",lembaga?"Alamat lengkap lembaga/komunitas":"Alamat lengkap sesuai KTP");
  const tampil=document.getElementById("ppNamaTampil");
  if(tampil){ tampil.value=namaTampilProfil(profilDariIsian()); tampil.disabled=true; }
  const status=document.getElementById("ppStatusSiap");
  if(status){
    const kurang=kekuranganProfil(profilDariIsian());
    if(!kurang.length){
      status.style.background="#e7f6ec";status.style.borderColor="#a9dcbc";status.style.color="#146c2e";
      status.innerHTML="<b>Siap Menggalang Dana</b> — jenis pengaju dan identitasmu lengkap.";
    }else{
      status.style.background="#fff8e6";status.style.borderColor="#f0d9a0";status.style.color="#7a4a12";
      status.innerHTML="<b>Belum Lengkap Profil</b> — lengkapi "+escHTML(kurang.join(", "))+" agar siap menggalang dana.";
    }
  }
}
function isiProfilSaya(profil){
  if(!profil) return;
  const set=(id,nilai)=>{const el=document.getElementById(id);if(el)el.value=nilai||"";};
  set("ppJenis",jenisProfilNormal(profil.jenis));
  set("ppNamaLembaga",profil.nama_lembaga);
  set("ppNomorSk",profil.nomor_sk);
  set("ppWilayah",profil.wilayah);
  set("ppBio",profil.bio);
  set("ppNama",profil.nama);
  set("ppNik",profil.nik);
  set("ppAlamat",profil.alamat||profil.alamat_lengkap);
  const minat=document.getElementById("ppMinatRelawan");
  if(minat) minat.checked=!!profil.minat_relawan;
  sesuaikanProfilSaya();
  terapkanKunciIdentitas(profil);
}
function terapkanKunciIdentitas(profil){
  const terkunci=!!(profil&&(profil.identitas_terkunci||profil.profil_terkunci));
  const kunci=(id,ya)=>{
    const el=document.getElementById(id);
    if(el){ el.disabled=!!ya; el.style.background=ya?"#f4f8fa":""; }
  };
  /* Kolom yang masih kosong boleh dilengkapi sekali walau identitas lama
     sudah terkunci, misalnya jenis pengaju pada akun lama. */
  kunci("ppJenis",terkunci&&!!jenisProfilNormal(profil.jenis));
  kunci("ppNamaLembaga",terkunci&&!!(profil.nama_lembaga||"").trim());
  kunci("ppNomorSk",terkunci&&!!(profil.nomor_sk||"").trim());
  kunci("ppNama",terkunci&&!!(profil.nama||"").trim());
  kunci("ppNik",terkunci&&!!(profil.nik||"").trim());
  kunci("ppAlamat",terkunci&&!!(profil.alamat||profil.alamat_lengkap||"").trim());
  kunci("ppNamaTampil",true);
  kunci("ppWilayah",!!profil.wilayah_terkunci);
  const info=document.getElementById("ppKunciInfo");
  if(info) info.style.display=(terkunci||profil.wilayah_terkunci)?"block":"none";
  sesuaikanProfilSaya();
  return terkunci;
}
async function muatPengaturanSaya(profil,email){
  let atur=null;
  try{
    const {data,error}=await klienPublik().rpc("pengaturan_saya");
    if(!error&&data) atur=typeof data==="string"?JSON.parse(data):data;
  }catch(e){}
  if(!atur) atur={email:email,whatsapp:profil?profil.whatsapp:null,
    identitas_terkunci:!!(profil&&(profil.identitas_terkunci||profil.profil_terkunci)),
    notif_donasi:!profil||profil.notif_donasi!==false,
    notif_galang:!profil||profil.notif_galang!==false,
    notif_kabar:!profil||profil.notif_kabar!==false,
    permintaan_hapus_akun_status:profil?profil.permintaan_hapus_akun_status:null,
    pernah_galang:!!(window.campaignSaya&&campaignSaya.length)};
  pengaturanSayaTerakhir=atur;
  const stEmail=document.getElementById("stEmail"),stWa=document.getElementById("stWa");
  if(stEmail) stEmail.value=email||atur.email||"";
  if(stWa){
    stWa.value=atur.whatsapp||(profil&&profil.whatsapp)||"";
    stWa.disabled=!!atur.pernah_galang;
    stWa.style.background=atur.pernah_galang?"#f4f8fa":"";
  }
  const info=document.getElementById("stAkunInfo");
  if(info) info.style.display=atur.pernah_galang?"block":"none";
  const tombol=document.getElementById("stSimpanAkun");
  if(tombol) tombol.style.display=atur.pernah_galang?"none":"";
  const setCentang=(id,nilai)=>{ const el=document.getElementById(id); if(el) el.checked=nilai!==false; };
  setCentang("stNotifDonasi",atur.notif_donasi);
  setCentang("stNotifGalang",atur.notif_galang);
  setCentang("stNotifKabar",atur.notif_kabar);
  const hapusPesan=document.getElementById("stHapusPesan"),kirimHapus=document.getElementById("stKirimHapus");
  if(atur.permintaan_hapus_akun_status==="menunggu"){
    if(kirimHapus){ kirimHapus.disabled=true; kirimHapus.style.opacity=".6"; }
    if(hapusPesan) keteranganHasil(hapusPesan,"berhasil","Permintaanmu sudah diterima dan sedang diperiksa Admin SAPA Sesama. Akunmu belum terhapus.");
  }else if(kirimHapus){ kirimHapus.disabled=false; kirimHapus.style.opacity="1"; }
  return atur;
}
function bukaHalamanPengaturan(nama){
  const halaman={akun:"pgHalamanAkun",sandi:"pgHalamanSandi",
    pemberitahuan:"pgHalamanPemberitahuan",hapus:"pgHalamanHapus"};
  document.getElementById("pgHalamanMenu").style.display="none";
  Object.entries(halaman).forEach(([k,id])=>{
    document.getElementById(id).style.display=(k===nama)?"grid":"none";
  });
  window.scrollTo({top:0,behavior:"smooth"});
}
function kembaliPengaturan(gulir=true){
  ["pgHalamanAkun","pgHalamanSandi","pgHalamanPemberitahuan","pgHalamanHapus"]
    .forEach(id=>{ const el=document.getElementById(id); if(el) el.style.display="none"; });
  const menu=document.getElementById("pgHalamanMenu");
  if(menu) menu.style.display="grid";
  if(gulir) window.scrollTo({top:0,behavior:"smooth"});
}
async function simpanAkunTerhubung(){
  const pesan=document.getElementById("stPesan");
  if(pengaturanSayaTerakhir&&pengaturanSayaTerakhir.pernah_galang){
    keteranganHasil(pesan,"perbaiki","Email dan nomor ponsel akun penggalang dana terkunci. Untuk mengubahnya, hubungi CS SAPA lewat WhatsApp 0812-1444-4922 atau email cs.sahabatamal@gmail.com.");
    return;
  }
  if(!confirm("Apakah perubahan data ini sudah benar?")) return;
  const {data}=await klienPublik().auth.getSession(); if(!data.session) return;
  const whatsapp=document.getElementById("stWa").value.trim();
  if(!whatsapp){ keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: nomor telepon/WhatsApp aktif wajib diisi."); return; }
  const nomorSudahTerdaftar=await nomorWhatsAppSudahTerdaftar(whatsapp,data.session.user.email);
  if(nomorSudahTerdaftar===null){ keteranganHasil(pesan,"gagal","Akun Terhubung belum bisa diperiksa. Periksa sambungan internetmu, lalu coba lagi."); return; }
  if(nomorSudahTerdaftar){ keteranganHasil(pesan,"gagal","Belum bisa disimpan: nomor telepon/WhatsApp ini sudah terdaftar pada akun lain. Pakai nomor lain."); return; }
  const {error}=await simpanProfilSaya({whatsapp:whatsapp});
  if(error) keteranganHasil(pesan,"gagal",error.code==="23505"||/nomor whatsapp sudah terdaftar|terkunci/i.test(error.message||"")?"Belum bisa disimpan: "+(error.message||"nomor ini sudah terdaftar pada akun lain."):"Akun Terhubung gagal disimpan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.");
  else { keteranganHasil(pesan,"berhasil","Akun Terhubung berhasil disimpan."); muatDonasiSaya(false); }
}
async function simpanPemberitahuan(){
  const pesan=document.getElementById("stNotifPesan");
  const isi={
    notif_donasi:document.getElementById("stNotifDonasi").checked,
    notif_galang:document.getElementById("stNotifGalang").checked,
    notif_kabar:document.getElementById("stNotifKabar").checked};
  const {error}=await simpanProfilSaya(isi);
  if(error){
    keteranganHasil(pesan,"gagal","Pemberitahuan gagal disimpan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.");
    if(pengaturanSayaTerakhir) muatPengaturanSaya(profilSayaTerakhir,document.getElementById("stEmail").value);
  }else{
    pengaturanSayaTerakhir=Object.assign({},pengaturanSayaTerakhir||{},isi);
    keteranganHasil(pesan,"berhasil","Pemberitahuan berhasil disimpan.");
  }
}
async function ajukanHapusAkun(){
  const pesan=document.getElementById("stHapusPesan");
  const tombol=document.getElementById("stKirimHapus");
  if(!confirm("Kirim permintaan hapus akun ke Admin SAPA Sesama? Akunmu belum terhapus dan admin akan memeriksanya dulu.")) return;
  if(tombol){ tombol.disabled=true; tombol.style.opacity=".6"; }
  const alasan=document.getElementById("stAlasanHapus").value.trim();
  const {data,error}=await klienPublik().rpc("ajukan_hapus_akun_saya",{p_alasan:alasan||null});
  if(error){
    if(tombol){ tombol.disabled=false; tombol.style.opacity="1"; }
    keteranganHasil(pesan,"gagal","Permintaan hapus akun gagal dikirim. Coba lagi, atau hubungi CS SAPA lewat WhatsApp 0812-1444-4922.");
    return;
  }
  keteranganHasil(pesan,"berhasil",data==="sudah-menunggu"
    ?"Permintaanmu sudah diterima dan sedang diperiksa Admin SAPA Sesama. Akunmu belum terhapus."
    :"Permintaanmu sudah diterima dan sedang diperiksa Admin SAPA Sesama. Akunmu belum terhapus; admin akan menghubungimu lewat WhatsApp atau email.");
  muatDonasiSaya(false);
}
function terapkanIdentitasKeFormulir(profil){
  if(!identitasProfilLengkap(profil)) return;
  if(typeof modeFormulirPengajuan!=="undefined"&&modeFormulirPengajuan==="ubah") return;
  const jenis=jenisProfilNormal(profil.jenis);
  const lembaga=jenis==="lembaga"||jenis==="komunitas";
  const isi=(id,nilai)=>{
    const el=document.getElementById(id); if(!el) return;
    el.value=nilai||"";
    el.disabled=true;
    el.style.background="#f4f8fa";
  };
  isi("pjJenis",jenis==="relawan individu"?"relawan":jenis);
  isi("pjNama",lembaga?profil.nama_lembaga:profil.nama);
  isi("pjNomorSk",profil.nomor_sk);
  isi("pjPenanggung",lembaga?profil.nama:"");
  isi("pjAlamatPenggalang",profil.alamat||profil.alamat_lengkap);
  isi("pjNikPenggalang",profil.nik);
  isi("pjWa",profil.whatsapp);
  if(pengaturanSayaTerakhir&&pengaturanSayaTerakhir.email)
    isi("pjEmail",pengaturanSayaTerakhir.email);
}
async function pastikanIdentitasGalang(){
  const {data}=await klienPublik().auth.getSession();
  if(!data.session) return true;
  const {data:barisProfil,error}=await klienPublik().rpc("profil_saya");
  const profil=(barisProfil||[])[0]||null;
  if(error||!profil){
    tampilBagianAkun("kotakProfilPublik");
    keteranganHasil(document.getElementById("ppPesan"),"gagal","Identitasmu belum bisa diperiksa. Periksa sambungan internetmu, lalu coba Buat Galang Dana Baru lagi.");
    return false;
  }
  profilSayaTerakhir=profil;
  await muatPengaturanSaya(profil,data.session.user.email);
  if(identitasProfilLengkap(profil)&&profil.whatsapp){
    terapkanIdentitasKeFormulir(profil);
    const langkah=document.getElementById("pjLangkahIdentitas");
    const catatan=document.getElementById("pjIdentitasTerverifikasi");
    if(langkah) langkah.style.display="none";
    if(catatan){
      catatan.style.display="block";
      catatan.textContent="Jenis Pengaju dan identitas penggalang sudah lengkap dan terkunci di Profil Saya, jadi langkah itu disembunyikan. Data penerima manfaat tetap diisi pada tiap galang dana di bawah.";
    }
    return true;
  }
  isiProfilSaya(profil);
  const kurang=kekuranganProfil(profil);
  tampilBagianAkun("kotakProfilPublik");
  keteranganHasil(document.getElementById("ppPesan"),"perbaiki",
    "Statusmu Belum Lengkap Profil. Sebelum membuat galang dana, lengkapi dulu "+kurang.join(", ")+" di Profil Saya. Sesudah lengkap dan disimpan, status menjadi Siap Menggalang Dana, jenis pengaju dan identitas terkunci otomatis, lalu formulir galang dana terbuka.");
  return false;
}
function lihatSandiPengaturan(idKolom,idMata){
  const kolom=document.getElementById(idKolom), mata=document.getElementById(idMata);
  const terlihat=kolom.type==="password";
  kolom.type=terlihat?"text":"password";
  mata.textContent=terlihat?"🙈":"👁️";
  mata.title=terlihat?"Sembunyikan kata sandi":"Lihat kata sandi";
  mata.setAttribute("aria-label",(terlihat?"Sembunyikan ":"Lihat ")+(idKolom==="pgSandiLama"?"kata sandi lama":idKolom==="pgSandi"?"kata sandi baru":"ulangan kata sandi baru"));
  kolom.focus();
}
function cekSandiPengaturan(){
  const kolomA=document.getElementById("pgSandi"),kolomB=document.getElementById("pgSandiUlang"),pesan=document.getElementById("pgSandiPesan");
  const a=kolomA.value,b=kolomB.value;
  kolomA.style.borderColor="#cfdde6"; kolomB.style.borderColor="#cfdde6";
  if(!a&&!b){ pesan.style.display="none"; return; }
  pesan.style.display="block";
  if(a&&a.length<6){ kolomA.style.borderColor="#c0392b"; pesan.style.color="#c0392b"; pesan.textContent="Kata sandi minimal 6 karakter."; }
  else if(b&&a!==b){ kolomB.style.borderColor="#c0392b"; pesan.style.color="#c0392b"; pesan.textContent="Kata sandi tidak sesuai. Ulangi kata sandi yang sama persis."; }
  else if(a&&a===b){ kolomA.style.borderColor="#1faa6b"; kolomB.style.borderColor="#1faa6b"; pesan.style.color="#1faa6b"; pesan.textContent="Kata sandi sesuai."; }
  else pesan.style.display="none";
}
async function gantiSandiSaya(){
  const pesan=document.getElementById("pgPesan");
  const tombol=document.getElementById("pgTombolGantiSandi");
  const sandiLama=document.getElementById("pgSandiLama").value;
  const sandi=document.getElementById("pgSandi").value;
  const sandiUlang=document.getElementById("pgSandiUlang").value;
  if(!sandiLama){ keteranganHasil(pesan,"perbaiki","Belum bisa diganti: masukkan kata sandi lama dulu."); document.getElementById("pgSandiLama").focus(); return; }
  if(sandi.length<6){ keteranganHasil(pesan,"perbaiki","Belum bisa diganti: kata sandi baru minimal 6 karakter."); return; }
  if(!sandiUlang){ keteranganHasil(pesan,"perbaiki","Belum bisa diganti: ulangi kata sandi baru pada kolom di bawahnya."); return; }
  if(sandi!==sandiUlang){ keteranganHasil(pesan,"perbaiki","Belum bisa diganti: kata sandi tidak sesuai. Ulangi kata sandi yang sama persis."); return; }
  if(sandi===sandiLama){ keteranganHasil(pesan,"perbaiki","Belum bisa diganti: kata sandi baru tidak boleh sama dengan kata sandi lama."); return; }
  const {data:sesi}=await klienPublik().auth.getSession();
  if(!sesi.session||!sesi.session.user.email){ keteranganHasil(pesan,"gagal","Kata sandi gagal diganti karena sesi masuk tidak ditemukan. Masuk lagi, lalu coba kembali."); return; }
  if(tombol) tombol.disabled=true;
  try{
    /* Verifikasi memakai klien sementara tanpa menyimpan sesi, agar sesi
       utama dan halaman Pengaturan yang sedang terbuka tidak terganggu. */
    const klienVerifikasi=window.supabase.createClient("https://ltnzgftbhkhnxokbqyem.supabase.co","sb_publishable_kJN92pUB20UKvT4pCFbInQ_YTm4YRKC",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    const hasilVerifikasi=await klienVerifikasi.auth.signInWithPassword({email:sesi.session.user.email,password:sandiLama});
    if(hasilVerifikasi.error||!hasilVerifikasi.data.user||hasilVerifikasi.data.user.id!==sesi.session.user.id){
      const salahKredensial=hasilVerifikasi.error&&(hasilVerifikasi.error.status===400||/invalid login credentials/i.test(hasilVerifikasi.error.message||""));
      keteranganHasil(pesan,salahKredensial?"perbaiki":"gagal",salahKredensial
        ?"Belum bisa diganti: kata sandi lama salah. Periksa lagi, atau bila akunmu masuk dengan Google dan belum punya kata sandi, hubungi Admin SAPA Sesama."
        :"Kata sandi lama belum bisa diverifikasi. Periksa koneksi internetmu, lalu coba lagi.");
      if(salahKredensial) document.getElementById("pgSandiLama").focus();
      return;
    }
    await klienVerifikasi.auth.signOut();
    const {error}=await klienPublik().auth.updateUser({password:sandi});
    if(error){ keteranganHasil(pesan,"gagal","Kata sandi lama sudah benar, tetapi kata sandi baru gagal disimpan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal."); return; }
    keteranganHasil(pesan,"berhasil","Kata sandi berhasil diganti. Sekarang kamu juga bisa masuk dengan email dan kata sandi baru ini.");
    ["pgSandiLama","pgSandi","pgSandiUlang"].forEach(id=>{ const kolom=document.getElementById(id); kolom.value=""; kolom.type="password"; });
    document.getElementById("mataPgSandiLama").textContent="👁️";
    document.getElementById("mataPgSandi").textContent="👁️";
    document.getElementById("mataPgSandiUlang").textContent="👁️";
    cekSandiPengaturan();
  }catch(e){
    keteranganHasil(pesan,"gagal","Kata sandi gagal diganti. Periksa koneksi internetmu, lalu coba lagi.");
  }finally{
    if(tombol) tombol.disabled=false;
  }
}
let campaignSaya=[];
async function muatMilikSaya(){
  const el=document.getElementById("milikSaya");
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ el.innerHTML="Masuk dulu untuk melihat galang dana milikmu."; return; }
  const email=data.session.user.email;
  const [hasilCampaign,hasilPengajuan,hasilPencairan,hasilKwitansi]=await Promise.all([
    bacaRpcPemilik("campaign_saya_lengkap",{},()=>
      klienPublik().from("campaigns").select("id,judul,slug,target,terkumpul,donatur,status,cerita,tingkat_verifikasi,terverifikasi,dicairkan,iklan_terpakai,admin_bank_terpotong,kategori,subkategori,diagnosis,diagnosa,ajakan_singkat,nama_penerima,nik_penerima,nomor_kk_penerima,alamat_penerima,hubungan_penggalang,wilayah_tampil,bpjs_status,bpjs_kelas,bpjs_nomor,bpjs_iuran,jenis_pengaju,jenis_campaign,pixel_meta,tag_google,rincian,foto,sisa_hari,dibuat_pada,tanggal_berakhir").eq("email_pengaju",email).order("id",{ascending:false})),
    bacaRpcPemilik("pengajuan_saya",{},()=>
      klienPublik().from("pengajuan").select("campaign_id,catatan_admin,status,akses_perbaikan,nama_pengaju,whatsapp,jenis_pengaju,jenis_campaign,pilihan_iklan,pixel_meta,tag_google,berkas_admin,nik_penggalang,alamat_penggalang,nomor_kk_penggalang,tempat_lahir_penggalang,tanggal_lahir_penggalang,nama_penanggung_jawab,nomor_sk_akta").eq("email",email)),
    bacaRpcPemilik("pencairan_saya",{},()=>
      klienPublik().from("pencairan").select("id,campaign_id,nominal,keperluan,pos,rincian_pos,status,dibuat,tanggal_cair,catatan_admin").eq("email",email).order("id",{ascending:false})),
    bacaRpcPemilik("kwitansi_saya",{},()=>
      klienPublik().from("kwitansi_pencairan").select("id,campaign_id,pencairan_id,pos,foto,deskripsi,status,catatan_admin,dibuat").eq("email",email).order("id",{ascending:false}))
  ]);
  const {data:daftar,error}=hasilCampaign;
  if(error){ el.innerHTML="Galang Dana Saya belum bisa dimuat. Muat ulang halaman ini untuk mencoba lagi."; return; }
  campaignSaya=daftar||[];
  const pengajuanSaya=hasilPengajuan.data;
  const catatanPer={}; const aksesPer={}; window.pengajuanSayaPer={};
  (pengajuanSaya||[]).forEach(p=>{ if(p.campaign_id){ window.pengajuanSayaPer[p.campaign_id]=p; if(p.catatan_admin) catatanPer[p.campaign_id]=p.catatan_admin; if(p.akses_perbaikan) aksesPer[p.campaign_id]=p.akses_perbaikan; } });
  const pencairanSaya=hasilPencairan.data;
  window.pencairanSayaPer={}; (pencairanSaya||[]).forEach(p=>{ (window.pencairanSayaPer[p.campaign_id]=window.pencairanSayaPer[p.campaign_id]||[]).push(p); });
  const kwitansiSaya=hasilKwitansi.data;
  window.kwitansiSayaPer={}; (kwitansiSaya||[]).forEach(k=>{ (window.kwitansiSayaPer[k.campaign_id]=window.kwitansiSayaPer[k.campaign_id]||[]).push(k); });
  window.catatanSaya=catatanPer; window.aksesPerbaikanSaya=aksesPer;
  let donasiMasukSaya=[];
  if(campaignSaya.length){
    const hasilDonasiMasuk=await klienPublik().from("donasi_publik").select("campaign_id,jumlah,dibuat_pada").in("campaign_id",campaignSaya.map(c=>c.id)).order("id",{ascending:false}).limit(10000);
    if(!hasilDonasiMasuk.error) donasiMasukSaya=hasilDonasiMasuk.data||[];
  }
  const dashboardSaya=(()=>{
    const hariIni=new Date(); hariIni.setHours(0,0,0,0);
    const statusSaya=c=>{
      if(c.status==="arsip") return "arsip";
      if(c.status==="selesai") return "selesai";
      if(c.tanggal_berakhir&&new Date(c.tanggal_berakhir+"T00:00:00")<hariIni) return "selesai";
      return "aktif";
    };
    let totalRaihan=0,totalDonatur=0,totalSaldo=0,totalDicairkan=0,aktif=0,selesai=0;
    campaignSaya.forEach(c=>{
      totalRaihan+=Number(c.terkumpul)||0;
      totalDonatur+=jumlahDonatur(c);
      const menunggu=((window.pencairanSayaPer||{})[c.id]||[]).filter(x=>x.status==="menunggu").reduce((a,x)=>a+(Number(x.nominal)||0),0);
      totalSaldo+=hitungKeuangan(c.terkumpul,c.iklan_terpakai,c.admin_bank_terpotong,c.dicairkan,menunggu).saldo;
      totalDicairkan+=Number(c.dicairkan)||0;
      if(statusSaya(c)==="aktif") aktif++; else if(statusSaya(c)==="selesai") selesai++;
    });
    const awalBulan=new Date(hariIni.getFullYear(),hariIni.getMonth(),1);
    let hariIniTotal=0,bulanIniTotal=0;
    const perBulan=Array.from({length:6},(_,i)=>{
      const t=new Date(hariIni.getFullYear(),hariIni.getMonth()-(5-i),1);
      return {kunci:t.getFullYear()+"-"+t.getMonth(),label:t.toLocaleDateString("id-ID",{month:"short"}),total:0};
    });
    donasiMasukSaya.forEach(d=>{
      const t=new Date(d.dibuat_pada); if(isNaN(t)) return;
      const jumlah=Number(d.jumlah)||0;
      if(t>=hariIni) hariIniTotal+=jumlah;
      if(t>=awalBulan) bulanIniTotal+=jumlah;
      const ember=perBulan.find(b=>b.kunci===t.getFullYear()+"-"+t.getMonth());
      if(ember) ember.total+=jumlah;
    });
    const maksBulan=Math.max(1,...perBulan.map(b=>b.total));
    const terbesar=campaignSaya.length?[...campaignSaya].sort((a,b)=>(Number(b.terkumpul)||0)-(Number(a.terkumpul)||0))[0]:null;
    const kartu=(label,nilai)=>`<div style="background:#f4f9fb;border:1px solid #dbe7ee;border-radius:10px;padding:9px 10px;min-width:0"><div style="font-size:11.5px;color:#5a7182;line-height:1.25">${label}</div><b style="font-size:15px;line-height:1.3;overflow-wrap:anywhere">${nilai}</b></div>`;
    return `<div style="display:grid;gap:8px;margin-bottom:10px">
      <b style="font-size:15px">Dashboard Galang Dana Saya</b>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px">
        ${kartu("Total raihan",rp(totalRaihan))}${kartu("Total donatur",totalDonatur)}${kartu("Saldo bisa dicairkan",rp(totalSaldo))}${kartu("Sudah dicairkan",rp(totalDicairkan))}
        ${kartu("Galang dana aktif",aktif)}${kartu("Galang dana selesai",selesai)}${kartu("Donasi masuk hari ini",rp(hariIniTotal))}${kartu("Donasi masuk bulan ini",rp(bulanIniTotal))}
      </div>
      <div style="border:1px solid #dbe7ee;border-radius:10px;padding:9px 10px">
        <div style="font-size:12.5px;font-weight:700;margin-bottom:6px">Raihan per bulan (6 bulan terakhir)</div>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;align-items:end">
          ${perBulan.map(b=>`<div style="display:grid;gap:3px;justify-items:center;min-width:0"><span style="font-size:10.5px;color:#5a7182;white-space:nowrap">${rp(b.total)}</span><div title="${b.label}: ${rp(b.total)}" style="width:100%;max-width:44px;height:${Math.max(4,Math.round(b.total/maksBulan*64))}px;background:var(--biru);border-radius:5px 5px 0 0"></div><span style="font-size:11px;color:#5a7182">${b.label}</span></div>`).join("")}
        </div>
      </div>
      ${terbesar?`<div style="font-size:13px">Raihan terbesar: <b>${escHTML(terbesar.judul)}</b> · <b>${rp(terbesar.terkumpul)}</b></div>`:""}
    </div>`;
  })();
  if(!campaignSaya.length){ el.innerHTML=dashboardSaya+"<p style='color:var(--abu);margin:0'>Belum ada galang dana milikmu. Buat pengajuan galang dana di bawah.</p>"; return; }
  el.innerHTML=dashboardSaya+`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px">
      <input id="cariCampaignSaya" placeholder="Cari nama program…" oninput="gambarCampaignSaya()" style="flex:1;min-width:200px;padding:11px;border:1px solid #cfdde6;border-radius:10px">
      <select id="saringStatusSaya" onchange="gambarCampaignSaya()" style="padding:11px;border:1px solid #cfdde6;border-radius:10px">
        <option value="">Semua status</option><option value="aktif">Aktif</option><option value="selesai">Berakhir</option><option value="arsip">Arsip</option>
      </select>
      <button type="button" class="tombol tombol-merah" style="padding:11px 16px" onclick="bukaBagianAkun('kotakFormulirPengajuan')">+ Buat Program Baru</button>
    </div><div id="daftarCampaignSaya"></div>`;
  gambarCampaignSaya();
}
function gambarCampaignSaya(){
  const wadah=document.getElementById("daftarCampaignSaya"); if(!wadah) return;
  const kata=(document.getElementById("cariCampaignSaya").value||"").trim().toLowerCase();
  const status=document.getElementById("saringStatusSaya").value;
  const catatanPer=window.catatanSaya||{}; const aksesPer=window.aksesPerbaikanSaya||{};
  const hariIni=new Date(); hariIni.setHours(0,0,0,0);
  const statusTampil=c=>{
    if(c.status==="arsip") return "arsip";
    if(c.status==="selesai") return "selesai";
    if(c.tanggal_berakhir&&new Date(c.tanggal_berakhir+"T00:00:00")<hariIni) return "selesai";
    return "aktif";
  };
  const daftar=campaignSaya.map((c,i)=>({c,i})).filter(({c})=>
    (!kata||(c.judul+" #"+(c.slug||c.id)).toLowerCase().includes(kata))&&(!status||statusTampil(c)===status));
  if(!daftar.length){ wadah.innerHTML="<p style='color:var(--abu)'>Tidak ditemukan.</p>"; return; }
  wadah.innerHTML=daftar.map(({c,i})=>{
    const menungguCair=((window.pencairanSayaPer||{})[c.id]||[]).filter(x=>x.status==="menunggu").reduce((a,x)=>a+(Number(x.nominal)||0),0);
    const keuanganSaya=hitungKeuangan(c.terkumpul,c.iklan_terpakai,c.admin_bank_terpotong,c.dicairkan,menungguCair);
    const saldo=keuanganSaya.saldo;
    const persen=persenCampaign(c);
    const tampil=statusTampil(c); const labelStatus=tampil==="selesai"?"Berakhir":tampil==="arsip"?"Arsip":"Aktif";
    return `<div id="kartuSaya${i}" style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;margin-top:10px">
    <div style="display:flex;gap:12px;align-items:flex-start">
      ${urlAman(c.foto)?`<img src="${escHTML(urlAman(c.foto))}" alt="" style="width:84px;height:56px;object-fit:cover;border-radius:8px;flex:none">`:""}
      <div style="flex:1;min-width:0">
        <b>${escHTML(c.judul)}</b><br>
        <span style="font-size:13px;color:#5a7182">#${escHTML(c.slug||c.id)} · ${c.tingkat_verifikasi==="optimasi"?"Terverifikasi & Dioptimasi":c.tingkat_verifikasi==="terverifikasi"?"Terverifikasi":"Belum terverifikasi"} · ${jumlahDonatur(c)} donatur</span><br>
        <span style="font-size:13.5px">Raihan <b>${rp(c.terkumpul)}</b> · ${persen}% dari ${rp(c.target)} · ${c.tanggal_berakhir?(()=>{const sisa=Math.round((new Date(c.tanggal_berakhir+"T00:00:00")-hariIni)/86400000); return sisa>0?sisa+" hari lagi":sisa===0?"Hari terakhir":"Berakhir";})():"Tidak terbatas"}</span><br>
        <span style="font-size:13.5px">Saldo bisa dicairkan <b>${rp(saldo)}</b>${c.dibuat_pada?" · Dibuat "+new Date(c.dibuat_pada).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):""}</span>
      </div>
      <span style="background:#e8f2f7;color:var(--biru-gelap);border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:700;flex:none">${labelStatus}</span>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
      <button type="button" class="tombol tombol-biru" style="padding:8px 13px" onclick="ubahProgramSaya(${i})">Ubah Data Program</button>
      <button type="button" class="tombol tombol-biru" style="padding:8px 13px" onclick="bukaDetailSaya(${i},'cair')">Ajukan Pencairan</button>
      <button type="button" class="tombol tombol-biru" style="padding:8px 13px" onclick="bukaDetailSaya(${i},'keuangan')">Laporan Keuangan</button>
      <a class="tombol" style="padding:8px 13px;background:#e8f2f7;color:var(--biru-gelap);text-decoration:none" href="/${escHTML(c.slug||c.id)}" target="_blank" rel="noopener">Lihat di Website</a>
    </div>
    <div id="detailSaya${i}" style="display:none;gap:8px;margin-top:10px">
      <div id="kembaliSaya${i}"><button type="button" class="tombol" style="padding:8px 13px;background:#e8f2f7;color:var(--biru-gelap)" onclick="tutupDetailSaya()">&larr; Kembali ke Galang Dana Saya</button></div>
      <div id="menuSaya${i}" style="display:grid;gap:8px">
        <b>Ubah Data Program</b>
        <button type="button" class="tombol tombol-biru" style="padding:12px;text-align:left" onclick="bukaDetailSaya(${i},'data')">Ubah Galang Dana</button>
        <button type="button" class="tombol tombol-biru" style="padding:12px;text-align:left" onclick="bukaDetailSaya(${i},'rincian')">Rencana Kebutuhan Biaya</button>
      </div>
      <div id="keuanganSaya${i}" style="display:grid;gap:8px">
        <b>Laporan Keuangan</b>
        ${(()=>{
          const baris=(label,nilai)=>`<div style="display:flex;justify-content:space-between;gap:12px;font-size:13.5px"><span>${label}</span><b>${rp(nilai)}</b></div>`;
          return baris("Total dana terkumpul",keuanganSaya.kotor)+baris("Biaya optimasi/iklan terpakai",keuanganSaya.iklan)+baris("Biaya admin bank & pembayaran terpotong",keuanganSaya.bank)
            +baris("Operasional yayasan/lembaga pendamping (10% dana bersih)",keuanganSaya.yayasan)
            +baris("Pengembangan & pemeliharaan platform SAPA Sesama (5% dana bersih)",keuanganSaya.platform)
            +baris("Sudah dicairkan",keuanganSaya.dicairkan)
            +(keuanganSaya.menunggu?baris("Pengajuan pencairan menunggu pemeriksaan",keuanganSaya.menunggu):"")
            +baris("Saldo bisa dicairkan",saldo);
        })()}
        <span style="font-size:12.5px;color:#5a7182">Riwayat pencairan dan Laporan Kwitansi ada di bawah ini.</span>
      </div>
      <div id="dataSaya${i}" style="display:grid;gap:8px">
      <label style="font-size:13px;font-weight:600">Link galang dana (bagian belakang, huruf kecil tanpa spasi)</label>
      <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap"><span style="color:#5a7182;font-size:13px">https://sapasesama.github.io/</span><input id="sayaSlug${i}" value="${escHTML(c.slug||"")}" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+/,'').slice(0,60)" style="flex:1;min-width:120px;padding:11px;border:1px solid #cfdde6;border-radius:10px"><button type="button" class="tombol tombol-biru" style="padding:10px 14px" onclick="salinLinkSaya(${i})">Salin Link</button></div>
      ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)?"<small style='color:#6b7f8d'>Link terkunci: sudah diiklankan. Hanya admin kontrol penuh yang dapat menggantinya.</small>":"<small style='color:#6b7f8d'>Link masih dapat diganti sebelum diiklankan.</small>"}
      <label style="font-size:13px;font-weight:600">Judul galang dana (maksimal 80 karakter)</label>
      <input id="sayaJudul${i}" maxlength="80" value="${escHTML(c.judul||"")}" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} style="padding:11px;border:1px solid #cfdde6;border-radius:10px">${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)?"<small style='color:#6b7f8d'>Nama galang dana terkunci: sudah diiklankan.</small>":""}
      <label style="font-size:13px;font-weight:600">Kategori galang dana</label>
      <select id="sayaKategori${i}" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} onchange="isiSubSaya(${i})" style="padding:11px;border:1px solid #cfdde6;border-radius:10px">
        ${Object.keys(POHON_KATEGORI).map(k=>`<option value="${escHTML(k)}" ${indukCampaign(c)===k?"selected":""}>${escHTML(k)}</option>`).join("")}
      </select>
      <label style="font-size:13px;font-weight:600">Subkategori</label>
      <select id="sayaSubkategori${i}" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} style="padding:11px;border:1px solid #cfdde6;border-radius:10px">
        ${(POHON_KATEGORI[indukCampaign(c)]||[]).map(k=>`<option value="${escHTML(k)}" ${(c.subkategori||c.kategori)===k?"selected":""}>${escHTML(k)}</option>`).join("")}
      </select>
      ${indukCampaign(c)==="Kesehatan"?`<label style="font-size:13px;font-weight:600">Diagnosa (tampil publik)</label>
      <textarea id="sayaDiagnosa${i}" rows="3" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} style="padding:11px;border:1px solid #cfdde6;border-radius:10px;font:inherit" placeholder="Mis. Ensefalokel (benjolan di dahi sejak lahir)">${escHTML(c.diagnosis||c.diagnosa||"")}</textarea>`:""}
      ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)?"<small style='color:#6b7f8d'>Kategori, subkategori, dan diagnosa terkunci: sudah diiklankan. Hanya admin yang dapat menggantinya.</small>":"<small style='color:#6b7f8d'>Kategori, subkategori, dan diagnosa masih dapat diganti sebelum diiklankan.</small>"}
      </div>
      <div id="rincianSaya${i}" style="display:grid;gap:8px">
        <b style="font-size:14px">Rencana Kebutuhan Biaya</b>
        ${(()=>{ let daftar=Array.isArray(c.rincian)?c.rincian:[];
          if(!daftar.length){
            const kesehatan=indukCampaign(c)==="Kesehatan"||String(c.kategori||"").toLowerCase().includes("kesehatan");
            const pribadi=String(c.jenis_pengaju||"").toLowerCase()==="pribadi";
            daftar=(kesehatan?["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"]:["Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"])
              .filter(nama=>!(pribadi&&nama==="Operasional Lembaga/Relawan Pendamping"))
              .map(nama=>[nama,0,[[nama,0]]])
              .concat([["Operasional Yayasan SAPA (maks 10%)",0,[]],["Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)",0,[]],["Estimasi Biaya Optimasi/Iklan",0,[["Estimasi Biaya Optimasi/Iklan",0]]]]);
            c.rincian=daftar;
          }
          const kunci=(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":"";
          if(!daftar.length) return "<span style='font-size:13px;color:#5a7182'>Belum ada rincian penggunaan dana.</span>";
          /* Pos khusus lama dipindah ke poin 1/2 standar, urutan baku. */
          const programSaya=programCampaign(c,daftar);
          const kesehatanSaya=!programSaya&&(indukCampaign(c)==="Kesehatan"||daftar.some(r=>["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(r[0])));
          const pribadiSaya=String(c.jenis_pengaju||c.jenisPengaju||"").toLowerCase()==="pribadi";
          const bakuSaya=(kesehatanSaya?["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"]:["Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"])
            .filter(nama=>!(pribadiSaya&&nama==="Operasional Lembaga/Relawan Pendamping"))
            .concat(["Operasional Yayasan SAPA (maks 10%)","Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)","Estimasi Biaya Optimasi/Iklan"]);
          const petaSaya={}; kelompokkanRincian(daftar,!kesehatanSaya).forEach(r=>{ petaSaya[r[0]]=r; });
          daftar=bakuSaya.map(nama=>petaSaya[nama]||[nama,0,[]]);
          c.rincian=daftar;
          const nilaiAwal=r=>{ const subs=Array.isArray(r[2])&&r[2].length?r[2]:null; return subs?subs.reduce((a,x)=>a+(Number(x[1])||0),0):(Number(r[1])||0); };
          let dasarAwal=0, iklanAwal=0;
          daftar.forEach(r=>{
            if(r[0]==="Operasional Yayasan SAPA (maks 10%)"||r[0]==="Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)") return;
            if(r[0]==="Estimasi Biaya Optimasi/Iklan") iklanAwal+=nilaiAwal(r); else dasarAwal+=nilaiAwal(r);
          });
          const bersihAwal=dasarAwal>0?Math.round(dasarAwal/0.85):0;
          const yayasanAwal=Math.round(bersihAwal*0.10);
          const platformAwal=bersihAwal-dasarAwal-yayasanAwal;
          let total=bersihAwal+iklanAwal;
          const kartu=daftar.map((r,ri)=>{ const nominal=Number(r[1])||0;
            const persen=r[0]==="Operasional Yayasan SAPA (maks 10%)"||r[0]==="Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)";
            if(persen){
              const nilai=r[0].includes("Yayasan")?yayasanAwal:platformAwal;
              return `<div data-pos-saya="${escHTML(r[0]||"")}" style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;display:grid;gap:8px">
              <div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><b style="font-size:14px">${ri+1}. ${escHTML(r[0]||"")}</b><b class="nominalPersenSaya" data-pos="${escHTML(r[0]||"")}">${rp(nilai)}</b></div>
              <span style="font-size:12.5px;color:#5a7182">Terhitung otomatis ${r[0].includes("Yayasan")?"maks 10%":"5%"} dari harapan capaian, mengikuti total rincian secara realtime.</span>
            </div>`;
            }
            const subs=Array.isArray(r[2])&&r[2].length?r[2]:[[r[0],nominal]];
            return `<div data-pos-saya="${escHTML(r[0]||"")}" style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;display:grid;gap:8px">
              <b style="font-size:14px">${ri+1}. ${escHTML(r[0]||"")}</b>
              <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#5a7182"><span style="flex:2 1 180px">Nama kebutuhan</span><span style="flex:1 1 110px">Nominal kebutuhan (Rp)</span><span style="flex:0 1 75px">Banyaknya</span><span style="flex:1 1 110px">Jumlah (Rp)</span><span style="width:38px"></span></div>
              <div id="subRincianSaya${i}-${ri}" style="display:grid;gap:6px">
              ${subs.map(subAwal=>{const sub=normalSubRincian(subAwal);return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                <input class="namaSubSaya" placeholder="Nama kebutuhan" value="${escHTML(sub[0]||"")}" ${kunci} style="flex:2 1 180px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0">
                <input class="hargaSubSaya" type="number" min="0" placeholder="Nominal kebutuhan (Rp)" value="${sub[2]}" ${kunci} oninput="hitungRincianSaya(${i})" style="flex:1 1 110px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0">
                <input class="banyakSubSaya" type="number" min="0" step="any" placeholder="Banyaknya" value="${sub[3]}" ${kunci} oninput="hitungRincianSaya(${i})" style="flex:0 1 75px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0">
                <input class="nominalSubSaya" type="number" min="0" placeholder="Jumlah (Rp)" value="${sub[1]}" readonly ${kunci} style="flex:1 1 110px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0;background:#f4f8fa;font-weight:700">
                <button type="button" class="tombol" style="padding:8px 11px;background:#e8f2f7;color:var(--biru-gelap)" ${kunci} onclick="hapusSubRincianSaya(this,${i})">×</button>
              </div>`}).join("")}
              </div>
              <div><button type="button" class="tombol tombol-biru" style="padding:8px 13px" ${kunci} onclick="tambahRincianSaya(${i},${ri})">+ Tambah Rincian</button></div>
            </div>`; }).join("");
          return kartu+`<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px"><span><b>Total rincian / harapan capaian</b></span><b id="totalRincianSaya${i}">${rp(total)}</b></div>`;
        })()}
        <span style="font-size:12.5px;color:#5a7182">Rincian dapat diubah sebelum diiklankan. Sesudah diiklankan terkunci, hanya admin yang dapat mengubah.</span>
      </div>
      <div id="data2Saya${i}" style="display:grid;gap:8px">
      <label style="font-size:13px;font-weight:600">Target (Rp)</label>
      <input id="sayaTarget${i}" type="number" min="0" value="${Number(c.target)||0}" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} style="padding:11px;border:1px solid #cfdde6;border-radius:10px">
      <label style="font-size:13px;font-weight:600">Cerita &amp; Latar Belakang Program</label>
      <textarea id="sayaCerita${i}" rows="6" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} style="padding:11px;border:1px solid #cfdde6;border-radius:10px">${escHTML(c.cerita||"")}</textarea>
      <label style="font-size:13px;font-weight:600">Ajakan kebaikan (teks singkat saat galang dana dibagikan)</label>
      <textarea id="sayaAjakan${i}" rows="4" maxlength="500" placeholder="Mis. Bantu Putri berobat, donasi dan bagikan ya" ${(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)&&!["data","keduanya"].includes(aksesPer[c.id])?"disabled":""} style="padding:11px;border:1px solid #cfdde6;border-radius:10px">${escHTML(c.ajakan_singkat||"")}</textarea>
      </div>
      ${aksesPer[c.id]?`<div style="background:#eaf7ee;border:1px solid #bfe3cc;border-radius:10px;padding:10px 12px;font-size:13.5px"><b>Akses perbaikan dibuka admin:</b> ${aksesPer[c.id]==="data"?"data galang dana":aksesPer[c.id]==="berkas"?"berkas pengajuan":"data dan berkas"}. Sesudah dikirim, akses tertutup kembali dan admin mereview ulang.</div>`:`<div style="background:#eef4f8;border:1px solid #d5e5ee;border-radius:10px;padding:10px 12px;font-size:13.5px">Link, judul, cerita, dan ajakan kebaikan dapat diubah selama belum diiklankan. Target, rincian, dan berkas terkunci sesudah terbit; bila ada yang salah, hubungi Admin SAPA Sesama agar akses perbaikan dibuka.</div>`}
      ${["berkas","keduanya"].includes(aksesPer[c.id])?`<div style="border:1px solid #e3edf3;border-radius:10px;padding:10px 12px;display:grid;gap:8px"><b>Unggah berkas pengganti</b>
        <label style="font-size:13px">KTP penggalang/penanggung jawab <input id="perbaikiKtpPenggalang${i}" type="file" accept="image/*,.pdf"></label>
        <label style="font-size:13px">KK penggalang/penanggung jawab <input id="perbaikiKkPenggalang${i}" type="file" accept="image/*,.pdf"></label>
        <label style="font-size:13px">KTP penerima manfaat <input id="perbaikiKtpPenerima${i}" type="file" accept="image/*,.pdf"></label>
        <label style="font-size:13px">KK penerima manfaat <input id="perbaikiKkPenerima${i}" type="file" accept="image/*,.pdf"></label>
        <label style="font-size:13px">File diagnosa <input id="perbaikiDiagnosa${i}" type="file" accept="image/*,.pdf"></label>
        <span style="font-size:12.5px;color:#5a7182">Isi hanya berkas yang diminta admin. Berkas lama yang tidak diganti tetap tersimpan dan hanya terlihat admin.</span></div>`:""}
      ${aksesPer[c.id]?`<button type="button" class="tombol tombol-biru" style="padding:12px" onclick="simpanCampaignSaya(${i})">Kirim Perbaikan</button>`:(c.tingkat_verifikasi==="optimasi"||(c.iklan_terpakai||0)>0)?"":`<button type="button" class="tombol tombol-biru" style="padding:12px" onclick="simpanCampaignSaya(${i})">Simpan Perubahan</button>`}
      <div id="cairSaya${i}" style="display:grid;gap:8px">
        <b>Ajukan Pencairan Dana</b>
        <span style="font-size:13px;color:#5a7182">Sisa dana bersih yang bisa dicairkan: <b>${rp(saldo)}</b>${keuanganSaya.menunggu?" (sudah dikurangi pengajuan yang menunggu pemeriksaan)":""}. Pengajuan diperiksa dan disetujui admin; dana tidak dapat ditarik bebas.</span>
        <label style="font-size:13px;font-weight:600">Nominal per pos yang diajukan (mengikuti jenis galang dana)</label>
        <div id="cairDaftarPos${i}" style="display:grid;gap:8px">
          ${(()=>{ const daftarMentah=Array.isArray(c.rincian)?c.rincian:[];
            const program=programCampaign(c,daftarMentah);
            const kesehatan=!program&&indukCampaign(c)==="Kesehatan";
            const daftar=kelompokkanRincian(daftarMentah,!kesehatan);
            const pribadi=String(c.jenis_pengaju||"").toLowerCase()==="pribadi";
            const baku=kesehatan?["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"]:["Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"];
            const nominal={}; daftar.forEach(r=>{ nominal[r[0]]=Number(r[1])||0; });
            return baku.filter(nama=>!(pribadi&&nama==="Operasional Lembaga/Relawan Pendamping"))
              .map(nama=>`<div style="border:1px solid #e3edf3;border-radius:10px;padding:10px 12px">
                <span style="font-size:13.5px"><b>${escHTML(nama)}</b><br><small style="color:#5a7182">rencana ${rp(nominal[nama]||0)}${nominal[nama]?"":" (Rp0, tidak bisa dicairkan)"}</small></span>
                <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#5a7182;margin-top:8px"><span style="flex:2 1 180px">Nama kebutuhan</span><span style="flex:1 1 110px">Nominal kebutuhan (Rp)</span><span style="flex:0 1 75px">Banyaknya</span><span style="flex:1 1 110px">Jumlah (Rp)</span><span style="width:62px"></span></div>
                <div data-sub-pos="${escHTML(nama)}" style="display:grid;gap:6px;margin-top:6px">${nominal[nama]?`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="namaSubCair" placeholder="Nama kebutuhan" style="flex:2 1 180px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px"><input class="hargaSubCair" type="number" min="0" value="0" placeholder="Nominal kebutuhan (Rp)" oninput="perbaruiJumlahBaris(this.parentElement,'hargaSubCair','banyakSubCair','jumlahSubCair')" style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px"><input class="banyakSubCair" type="number" min="0" step="any" value="1" placeholder="Banyaknya" oninput="perbaruiJumlahBaris(this.parentElement,'hargaSubCair','banyakSubCair','jumlahSubCair')" style="flex:0 1 75px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px"><input class="jumlahSubCair" type="number" min="0" value="0" placeholder="Jumlah (Rp)" readonly style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px;background:#f4f8fa;font-weight:700"><button type="button" class="tombol" style="padding:7px 10px;background:#e8f2f7;color:var(--biru-gelap)" onclick="this.parentElement.remove()">Hapus</button></div>`:""}</div>
                ${nominal[nama]?`<button type="button" class="tombol" style="margin-top:8px;padding:7px 12px;background:#e8f2f7;color:var(--biru-gelap)" onclick="tambahSubCairSaya(this)">+ Tambah Sub Rincian</button>`:""}
              </div>`).join("");
          })()}
        </div>
        <label style="font-size:13px;font-weight:600">Keperluan</label>
        <input id="cairKeperluan${i}" placeholder="Keperluan pencairan" style="padding:11px;border:1px solid #cfdde6;border-radius:10px">
        <button type="button" class="tombol tombol-merah" style="padding:12px" onclick="ajukanPencairanSaya(${i})">Ajukan Pencairan</button>
        <p id="cairPesan${i}" style="color:var(--abu);font-size:13px;margin:0"></p>
      <div style="border-top:1px solid #e3edf3;padding-top:12px;display:grid;gap:8px">
        <b>Pengajuan Pencairan Saya</b>
        ${(()=>{ const daftar=(window.pencairanSayaPer||{})[c.id]||[];
          if(!daftar.length) return "<span style='font-size:13px;color:#5a7182'>Belum ada pengajuan pencairan.</span>";
          return daftar.map(p=>{
            const label=p.status==="disetujui"?"Disetujui":p.status==="ditolak"?"Ditolak":"Menunggu pemeriksaan admin";
            const rincian=Array.isArray(p.rincian_pos)?p.rincian_pos.map(r=>escHTML(r[0])+" "+rp(r[1])+(Array.isArray(r[2])&&r[2].length?" ("+r[2].map(x=>labelSubRincian(x)+" "+rp(normalSubRincian(x)[1])).join(", ")+")":"")).join(" · "):escHTML(p.pos||"");
            return `<div style="border:1px solid #e3edf3;border-radius:10px;padding:10px 12px;font-size:13.5px">
              <b>${rp(p.nominal)}</b> · ${label}${p.dibuat?" · "+new Date(p.dibuat).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):""}<br>
              <span style="color:#5a7182">${rincian}</span><br>
              <span style="color:#5a7182">Keperluan: ${escHTML(p.keperluan||"")}</span>
              ${p.status==="ditolak"&&p.catatan_admin?`<br><span style="color:#9c1f1f"><b>Alasan penolakan admin:</b> ${escHTML(p.catatan_admin)}</span>`:""}
              ${p.status==="menunggu"?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
                <button type="button" class="tombol" style="padding:7px 12px;background:#e8f2f7;color:var(--biru-gelap)" onclick="ubahPencairanSaya(${Number(p.id)||0},${i})">Ubah Pengajuan</button>
                <button type="button" class="tombol" style="padding:7px 12px;background:#fde8e8;color:#9c1f1f" onclick="batalkanPencairanSaya(${Number(p.id)||0})">Batalkan Pengajuan</button>
              </div>`:""}
            </div>`;}).join("");
        })()}
      </div>
      </div>
      <div id="kwitansiSaya${i}" style="display:grid;gap:8px">
        <b>Laporan Kwitansi</b>
        <span style="font-size:13px;color:#5a7182">Perbarui dulu Kabar Terbaru galang dana ini sendiri, lalu unggah foto kwitansi beserta deskripsinya di sini. Foto kwitansi hanya terlihat admin dan dapat diunduh admin sebagai data pelengkap pengeluaran pencairan.</span>
        ${["Biaya Rumah Sakit","Kebutuhan Penunjang Pengobatan"].map((pos,pi)=>`
        <div style="border:1px solid #e3edf3;border-radius:10px;padding:10px 12px;display:grid;gap:8px">
          <b style="font-size:13.5px">${pos}</b>
          ${(()=>{ const daftar=((window.kwitansiSayaPer||{})[c.id]||[]).filter(k=>k.pos===pos);
            if(!daftar.length) return "<span style='font-size:13px;color:#5a7182'>Belum ada kwitansi dilaporkan untuk pos ini.</span>";
            return daftar.map(k=>{
              const label=k.status==="disetujui"?"Disetujui admin":k.status==="ditolak"?"Ditolak admin":"Menunggu pemeriksaan admin";
              return `<div style="display:flex;gap:10px;align-items:flex-start;font-size:13.5px">
                ${urlAman(k.foto)?`<img src="${escHTML(urlAman(k.foto))}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none">`:""}
                <div><b>${label}</b>${k.dibuat?" · "+new Date(k.dibuat).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):""}<br>
                <span style="color:#5a7182">${escHTML(k.deskripsi||"")}</span>
                ${k.status==="ditolak"&&k.catatan_admin?`<br><span style="color:#9c1f1f"><b>Alasan penolakan admin:</b> ${escHTML(k.catatan_admin)}</span>`:""}</div>
              </div>`;}).join("");
          })()}
          <div id="kwitansiPanel${i}-${pi}" style="display:grid;gap:8px">
            <div style="display:grid;gap:6px">
              <input type="file" accept="image/*" style="font-size:13px">
              <input placeholder="Deskripsi kwitansi, mis. pembayaran operasi 12 Desember 2026" style="padding:9px;border:1px solid #cfdde6;border-radius:9px">
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="tombol" style="padding:7px 12px;background:#e8f2f7;color:var(--biru-gelap)" onclick="tambahPanelKwitansi(${i},${pi})">+ Tambah Kwitansi</button>
            <button type="button" class="tombol tombol-merah" style="padding:7px 14px" onclick="kirimKwitansiSaya(${i},'${pos}',${pi})">Kirim Laporan Kwitansi</button>
          </div>
          <p id="kwitansiPesan${i}-${pi}" style="color:var(--abu);font-size:13px;margin:0"></p>
        </div>`).join("")}
      </div>
      ${catatanPer[c.id]?`<div style="background:#fdf3e7;border:1px solid #f0d9b5;border-radius:10px;padding:10px 12px;font-size:13.5px"><b>Info dari admin SAPA Sesama — masih ada kekurangan:</b><br>${escHTML(catatanPer[c.id])}<br><span style="color:#5a7182">Lengkapi kekurangan di atas, lalu hubungi Admin SAPA agar galang dana-mu direview ulang.</span></div>`:""}
      <p id="sayaPesan${i}" style="color:var(--abu);font-size:13px;margin:0">Nama dan link galang dana tidak dapat diganti setelah diiklankan.</p>
    </div></div>`;}).join("");
}
async function salinLinkSaya(i){
  const slug=document.getElementById("sayaSlug"+i).value.trim();
  const link="https://sapasesama.github.io/"+slug;
  try{ await navigator.clipboard.writeText(link); alert("Link tersalin: "+link); }
  catch(e){ prompt("Salin link galang dana ini:",link); }
}
function isiSubSaya(i){
  const kat=document.getElementById("sayaKategori"+i).value;
  document.getElementById("sayaSubkategori"+i).innerHTML=(POHON_KATEGORI[kat]||[]).map(k=>'<option value="'+escHTML(k)+'">'+escHTML(k)+'</option>').join("");
}
function tambahRincianSaya(i,ri){
  const wadah=document.getElementById("subRincianSaya"+i+"-"+ri); if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;flex-wrap:wrap;align-items:center";
  baris.innerHTML='<input class="namaSubSaya" placeholder="Nama kebutuhan" style="flex:2 1 180px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0">'
    +'<input class="hargaSubSaya" type="number" min="0" placeholder="Nominal kebutuhan (Rp)" oninput="hitungRincianSaya('+i+')" style="flex:1 1 110px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0">'
    +'<input class="banyakSubSaya" type="number" min="0" step="any" placeholder="Banyaknya" value="1" oninput="hitungRincianSaya('+i+')" style="flex:0 1 75px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0">'
    +'<input class="nominalSubSaya" type="number" min="0" placeholder="Jumlah (Rp)" value="0" readonly style="flex:1 1 110px;padding:10px;border:1px solid #cfdde6;border-radius:9px;min-width:0;background:#f4f8fa;font-weight:700">'
    +'<button type="button" class="tombol" style="padding:8px 11px;background:#e8f2f7;color:var(--biru-gelap)" onclick="hapusSubRincianSaya(this,'+i+')">×</button>';
  wadah.appendChild(baris);
}
function hapusSubRincianSaya(tombol,i){
  const baris=tombol.parentElement;
  const nama=baris.querySelector(".namaSubSaya")?baris.querySelector(".namaSubSaya").value.trim():"";
  if(!confirm("Hapus rincian"+(nama?" \""+nama+"\"":" ini")+"?")) return;
  baris.remove(); hitungRincianSaya(i);
}
/* Pos yayasan (maks 10%) dan platform (5%) mengikuti total rincian/
   harapan capaian secara realtime: dasar kebutuhan 85%, yayasan 10%,
   platform 5%; iklan di luar dasar persen. */
function hitungRincianSaya(i){
  const wadah=document.getElementById("rincianSaya"+i); if(!wadah) return null;
  let dasar=0, iklan=0;
  wadah.querySelectorAll("[data-pos-saya]").forEach(kartu=>{
    const pos=kartu.dataset.posSaya;
    if(pos==="Operasional Yayasan SAPA (maks 10%)"||pos==="Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)") return;
    let jumlah=0;
    kartu.querySelectorAll(".nominalSubSaya").forEach(el=>{ jumlah+=perbaruiJumlahBaris(el.parentElement,"hargaSubSaya","banyakSubSaya","nominalSubSaya"); });
    if(pos==="Estimasi Biaya Optimasi/Iklan") iklan+=jumlah; else dasar+=jumlah;
  });
  const bersih=dasar>0?Math.round(dasar/0.85):0;
  const yayasan=Math.round(bersih*0.10);
  const platform=bersih-dasar-yayasan;
  const total=bersih+iklan;
  wadah.querySelectorAll(".nominalPersenSaya").forEach(el=>{
    el.textContent=rp(el.dataset.pos.includes("Yayasan")?yayasan:platform);
  });
  const totalEl=document.getElementById("totalRincianSaya"+i);
  if(totalEl) totalEl.textContent=rp(total);
  const targetEl=document.getElementById("sayaTarget"+i);
  if(targetEl&&dasar>0) targetEl.value=total;
  return {dasar,iklan,yayasan,platform,total};
}
function bukaDetailSaya(i,bagian){
  document.querySelectorAll("[id^='kartuSaya']").forEach(k=>k.style.display="none");
  const kartu=document.getElementById("kartuSaya"+i); if(kartu) kartu.style.display="";
  const d=document.getElementById("detailSaya"+i); if(!d) return;
  d.style.display="grid";
  ["menu","keuangan","data","data2","rincian","cair","kwitansi"].forEach(b=>{
    const el=document.getElementById(b+"Saya"+i);
    if(!el) return;
    const tampil=bagian==="data"?(b==="data"||b==="data2")
      :bagian==="keuangan"?(b==="keuangan"||b==="kwitansi")
      :b===bagian;
    el.style.display=tampil?"grid":"none";
  });
  window.scrollTo({top:0,behavior:"smooth"});
}
function tutupDetailSaya(){
  document.querySelectorAll("[id^='kartuSaya']").forEach(k=>k.style.display="");
  document.querySelectorAll("[id^='detailSaya']").forEach(d=>d.style.display="none");
  window.scrollTo({top:0,behavior:"smooth"});
}
function tambahSubCairSaya(tombol){
  const wadah=tombol.previousElementSibling; if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;flex-wrap:wrap;align-items:center";
  baris.innerHTML=`<input class="namaSubCair" placeholder="Nama kebutuhan" style="flex:2 1 180px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="hargaSubCair" type="number" min="0" value="0" placeholder="Nominal kebutuhan (Rp)" oninput="perbaruiJumlahBaris(this.parentElement,'hargaSubCair','banyakSubCair','jumlahSubCair')" style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="banyakSubCair" type="number" min="0" step="any" value="1" placeholder="Banyaknya" oninput="perbaruiJumlahBaris(this.parentElement,'hargaSubCair','banyakSubCair','jumlahSubCair')" style="flex:0 1 75px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="jumlahSubCair" type="number" min="0" value="0" placeholder="Jumlah (Rp)" readonly style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px;background:#f4f8fa;font-weight:700">
    <button type="button" class="tombol" style="padding:7px 10px;background:#e8f2f7;color:var(--biru-gelap)" onclick="this.parentElement.remove()">Hapus</button>`;
  wadah.appendChild(baris);
  baris.querySelector("input").focus();
}

async function ubahPencairanSaya(id,i){
  const c=campaignSaya[i]; if(!c) return;
  const daftar=(window.pencairanSayaPer||{})[c.id]||[];
  const p=daftar.find(x=>x.id===id); if(!p||p.status!=="menunggu") return;
  const keperluan=prompt("Keperluan pencairan:",p.keperluan||"");
  if(keperluan===null) return;
  if(!keperluan.trim()){ alert("Keperluan pencairan wajib diisi."); return; }
  const nominalBaru=prompt("Nominal pengajuan pencairan (Rp):",p.nominal);
  if(nominalBaru===null) return;
  const nominal=Number(String(nominalBaru).replace(/[^0-9]/g,""));
  if(!nominal||nominal<=0){ alert("Nominal harus lebih dari Rp0."); return; }
  const menungguLain=daftar.filter(x=>x.status==="menunggu"&&x.id!==id).reduce((a,x)=>a+(Number(x.nominal)||0),0);
  const sisa=hitungKeuangan(c.terkumpul,c.iklan_terpakai,c.admin_bank_terpotong,c.dicairkan,menungguLain).saldo;
  if(nominal>sisa){ alert("Nominal melebihi sisa dana bersih yang bisa dicairkan ("+rp(sisa)+")."); return; }
  let rincianPos=Array.isArray(p.rincian_pos)?p.rincian_pos:null;
  if(rincianPos&&rincianPos.length===1){
    const sub=Array.isArray(rincianPos[0][2])&&rincianPos[0][2].length===1
      ? [[rincianPos[0][2][0][0],nominal,nominal,1]] : rincianPos[0][2].map(normalSubRincian);
    rincianPos=[[rincianPos[0][0],nominal,sub]];
  }
  const ubah={keperluan:keperluan.trim(),nominal:nominal};
  if(rincianPos) ubah.rincian_pos=rincianPos;
  const {error}=await klienPublik().from("pencairan").update(ubah).eq("id",id).eq("status","menunggu");
  if(error){ alert("Pengajuan pencairan gagal diubah. Coba lagi."); return; }
  alert("Pengajuan pencairan sudah diubah dan tetap menunggu pemeriksaan admin.");
  muatMilikSaya();
}
async function batalkanPencairanSaya(id){
  if(!confirm("Batalkan pengajuan pencairan ini? Pengajuan yang dibatalkan tidak bisa dikembalikan; buat pengajuan baru bila perlu.")) return;
  const {error}=await klienPublik().from("pencairan").delete().eq("id",id).eq("status","menunggu");
  if(error){ alert("Pengajuan pencairan gagal dibatalkan. Coba lagi."); return; }
  alert("Pengajuan pencairan sudah dibatalkan.");
  muatMilikSaya();
}
function tambahPanelKwitansi(i,pi){
  const wadah=document.getElementById("kwitansiPanel"+i+"-"+pi); if(!wadah) return;
  const panel=document.createElement("div");
  panel.style.cssText="display:grid;gap:6px";
  panel.innerHTML=`<input type="file" accept="image/*" style="font-size:13px">
    <input placeholder="Deskripsi kwitansi" style="padding:9px;border:1px solid #cfdde6;border-radius:9px">`;
  wadah.appendChild(panel);
}
async function kirimKwitansiSaya(i,pos,pi){
  const c=campaignSaya[i]; if(!c) return;
  const pesan=document.getElementById("kwitansiPesan"+i+"-"+pi);
  const panel=[...document.querySelectorAll("#kwitansiPanel"+i+"-"+pi+" > div")];
  const kiriman=panel.map(p=>{ const isi=p.querySelectorAll("input"); return {berkas:isi[0].files[0],deskripsi:isi[1].value.trim()}; }).filter(k=>k.berkas);
  if(!kiriman.length){ keteranganHasil(pesan,"perbaiki","Belum bisa dikirim: pilih foto kwitansi dulu."); return; }
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ pesan.textContent="Masuk dulu untuk mengirim laporan kwitansi."; return; }
  pesan.textContent="Mengirim "+kiriman.length+" kwitansi…";
  for(const k of kiriman){
    try{
      const gambar=await createImageBitmap(k.berkas);
      const skala=Math.min(1,1600/Math.max(gambar.width,gambar.height));
      const kanvas=document.createElement("canvas");
      kanvas.width=Math.round(gambar.width*skala); kanvas.height=Math.round(gambar.height*skala);
      kanvas.getContext("2d").drawImage(gambar,0,0,kanvas.width,kanvas.height);
      let blob=null;
      for(const mutu of [0.9,0.8,0.7,0.6,0.5]){
        blob=await new Promise(selesai=>kanvas.toBlob(selesai,"image/jpeg",mutu));
        if(blob&&blob.size<=1024*1024) break;
      }
      if(!blob||blob.size>1024*1024){ pesan.textContent="Foto kwitansi masih lebih dari 1 MB sesudah dikecilkan. Kecilkan dulu fotonya, lalu kirim lagi."; return; }
      const nama="kwitansi/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
      const {error}=await klienPublik().storage.from("berkas-pribadi").upload(nama,blob,{contentType:"image/jpeg"});
      if(error){ keteranganHasil(pesan,"gagal","Kwitansi gagal dikirim. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal."); return; }
      const url="pribadi:"+nama;
      const {error:salahSimpan}=await klienPublik().from("kwitansi_pencairan").insert({campaign_id:c.id,email:data.session.user.email,pos:pos,foto:url,deskripsi:k.deskripsi||null,status:"menunggu"});
      if(salahSimpan){ pesan.textContent="Kwitansi terunggah tetapi gagal disimpan: "+salahSimpan.message; return; }
    }catch(e){ pesan.textContent="Foto kwitansi tidak bisa diproses. Coba foto lain."; return; }
  }
  keteranganHasil(pesan,"berhasil","Laporan kwitansi berhasil terkirim. Admin akan memeriksa dan menyetujui atau menolaknya beserta alasannya.");
  muatMilikSaya();
}
async function ajukanPencairanSaya(i){
  const c=campaignSaya[i]; if(!c) return;
  const pesan=document.getElementById("cairPesan"+i);
  const rincianPos=[...document.querySelectorAll("#cairDaftarPos"+i+" [data-sub-pos]")].map(wadah=>{
    const sub=[...wadah.children].map(baris=>{
      const harga=Math.max(0,Number(baris.querySelector(".hargaSubCair")?.value||0));
      const banyak=Math.max(0,Number(baris.querySelector(".banyakSubCair")?.value||0));
      return [baris.querySelector(".namaSubCair")?.value.trim()||"",Math.round(harga*banyak),harga,banyak];
    }).filter(r=>r[1]>0);
    return [wadah.dataset.subPos,sub.reduce((a,r)=>a+r[1],0),sub];
  }).filter(r=>r[1]>0);
  const nominal=rincianPos.reduce((a,r)=>a+r[1],0);
  const keperluan=document.getElementById("cairKeperluan"+i).value.trim();
  const pos=rincianPos.length===1?rincianPos[0][0]:rincianPos.map(r=>r[0]).join(", ");
  if(!nominal||nominal<=0){ pesan.textContent="Isi nominal per pos yang diajukan dulu."; return; }
  if(!keperluan){ pesan.textContent="Isi keperluan pencairan dulu."; return; }
  const menungguCair=((window.pencairanSayaPer||{})[c.id]||[]).filter(x=>x.status==="menunggu").reduce((a,x)=>a+(Number(x.nominal)||0),0);
  const sisa=hitungKeuangan(c.terkumpul,c.iklan_terpakai,c.admin_bank_terpotong,c.dicairkan,menungguCair).saldo;
  if(sisa<=0){ pesan.textContent="Pengajuan ditolak: belum ada dana terkumpul yang bisa dicairkan."; return; }
  if(nominal<100000){ pesan.textContent="Pengajuan ditolak: minimal penarikan Rp100.000."; return; }
  if(nominal>sisa){ pesan.textContent="Pengajuan ditolak: nominal melebihi sisa dana bersih yang bisa dicairkan ("+rp(Math.max(0,sisa))+")."; return; }
  const perPos={}; rincianPos.forEach(r=>{ perPos[r[0]]=r[1]; });
  const kesehatan=String(c.kategori||"").toLowerCase().includes("kesehatan")||rincianPos.some(r=>["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(r[0]));
  const pendamping=perPos["Operasional Lembaga/Relawan Pendamping"]||0;
  const jenis=String(c.jenis_pengaju||"").toLowerCase();
  if(kesehatan){
    const operasional=perPos["Operasional Pengobatan"]||0;
    if(operasional>3000000){ pesan.textContent="Pengajuan ditolak: Operasional Pengobatan maksimal Rp3.000.000 sekali penarikan selama 1 bulan."; return; }
    const sebulanLalu=new Date(); sebulanLalu.setMonth(sebulanLalu.getMonth()-1);
    const riwayat=(window.pencairanSayaPer||{})[c.id]||[];
    const operasionalBulanIni=riwayat.filter(p=>p.status==="disetujui"&&new Date(p.tanggal_cair||p.dibuat)>=sebulanLalu)
      .reduce((jumlah,p)=>jumlah+((Array.isArray(p.rincian_pos)?p.rincian_pos.filter(r=>r[0]==="Operasional Pengobatan").reduce((a,r)=>a+(Number(r[1])||0),0):0)),0);
    if(operasional&&operasionalBulanIni){ pesan.textContent="Pengajuan ditolak: Operasional Pengobatan hanya boleh diajukan sekali dalam 1 bulan. Penarikan terakhir "+rp(operasionalBulanIni)+"."; return; }
    if(jenis==="lembaga"||jenis==="komunitas"){
      if(pendamping>2000000){ pesan.textContent="Pengajuan ditolak: operasional yayasan/lembaga maksimal Rp2.000.000."; return; }
      if(pendamping>operasional){ pesan.textContent="Pengajuan ditolak: operasional yayasan/lembaga tidak boleh lebih besar daripada Operasional Pengobatan ("+rp(operasional)+")."; return; }
    } else if(pendamping>1000000){ pesan.textContent="Pengajuan ditolak: operasional relawan maksimal Rp1.000.000."; return; }
  }
  for(const posWajib of ["Biaya Rumah Sakit","Kebutuhan Penunjang Pengobatan"]){
    if(!perPos[posWajib]) continue;
    const riwayat=(window.pencairanSayaPer||{})[c.id]||[];
    const pernahCair=riwayat.some(p=>p.status==="disetujui"&&Array.isArray(p.rincian_pos)&&p.rincian_pos.some(r=>r[0]===posWajib&&(Number(r[1])||0)>0));
    if(!pernahCair) continue;
    const kwitansi=((window.kwitansiSayaPer||{})[c.id]||[]).filter(k=>k.pos===posWajib);
    if(!kwitansi.some(k=>k.status==="disetujui")){
      const ditolak=kwitansi.find(k=>k.status==="ditolak");
      pesan.textContent="Pengajuan ditolak: kwitansi "+posWajib+" pengajuan sebelumnya "+(ditolak?"ditolak admin"+(ditolak.catatan_admin?" — "+ditolak.catatan_admin:"")+". Perbaiki dan kirim ulang laporan kwitansinya.":"belum dilaporkan atau belum disetujui admin. Laporkan dulu kwitansinya di Laporan Kwitansi di bawah, sesudah memperbarui Kabar Terbaru.");
      return;
    }
  }
  if(!kesehatan){
    const program=nominal-pendamping;
    if(pendamping>Math.round(program*0.10)){ pesan.textContent="Pengajuan ditolak: operasional kegiatan maksimal 10% dari pengajuan pencairan programnya ("+rp(Math.round(program*0.10))+")."; return; }
  }
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ pesan.textContent="Masuk dulu untuk mengajukan pencairan."; return; }
  const {error}=await klienPublik().from("pencairan").insert({campaign_id:c.id,email:data.session.user.email,nominal:nominal,keperluan:keperluan,pos:pos,rincian_pos:rincianPos,status:"menunggu"});
  keteranganHasil(pesan,error?"gagal":"berhasil",error?"Pengajuan pencairan gagal terkirim. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.":"Pengajuan pencairan berhasil terkirim. Admin akan memeriksa dan menyetujui atau menolaknya; hasilnya tampil di sini dan di Kabar Terbaru galang dana.");
  if(!error){ document.getElementById("cairKeperluan"+i).value=""; muatMilikSaya(); }
}
async function simpanCampaignSaya(i){
  if(!confirm("Apakah perubahan data ini sudah benar?")) return;
  const c=campaignSaya[i]; if(!c) return;
  const judul=document.getElementById("sayaJudul"+i).value.trim();
  let target=Number(document.getElementById("sayaTarget"+i).value||0);
  const cerita=document.getElementById("sayaCerita"+i).value;
  const pesan=document.getElementById("sayaPesan"+i);
  if(c.terkumpul>0 && target<c.terkumpul){ pesan.textContent="Target tidak boleh lebih kecil dari dana yang sudah terkumpul ("+rp(c.terkumpul)+")."; return; }
  const sudahIklan=sudahDiiklankan(c);
  const aksesAwal=(window.aksesPerbaikanSaya||{})[c.id];
  if(sudahIklan&&!["data","keduanya"].includes(aksesAwal)&&judul!==c.judul){ pesan.textContent="Nama galang dana tidak dapat diganti setelah diiklankan."; document.getElementById("sayaJudul"+i).value=c.judul; return; }
  let slug=document.getElementById("sayaSlug"+i).value.trim();
  if(sudahIklan&&!["data","keduanya"].includes(aksesAwal)) slug=c.slug;
  else if(!slug){ pesan.textContent="Link galang dana tidak boleh kosong."; return; }
  else if(slug!==c.slug){
    const {data:pakai}=await klienPublik().from("campaigns").select("id").eq("slug",slug).neq("id",c.id).maybeSingle();
    if(pakai){ pesan.textContent="Link itu sudah dipakai galang dana lain. Pilih link lain."; return; }
  }
  const berkas={};
  const daftarBerkas=[["ktp_penggalang","perbaikiKtpPenggalang"],["kk_penggalang","perbaikiKkPenggalang"],["ktp_penerima","perbaikiKtpPenerima"],["kk_penerima","perbaikiKkPenerima"],["diagnosa","perbaikiDiagnosa"]];
  for(const [kunci,idAwal] of daftarBerkas){
    const kolom=document.getElementById(idAwal+i);
    if(kolom&&kolom.files&&kolom.files[0]){
      const berkasAsli=kolom.files[0];
      const nama="berkas-admin/perbaikan-"+c.id+"-"+kunci+"-"+Date.now()+"-"+berkasAsli.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      const {error:salahUnggah}=await klienPublik().storage.from("berkas-pribadi").upload(nama,berkasAsli,{upsert:false});
      if(salahUnggah){ keteranganHasil(pesan,"gagal","Berkas pengganti gagal diunggah. Periksa berkasnya lalu coba lagi, atau hubungi Admin SAPA Sesama."); return; }
      berkas[kunci]="pribadi:"+nama;
    }
  }
  const ajakan=document.getElementById("sayaAjakan"+i)?.value.trim()||"";
  if(!ajakan){ keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: ajakan kebaikan wajib diisi."); return; }
  const akses=(window.aksesPerbaikanSaya||{})[c.id];
  if(akses==="berkas"&&(judul!==c.judul||slug!==c.slug||target!==c.target||cerita!==(c.cerita||"")||ajakan!==(c.ajakan_singkat||""))){
    keteranganHasil(pesan,"perbaiki","Akses perbaikan yang dibuka admin hanya untuk berkas. Data galang dana tidak dapat diubah; unggah berkas pengganti saja, atau hubungi Admin SAPA Sesama.");
    return;
  }
  if(!akses){
    if(sudahIklan){ pesan.textContent="Galang dana sudah diiklankan, data tidak dapat diubah. Hubungi Admin SAPA Sesama."; return; }
    const hitungSaya=hitungRincianSaya(i);
    const rincianBaru=(Array.isArray(c.rincian)?c.rincian:[]).map((r,ri)=>{
      if(r[0]==="Operasional Yayasan SAPA (maks 10%)") return [r[0],hitungSaya?hitungSaya.yayasan:0,[]];
      if(r[0]==="Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)") return [r[0],hitungSaya?hitungSaya.platform:0,[]];
      const wadah=document.getElementById("subRincianSaya"+i+"-"+ri);
      const subs=wadah?[...wadah.children].map(baris=>{const harga=Math.max(0,Number(baris.querySelector(".hargaSubSaya")?.value||0));const banyak=Math.max(0,Number(baris.querySelector(".banyakSubSaya")?.value||0));return [baris.querySelector(".namaSubSaya").value.trim(),Math.round(harga*banyak),harga,banyak];}).filter(sub=>sub[0]||sub[1]):[];
      return [r[0],subs.reduce((a,sub)=>a+sub[1],0),subs];
    });
    if(hitungSaya&&hitungSaya.dasar>0) target=hitungSaya.total;
    const indukBaru=document.getElementById("sayaKategori"+i)?.value||indukCampaign(c);
    const kategoriBaru=document.getElementById("sayaSubkategori"+i)?.value||c.subkategori||c.kategori;
    const diagnosaBaru=document.getElementById("sayaDiagnosa"+i)?.value.trim()??(c.diagnosis||c.diagnosa||"");
    const {error:salahSimpan}=await klienPublik().from("campaigns").update({judul,slug,target,cerita,ajakan_singkat:ajakan,rincian:rincianBaru,kategori:indukBaru,subkategori:kategoriBaru,diagnosis:diagnosaBaru,diagnosa:diagnosaBaru}).eq("id",c.id);
    keteranganHasil(pesan,salahSimpan?"gagal":"berhasil",salahSimpan?"Perubahan gagal disimpan. Coba lagi, atau hubungi Admin SAPA Sesama.":"Perubahan berhasil disimpan.");
    if(!salahSimpan){ c.judul=judul; c.slug=slug; c.target=target; c.cerita=cerita; c.ajakan_singkat=ajakan; c.rincian=rincianBaru; c.kategori=indukBaru; c.subkategori=kategoriBaru; }
    return;
  }
  const {data:hasil,error}=await klienPublik().rpc("kirim_perbaikan_galang",{p_campaign_id:c.id,p_judul:judul,p_slug:slug,p_target:target,p_cerita:cerita,p_berkas:Object.keys(berkas).length?berkas:null});
  if(!error&&String(hasil||"").startsWith("Perbaikan berhasil")) await klienPublik().from("campaigns").update({ajakan_singkat:ajakan}).eq("id",c.id);
  const berhasil=!error&&String(hasil||"").startsWith("Perbaikan berhasil");
  keteranganHasil(pesan,berhasil?"berhasil":"gagal",error?"Perbaikan gagal dikirim. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.":String(hasil||"Perbaikan belum berhasil. Hubungi Admin SAPA Sesama."));
  if(berhasil){ c.judul=judul; c.slug=slug; c.target=target; c.cerita=cerita; setTimeout(muatMilikSaya,1200); }
}
async function bukaDaftar(lewatKembali){
  await bukaAjukan(lewatKembali);
  const {data}=await klienPublik().auth.getSession();
  if(data.session){ bukaBagianAkun("kotakFormulirPengajuan"); return; }
  tampilDaftar();
}
async function bukaAjukan(lewatKembali){
  const sel=document.getElementById("pjKategori");
  if(!sel.options.length) Object.keys(POHON_KATEGORI).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=k;sel.appendChild(o);});
  tampilHalaman("ajukan",!!lewatKembali); segarkanAkun();
  try{ sesuaikanFormulirPengajuan(); }catch(e){}
  const {data:sesi}=await klienPublik().auth.getSession();
  if(sesi.session&&!window.ubahCampaignId){
    const emailEl=document.getElementById("pjEmail"); if(emailEl&&!emailEl.value) emailEl.value=sesi.session.user.email;
    const {data:barisProfil}=await klienPublik().rpc("profil_saya");
    const profil=(barisProfil||[])[0]||null;
    if(profil){
      const isi=(id,nilai)=>{ const el=document.getElementById(id); if(el&&!el.value&&nilai) el.value=nilai; };
      profilSayaTerakhir=profil;
      isi("pjNama",profil.nama); isi("pjWa",profil.whatsapp); isi("pjNikPenggalang",profil.nik); isi("pjAlamatPenggalang",profil.alamat);
      if(identitasProfilLengkap(profil)) terapkanIdentitasKeFormulir(profil);
    }
  }
  if(!document.getElementById("pjRincian").children.length) gambarRincianPengajuan();
}
async function simpanProfil(){
  const nilai=id=>{ const el=document.getElementById(id); return el?el.value.trim():""; };
  const nama=nilai("akNama"),wa=nilai("akWa");
  const minatRelawan=!!(document.getElementById("akRelawan")&&document.getElementById("akRelawan").checked);
  /* Pendaftaran hanya nama, WhatsApp, email, kata sandi/Google, dan tanda
     minat relawan. Jenis pengaju, NIK, dan alamat baru diminta saat
     menggalang dana atau resmi menjadi relawan. Cadangan hanya dihapus
     sesudah simpan ke database terbukti berhasil. */
  const cadangan={email:nilai("akEmailDaftar").toLowerCase(),nama,whatsapp:wa,minat_relawan:minatRelawan};
  try{ localStorage.setItem("profilTertunda",JSON.stringify(cadangan)); }catch(e){}
  const {data}=await klienPublik().auth.getSession();
  if(!data.session) return "tertunda";
  const {error}=await simpanProfilSaya({nama:nama||null,whatsapp:wa||null,minat_relawan:minatRelawan});
  if(error) return "gagal";
  localStorage.removeItem("profilTertunda");
  return "tersimpan";
}
function peringatanProfilBelumTersimpan(){
  const masuk=document.getElementById("akunMasuk"); if(!masuk) return;
  if(document.getElementById("peringatanProfilTertunda")) return;
  const kotak=document.createElement("div");
  kotak.id="peringatanProfilTertunda";
  kotak.style.cssText="background:#fdf3e7;border:1px solid #f0d9b5;color:#7a4a12;border-radius:10px;padding:11px 13px;font-size:14px;margin:14px 0";
  kotak.innerHTML="<b>Akunmu sudah dibuat, tetapi data profilmu (nama, WhatsApp, dan tanda minat relawan) belum tersimpan.</b><br><span style='font-size:13.5px'>Isianmu masih tersimpan di perangkat ini dan akan dicoba lagi otomatis. Periksa sambungan internetmu lalu muat ulang halaman ini, atau lengkapi lewat Profil Saya.</span>";
  masuk.prepend(kotak);
}
async function muatProfil(){
  const {data}=await klienPublik().auth.getSession();
  if(!data.session) return;
  const {data:barisProfil}=await klienPublik().rpc("profil_saya");
  const profil=(barisProfil||[])[0]||null;
  /* Pulihkan isian pendaftaran yang belum tersimpan tanpa menimpa data
     yang sudah ada. Cadangan lama yang masih memuat NIK/alamat/jenis dari
     formulir sebelum perubahan ini tetap dilengkapi agar tidak hilang;
     centang relawan lama menjadi tanda minat, bukan relawan resmi/kuota. */
  try{
    const t=JSON.parse(localStorage.getItem("profilTertunda")||"null");
    const emailSaya=(data.session.user.email||"").toLowerCase();
    if(t&&t.nama&&t.whatsapp&&(!t.email||t.email===emailSaya)){
      const isi={};
      ["nama","whatsapp","nik","alamat","nama_lembaga","nomor_sk","nama_penanggung_jawab"].forEach(k=>{
        if(t[k]&&(!profil||!profil[k])) isi[k]=t[k];
      });
      if((t.minat_relawan||t.relawan)&&(!profil||!profil.minat_relawan)) isi.minat_relawan=true;
      if(t.jenis&&t.jenis!=="relawan individu"&&(!profil||!profil.jenis||profil.jenis==="pribadi")&&t.jenis!=="pribadi") isi.jenis=t.jenis;
      if(Object.keys(isi).length){
        const {error}=await simpanProfilSaya(isi);
        if(error) peringatanProfilBelumTersimpan();
        else { localStorage.removeItem("profilTertunda"); return muatProfil(); }
      } else localStorage.removeItem("profilTertunda");
    }
  }catch(e){}
  if(localStorage.getItem("relawanTertunda")==="ya"&&(!profil||!profil.minat_relawan)){
    const metadata=data.session.user.user_metadata||{};
    const isi={minat_relawan:true};
    if(!profil||!profil.nama) isi.nama=metadata.full_name||metadata.name||null;
    const {error}=await simpanProfilSaya(isi);
    if(!error){ localStorage.removeItem("relawanTertunda"); return muatProfil(); }
    peringatanProfilBelumTersimpan();
  } else if(localStorage.getItem("relawanTertunda")==="") localStorage.removeItem("relawanTertunda");
  const lengkap=profil&&profil.nama&&profil.whatsapp;
  if(!lengkap){
    document.getElementById("kotakFormulirPengajuan").style.display="none";
    document.getElementById("kotakMilikSaya").style.display="none";
    const lama=document.getElementById("lengkapiProfil"); if(lama) lama.remove();
    const kotak=document.createElement("div");
    kotak.id="lengkapiProfil";
    kotak.style.cssText="background:#fdf3e7;border:1px solid #f0d9b5;border-radius:12px;padding:14px;margin-top:16px";
    kotak.innerHTML="<b>Lengkapi nama dan nomor telepon/WhatsApp aktif.</b><br><span style='font-size:13.5px;color:#5a7182'>NIK dan alamat lengkap baru wajib diisi saat menggalang dana.</span>"
      +"<div style='display:grid;gap:10px;margin-top:10px'>"
      +"<input id='lpNama' placeholder='Nama lengkap sesuai KTP' value='"+escHTML((profil&&profil.nama)||"")+"' style='padding:12px;border:1px solid #cfdde6;border-radius:10px;background:#fff'>"
      +"<input id='lpWa' placeholder='Nomor telepon / WhatsApp aktif (wajib)' style='padding:12px;border:1px solid #cfdde6;border-radius:10px;background:#fff'>"
      +"<button class='tombol tombol-merah' style='padding:12px' onclick='simpanProfilLengkap()'>Simpan</button></div>";
    document.getElementById("akunMasuk").appendChild(kotak);
  }
  if(profil){
    if(profil.nama) document.getElementById("pjNama").value=profil.nama;
    if(profil.whatsapp) document.getElementById("pjWa").value=profil.whatsapp;
    if(profil.nik) document.getElementById("pjNikPenggalang").value=profil.nik;
    if(profil.alamat) document.getElementById("pjAlamatPenggalang").value=profil.alamat;
    profilSayaTerakhir=profil;
    isiProfilSaya(profil);
    if(identitasProfilLengkap(profil)) terapkanIdentitasKeFormulir(profil);
  }
}
const FOTO_PROFIL_BAKU="https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/foto-profil-baku.jpg";
async function simpanProfilPublik(){
  const pesan=document.getElementById("ppPesan");
  const {data}=await klienPublik().auth.getSession();
  if(!data.session) return;
  const wilayah=document.getElementById("ppWilayah").value.trim(), bio=document.getElementById("ppBio").value.trim();
  const jenis=jenisProfilNormal(document.getElementById("ppJenis").value);
  const lembaga=jenis==="lembaga"||jenis==="komunitas";
  const namaLembaga=document.getElementById("ppNamaLembaga").value.trim();
  const nomorSk=document.getElementById("ppNomorSk").value.trim();
  const nama=document.getElementById("ppNama").value.trim();
  const nik=document.getElementById("ppNik").value.trim();
  const alamat=document.getElementById("ppAlamat").value.trim();
  if(!nama){ keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: "+(lembaga?"nama lengkap penanggung jawab":"nama lengkap sesuai KTP")+" wajib diisi."); return; }
  if(nik&&!/^\d{16}$/.test(nik)){ keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: NIK harus 16 digit angka sesuai KTP."); return; }
  const mulaiIdentitas=!!(jenis||namaLembaga||nik||alamat);
  const calon={jenis:jenis,nama:nama,nama_lembaga:namaLembaga,nik:nik,alamat:alamat,
    whatsapp:profilSayaTerakhir?profilSayaTerakhir.whatsapp:null};
  const kurang=kekuranganProfil(calon).filter(x=>!x.startsWith("nomor WhatsApp"));
  if(mulaiIdentitas&&kurang.length){
    keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: lengkapi "+kurang.join(", ")+", atau kosongkan jenis pengaju, NIK, dan alamat selama hanya berdonasi.");
    return;
  }
  const {data:barisProfil}=await klienPublik().rpc("profil_saya");
  const profilSaya=(barisProfil||[])[0]||{};
  calon.whatsapp=profilSaya.whatsapp;
  const akanTerkunci=mulaiIdentitas&&kurang.length===0&&!profilSaya.identitas_terkunci&&!profilSaya.profil_terkunci;
  const wilayahAkanTerkunci=!!wilayah&&!profilSaya.wilayah_terkunci;
  const peringatan=[];
  if(akanTerkunci) peringatan.push("jenis pengaju, nama tampil publik, dan identitasmu terkunci otomatis");
  if(wilayahAkanTerkunci) peringatan.push("wilayah yang kamu isi terkunci otomatis");
  if(!confirm("Apakah perubahan data ini sudah benar?"
    +(peringatan.length?" Periksa lagi sebelum menekan Iya: sesudah disimpan, "+peringatan.join(" dan ")+". Mengubahnya nanti lewat CS SAPA.":""))) return;
  const namaTampil=namaTampilProfil(calon);
  const {error}=await simpanProfilSaya({
    jenis:jenis||null,nama:nama,nik:nik||null,alamat:alamat||null,alamat_lengkap:alamat||null,
    nama_lembaga:lembaga?namaLembaga:null,nomor_sk:lembaga?(nomorSk||null):null,
    minat_relawan:document.getElementById("ppMinatRelawan").checked,
    nama_penanggung_jawab:lembaga?nama:null,
    wilayah:wilayah||null,bio:bio||null,nama_tampil:namaTampil||null});
  if(error) keteranganHasil(pesan,"gagal",/terkunci/i.test(error.message||"")
    ?"Profil Saya belum bisa disimpan: "+error.message
    :"Profil Saya gagal disimpan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.");
  else{
    const siap=siapMenggalangDana(calon);
    keteranganHasil(pesan,"berhasil","Profil Saya berhasil disimpan. Statusmu: "+(siap?"Siap Menggalang Dana.":"Belum Lengkap Profil.")
      +(akanTerkunci?" Jenis pengaju dan identitasmu sekarang terkunci; mengubahnya lewat CS SAPA.":"")
      +(wilayahAkanTerkunci?" Wilayahmu sekarang terkunci.":""));
    await muatDonasiSaya(true);
    const namaAkun=document.getElementById("akunNamaSaya");
    if(namaAkun) namaAkun.textContent=namaTampil||nama;
  }
}
async function unggahFotoProfilSaya(){
  const pesan=document.getElementById("ppPesan");
  const berkas=document.getElementById("ppFotoBerkas").files[0];
  if(!berkas) return;
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ pesan.textContent="Masuk akun dulu untuk mengunggah foto profil."; return; }
  pesan.textContent="Memproses foto profil…";
  try{
    const gambar=await createImageBitmap(berkas);
    const sisi=Math.min(gambar.width,gambar.height);
    const ukuran=Math.min(512,sisi);
    const kanvas=document.createElement("canvas"); kanvas.width=ukuran; kanvas.height=ukuran;
    kanvas.getContext("2d").drawImage(gambar,(gambar.width-sisi)/2,(gambar.height-sisi)/2,sisi,sisi,0,0,ukuran,ukuran);
    let blob=null;
    for(const mutu of [0.9,0.8,0.7,0.6,0.5]){
      blob=await new Promise(selesai=>kanvas.toBlob(selesai,"image/jpeg",mutu));
      if(blob&&blob.size<=1024*1024) break;
    }
    if(!blob||blob.size>1024*1024){ pesan.textContent="Foto masih lebih dari 1 MB sesudah dikecilkan. Kecilkan dulu fotonya, lalu unggah lagi."; return; }
    const nama="profil/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
    const {error}=await klienPublik().storage.from("media").upload(nama,blob,{contentType:"image/jpeg"});
    if(error){ keteranganHasil(pesan,"gagal","Foto profil gagal diunggah. Coba lagi dengan foto lain."); return; }
    const url=klienPublik().storage.from("media").getPublicUrl(nama).data.publicUrl;
    const {error:salahSimpan}=await simpanProfilSaya({foto_profil:url});
    if(salahSimpan){ pesan.textContent="Foto terunggah tetapi gagal disimpan: "+salahSimpan.message; return; }
    document.getElementById("ppFoto").src=url;
    pesan.textContent="Foto profil tersimpan ("+Math.round(blob.size/1024)+" KB).";
    muatDonasiSaya(false);
  }catch(e){ pesan.textContent="Foto tidak bisa diproses. Coba foto lain."; }
}
async function hapusFotoProfilSaya(){
  const pesan=document.getElementById("ppPesan");
  const {data}=await klienPublik().auth.getSession();
  if(!data.session) return;
  const {error}=await simpanProfilSaya({foto_profil:null});
  if(error){ keteranganHasil(pesan,"gagal","Foto profil gagal dihapus. Coba lagi."); return; }
  document.getElementById("ppFoto").src=FOTO_PROFIL_BAKU;
  pesan.textContent="Foto profil dihapus. Foto baku yang dipakai.";
  muatDonasiSaya(false);
}
async function nomorWhatsAppSudahTerdaftar(nomor,email){
  const {data,error}=await klienPublik().rpc("nomor_whatsapp_terdaftar",{p_nomor:nomor,p_email:email||null});
  if(error) return null;
  return data===true;
}
async function daftarAkun(){
  const pesan=document.getElementById("akPesan");
  const tombol=document.getElementById("tombolDaftarAkun");
  const email=document.getElementById("akEmailDaftar").value.trim(), sandi=document.getElementById("akSandiDaftar").value;
  if(!document.getElementById("akNama").value.trim()||!document.getElementById("akWa").value.trim()){
    keteranganHasil(pesan,"belum","Belum bisa daftar: lengkapi nama lengkap dan nomor telepon/WhatsApp aktif. NIK dan alamat lengkap baru wajib saat menggalang dana."); return;
  }
  if(!email){ keteranganHasil(pesan,"belum","Belum bisa daftar: isi email aktifmu dulu."); return; }
  const nomorSudahTerdaftar=await nomorWhatsAppSudahTerdaftar(document.getElementById("akWa").value.trim(),email);
  if(nomorSudahTerdaftar===null){ keteranganHasil(pesan,"gagal","Pendaftaran belum bisa diperiksa. Periksa sambungan internetmu, lalu coba lagi."); return; }
  if(nomorSudahTerdaftar){ keteranganHasil(pesan,"gagal","Pendaftaran belum bisa dilakukan: nomor telepon/WhatsApp ini sudah terdaftar. Masuk dengan akun yang sudah ada, atau pakai nomor lain."); return; }
  tombol.disabled=true; tombol.style.opacity=".6"; tombol.textContent="Mendaftarkan akun…";
  keteranganHasil(pesan,"berhasil","Sedang mendaftarkan akunmu, tunggu sebentar…");
  const nama=document.getElementById("akNama").value.trim();
  const whatsapp=document.getElementById("akWa").value.trim();
  const relawan=document.getElementById("akRelawan").checked;
  const {data,error}=await klienPublik().auth.signUp({email,password:sandi,options:{data:{nama:nama,whatsapp:whatsapp,minat_relawan:relawan?"ya":""}}});
  if(error){
    tombol.disabled=false; tombol.style.opacity="1"; tombol.textContent="Daftar Akun";
    keteranganHasil(pesan,"gagal",/already registered|already exists/i.test(error.message)?"Pendaftaran belum bisa dilakukan: email ini sudah terdaftar. Masuk dengan email dan kata sandimu, atau pakai Lupa kata sandi.":"Pendaftaran gagal. Periksa email dan kata sandimu, lalu coba lagi.");
    return;
  }
  const hasilSimpanProfil=await simpanProfil();
  if(data&&data.session){
    sessionStorage.setItem("sambutanAkun","1");
    document.getElementById("bagianDaftar").style.display="none";
    await segarkanAkun();
    window.scrollTo({top:0,behavior:"smooth"});
  } else {
    tombol.disabled=false; tombol.style.opacity="1"; tombol.textContent="Daftar Akun";
    keteranganHasil(pesan,"berhasil","Pendaftaran berhasil. Periksa email "+email+" untuk konfirmasi, lalu Masuk dengan email dan kata sandi yang baru dibuat."+(hasilSimpanProfil==="tertunda"?" Data profilmu (nama, WhatsApp, dan tanda minat relawan) tersimpan di perangkat ini dan akan dilengkapi otomatis sesudah kamu masuk.":""));
    document.getElementById("akEmail").value=email;
    document.getElementById("akSandi").focus();
    window.scrollTo({top:0,behavior:"smooth"});
  }
}
async function masukAkun(){
  const email=document.getElementById("akEmail").value.trim(), sandi=document.getElementById("akSandi").value;
  const pesan=document.getElementById("akPesan");
  if(!email||!sandi){ keteranganHasil(pesan,"belum","Belum bisa masuk: isi alamat email dan kata sandimu dulu."); return; }
  keteranganHasil(pesan,"berhasil","Sedang memeriksa akunmu, tunggu sebentar…");
  const {error}=await klienPublik().auth.signInWithPassword({email,password:sandi});
  if(error){ keteranganHasil(pesan,"gagal","Gagal masuk: email atau kata sandi tidak sesuai. Bila kamu mendaftar dengan Google, tekan Masuk dengan Google. Bila mendaftar dengan email, periksa lagi atau pakai Lupa kata sandi."); return; }
  sessionStorage.setItem("sambutanAkun","1");
  segarkanAkun();
}
async function simpanProfilLengkap(){
  const nama=document.getElementById("lpNama").value.trim(),wa=document.getElementById("lpWa").value.trim();
  if(!nama||!wa){ alert("Lengkapi nama dan nomor telepon/WhatsApp aktif."); return; }
  const {data}=await klienPublik().auth.getSession();
  const nomorSudahTerdaftar=await nomorWhatsAppSudahTerdaftar(wa,data.session.user.email);
  if(nomorSudahTerdaftar!==false){ alert(nomorSudahTerdaftar?"Nomor telepon/WhatsApp ini sudah terdaftar pada akun lain. Pakai nomor lain.":"Data belum bisa diperiksa. Periksa sambungan internetmu, lalu coba lagi."); return; }
  const {error}=await simpanProfilSaya({nama,whatsapp:wa});
  if(error){ alert(error.code==="23505"||/nomor whatsapp sudah terdaftar/i.test(error.message||"")?"Nomor telepon/WhatsApp ini sudah terdaftar pada akun lain. Pakai nomor lain.":"Data gagal disimpan. Coba lagi."); return; }
  segarkanAkun();
}

function cekSandiDaftar(){
  const kolomA=document.getElementById("akSandiDaftar"),kolomB=document.getElementById("akSandiUlang");
  const a=kolomA.value,b=kolomB.value,t=document.getElementById("tombolDaftarAkun"),pesan=document.getElementById("akSandiPesan");
  const ok=a.length>=6&&a===b;
  t.disabled=!ok; t.style.opacity=ok?"1":".5";
  kolomA.style.borderColor="#cfdde6"; kolomB.style.borderColor="#cfdde6";
  if(pesan){
    if(a&&a.length<6){ kolomA.style.borderColor="#c0392b"; pesan.style.display="block"; pesan.style.color="#c0392b"; pesan.textContent="Kata sandi minimal 6 karakter."; }
    else if(b&&a!==b){ kolomB.style.borderColor="#c0392b"; pesan.style.display="block"; pesan.style.color="#c0392b"; pesan.textContent="Kata sandi tidak sesuai. Ulangi kata sandi yang sama persis."; }
    else if(ok){ kolomA.style.borderColor="#1faa6b"; kolomB.style.borderColor="#1faa6b"; pesan.style.display="block"; pesan.style.color="#1faa6b"; pesan.textContent="Kata sandi sesuai."; }
    else pesan.style.display="none";
  }
}
function tampilDaftar(){ history.replaceState(null,"","/daftar"); document.getElementById("bagianMasuk").style.display="none"; document.getElementById("bagianDaftar").style.display="grid"; const j=document.getElementById("judulAkun"),s=document.getElementById("subAkun"); if(j) j.textContent="Daftar"; if(s) s.textContent="Daftar untuk kemudahan berdonasi dan menggalang dana."; document.getElementById("akNama").focus(); }
function tampilMasuk(){ history.replaceState(null,"","/akun"); document.getElementById("bagianDaftar").style.display="none"; document.getElementById("bagianMasuk").style.display="grid"; const j=document.getElementById("judulAkun"),s=document.getElementById("subAkun"); if(j) j.textContent="Masuk"; if(s) s.textContent="Masuk untuk kemudahan berdonasi dan menggalang dana."; document.getElementById("akEmail").focus(); }
async function bukaMasuk(){ await bukaAjukan(); const {data}=await klienPublik().auth.getSession(); if(!data.session) tampilMasuk(); }
async function lupaSandi(){ const e=document.getElementById("akEmail").value.trim(); const pesan=document.getElementById("akPesan"); if(!e){keteranganHasil(pesan,"belum","Belum bisa dikirim: isi alamat email dulu, lalu tekan Lupa kata sandi.");return;} const {error}=await klienPublik().auth.resetPasswordForEmail(e); keteranganHasil(pesan,error?"gagal":"berhasil",error?"Tautan atur ulang kata sandi gagal dikirim. Periksa alamat emailmu, lalu coba lagi.":"Berhasil. Tautan atur ulang kata sandi sudah dikirim ke emailmu. Periksa kotak masukmu."); }
async function masukGoogle(){
  const dariDaftar=location.pathname==="/daftar";
  if(dariDaftar){
    const relawan=document.getElementById("akRelawan")&&document.getElementById("akRelawan").checked;
    localStorage.setItem("relawanTertunda",relawan?"ya":"");
  }
  const {error}=await klienPublik().auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+(dariDaftar?"/daftar":"/akun")}});
  if(error) keteranganHasil(document.getElementById("akPesan"),"gagal",dariDaftar?"Pendaftaran dengan Google belum berhasil. Coba lagi, atau daftar dengan email dan kata sandi.":"Masuk dengan Google belum berhasil. Coba lagi, atau masuk dengan email dan kata sandi.");
}
async function keluarAkun(){
  try{
    Object.keys(localStorage).filter(k=>k.startsWith("draftGalangSapa")).forEach(k=>localStorage.removeItem(k));
    localStorage.removeItem("profilTertunda"); localStorage.removeItem("relawanTertunda");
    sessionStorage.removeItem("donasiRutinMenunggu");
  }catch(e){}
  campaignSaya=[]; window.pengajuanSayaPer={}; window.aksesPerbaikanSaya={};
  window.pencairanSayaPer={}; window.kwitansiSayaPer={};
  if(typeof resetFormulirPengajuan==="function") resetFormulirPengajuan();
  await klienPublik().auth.signOut(); segarkanAkun();
}

async function unggahBerkasPengajuan(fileId,tautanId,statusId){
  const status=document.getElementById(statusId), berkas=[...document.getElementById(fileId).files];
  if(!berkas.length) return;
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ status.textContent="Masuk akun dulu untuk mengunggah."; return; }
  const tautan=[];
  for(let i=0;i<berkas.length;i++){
    const f=berkas[i];
    if(f.size>10*1024*1024){ status.textContent="Berkas "+f.name+" melebihi 10 MB, dilewati."; continue; }
    status.textContent="Mengunggah "+(i+1)+" dari "+berkas.length+"...";
    const nama="pengajuan/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"-"+f.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const {error}=await klienPublik().storage.from("berkas-pribadi").upload(nama,f);
    if(error){ status.textContent="Berkas gagal diunggah. Coba lagi."; return; }
    tautan.push("pribadi:"+nama);
  }
  const kotak=document.getElementById(tautanId);
  kotak.value=[kotak.value.trim(),...tautan].filter(Boolean).join("\n");
  status.textContent=tautan.length+" berkas terunggah.";
}

const POS_PENGAJUAN_KESEHATAN=[
 ["Biaya Rumah Sakit","Hanya untuk pasien tanpa BPJS: operasi, rawat inap, tindakan medis, pemeriksaan. Kosongkan bila ditanggung BPJS."],
 ["Operasional Pengobatan","Kebutuhan harian selama berobat: transportasi kontrol, makan, penginapan pendamping."],
 ["Kebutuhan Penunjang Pengobatan","Obat/alat/nutrisi di luar BPJS. Wajib resep/rekomendasi dokter; penggantian biaya wajib kwitansi resmi."],
 ["Kebutuhan Lainnya","Kebutuhan di luar pos di atas. Wajib tulis penjelasan singkat pada nama rinciannya. Kosongkan bila tidak ada."],
 ["Subsidi Silang Program","Bagian dana untuk membantu program lain yang mendesak. Kosongkan bila tidak ada."],
 ["Operasional Lembaga/Relawan Pendamping","Biaya pendampingan dan penyaluran oleh lembaga/relawan. Tidak boleh lebih besar dari total kebutuhan penerima manfaat."]];
const POS_PENGAJUAN_NONKESEHATAN=[
 ["Kebutuhan Utama Program","Kebutuhan utama penerima manfaat atau program."],
 ["Kebutuhan Lainnya","Kebutuhan di luar pos di atas. Wajib tulis penjelasan singkat pada nama rinciannya. Kosongkan bila tidak ada."],
 ["Subsidi Silang Program","Bagian dana untuk membantu program lain yang mendesak. Kosongkan bila tidak ada."],
 ["Operasional Lembaga/Relawan Pendamping","Biaya pendampingan dan penyaluran oleh lembaga/relawan. Tidak boleh lebih besar dari total kebutuhan penerima manfaat."]];
function posPengajuan(){
  const kategori=document.getElementById("pjKategori").value;
  const untuk=document.getElementById("pjJenisCampaign")?document.getElementById("pjJenisCampaign").value:"";
  return (kategori==="Kesehatan"&&untuk!=="program")?POS_PENGAJUAN_KESEHATAN:POS_PENGAJUAN_NONKESEHATAN;
}
window.berkasAdminPengajuan={};
async function unggahBerkasAdmin(input,kunci,statusId){
  const status=document.getElementById(statusId), berkas=input.files[0];
  if(!berkas) return;
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ status.textContent="Masuk akun dulu untuk mengunggah."; return; }
  status.textContent="Mengunggah…";
  let kirim=berkas;
  if(berkas.type.startsWith("image/")){
    try{
      const gambar=await createImageBitmap(berkas);
      const skala=Math.min(1,1600/Math.max(gambar.width,gambar.height));
      const kanvas=document.createElement("canvas");
      kanvas.width=Math.round(gambar.width*skala); kanvas.height=Math.round(gambar.height*skala);
      kanvas.getContext("2d").drawImage(gambar,0,0,kanvas.width,kanvas.height);
      for(const mutu of [0.9,0.8,0.7,0.6,0.5]){
        kirim=await new Promise(selesai=>kanvas.toBlob(selesai,"image/jpeg",mutu));
        if(kirim&&kirim.size<=1024*1024) break;
      }
      if(!kirim||kirim.size>1024*1024){ status.textContent="Foto masih lebih dari 1 MB sesudah dikecilkan."; return; }
    }catch(e){}
  }
  const nama="berkas-admin/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"-"+berkas.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const {error}=await klienPublik().storage.from("berkas-pribadi").upload(nama,kirim);
  if(error){ status.textContent="Berkas gagal diunggah. Coba lagi."; return; }
  window.berkasAdminPengajuan[kunci]="pribadi:"+nama;
  status.textContent="Terunggah.";
}
function tambahPelengkapData(){
  const wadah=document.getElementById("pjPelengkap"), pesan=document.getElementById("pjPelengkapPesan");
  if(wadah.children.length>=5){ pesan.textContent="Maksimal 5 file pelengkap data."; return; }
  pesan.textContent="";
  const panel=document.createElement("div");
  panel.style.cssText="display:grid;gap:6px;border:1px solid #e3edf3;border-radius:10px;padding:10px";
  panel.innerHTML=`<input type="file" accept="image/*,.pdf" style="font-size:13px">
    <input placeholder="Keterangan file, mis. kondisi rumah tampak depan" style="padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <span style="color:var(--abu);font-size:13px"></span>`;
  wadah.appendChild(panel);
}
function formatCeritaPengajuan(jenis){
  const ed=document.getElementById("pjCerita"); ed.focus();
  if(jenis==="bold") document.execCommand("bold");
  else if(jenis==="italic") document.execCommand("italic");
  else if(jenis==="judul") document.execCommand("formatBlock",false,"h3");
  else if(jenis==="poin") document.execCommand("insertUnorderedList");
  else if(jenis==="kutipan") document.execCommand("formatBlock",false,"blockquote");
}
function ukuranCeritaPengajuan(ukuran){
  const ed=document.getElementById("pjCerita");
  const pilihan=window.getSelection();
  if(!gayaUkuranCerita(ukuran)||!pilihan||!pilihan.rangeCount||pilihan.isCollapsed||
     !ed.contains(pilihan.anchorNode)||!ed.contains(pilihan.focusNode)){
    alert("Blok dulu kata atau paragraf yang mau diubah ukurannya, lalu tekan Kecil, Normal, Besar, atau Judul.");
    ed.focus(); return;
  }
  const rentang=pilihan.getRangeAt(0);
  const isi=rentang.extractContents();
  /* Ukuran lama di dalam blok dibuang agar tidak bertumpuk; format lain
     (tebal, miring, tautan, foto) tetap dipertahankan. */
  isi.querySelectorAll("span[data-ukuran]").forEach(el=>el.replaceWith(...el.childNodes));
  const bungkus=document.createElement("span");
  bungkus.setAttribute("data-ukuran",ukuran);
  bungkus.setAttribute("style",gayaUkuranCerita(ukuran));
  bungkus.appendChild(isi);
  rentang.insertNode(bungkus);
  pilihan.removeAllRanges();
  const baru=document.createRange(); baru.selectNodeContents(bungkus);
  pilihan.addRange(baru);
  ed.focus();
}
function sisipLinkPengajuan(){
  const dipilih=window.getSelection().toString();
  if(!dipilih){ alert("Blok dulu kata yang mau dijadikan link."); return; }
  const url=prompt('Alamat link untuk "'+dipilih+'":',"https://");
  if(url) document.execCommand("createLink",false,url);
}
/* Posisi kursor terakhir di editor cerita disimpan terus, karena klik
   tombol Sisipkan Foto dan unggahan asinkron menghilangkan seleksi;
   tanpa ini foto selalu masuk di awal cerita sesudah ed.focus(). */
let rentangTerakhirCeritaPengajuan=null;
document.addEventListener("selectionchange",()=>{
  const ed=document.getElementById("pjCerita"), pilihan=window.getSelection();
  if(ed&&pilihan&&pilihan.rangeCount&&ed.contains(pilihan.anchorNode)&&ed.contains(pilihan.focusNode))
    rentangTerakhirCeritaPengajuan=pilihan.getRangeAt(0).cloneRange();
});


/* Tempelan dari Word/Google Docs/dokumen lain dibersihkan otomatis saat
   menempel: gaya jarak baris/tinggi/font dari sumber dibuang supaya
   tulisan tidak berdempetan/bertumpuk; isi dan format baku dipertahankan.
   Tempelan teks polos masuk apa adanya. */
document.addEventListener("paste",e=>{
  const ed=document.getElementById("pjCerita");
  if(!ed||!ed.contains(e.target)) return;
  const data=e.clipboardData; if(!data) return;
  const html=data.getData("text/html"), teks=data.getData("text/plain");
  if(!html&&!teks) return;
  e.preventDefault();
  if(html) document.execCommand("insertHTML",false,bersihkanHTMLCerita(html));
  /* Teks polos berpenanda naskah ([[foto:]], **tebal**, ## judul,
     paragraf kosong) dibersihkan sama seperti tempelan Word, supaya
     penanda mentah tidak tampil; teks biasa masuk apa adanya. */
  else if(/\[\[foto:|\*\*|^## |\n[ \t]*\n/m.test(teks))
    document.execCommand("insertHTML",false,bersihkanHTMLCerita(escHTML(teks)));
  else document.execCommand("insertText",false,teks);
});

/* Enter turun menjadi paragraf baru yang terlihat: pemisah paragraf
   baku dipaksa <p> (bukan <div>), dan paragraf kosong hasil Enter
   dipastikan berisi <br> serta terlihat, supaya kursor benar-benar
   pindah ke baris baru dan tidak tampak tertinggal di huruf lama.
   Shift+Enter tetap pindah baris biasa; Enter saat menyusun huruf
   (IME) tidak diganggu. */
document.addEventListener("keydown",e=>{
  const ed=document.getElementById("pjCerita");
  if(!ed||!ed.contains(e.target)||e.key!=="Enter"||e.isComposing) return;
  try{ document.execCommand("defaultParagraphSeparator",false,"p"); }catch(_){}
  if(e.shiftKey) return;
  requestAnimationFrame(()=>{
    const pilihan=window.getSelection();
    if(!pilihan||!pilihan.rangeCount||!ed.contains(pilihan.anchorNode)) return;
    let blok=pilihan.anchorNode.nodeType===1?pilihan.anchorNode:pilihan.anchorNode.parentElement;
    while(blok&&blok.parentElement!==ed) blok=blok.parentElement;
    if(blok&&/^(P|DIV)$/.test(blok.tagName)&&!blok.textContent.trim()&&!blok.querySelector("img")){
      if(!blok.querySelector("br")) blok.appendChild(document.createElement("br"));
      blok.scrollIntoView({block:"nearest"});
    }
  });
});


/* Toolbar melayang: saat teks cerita diblok, pilihan fitur yang sama
   dengan toolbar di atas editor muncul dekat bloknya, jadi tidak perlu
   menggerakkan kursor ke atas. Klik tombol tidak menghilangkan blok
   (mousedown dicegah), dan posisinya mengikuti blok saat digulir. */
(function(){
  const tombol=[
    ["B","Tebal",()=>formatCeritaPengajuan('bold') ,14],
    ["I","Miring",()=>formatCeritaPengajuan('italic')],
    ["Judul kecil","Judul kecil",()=>formatCeritaPengajuan('judul')],
    ["\u2022 Poin","Daftar poin",()=>formatCeritaPengajuan('poin')],
    ["Kutipan","Kutipan",()=>formatCeritaPengajuan('kutipan')],
    ["Kecil","Huruf kecil",()=>ukuranCeritaPengajuan('kecil'),12],
    ["Normal","Huruf normal",()=>ukuranCeritaPengajuan('normal')],
    ["Besar","Huruf besar",()=>ukuranCeritaPengajuan('besar'),15],
    ["Judul","Ukuran judul",()=>ukuranCeritaPengajuan('judul'),16],
    ["Link","Link",()=>sisipLinkPengajuan()],
    ["Sisipkan Foto","Sisipkan foto di posisi kursor terakhir",()=>document.getElementById('pjFotoSisipFile').click()]
  ];
  let bar=null;
  function buatBar(){
    bar=document.createElement("div");
    bar.setAttribute("role","toolbar");
    bar.setAttribute("aria-label","Format teks cerita");
    bar.style.cssText="position:fixed;z-index:9999;display:none;flex-wrap:wrap;gap:4px;max-width:min(94vw,560px);padding:6px;background:#fff;border:1px solid #c9dde4;border-radius:12px;box-shadow:0 8px 24px rgba(10,90,132,.25)";
    tombol.forEach(([label,judul,aksi,ukuran])=>{
      const b=document.createElement("button");
      b.type="button"; b.textContent=label; b.title=judul;
      b.style.cssText="padding:6px 10px;border:0;border-radius:8px;background:#e8f2f7;color:#0a5a84;cursor:pointer;font-family:inherit;font-size:"+(ukuran||13)+"px";
      b.addEventListener("mousedown",e=>e.preventDefault());
      b.addEventListener("click",()=>{ aksi(); posisikan(); });
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
  }
  function rentangBlok(){
    const ed=document.getElementById("pjCerita"), pilihan=window.getSelection();
    if(!ed||!pilihan||!pilihan.rangeCount||pilihan.isCollapsed) return null;
    if(!ed.contains(pilihan.anchorNode)||!ed.contains(pilihan.focusNode)) return null;
    const r=pilihan.getRangeAt(0), kotak=r.getBoundingClientRect();
    return (kotak.width||kotak.height)?kotak:null;
  }
  function posisikan(){
    const kotak=rentangBlok();
    if(!kotak){ if(bar) bar.style.display="none"; return; }
    if(!bar) buatBar();
    bar.style.display="flex"; bar.style.visibility="hidden";
    const lebar=bar.offsetWidth, tinggi=bar.offsetHeight;
    let kiri=kotak.left+kotak.width/2-lebar/2;
    kiri=Math.max(8,Math.min(kiri,window.innerWidth-lebar-8));
    let atas=kotak.top-tinggi-8;
    if(atas<8) atas=kotak.bottom+8;
    bar.style.left=kiri+"px"; bar.style.top=atas+"px";
    bar.style.visibility="visible";
  }
  document.addEventListener("selectionchange",posisikan);
  document.addEventListener("scroll",posisikan,true);
  window.addEventListener("resize",posisikan);
})();
function sisipkanFotoDiKursorPengajuan(ed,url){
  ed.focus();
  const pilihan=window.getSelection();
  let rentang=rentangTerakhirCeritaPengajuan;
  if(!rentang||!ed.contains(rentang.startContainer)||!ed.contains(rentang.endContainer)){
    rentang=document.createRange(); rentang.selectNodeContents(ed); rentang.collapse(false);
  }else rentang=rentang.cloneRange();
  rentang.collapse(false);
  pilihan.removeAllRanges(); pilihan.addRange(rentang);
  document.execCommand("insertHTML",false,'<img src="'+url+'" style="max-width:100%;border-radius:12px;margin:14px auto;display:block"><p><br></p>');
  if(pilihan.rangeCount&&ed.contains(pilihan.anchorNode))
    rentangTerakhirCeritaPengajuan=pilihan.getRangeAt(0).cloneRange();
}
async function sisipFotoPengajuan(){
  const status=document.getElementById("pjFotoSisipStatus"), ed=document.getElementById("pjCerita");
  if(ed.querySelectorAll("img").length>=20){ status.textContent="Maksimal 20 foto dalam satu cerita."; return; }
  const berkas=document.getElementById("pjFotoSisipFile").files[0];
  if(!berkas) return;
  status.textContent="Mengunggah…";
  try{
    const gambar=await createImageBitmap(berkas);
    const skala=Math.min(1,1600/Math.max(gambar.width,gambar.height));
    const kanvas=document.createElement("canvas");
    kanvas.width=Math.round(gambar.width*skala); kanvas.height=Math.round(gambar.height*skala);
    kanvas.getContext("2d").drawImage(gambar,0,0,kanvas.width,kanvas.height);
    let blob=null;
    for(const mutu of [0.9,0.8,0.7,0.6,0.5]){
      blob=await new Promise(selesai=>kanvas.toBlob(selesai,"image/jpeg",mutu));
      if(blob&&blob.size<=1024*1024) break;
    }
    if(!blob||blob.size>1024*1024){ status.textContent="Foto masih lebih dari 1 MB sesudah dikecilkan."; return; }
    const nama="cerita/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
    const {error}=await klienPublik().storage.from("media").upload(nama,blob,{contentType:"image/jpeg"});
    if(error){ status.textContent="Berkas gagal diunggah. Coba lagi."; return; }
    const url=klienPublik().storage.from("media").getPublicUrl(nama).data.publicUrl;
    sisipkanFotoDiKursorPengajuan(ed,url);
    status.textContent="Foto tersisip ("+ed.querySelectorAll("img").length+"/20).";
  }catch(e){ status.textContent="Foto tidak bisa diproses. Coba foto lain."; }
  document.getElementById("pjFotoSisipFile").value="";
}
async function imporWordPengajuan(){
  const input=document.getElementById("pjWordFile");
  const status=document.getElementById("pjWordStatus");
  const kabari=(teks,jenis)=>{
    status.textContent=teks;
    status.style.color=jenis==="berhasil"?"#137a43":jenis==="gagal"?"#c0392b":jenis==="belum"?"#9a6a00":"var(--biru-gelap)";
  };
  try{
    if(!window.SAPAImporWord) throw new Error("Fitur Impor Word belum termuat. Muat ulang halaman ini, lalu coba lagi.");
    await window.SAPAImporWord.impor({
      file:input.files[0],
      editor:document.getElementById("pjCerita"),
      esc:escHTML,
      status:kabari,
      cekIzin:async()=>{
        const {data}=await klienPublik().auth.getSession();
        if(!data.session) throw new Error("Masuk akun dulu untuk mengimpor Word, karena foto di dalam dokumen perlu diunggah ke akunmu.");
      },
      unggahFoto:async(blob)=>{
        const nama="cerita-word/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
        const {error}=await klienPublik().storage.from("media").upload(nama,blob,{contentType:"image/jpeg"});
        if(error) throw new Error("penyimpanan foto menolak unggahan");
        return klienPublik().storage.from("media").getPublicUrl(nama).data.publicUrl;
      }
    });
  }catch(e){ kabari(e.pesanPengguna||e.message||"Impor Word gagal. Cerita lama tidak berubah, coba lagi.","gagal"); }
  input.value="";
}
function pratinjauSampulPengajuan(){
  const berkas=document.getElementById("pjSampulFile").files[0];
  const gambar=document.getElementById("pjSampulPratinjau");
  if(berkas&&gambar){ gambar.src=URL.createObjectURL(berkas); gambar.style.display="block"; }
}
async function unggahSampulPengajuan(){
  const berkas=document.getElementById("pjSampulFile").files[0];
  if(!berkas) return null;
  const nama="sampul/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
  const hasil=await Promise.race([klienPublik().storage.from("media").upload(nama,berkas,{contentType:berkas.type||"image/jpeg"}),new Promise(r=>setTimeout(()=>r({error:{message:"waktu habis"}}),20000))]);
  if(hasil.error) throw new Error("unggah sampul gagal");
  return klienPublik().storage.from("media").getPublicUrl(nama).data.publicUrl;
}
function sesuaikanPilihanIklan(){
  const pilihan=document.getElementById("pjPilihanIklan").value;
  const blok=document.getElementById("pjBlokPixel");
  if(blok) blok.style.display=pilihan==="sendiri"?"grid":"none";
  const catatan=document.getElementById("pjIklanCatatan");
  if(catatan) catatan.textContent=pilihan==="sendiri"?"Isi ID Pixel milikmu agar hasil iklan campaign ini tercatat. Sesudah diiklankan, data program terkunci.":pilihan==="sapa"?"Pengajuan iklan oleh SAPA Sesama akan direview admin. Sesudah diiklankan, data program terkunci.":"Tidak diiklankan. Data program masih dapat diubah sebelum diiklankan.";
}
function sesuaikanBpjs(){
  const status=document.getElementById("pjBpjsStatus").value;
  const catatan=document.getElementById("pjBpjsCatatan");
  if(status==="aktif"){ document.getElementById("pjBpjsIuran").value=0;
    document.querySelectorAll("#pjRincian > div").forEach(wadah=>{
      const judul=wadah.querySelector("b");
      if(judul&&judul.textContent.replace(/^\d+\.\s*/,"")==="Biaya Rumah Sakit"){
        wadah.querySelectorAll(".pjSubHarga").forEach(x=>x.value=0);
        wadah.querySelectorAll(".pjSubBanyak").forEach(x=>x.value=1);
        wadah.querySelectorAll(".pjSubNominal").forEach(x=>x.value=0);
        const nama=wadah.querySelector(".pjSubNama"); if(nama&&!nama.value) nama.value="Ditanggung BPJS";
      }});
    if(catatan) catatan.textContent="BPJS aktif: Biaya Rumah Sakit Rp0 karena ditanggung BPJS.";
    try{ hitungRincianPengajuan(); }catch(e){}
  } else if(catatan) catatan.textContent=status==="tidak-aktif"?"BPJS tidak aktif: isi iuran/tunggakan yang perlu dibayar agar BPJS aktif kembali.":"Tidak punya BPJS: Biaya Rumah Sakit diisi sesuai kebutuhan.";
}
function sesuaikanFormulirPengajuan(){
  const jenis=document.getElementById("pjJenis").value;
  const lembaga=jenis==="lembaga"||jenis==="komunitas";
  document.getElementById("pjLabelNama").textContent=lembaga?"Nama Lembaga/Komunitas":"Nama lengkap";
  document.getElementById("pjNama").placeholder=lembaga?"Nama Lembaga/Komunitas":"Nama lengkap";
  document.getElementById("pjBlokLembaga").style.display=lembaga?"grid":"none";
  document.getElementById("pjBlokPenanggung").style.display=lembaga?"grid":"none";
  document.getElementById("pjLabelAlamat").textContent=lembaga?"Alamat lengkap lembaga/komunitas (hanya terlihat admin)":"Alamat lengkap (hanya terlihat admin)";
  document.getElementById("pjLabelNik").textContent=lembaga?"NIK penanggung jawab (hanya terlihat admin)":"NIK (hanya terlihat admin)";
  document.getElementById("pjLabelKk").textContent=lembaga?"Nomor KK penanggung jawab (hanya terlihat admin)":"Nomor KK (hanya terlihat admin)";
  document.getElementById("pjLabelTempatLahir").textContent=lembaga?"Tempat lahir penanggung jawab":"Tempat lahir";
  document.getElementById("pjLabelTanggalLahir").textContent=lembaga?"Tanggal lahir penanggung jawab":"Tanggal lahir";
  const kategori=document.getElementById("pjKategori").value;
  const sub=document.getElementById("pjSubkategori"), terpilih=sub.value;
  sub.innerHTML=(POHON_KATEGORI[kategori]||[]).map(x=>`<option value="${escHTML(x)}">${escHTML(x)}</option>`).join("");
  if([...sub.options].some(o=>o.value===terpilih)) sub.value=terpilih;
  const untuk=document.getElementById("pjJenisCampaign").value;
  document.getElementById("pjBlokOrangLain").style.display=untuk==="orang-lain"?"grid":"none";
  document.getElementById("pjBlokProgram").style.display=untuk==="program"?"grid":"none";
  document.getElementById("pjBlokDiagnosa").style.display=kategori==="Kesehatan"?"grid":"none";
  const blokBpjs=document.getElementById("pjBlokBpjs");
  if(blokBpjs) blokBpjs.style.display=(kategori==="Kesehatan"&&untuk==="orang-lain")?"grid":"none";
  if(profilSayaTerakhir) terapkanIdentitasKeFormulir(profilSayaTerakhir);
  gambarRincianPengajuan();
}
function gambarRincianPengajuan(){
  const jenis=document.getElementById("pjJenis").value;
  const el=document.getElementById("pjRincian");
  const isianLama={}; const isianPerUrutan=[];
  el.querySelectorAll("[id^='pjPos']").forEach(wadah=>{
    const judulPos=wadah.parentElement.querySelector("b");
    const namaPos=judulPos?judulPos.textContent.replace(/^\d+\.\s*/,""):"";
    isianLama[namaPos]=[...wadah.querySelectorAll(":scope > div")].map(b=>[
      b.querySelector(".pjSubNama")?b.querySelector(".pjSubNama").value:"",
      b.querySelector(".pjSubNominal")?b.querySelector(".pjSubNominal").value:"",
      b.querySelector(".pjSubHarga")?b.querySelector(".pjSubHarga").value:(b.querySelector(".pjSubNominal")?b.querySelector(".pjSubNominal").value:""),
      b.querySelector(".pjSubBanyak")?b.querySelector(".pjSubBanyak").value:1
    ]).filter(x=>x[0]||x[1]);
    isianPerUrutan.push(isianLama[namaPos]);
  });
  const daftarPos=posPengajuan();
  el.innerHTML=daftarPos.map((pos,i)=>{
    if(pos[0]==="Operasional Lembaga/Relawan Pendamping" && jenis==="pribadi") return "";
    return `<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px">
      <b style="font-size:14.5px">${i+1}. ${escHTML(pos[0])}</b>
      <div style="color:var(--abu);font-size:12.5px;margin:3px 0 8px">${escHTML(pos[1])}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:var(--abu)"><span style="flex:2 1 180px">Nama kebutuhan</span><span style="flex:1 1 110px">Nominal kebutuhan (Rp)</span><span style="flex:0 1 75px">Banyaknya</span><span style="flex:1 1 110px">Jumlah (Rp)</span><span style="width:36px"></span></div>
      <div id="pjPos${i}" style="display:grid;gap:8px"></div>
      <button type="button" class="tombol tombol-biru" style="padding:9px 14px;margin-top:8px;font-size:13.5px" onclick="tambahBarisRincian(${i})">+ Tambah Rincian</button>
    </div>`;}).join("");
  daftarPos.forEach((pos,i)=>{
    if(pos[0]==="Operasional Lembaga/Relawan Pendamping"&&jenis==="pribadi") return;
    const lama=(isianLama[pos[0]]&&isianLama[pos[0]].length)?isianLama[pos[0]]:(isianPerUrutan[i]||[]);
    if(!lama.length){ tambahBarisRincian(i); return; }
    lama.forEach(x=>{
      tambahBarisRincian(i);
      const wadah=document.getElementById("pjPos"+i);
      const baris=wadah.lastElementChild;
      const sub=normalSubRincian(x);
      baris.querySelector(".pjSubNama").value=sub[0];
      baris.querySelector(".pjSubHarga").value=sub[2];
      baris.querySelector(".pjSubBanyak").value=sub[3];
      baris.querySelector(".pjSubNominal").value=sub[1];
    });
  });
  hitungRincianPengajuan();
}
function tambahBarisRincian(i){
  const wadah=document.getElementById("pjPos"+i); if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
  baris.innerHTML=`<input placeholder="Nama kebutuhan" class="pjSubNama" style="flex:2 1 180px;padding:10px;border:1px solid #cfdde6;border-radius:10px;min-width:0">
    <input type="number" min="0" placeholder="Nominal kebutuhan (Rp)" class="pjSubHarga" oninput="hitungRincianPengajuan()" style="flex:1 1 110px;padding:10px;border:1px solid #cfdde6;border-radius:10px;min-width:0">
    <input type="number" min="0" step="any" placeholder="Banyaknya" value="1" class="pjSubBanyak" oninput="hitungRincianPengajuan()" style="flex:0 1 75px;padding:10px;border:1px solid #cfdde6;border-radius:10px;min-width:0">
    <input type="number" min="0" placeholder="Jumlah (Rp)" value="0" readonly class="pjSubNominal" style="flex:1 1 110px;padding:10px;border:1px solid #cfdde6;border-radius:10px;min-width:0;background:#f4f8fa;font-weight:700">
    <button type="button" onclick="hapusBarisRincianPengajuan(this)" style="width:36px;border:1px solid #cfdde6;border-radius:10px;background:#fff;cursor:pointer">×</button>`;
  wadah.appendChild(baris);
}
function hapusBarisRincianPengajuan(tombol){
  const baris=tombol.parentElement;
  const nama=baris.querySelector(".pjSubNama")?baris.querySelector(".pjSubNama").value.trim():"";
  if(!confirm("Hapus rincian"+(nama?" \""+nama+"\"":" ini")+"?")) return;
  baris.remove(); hitungRincianPengajuan();
}
function bacaRincianPengajuan(){
  const jenis=document.getElementById("pjJenis").value;
  const hasil=[];
  posPengajuan().forEach((pos,i)=>{
    if(pos[0]==="Operasional Lembaga/Relawan Pendamping" && jenis==="pribadi") return;
    const wadah=document.getElementById("pjPos"+i); if(!wadah) return;
    const sub=[];
    wadah.querySelectorAll(":scope > div").forEach(b=>{
      const nama=b.querySelector(".pjSubNama").value.trim();
      const harga=Math.max(0,Number(b.querySelector(".pjSubHarga")?.value||0));
      const banyak=Math.max(0,Number(b.querySelector(".pjSubBanyak")?.value||0));
      const nominal=perbaruiJumlahBaris(b,"pjSubHarga","pjSubBanyak","pjSubNominal");
      if(nama&&nominal>0) sub.push([nama,nominal,harga,banyak]);
    });
    const total=sub.reduce((a,x)=>a+x[1],0);
    if(total>0) hasil.push([pos[0],total,sub]);
  });
  return hasil;
}
function hitungRincianPengajuan(){
  const rincian=bacaRincianPengajuan();
  const kebutuhan=rincian.filter(r=>r[0]!=="Operasional Lembaga/Relawan Pendamping").reduce((a,r)=>a+r[1],0);
  const pendamping=(rincian.find(r=>r[0]==="Operasional Lembaga/Relawan Pendamping")||[0,0])[1];
  const dasar=kebutuhan+pendamping;
  const total=dasar>0?Math.round(dasar/0.85):0;
  const yayasan=Math.round(total*0.10), platform=total-dasar-yayasan;
  const el=document.getElementById("pjTotal");
  el.innerHTML=dasar>0?`Kebutuhan penerima manfaat + pendamping: <b>${rp(dasar)}</b><br>
    Operasional Yayasan SAPA (maks 10%): <b>${rp(yayasan)}</b><br>
    Pengembangan &amp; Pemeliharaan Platform SAPA Sesama (5%): <b>${rp(platform)}</b><br>
    Biaya Optimasi/Iklan, Admin Bank &amp; Pembayaran, Subsidi Silang: <b>Rp0</b> (ditetapkan yayasan bila diperlukan)<br>
    <span style="font-size:15px">Harapan capaian: <b style="color:var(--biru-gelap)">${rp(total)}</b></span>
    ${pendamping>kebutuhan?'<br><b style="color:#c0392b">Operasional pendamping tidak boleh lebih besar dari kebutuhan penerima manfaat.</b>':''}`
    :"Isi rincian kebutuhan di atas — harapan capaian terhitung otomatis.";
  return {rincian,kebutuhan,pendamping,total,yayasan,platform};
}
function rapikanSlug(v){ return v.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+/,"").slice(0,60); }
function isiLinkOtomatis(){ const s=document.getElementById("pjSlug"); if(!s.dataset.manual) s.value=rapikanSlug(document.getElementById("pjJudul").value); }
let modeFormulirPengajuan="baru";
function resetFormulirPengajuan(){
  modeFormulirPengajuan="baru";
  window.ubahCampaignId=null;
  window.berkasAdminPengajuan={};
  window.sampulLamaPengajuan="";
  const kosongkan=["pjJudul","pjSlug","pjAjakan","pjDiagnosa","pjBpjsKelas","pjBpjsNomor","pjBpjsIuran",
    "pjNamaPenerima","pjNikPenerima","pjKkPenerima","pjAlamatPenerima","pjWilayah","pjHubungan",
    "pjNamaProgram","pjWilayahProgram","pjLokasiProgram","pjPixelMeta","pjTagGoogle"];
  kosongkan.forEach(id=>{ const el=document.getElementById(id); if(el) el.value=""; });
  const slug=document.getElementById("pjSlug"); if(slug) delete slug.dataset.manual;
  const cerita=document.getElementById("pjCerita"); if(cerita){ cerita.innerHTML=""; cerita.contentEditable="true"; }
  const pelengkap=document.getElementById("pjPelengkap"); if(pelengkap) pelengkap.innerHTML="";
  const sampulFile=document.getElementById("pjSampulFile"); if(sampulFile) sampulFile.value="";
  const pratinjau=document.getElementById("pjSampulPratinjau");
  if(pratinjau){ pratinjau.removeAttribute("src"); pratinjau.style.display="none"; }
  const pilihan=document.getElementById("pjPilihanIklan"); if(pilihan) pilihan.value="tidak";
  const untuk=document.getElementById("pjJenisCampaign"); if(untuk) untuk.value="diri-sendiri";
  const bpjs=document.getElementById("pjBpjsStatus"); if(bpjs) bpjs.value="";
  ["pjKtpPenggalangStatus","pjKkPenggalangStatus","pjKtpPenerimaStatus","pjKkPenerimaStatus","pjDiagnosaStatus","pjFotoSisipStatus"]
    .forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent=""; });
  const kotak=document.getElementById("kotakFormulirPengajuan");
  if(kotak) kotak.querySelectorAll("input,select,textarea,button").forEach(el=>{ el.disabled=false; });
  const tombol=document.querySelector("[onclick='kirimPengajuan()']");
  if(tombol) tombol.textContent="Terbitkan Galang Dana Saya";
  const judulForm=document.querySelector("#kotakFormulirPengajuan h3");
  if(judulForm) judulForm.textContent="Buat Galang Dana Baru";
  const pesan=document.getElementById("pjPesan");
  if(pesan){ pesan.textContent=""; pesan.style.display="none"; }
  try{ sesuaikanPilihanIklan(); sesuaikanFormulirPengajuan(); }catch(e){}
}
function kunciFormulirPengajuan(terkunciData,terkunciBerkas,teks){
  const kotak=document.getElementById("kotakFormulirPengajuan"); if(!kotak) return;
  kotak.querySelectorAll("input,select,textarea,button").forEach(el=>{
    const berkas=el.type==="file";
    const kirim=el.getAttribute("onclick")==="kirimPengajuan()";
    const draft=["simpanDraftGalang()","muatDraftGalang()"].includes(el.getAttribute("onclick")||"");
    if(draft){ el.disabled=modeFormulirPengajuan==="ubah"; return; }
    if(kirim){ el.disabled=terkunciData&&terkunciBerkas; return; }
    el.disabled=berkas?terkunciBerkas:terkunciData;
  });
  const cerita=document.getElementById("pjCerita");
  if(cerita) cerita.contentEditable=terkunciData?"false":"true";
  if(teks) keteranganHasil(document.getElementById("pjPesan"),"perbaiki",teks);
}
async function ubahProgramSaya(i){
  const c=campaignSaya[i]; if(!c) return;
  modeFormulirPengajuan="ubah";
  window.ubahCampaignId=c.id;
  const selKat=document.getElementById("pjKategori");
  if(selKat&&!selKat.options.length) Object.keys(POHON_KATEGORI).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=k;selKat.appendChild(o);});
  /* Muat data terbaru agar pixel/tag/jenis program/sampul/berkas tidak hilang
     saat disimpan: formulir lama tidak memuatnya lalu menimpanya kosong. */
  let pengajuan=(window.pengajuanSayaPer||{})[c.id]||{};
  try{
    const [hasilSegar,hasilPengajuanSegar]=await Promise.all([
      bacaRpcPemilik("campaign_saya_lengkap",{},()=>
        klienPublik().from("campaigns").select("id,tingkat_verifikasi,iklan_terpakai,jenis_campaign,pixel_meta,tag_google,foto,jenis_pengaju").eq("id",c.id)),
      bacaRpcPemilik("pengajuan_saya",{},()=>
        klienPublik().from("pengajuan").select("campaign_id,akses_perbaikan,pilihan_iklan,pixel_meta,tag_google,jenis_campaign,berkas_admin,nama_pengaju,whatsapp,nik_penggalang,alamat_penggalang,nomor_kk_penggalang,tempat_lahir_penggalang,tanggal_lahir_penggalang,nama_penanggung_jawab,nomor_sk_akta").eq("campaign_id",c.id))
    ]);
    const segar=(hasilSegar.data||[]).find(x=>x.id===c.id)||null;
    const pengajuanSegar=(hasilPengajuanSegar.data||[]).find(x=>x.campaign_id===c.id)||null;
    if(segar) Object.assign(c,segar);
    if(pengajuanSegar){ pengajuan=Object.assign({},pengajuan,pengajuanSegar); (window.pengajuanSayaPer=window.pengajuanSayaPer||{})[c.id]=pengajuan;
      if(pengajuan.akses_perbaikan) (window.aksesPerbaikanSaya=window.aksesPerbaikanSaya||{})[c.id]=pengajuan.akses_perbaikan; }
  }catch(e){}
  tampilHalaman("ajukan");
  bukaBagianAkun("kotakFormulirPengajuan");
  const isi=(id,nilai)=>{ const el=document.getElementById(id); if(el) el.value=nilai??""; };
  isi("pjNama",pengajuan.nama_pengaju||document.getElementById("pjNama").value);
  isi("pjWa",pengajuan.whatsapp||document.getElementById("pjWa").value);
  isi("pjNikPenggalang",pengajuan.nik_penggalang); isi("pjAlamatPenggalang",pengajuan.alamat_penggalang);
  isi("pjKkPenggalang",pengajuan.nomor_kk_penggalang); isi("pjTempatLahir",pengajuan.tempat_lahir_penggalang);
  isi("pjTanggalLahir",pengajuan.tanggal_lahir_penggalang); isi("pjPenanggung",pengajuan.nama_penanggung_jawab);
  isi("pjNomorSk",pengajuan.nomor_sk_akta);
  isi("pjJenis",c.jenis_pengaju||pengajuan.jenis_pengaju||"lembaga");
  isi("pjKategori",indukCampaign(c));
  const jenisCampaign=c.jenis_campaign||pengajuan.jenis_campaign||(c.nama_penerima?"orang-lain":"program");
  isi("pjJenisCampaign",jenisCampaign);
  try{ sesuaikanFormulirPengajuan(); }catch(e){}
  isi("pjSubkategori",c.subkategori||c.kategori);
  isi("pjJudul",c.judul); isi("pjSlug",c.slug);
  document.getElementById("pjSlug").dataset.manual="1";
  isi("pjAjakan",c.ajakan_singkat);
  isi("pjDiagnosa",c.diagnosis||c.diagnosa);
  isi("pjBpjsStatus",c.bpjs_status); isi("pjBpjsKelas",c.bpjs_kelas); isi("pjBpjsNomor",c.bpjs_nomor); isi("pjBpjsIuran",c.bpjs_iuran||"");
  if(jenisCampaign==="program"){
    isi("pjNamaProgram",c.nama_penerima); isi("pjWilayahProgram",c.wilayah_tampil); isi("pjLokasiProgram",c.alamat_penerima);
  }else{
    isi("pjNamaPenerima",c.nama_penerima); isi("pjNikPenerima",c.nik_penerima); isi("pjKkPenerima",c.nomor_kk_penerima);
    isi("pjAlamatPenerima",c.alamat_penerima); isi("pjHubungan",c.hubungan_penggalang); isi("pjWilayah",c.wilayah_tampil);
  }
  document.getElementById("pjCerita").innerHTML=bersihkanHTMLCerita(c.cerita||"");
  /* Sampul lama tampil dan dipertahankan bila tidak diganti. */
  window.sampulLamaPengajuan=urlAman(c.foto);
  const pratinjau=document.getElementById("pjSampulPratinjau");
  if(pratinjau&&window.sampulLamaPengajuan){ pratinjau.src=window.sampulLamaPengajuan; pratinjau.style.display="block"; }
  const sampulFile=document.getElementById("pjSampulFile"); if(sampulFile) sampulFile.value="";
  /* Pilihan iklan + Pixel/Tag lama. */
  const pixel=c.pixel_meta||pengajuan.pixel_meta||"", tag=c.tag_google||pengajuan.tag_google||"";
  isi("pjPilihanIklan",pengajuan.pilihan_iklan||((pixel||tag)?"sendiri":"tidak"));
  isi("pjPixelMeta",pixel); isi("pjTagGoogle",tag);
  try{ sesuaikanPilihanIklan(); }catch(e){}
  /* Berkas lama dipertahankan; unggahan baru mengganti kunci yang sama saja. */
  window.berkasAdminPengajuan=Object.assign({},pengajuan.berkas_admin||{});
  const statusBerkas={ktp_penggalang:"pjKtpPenggalangStatus",kk_penggalang:"pjKkPenggalangStatus",
    ktp_penerima:"pjKtpPenerimaStatus",kk_penerima:"pjKkPenerimaStatus",diagnosa:"pjDiagnosaStatus"};
  Object.entries(statusBerkas).forEach(([kunci,id])=>{
    const el=document.getElementById(id);
    if(el) el.textContent=window.berkasAdminPengajuan[kunci]?"Berkas lama tersimpan (hanya terlihat admin). Unggah hanya bila ingin mengganti.":"";
  });
  const pelengkap=document.getElementById("pjPelengkap");
  if(pelengkap){
    const lama=Array.isArray(window.berkasAdminPengajuan.pelengkap_data)?window.berkasAdminPengajuan.pelengkap_data:[];
    pelengkap.innerHTML=lama.length?`<div style="font-size:13px;color:#5a7182">${lama.length} file pelengkap lama tersimpan (hanya terlihat admin) dan tetap dipertahankan. Tambah file baru di bawah ini bila perlu.</div>`:"";
  }
  try{ gambarRincianPengajuan();
    kelompokkanRincian(c.rincian||[],programCampaign(c,c.rincian)||indukCampaign(c)!=="Kesehatan").forEach(pos=>{
      document.querySelectorAll("#pjRincian > div").forEach(wadah=>{
        const judul=wadah.querySelector("b");
        if(!judul||judul.textContent.replace(/^\d+\.\s*/,"")!==pos[0]) return;
        const sub=(pos[2]&&pos[2].length)?pos[2]:[[pos[0],pos[1]]];
        const kotak=wadah.querySelector("[id^='pjPos']"); if(!kotak) return;
        kotak.innerHTML="";
        sub.forEach(x=>{ tambahBarisRincian(Number(kotak.id.replace("pjPos","")));
          const baris=kotak.lastElementChild;
          const sub=normalSubRincian(x);
          baris.querySelector(".pjSubNama").value=sub[0]||pos[0];
          baris.querySelector(".pjSubHarga").value=sub[2];
          baris.querySelector(".pjSubBanyak").value=sub[3];
          baris.querySelector(".pjSubNominal").value=sub[1]; });
      });
    });
    hitungRincianPengajuan();
  }catch(e){}
  const tombol=document.querySelector("[onclick='kirimPengajuan()']");
  if(tombol) tombol.textContent="Terbitkan Perubahan Sekarang";
  const judulForm=document.querySelector("#kotakFormulirPengajuan h3");
  if(judulForm) judulForm.textContent="Ubah Data Program";
  const pesan=document.getElementById("pjPesan");
  if(pesan){ pesan.textContent=""; pesan.style.display="none"; }
  /* Pengunci iklan/akses: sesudah diiklankan data terkunci kecuali admin
     membuka akses perbaikan data/keduanya; akses berkas hanya membuka berkas. */
  const akses=(window.aksesPerbaikanSaya||{})[c.id]||pengajuan.akses_perbaikan||null;
  const iklan=sudahDiiklankan(c);
  if(iklan&&!["data","keduanya"].includes(akses)){
    kunciFormulirPengajuan(true,akses!=="berkas",
      akses==="berkas"
        ?"Galang dana sudah diiklankan, data program terkunci. Akses perbaikan yang dibuka admin hanya untuk berkas: unggah berkas pengganti lalu tekan Terbitkan Perubahan Sekarang."
        :"Galang dana sudah diiklankan, data program terkunci dan hanya admin yang dapat menggantinya. Hubungi Admin SAPA Sesama bila ada yang harus diperbaiki.");
  }else{
    kunciFormulirPengajuan(false,false,akses?"Akses perbaikan dibuka admin: "+(akses==="data"?"data galang dana":akses==="berkas"?"berkas pengajuan":"data dan berkas")+". Sesudah dikirim, akses tertutup kembali dan admin mereview ulang.":"");
    if(akses==="berkas") kunciFormulirPengajuan(true,false,"Akses perbaikan yang dibuka admin hanya untuk berkas. Data program terkunci; unggah berkas pengganti lalu tekan Terbitkan Perubahan Sekarang.");
  }
  window.scrollTo(0,0);
}
function kumpulDraftGalang(email){
  const ambil=id=>{ const el=document.getElementById(id); return el?el.value:""; };
  const rincian=[];
  document.querySelectorAll("#pjRincian > div").forEach(wadah=>{
    const judul=wadah.querySelector("b"); if(!judul) return;
    const pos=judul.textContent.replace(/^\d+\.\s*/,"");
    const sub=[...wadah.querySelectorAll(":scope [id^='pjPos'] > div")].map(b=>[
      b.querySelector(".pjSubNama")?b.querySelector(".pjSubNama").value:"",
      b.querySelector(".pjSubNominal")?b.querySelector(".pjSubNominal").value:"",
      b.querySelector(".pjSubHarga")?b.querySelector(".pjSubHarga").value:"",
      b.querySelector(".pjSubBanyak")?b.querySelector(".pjSubBanyak").value:1]);
    rincian.push([pos,sub]);
  });
  return {email:email||"",jenis:ambil("pjJenis"),nama:ambil("pjNama"),wa:ambil("pjWa"),
    nikPenggalang:ambil("pjNikPenggalang"),alamatPenggalang:ambil("pjAlamatPenggalang"),
    kkPenggalang:ambil("pjKkPenggalang"),tempatLahir:ambil("pjTempatLahir"),tanggalLahir:ambil("pjTanggalLahir"),
    penanggung:ambil("pjPenanggung"),nomorSk:ambil("pjNomorSk"),
    kategori:ambil("pjKategori"),subkategori:ambil("pjSubkategori"),
    untuk:ambil("pjJenisCampaign"),namaPenerima:ambil("pjNamaPenerima"),nikPenerima:ambil("pjNikPenerima"),
    kkPenerima:ambil("pjKkPenerima"),alamatPenerima:ambil("pjAlamatPenerima"),hubungan:ambil("pjHubungan"),wilayah:ambil("pjWilayah"),
    namaProgram:ambil("pjNamaProgram"),wilayahProgram:ambil("pjWilayahProgram"),lokasiProgram:ambil("pjLokasiProgram"),
    diagnosa:ambil("pjDiagnosa"),bpjsStatus:ambil("pjBpjsStatus"),bpjsKelas:ambil("pjBpjsKelas"),
    bpjsNomor:ambil("pjBpjsNomor"),bpjsIuran:ambil("pjBpjsIuran"),judul:ambil("pjJudul"),slug:ambil("pjSlug"),
    ajakan:ambil("pjAjakan"),cerita:bersihkanHTMLCerita(document.getElementById("pjCerita").innerHTML),rincian,
    pilihanIklan:ambil("pjPilihanIklan"),pixelMeta:ambil("pjPixelMeta"),tagGoogle:ambil("pjTagGoogle"),
    sampulUrl:window.sampulLamaPengajuan||"",berkasAdmin:Object.assign({},window.berkasAdminPengajuan||{}),
    disimpan:new Date().toISOString()};
}
async function simpanDraftGalang(otomatis){
  const pesan=document.getElementById("pjDraftPesan");
  if(window.ubahCampaignId){ if(!otomatis&&pesan) keteranganHasil(pesan,"perbaiki","Mode Ubah Data Program tidak memakai draft. Tekan Terbitkan Perubahan Sekarang untuk menyimpan perubahan."); return false; }
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){
    if(pesan&&!otomatis) keteranganHasil(pesan,"perbaiki","Draft belum tersimpan: masuk akun dulu agar draft terikat pada akunmu dan tidak terbaca pengguna lain di perangkat ini.");
    return false;
  }
  const email=data.session.user.email;
  const draft=kumpulDraftGalang(email);
  let lokal=false, server=false;
  try{ localStorage.setItem("draftGalangSapa:"+email,JSON.stringify(draft)); lokal=true; }catch(e){}
  try{
    const {error}=await klienPublik().from("draft_galang").upsert({email,isi:draft,diubah_pada:new Date().toISOString()});
    server=!error;
  }catch(e){}
  if(pesan){
    const jam=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});
    if(server){ const t=(otomatis?"Draft tersimpan otomatis ":"Draft tersimpan ")+jam+" pada akunmu. Hanya terlihat olehmu dan admin, tidak tampil publik.";
      if(otomatis) pesan.textContent=t; else keteranganHasil(pesan,"berhasil",t); }
    else if(lokal){ const t="Draft tersimpan di perangkat ini untuk akunmu pukul "+jam+", tetapi belum tersimpan ke server. Periksa sambungan internetmu lalu tekan Simpan Draft lagi.";
      if(otomatis) pesan.textContent=t; else keteranganHasil(pesan,"perbaiki",t); }
    else keteranganHasil(pesan,"gagal","Draft gagal disimpan. Periksa sambungan internetmu lalu tekan Simpan Draft lagi; jangan tutup halaman ini sebelum berhasil.");
  }
  return server||lokal;
}
async function hapusDraftGalang(email){
  try{
    if(email) localStorage.removeItem("draftGalangSapa:"+email);
    localStorage.removeItem("draftGalangSapa");
  }catch(e){}
  if(email){ try{ await bacaRpcPemilik("draft_hapus_saya",{},()=>
    klienPublik().from("draft_galang").delete().eq("email",email)); }catch(e){} }
}
async function muatDraftGalang(){
  const pesan=document.getElementById("pjDraftPesan");
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ if(pesan) pesan.textContent="Masuk akun dulu untuk membuka draft milikmu."; return; }
  const email=data.session.user.email;
  let draft=null, dariServer=false;
  try{
      const hasilDraft=await bacaRpcPemilik("draft_saya",{},()=>
        klienPublik().from("draft_galang").select("isi").eq("email",email));
      const baris=(hasilDraft.data||[])[0]||null, error=hasilDraft.error;
    if(!error&&baris&&baris.isi){ draft=baris.isi; dariServer=true; }
  }catch(e){}
  if(!draft){
    try{
      const lokal=JSON.parse(localStorage.getItem("draftGalangSapa:"+email)||"null");
      if(lokal&&lokal.email===email) draft=lokal;
    }catch(e){}
  }
  if(!draft){ if(pesan) pesan.textContent="Belum ada draft tersimpan untuk akun ini."; return; }
  if(draft.email&&draft.email!==email){ if(pesan) pesan.textContent="Draft itu milik akun lain dan tidak dibuka."; return; }
  resetFormulirPengajuan();
  const isi=(id,nilai)=>{ const el=document.getElementById(id); if(el) el.value=nilai||""; };
  isi("pjJenis",draft.jenis); isi("pjNama",draft.nama); isi("pjWa",draft.wa);
  isi("pjNikPenggalang",draft.nikPenggalang); isi("pjAlamatPenggalang",draft.alamatPenggalang);
  isi("pjKkPenggalang",draft.kkPenggalang); isi("pjTempatLahir",draft.tempatLahir);
  isi("pjTanggalLahir",draft.tanggalLahir); isi("pjPenanggung",draft.penanggung); isi("pjNomorSk",draft.nomorSk);
  isi("pjKategori",draft.kategori); isi("pjJenisCampaign",draft.untuk);
  try{ sesuaikanFormulirPengajuan(); }catch(e){}
  isi("pjSubkategori",draft.subkategori);
  isi("pjNamaPenerima",draft.namaPenerima); isi("pjNikPenerima",draft.nikPenerima);
  isi("pjKkPenerima",draft.kkPenerima); isi("pjAlamatPenerima",draft.alamatPenerima);
  isi("pjHubungan",draft.hubungan); isi("pjWilayah",draft.wilayah);
  isi("pjNamaProgram",draft.namaProgram); isi("pjWilayahProgram",draft.wilayahProgram); isi("pjLokasiProgram",draft.lokasiProgram);
  isi("pjDiagnosa",draft.diagnosa); isi("pjBpjsStatus",draft.bpjsStatus);
  isi("pjBpjsKelas",draft.bpjsKelas); isi("pjBpjsNomor",draft.bpjsNomor); isi("pjBpjsIuran",draft.bpjsIuran);
  isi("pjJudul",draft.judul); isi("pjSlug",draft.slug); isi("pjAjakan",draft.ajakan);
  if(draft.slug) document.getElementById("pjSlug").dataset.manual="1";
  isi("pjPilihanIklan",draft.pilihanIklan||"tidak"); isi("pjPixelMeta",draft.pixelMeta); isi("pjTagGoogle",draft.tagGoogle);
  try{ sesuaikanPilihanIklan(); }catch(e){}
  window.berkasAdminPengajuan=Object.assign({},draft.berkasAdmin||{});
  window.sampulLamaPengajuan=urlAman(draft.sampulUrl);
  const pratinjau=document.getElementById("pjSampulPratinjau");
  if(pratinjau&&window.sampulLamaPengajuan){ pratinjau.src=window.sampulLamaPengajuan; pratinjau.style.display="block"; }
  document.getElementById("pjCerita").innerHTML=bersihkanHTMLCerita(draft.cerita||"");
  try{ gambarRincianPengajuan();
    (draft.rincian||[]).forEach(([pos,sub])=>{
      document.querySelectorAll("#pjRincian > div").forEach(wadah=>{
        const judul=wadah.querySelector("b");
        if(!judul||judul.textContent.replace(/^\d+\.\s*/,"")!==pos) return;
        const kotak=wadah.querySelector("[id^='pjPos']"); if(!kotak) return;
        kotak.innerHTML="";
        (sub.length?sub:[["",""]]).forEach(x=>{ tambahBarisRincian(Number(kotak.id.replace("pjPos","")));
          const baris=kotak.lastElementChild;
          const sub=normalSubRincian(x);
          baris.querySelector(".pjSubNama").value=sub[0]||"";
          baris.querySelector(".pjSubHarga").value=x[2]==null?"":sub[2];
          baris.querySelector(".pjSubBanyak").value=sub[3];
          baris.querySelector(".pjSubNominal").value=sub[1]||""; });
      });
    });
    hitungRincianPengajuan();
  }catch(e){}
  if(profilSayaTerakhir) terapkanIdentitasKeFormulir(profilSayaTerakhir);
  if(pesan) pesan.textContent="Draft akunmu dibuka"+(dariServer?" dari server":" dari perangkat ini")+". Lanjutkan isian yang belum selesai, lalu Terbitkan bila sudah lengkap. Foto sampul berkas dan file pelengkap yang belum terunggah perlu dipilih lagi.";
  window.scrollTo(0,0);
}
let timerDraftOtomatis=null;
document.addEventListener("input",e=>{
  if(e.target.closest&&e.target.closest("#kotakFormulirPengajuan")&&!window.ubahCampaignId){
    clearTimeout(timerDraftOtomatis);
    timerDraftOtomatis=setTimeout(()=>simpanDraftGalang(true),900);
  }
});
async function kirimPengajuan(){
  try{ await kirimPengajuanDalam(); }
  catch(e){ const pesan=document.getElementById("pjPesan"); keteranganHasil(pesan,"gagal","Gagal diterbitkan: "+(e&&e.message?e.message:"kesalahan sistem")+"."); }
}
async function kirimPengajuanDalam(){
  const pesan=document.getElementById("pjPesan");
  const tombol=document.querySelector("[onclick='kirimPengajuan()']");
  if(tombol&&tombol.dataset.mengirim==="1") return;
  const {data}=await klienPublik().auth.getSession();
  if(!data.session){ keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: daftar atau masuk akun dulu, menggalang dana wajib memiliki akun."); return; }
  const sb=klienPublik();
  const emailSaya=data.session.user.email;
  /* Pengunci iklan/akses diperiksa ulang ke database saat menyimpan,
     bukan hanya dari tampilan formulir. */
  let aksesPerbaikan=null, campaignLama=null;
  if(window.ubahCampaignId){
    const [hasilSegar,hasilPengajuanSegar]=await Promise.all([
      bacaRpcPemilik("campaign_saya_lengkap",{},()=>
        sb.from("campaigns").select("id,email_pengaju,tingkat_verifikasi,iklan_terpakai,slug,judul,foto,pixel_meta,tag_google,jenis_campaign").eq("id",window.ubahCampaignId)),
      bacaRpcPemilik("pengajuan_saya",{},()=>
        sb.from("pengajuan").select("campaign_id,akses_perbaikan,berkas_admin,pilihan_iklan").eq("campaign_id",window.ubahCampaignId))
    ]);
    const segar=(hasilSegar.data||[]).find(x=>x.id===window.ubahCampaignId)||null;
    const pengajuanSegar=(hasilPengajuanSegar.data||[]).find(x=>x.campaign_id===window.ubahCampaignId)||null;
    campaignLama=segar||null;
    aksesPerbaikan=pengajuanSegar?pengajuanSegar.akses_perbaikan:null;
    if(!campaignLama||campaignLama.email_pengaju!==emailSaya){
      keteranganHasil(pesan,"gagal","Perubahan gagal diterbitkan: galang dana ini bukan milik akunmu atau sudah tidak ada."); return;
    }
    if(sudahDiiklankan(campaignLama)&&!["data","keduanya","berkas"].includes(aksesPerbaikan)){
      keteranganHasil(pesan,"perbaiki","Galang dana sudah diiklankan, data program terkunci dan hanya admin yang dapat menggantinya. Hubungi Admin SAPA Sesama bila ada yang harus diperbaiki.");
      kunciFormulirPengajuan(true,true); return;
    }
    if(aksesPerbaikan==="berkas"){
      /* Hanya berkas yang boleh berubah: data diambil dari database. */
      const berkasBaru=Object.assign({},(pengajuanSegar&&pengajuanSegar.berkas_admin)||{},window.berkasAdminPengajuan||{});
      const pelengkapBaru=await unggahPelengkapBaru(pesan);
      if(pelengkapBaru===null) return;
      if(pelengkapBaru.length)
        berkasBaru.pelengkap_data=[...(Array.isArray(berkasBaru.pelengkap_data)?berkasBaru.pelengkap_data:[]),...pelengkapBaru];
      if(tombol){ tombol.dataset.mengirim="1"; tombol.disabled=true; }
      try{
        const {error}=await sb.from("pengajuan").update({berkas_admin:berkasBaru,akses_perbaikan:null}).eq("campaign_id",window.ubahCampaignId);
        if(error){ keteranganHasil(pesan,"gagal","Berkas perbaikan gagal dikirim. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal."); return; }
        keteranganHasil(pesan,"berhasil","Berkas perbaikan berhasil dikirim. Akses perbaikan tertutup kembali dan admin akan mereview ulang.");
        resetFormulirPengajuan(); muatMilikSaya();
      }finally{ if(tombol){ delete tombol.dataset.mengirim; tombol.disabled=false; } }
      return;
    }
  }
  const ceritaBersih=bersihkanHTMLCerita(document.getElementById("pjCerita").innerHTML).trim();
  const isi={email:emailSaya,
    nama_pengaju:document.getElementById("pjNama").value.trim(),
    whatsapp:document.getElementById("pjWa").value.trim(),
    judul:document.getElementById("pjJudul").value.trim(),
    kategori:document.getElementById("pjKategori").value,
    subkategori:document.getElementById("pjSubkategori").value||null,
    target:hitungRincianPengajuan().total,
    cerita:ceritaBersih,
    ajakan_singkat:document.getElementById("pjAjakan").value.trim(),
    foto:null,
    dokumen:null};
  const hitung=hitungRincianPengajuan();
  if(hitung.pendamping>hitung.kebutuhan){ keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: Operasional Lembaga/Relawan Pendamping tidak boleh lebih besar dari total kebutuhan penerima manfaat."); return; }
  isi.rincian=[...hitung.rincian,
    ["Operasional Yayasan SAPA (maks 10%)",hitung.yayasan],
    ["Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)",hitung.platform],
    ["Estimasi Biaya Optimasi/Iklan",0],["Subsidi Silang Program",0]];
  isi.jenis_pengaju=document.getElementById("pjJenis").value;
  isi.nik_penggalang=document.getElementById("pjNikPenggalang").value.trim()||null;
  isi.alamat_penggalang=document.getElementById("pjAlamatPenggalang").value.trim()||null;
  isi.jenis_campaign=document.getElementById("pjJenisCampaign").value;
  isi.nomor_kk_penggalang=document.getElementById("pjKkPenggalang").value.trim()||null;
  isi.tempat_lahir_penggalang=document.getElementById("pjTempatLahir").value.trim()||null;
  isi.tanggal_lahir_penggalang=document.getElementById("pjTanggalLahir").value||null;
  isi.nama_penanggung_jawab=document.getElementById("pjPenanggung").value.trim()||null;
  isi.nomor_sk_akta=document.getElementById("pjNomorSk").value.trim()||null;
  isi.nama_penerima=null; isi.nik_penerima=null; isi.nomor_kk_penerima=null;
  isi.alamat_penerima=null; isi.wilayah_tampil=null; isi.hubungan_penggalang=null;
  if(isi.jenis_campaign==="orang-lain"){
    isi.nama_penerima=document.getElementById("pjNamaPenerima").value.trim()||null;
    isi.nik_penerima=document.getElementById("pjNikPenerima").value.trim()||null;
    isi.nomor_kk_penerima=document.getElementById("pjKkPenerima").value.trim()||null;
    isi.alamat_penerima=document.getElementById("pjAlamatPenerima").value.trim()||null;
    isi.wilayah_tampil=document.getElementById("pjWilayah").value.trim()||null;
    isi.hubungan_penggalang=document.getElementById("pjHubungan").value.trim()||null;
  } else if(isi.jenis_campaign==="program"){
    isi.nama_penerima=document.getElementById("pjNamaProgram").value.trim()||null;
    isi.wilayah_tampil=document.getElementById("pjWilayahProgram").value.trim()||null;
    isi.alamat_penerima=document.getElementById("pjLokasiProgram").value.trim()||null;
  }
  isi.diagnosa=(isi.kategori==="Kesehatan"&&isi.jenis_campaign!=="program")?(document.getElementById("pjDiagnosa").value.trim()||null):null;
  isi.bpjs_status=(isi.kategori==="Kesehatan"&&isi.jenis_campaign==="orang-lain")?(document.getElementById("pjBpjsStatus").value||null):null;
  isi.bpjs_kelas=(isi.kategori==="Kesehatan"&&isi.jenis_campaign==="orang-lain")?(document.getElementById("pjBpjsKelas").value.trim()||null):null;
  isi.bpjs_nomor=(isi.kategori==="Kesehatan"&&isi.jenis_campaign==="orang-lain")?(document.getElementById("pjBpjsNomor").value.trim()||null):null;
  isi.bpjs_iuran=(isi.kategori==="Kesehatan"&&isi.jenis_campaign==="orang-lain")?(Number(document.getElementById("pjBpjsIuran").value)||0):0;
  isi.pilihan_iklan=document.getElementById("pjPilihanIklan").value;
  isi.pixel_meta=isi.pilihan_iklan==="sendiri"?(document.getElementById("pjPixelMeta").value.trim()||null):null;
  isi.tag_google=isi.pilihan_iklan==="sendiri"?(document.getElementById("pjTagGoogle").value.trim()||null):null;
  if(isi.pilihan_iklan==="sendiri"&&!isi.pixel_meta&&!isi.tag_google){
    keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: pilihan iklan sendiri wajib mengisi ID Pixel Meta atau ID Tag Google campaign ini."); return;
  }
  if(isi.pixel_meta&&!/^\d{5,20}$/.test(isi.pixel_meta)){
    keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: ID Pixel Meta harus berupa angka. Periksa lagi ID Pixel campaign ini."); return;
  }
  if(isi.tag_google&&!/^(AW|G|GT)-[A-Z0-9-]+$/i.test(isi.tag_google)){
    keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: ID Tag Google tidak dikenal, contoh AW-123456789 atau G-XXXXXXXXXX."); return;
  }
  if(!isi.ajakan_singkat){ keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: ajakan kebaikan wajib diisi."); return; }
  if(isi.jenis_campaign==="orang-lain" && (!isi.nama_penerima||!isi.alamat_penerima||(!isi.nik_penerima&&isi.jenis_pengaju==="pribadi"))){ keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: menggalang untuk orang lain wajib mengisi nama dan alamat penerima manfaat; penggalang pribadi juga wajib NIK penerima."); return; }
  if(isi.kategori==="Kesehatan"&&isi.jenis_campaign!=="program" && !isi.diagnosa){ keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: kategori Kesehatan wajib mengisi diagnosa."); return; }
  if(!window.ubahCampaignId){
    const {data:barisProfilGalang}=await sb.rpc("profil_saya");
    const profilGalang=(barisProfilGalang||[])[0]||null;
    if(!identitasProfilLengkap(profilGalang)||!profilGalang.whatsapp){
      keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: statusmu Belum Lengkap Profil. Lengkapi jenis pengaju dan identitas di Profil Saya sampai Siap Menggalang Dana. Kamu diarahkan ke Profil Saya.");
      setTimeout(()=>pastikanIdentitasGalang(),600);
      return;
    }
    profilSayaTerakhir=profilGalang;
    const jenisProfil=jenisProfilNormal(profilGalang.jenis);
    isi.jenis_pengaju=jenisProfil==="relawan individu"?"relawan":jenisProfil;
    isi.whatsapp=profilGalang.whatsapp;
    isi.nik_penggalang=profilGalang.nik;
    isi.alamat_penggalang=profilGalang.alamat||profilGalang.alamat_lengkap;
    if(jenisProfil==="lembaga"||jenisProfil==="komunitas"){
      isi.nama_pengaju=profilGalang.nama_lembaga;
      isi.nama_penanggung_jawab=profilGalang.nama;
      isi.nomor_sk_akta=profilGalang.nomor_sk||null;
    }else{
      isi.nama_pengaju=profilGalang.nama;
      isi.nama_penanggung_jawab=null;
      isi.nomor_sk_akta=null;
    }
  }
  if(!isi.nama_pengaju||!isi.whatsapp||!isi.judul||!isi.target||!isi.cerita.replace(/<[^>]*>/g,"").trim()){ keteranganHasil(pesan,"perbaiki","Belum bisa diterbitkan: lengkapi nama, WhatsApp, judul, rincian kebutuhan, dan cerita."); return; }
  if(tombol){ tombol.dataset.mengirim="1"; tombol.disabled=true; }
  try{
    const sampulBaru=await unggahSampulPengajuan();
    if(sampulBaru) isi.gambar=sampulBaru;
    else if(window.sampulLamaPengajuan) isi.gambar=window.sampulLamaPengajuan;
    isi.foto=isi.gambar||null;
    const berkas={...(window.berkasAdminPengajuan||{})};
    const pelengkapBaru=await unggahPelengkapBaru(pesan);
    if(pelengkapBaru===null) return;
    if(pelengkapBaru.length)
      berkas.pelengkap_data=[...(Array.isArray(berkas.pelengkap_data)?berkas.pelengkap_data:[]),...pelengkapBaru];
    isi.berkas_admin=Object.keys(berkas).length?berkas:null;
    /* Kuota hanya untuk galang dana BARU; mengubah galang dana sendiri tidak
       ditolak kuota. Hitungan memakai gabungan id unik agar campaign dan
       pengajuannya tidak terhitung dobel. */
    if(!window.ubahCampaignId){
      const {data:barisProfilKuota}=await sb.rpc("profil_saya");
      const profil=(barisProfilKuota||[])[0]||null;
      const kuota=profil&&profil.kuota?profil.kuota:1;
      if(kuota<999){
        const [hasilSudah,hasilAktif]=await Promise.all([
          bacaRpcPemilik("pengajuan_saya",{},()=>sb.from("pengajuan").select("campaign_id").eq("email",emailSaya)),
          bacaRpcPemilik("campaign_saya_lengkap",{},()=>sb.from("campaigns").select("id,status").eq("email_pengaju",emailSaya).eq("status","aktif"))
        ]);
        const sudah=hasilSudah.data, aktif=(hasilAktif.data||[]).filter(x=>x.status==="aktif");
        const unik=new Set();
        (sudah||[]).forEach(x=>{ if(x.campaign_id) unik.add(x.campaign_id); });
        (aktif||[]).forEach(x=>unik.add(x.id));
        if(unik.size>=kuota){
          pesan.innerHTML="Kuota galang dana akun pribadimu sudah terpakai ("+kuota+"). Untuk menggalang lagi, hubungi Admin SAPA melalui WhatsApp <a href='https://wa.me/6281214444922' target='_blank' rel='noopener'>0812-1444-4922</a> untuk menambah kuota — statusmu akan dinaikkan menjadi relawan dan kami wadahi belajar menjadi relawan.";
          pesan.style.display="block";
          return;
        }
      }
    }
    let slug=rapikanSlug(document.getElementById("pjSlug").value).replace(/-$/,"")||rapikanSlug(isi.judul).replace(/-$/,"");
    if(window.ubahCampaignId){
      if(sudahDiiklankan(campaignLama)&&!["data","keduanya"].includes(aksesPerbaikan)) slug=campaignLama.slug;
      const {data:cek}=await sb.from("campaigns").select("id").eq("slug",slug).neq("id",window.ubahCampaignId).maybeSingle();
      if(cek){ keteranganHasil(pesan,"perbaiki","Belum bisa disimpan: link program "+slug+" sudah dipakai program lain. Ganti linknya, mis. tambahkan angka di belakangnya."); return; }
      const ubahCampaign={judul:isi.judul,kategori:isi.kategori,subkategori:isi.subkategori,
        target:isi.target,cerita:isi.cerita,ajakan_singkat:isi.ajakan_singkat,rincian:isi.rincian,
        diagnosa:isi.diagnosa,diagnosis:isi.diagnosa,slug:slug,nama_penerima:isi.nama_penerima,
        nik_penerima:isi.nik_penerima,nomor_kk_penerima:isi.nomor_kk_penerima,
        alamat_penerima:isi.alamat_penerima,hubungan_penggalang:isi.hubungan_penggalang,
        wilayah_tampil:isi.wilayah_tampil,bpjs_status:isi.bpjs_status,bpjs_kelas:isi.bpjs_kelas,
        bpjs_nomor:isi.bpjs_nomor,bpjs_iuran:isi.bpjs_iuran,pixel_meta:isi.pixel_meta,
        tag_google:isi.tag_google,jenis_pengaju:isi.jenis_pengaju,jenis_campaign:isi.jenis_campaign};
      if(isi.gambar) ubahCampaign.foto=isi.gambar;
      const hasilUbah=await bacaRpcPemilik("campaign_saya_ubah",{p_id:window.ubahCampaignId,p_isi:ubahCampaign},async()=>{
        const r=await sb.from("campaigns").update(ubahCampaign).eq("id",window.ubahCampaignId).eq("email_pengaju",emailSaya).select("id");
        return {data:!!(r.data&&r.data.length),error:r.error};
      });
      const errU=hasilUbah.error||hasilUbah.data!==true?hasilUbah.error||new Error("campaign bukan milik akun"):null;
      if(errU){ keteranganHasil(pesan,"gagal","Perubahan gagal diterbitkan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal."); return; }
      /* Samakan baris pengajuan (pilihan iklan, pixel/tag, berkas, identitas)
         agar Pusat Kendali membaca data yang sama. */
      const isiPengajuan=Object.assign({},isi,{campaign_id:window.ubahCampaignId});
      delete isiPengajuan.gambar;
      if(aksesPerbaikan) isiPengajuan.akses_perbaikan=null;
      const hasilAdaPengajuan=await bacaRpcPemilik("pengajuan_saya",{},()=>
        sb.from("pengajuan").select("id,campaign_id").eq("campaign_id",window.ubahCampaignId));
      const adaPengajuan=(hasilAdaPengajuan.data||[]).find(x=>x.campaign_id===window.ubahCampaignId)||null;
      const hasilPengajuan=adaPengajuan
        ? await sb.from("pengajuan").update(isiPengajuan).eq("campaign_id",window.ubahCampaignId)
        : await sb.from("pengajuan").insert(isiPengajuan);
      if(hasilPengajuan.error){
        keteranganHasil(pesan,"gagal","Perubahan tampil di website, tetapi data pengajuan untuk admin gagal disamakan. Hubungi Admin SAPA Sesama agar diperiksa; jangan ubah lagi sebelum admin memastikan.");
        return;
      }
      keteranganHasil(pesan,"berhasil","Perubahan program berhasil disimpan dan langsung tampil di website.");
      pesan.scrollIntoView({behavior:"smooth",block:"center"});
      resetFormulirPengajuan(); muatMilikSaya();
      setTimeout(()=>{ location.assign("/"+slug); },3500);
      return;
    }
    const slugDiminta=slug;
    const {data:cekSlug}=await sb.from("campaigns").select("id").eq("slug",slug).maybeSingle();
    if(cekSlug) slug=slug+"-"+Date.now().toString(36);
    const isiCampaign={judul:isi.judul,kategori:isi.kategori,penggalang:isi.nama_pengaju,target:isi.target,
      terkumpul:0,donatur:0,sisa_hari:90,tanggal_berakhir:new Date(Date.now()+90*86400000).toISOString().slice(0,10),
      prioritas:false,foto:isi.gambar||"",galeri:[],cerita:isi.cerita,status:"aktif",slug:slug,
      email_pengaju:isi.email,terverifikasi:false,tingkat_verifikasi:"belum",rincian:isi.rincian,
      subkategori:isi.subkategori,diagnosa:isi.diagnosa,diagnosis:isi.diagnosa,
      ajakan_singkat:isi.ajakan_singkat,jenis_pengaju:isi.jenis_pengaju,jenis_campaign:isi.jenis_campaign,
      nama_penerima:isi.nama_penerima,nik_penerima:isi.nik_penerima,nomor_kk_penerima:isi.nomor_kk_penerima,
      alamat_penerima:isi.alamat_penerima,wilayah_tampil:isi.wilayah_tampil,
      hubungan_penggalang:isi.hubungan_penggalang,nama_penggalang:isi.nama_pengaju,
      nik_penggalang:isi.nik_penggalang,alamat_penggalang:isi.alamat_penggalang,
      telepon_penggalang:isi.whatsapp,bpjs_status:isi.bpjs_status,bpjs_kelas:isi.bpjs_kelas,
      bpjs_nomor:isi.bpjs_nomor,bpjs_iuran:isi.bpjs_iuran,pixel_meta:isi.pixel_meta,tag_google:isi.tag_google};
    const isiPengajuanBaru=Object.assign({},isi); delete isiPengajuanBaru.gambar;
    /* Atomik lewat RPC bila tersedia di database:
       buat_campaign_dan_pengajuan(p_campaign jsonb, p_pengajuan jsonb)
       -> {campaign_id, pengajuan_id, slug, slug_diminta}. Bila RPC belum ada, fallback dua langkah dengan
       kompensasi: campaign yang pengajuannya gagal dihapus/diarsipkan,
       tidak dinyatakan berhasil. */
    let baru=null;
    const rpc=await sb.rpc("buat_campaign_dan_pengajuan",{p_campaign:isiCampaign,p_pengajuan:isiPengajuanBaru});
    if(!rpc.error&&rpc.data){
      baru=Array.isArray(rpc.data)?rpc.data[0]:rpc.data;
      if(baru){ baru.id=baru.id||baru.campaign_id; if(!baru.slug) baru.slug=slug; }
    }else if(rpc.error&&!(rpc.error.code==="PGRST202"||/buat_campaign_dan_pengajuan/i.test(rpc.error.message||""))){
      keteranganHasil(pesan,"gagal","Galang dana gagal diterbitkan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal.");
      return;
    }
    if(!baru){
      const hasilCampaign=await sb.from("campaigns").insert(isiCampaign).select("id,slug").single();
      if(hasilCampaign.error){ keteranganHasil(pesan,"gagal","Galang dana gagal diterbitkan. Coba lagi, atau hubungi Admin SAPA Sesama bila masih gagal."); return; }
      baru=hasilCampaign.data;
      isiPengajuanBaru.campaign_id=baru.id;
      const hasilPengajuan=await sb.from("pengajuan").insert(isiPengajuanBaru);
      if(hasilPengajuan.error){
        const hapus=await bacaRpcPemilik("campaign_saya_hapus",{p_id:baru.id},async()=>{
          const r=await sb.from("campaigns").delete().eq("id",baru.id).eq("email_pengaju",emailSaya).select("id");
          return {data:!!(r.data&&r.data.length),error:r.error};
        });
        if(hapus.error||hapus.data!==true)
          await bacaRpcPemilik("campaign_saya_ubah",{p_id:baru.id,p_isi:{status:"arsip"}},()=>
            sb.from("campaigns").update({status:"arsip"}).eq("id",baru.id).eq("email_pengaju",emailSaya));
        keteranganHasil(pesan,"gagal","Galang dana belum diterbitkan karena data pengajuan gagal disimpan. Isianmu tetap ada di formulir ini; coba Terbitkan lagi, atau hubungi Admin SAPA Sesama bila masih gagal.");
        return;
      }
    }
    await hapusDraftGalang(emailSaya);
    keteranganHasil(pesan,"berhasil","Galang dana kamu berhasil diterbitkan dan sudah aktif menerima donasi."+(slug!==slugDiminta?" Link yang kamu pilih sudah dipakai, jadi link galang danamu menjadi sapasesama.github.io/"+baru.slug+".":"")+" Kamu dibawa ke halaman galang dana kamu.");
    resetFormulirPengajuan(); muatMilikSaya();
    setTimeout(()=>{ location.assign("/"+baru.slug); },slug!==slugDiminta?4000:1200);
  }finally{
    if(tombol){ delete tombol.dataset.mengirim; tombol.disabled=false; }
  }
}
async function unggahPelengkapBaru(pesan){
  const hasil=[];
  const panelBaru=[...document.querySelectorAll("#pjPelengkap > div")];
  for(const panel of panelBaru){
    const isiPanel=panel.querySelectorAll("input");
    if(!isiPanel.length||!isiPanel[0].files) continue; /* catatan berkas lama */
    const berkasFile=isiPanel[0].files[0];
    if(!berkasFile) continue;
    const nama="berkas-admin/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"-"+berkasFile.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const {error}=await klienPublik().storage.from("berkas-pribadi").upload(nama,berkasFile);
    if(error){ keteranganHasil(pesan,"gagal","Pelengkap data gagal diunggah. Coba lagi."); return null; }
    hasil.push({url:"pribadi:"+nama,keterangan:(isiPanel[1]?isiPanel[1].value.trim():"")||null});
  }
  return hasil;
}
function bukaRincian(){
  if(!campaignAktif) return;
  document.getElementById("rincianJudul").textContent=campaignAktif.judul;
  const daftar=rincianCampaign(campaignAktif);
  document.getElementById("rincianIsi").innerHTML=daftar.length?
    '<h3 style="color:var(--biru-gelap);font-size:15px;margin:4px 0 2px">Rencana Kebutuhan</h3>'
    +daftar.map((r,i)=>{
      const nama=String(r[0]);
      const sub=Array.isArray(r[2])?r[2]:[];
      const gayaRincian="<style>"
        +".rincian-tabel{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:7px}"
        +".rincian-kol-nama{width:47%}.rincian-kol-nominal{width:20%}.rincian-kol-banyak{width:13%}.rincian-kol-jumlah{width:20%}"
        +".rincian-tabel th{color:#5a6d7a;font-size:11px;font-weight:700;text-align:left;padding:0 0 5px 18px;border-bottom:1px solid #eef4f7}"
        +".rincian-tabel td{color:#3c4f5e;font-size:13.5px;padding:3px 0 3px 18px;vertical-align:top;overflow-wrap:anywhere}"
        +".rincian-tabel th+th,.rincian-tabel td+td{padding-left:10px}"
        +".rincian-tabel .rincian-angka{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}"
        +".rincian-tabel th.rincian-angka,.rincian-tabel th.rincian-banyak{white-space:normal}.rincian-tabel .rincian-banyak{text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums}"
        +".rincian-tabel th.rincian-nominal-ket{text-align:center;padding-left:0}"
        +".rincian-tabel tfoot td{border-top:1px solid #eef4f7;padding-top:6px;color:#5a6d7a;font-size:13px;font-weight:700}"
        +".rincian-tabel tfoot td.rincian-angka{color:inherit;font-size:14px;font-weight:700}.rincian-tabel tfoot td.rincian-angka b{font-weight:700}"
        +"@media (max-width:560px){.rincian-kol-nama{width:40%}.rincian-kol-nominal{width:21%}.rincian-kol-banyak{width:12%}.rincian-kol-jumlah{width:27%}.rincian-tabel th{font-size:8.5px;padding-left:4px}.rincian-tabel td{font-size:12.5px;padding-left:4px}.rincian-tabel th+th,.rincian-tabel td+td{padding-left:4px}.rincian-tabel td.rincian-angka{font-size:11px}.rincian-tabel th.rincian-banyak{overflow-wrap:anywhere;line-height:1.15}}"
        +"</style>";
      const tabelRincian=(isi)=>`<table class="rincian-tabel"><colgroup><col class="rincian-kol-nama"><col class="rincian-kol-nominal"><col class="rincian-kol-banyak"><col class="rincian-kol-jumlah"></colgroup>${isi}</table>`;
      if(i>=4&&!sub.length){
        return `<div style="padding:10px 0;border-bottom:1px solid #e6f0f4;font-size:14px;display:flex;justify-content:space-between;gap:12px;align-items:baseline"><b>${i+1}. ${escHTML(nama)}</b><b style="white-space:nowrap;font-variant-numeric:tabular-nums">${rp(r[1])}</b></div>`;
      }
      return gayaRincian+`<div style="padding:10px 0;border-bottom:1px solid #e6f0f4;font-size:14px">
        <b>${i+1}. ${escHTML(nama)}</b>
        ${sub.length?tabelRincian(`<thead><tr><th>Nama kebutuhan</th><th class="rincian-angka rincian-nominal-ket">Nominal<br>kebutuhan (Rp)</th><th class="rincian-banyak">Banyak<wbr>nya</th><th class="rincian-angka">Jumlah (Rp)</th></tr></thead><tbody>`
          +sub.map((x,j)=>{const s=normalSubRincian(x);return `<tr><td>${String.fromCharCode(97+j)}. ${escHTML(s[0])}</td><td class="rincian-angka">${rp(s[2])}</td><td class="rincian-banyak">${s[3]}</td><td class="rincian-angka">${rp(s[1])}</td></tr>`}).join("")
          +`</tbody><tfoot><tr><td colspan="3">Total ${escHTML(nama)}</td><td class="rincian-angka"><b>${rp(r[1])}</b></td></tr></tfoot>`)
        :tabelRincian(`<tfoot><tr><td colspan="3">Total ${escHTML(nama)}</td><td class="rincian-angka"><b>${rp(r[1])}</b></td></tr></tfoot>`)}
      </div>`;}).join("")
    +`<div style="display:flex;justify-content:space-between;gap:12px;padding:11px 0 2px;font-size:14px"><b>Harapan capaian</b><b style="color:var(--biru-gelap);white-space:nowrap">${rp(campaignAktif.target)}</b></div>`
    +(()=>{ const c=campaignAktif;
      const terkunci=c.statusCampaign==="selesai";
      const keuangan=hitungKeuangan(c.terkumpul,c.iklanTerpakai,c.adminBankTerpotong,0,0,
        terkunci?c.kunciYayasan:null,terkunci?c.kunciPlatform:null);
      const yayasan=keuangan.yayasan, platform=keuangan.platform, sisa=keuangan.sisaBersih;
      const baris=(label,nilai,tebal)=>`<div style="display:flex;justify-content:space-between;gap:12px"><span>${label}</span><b style="white-space:nowrap${tebal?";color:var(--biru-gelap)":""}">${rp(nilai)}</b></div>`;
      return `<div style="margin-top:16px;padding-top:12px;border-top:2px solid #e6f0f4;font-size:14px;display:grid;gap:8px">
      <h3 style="color:var(--biru-gelap);font-size:15px;margin:0">Total Capaian Program${terkunci?' <span style="font-size:12px;color:var(--abu);font-weight:600">(terkunci — penggalangan berakhir)</span>':''}</h3>
      ${baris("Total dana terkumpul",keuangan.kotor)}
      ${baris("Biaya optimasi/iklan terpakai",keuangan.iklan)}
      ${baris("Biaya admin bank & pembayaran terpotong",keuangan.bank)}
      ${baris("Operasional Yayasan SAPA (10% dana bersih)",yayasan)}
      ${baris("Pengembangan & Pemeliharaan Platform SAPA Sesama (5% dana bersih)",platform)}
      ${baris("Sisa dana bersih",sisa,true)}
      <div id="rincianTahap" style="margin-top:8px"></div>
    </div>`; })()
    :'<p style="color:var(--abu);font-size:14px">Rincian penggunaan dana galang dana ini sedang disiapkan dan akan segera diterbitkan di sini.</p>';
  tampilHalaman("rincian");
  muatTahapPencairan(campaignAktif.id);
}

function labelSisaHari(c){
  if(c.statusCampaign==="selesai") return "Berakhir";
  if(c.tanpaBatas) return "∞";
  let sisa=c.sisaHari;
  if(c.tanggalBerakhir){
    sisa=Math.ceil((new Date(c.tanggalBerakhir)-new Date())/86400000);
  }
  if(sisa<0) return "Berakhir";
  if(sisa===0) return "Hari terakhir";
  return sisa+" hari lagi";
}
function bukaFormulirDonasi(lewatKembali){
  if(!campaignAktif || campaignAktif.statusCampaign==="selesai") return;
  document.getElementById("donasiFoto").src=urlAman(campaignAktif.foto);
  document.getElementById("donasiJudul").textContent=campaignAktif.judul;
  document.getElementById("donasiPenggalang").textContent=campaignAktif.namaTampilPenggalang||campaignAktif.penggalang;
  try{
    const rutin=JSON.parse(sessionStorage.getItem("donasiRutinMenunggu")||"null");
    if(rutin&&rutin.nominal&&(!rutin.campaignId||rutin.campaignId===campaignAktif.id)){
      document.getElementById("dNominal").value=rutin.nominal;
      document.getElementById("dStatusDonasi").textContent="Donasi rutin "+rp(rutin.nominal)+". Jadwal rutin baru ditandai lunas sesudah pembayaran berhasil.";
    }
  }catch(e){}
  pasangPixelCampaign(campaignAktif);
  tampilHalaman("donasi",!!lewatKembali);
  window.scrollTo({top:0,behavior:"smooth"});
}
async function bagikanCampaign(){
  if(!campaignAktif) return;
  const url=location.origin+"/"+(campaignAktif.slug||campaignAktif.id);
  const teks=campaignAktif.ajakanSingkat||(campaignAktif.judul+" — bantu lewat SAPA Sesama.");
  if(navigator.share){
    try{ await navigator.share({title:campaignAktif.judul,text:teks,url}); return; }catch(e){ if(e.name==="AbortError") return; }
  }
  window.open("https://wa.me/?text="+encodeURIComponent(teks+" "+url),"_blank");
}
function tokenPerangkat(){
  let t=localStorage.getItem("sapa-perangkat");
  if(!t){ t="p-"+Date.now()+"-"+Math.random().toString(36).slice(2,10); localStorage.setItem("sapa-perangkat",t); }
  return t;
}
let totalReaksiServer=null;
async function reaksiCampaign(btn){
  if(!campaignAktif) return;
  const id=campaignAktif.id, jenis=btn.dataset.reaksi;
  const kunci="reaksi-"+id+"-"+jenis;
  const kunciTotal="reaksi-total-"+id+"-"+jenis;
  let total=parseInt(localStorage.getItem(kunciTotal)||"0",10);
  const sudah=!!localStorage.getItem(kunci);
  if(sudah){ localStorage.removeItem(kunci); total=Math.max(0,total-1); }
  else { localStorage.setItem(kunci,"1"); total+=1; }
  localStorage.setItem(kunciTotal,String(total));
  if(totalReaksiServer && totalReaksiServer[id]) totalReaksiServer[id][jenis]=Math.max(0,(totalReaksiServer[id][jenis]||0)+(sudah?-1:1));
  segarkanReaksiCampaign();
  try{
    const sb=klienPublik();
    if(sudah) await sb.from("reaksi_campaign").delete().eq("campaign_id",id).eq("jenis",jenis).eq("perangkat",tokenPerangkat());
    else await sb.from("reaksi_campaign").insert({campaign_id:Number(id),jenis,perangkat:tokenPerangkat()});
    await muatTotalReaksiCampaign(id);
  }catch(e){}
}
async function muatTotalReaksiCampaign(id){
  try{
    const {data,error}=await klienPublik().from("reaksi_campaign").select("jenis").eq("campaign_id",id);
    if(error) return;
    totalReaksiServer=totalReaksiServer||{}; totalReaksiServer[id]={love:0,aamiin:0,sedih:0};
    (data||[]).forEach(r=>{ if(r.jenis in totalReaksiServer[id]) totalReaksiServer[id][r.jenis]++; });
    ["love","aamiin","sedih"].forEach(j=>localStorage.setItem("reaksi-total-"+id+"-"+j,String(totalReaksiServer[id][j])));
    if(campaignAktif && campaignAktif.id===id) segarkanReaksiCampaign();
  }catch(e){}
}
function segarkanReaksiCampaign(){
  document.querySelectorAll(".reaksi-galang-dana button").forEach(btn=>{
    const jenis=btn.dataset.reaksi;
    const aktif=campaignAktif && localStorage.getItem("reaksi-"+campaignAktif.id+"-"+jenis);
    const server=campaignAktif&&totalReaksiServer&&totalReaksiServer[campaignAktif.id]?totalReaksiServer[campaignAktif.id][jenis]:undefined;
    const total=campaignAktif?(server!==undefined?server:parseInt(localStorage.getItem("reaksi-total-"+campaignAktif.id+"-"+jenis)||"0",10)):0;
    btn.classList.toggle("aktif",!!aktif);
    btn.setAttribute("aria-pressed",aktif?"true":"false");
    btn.querySelector(".total-reaksi").textContent=String(total);
  });
  if(campaignAktif && !(totalReaksiServer&&totalReaksiServer[campaignAktif.id])) muatTotalReaksiCampaign(campaignAktif.id);
}
let gulirTeksTimer=null;
function mulaiGulirTeksDoa(){
  clearInterval(gulirTeksTimer);
  document.querySelectorAll(".kartu-doa p,.teks-doa-kosong").forEach(el=>{
    el.dataset.arah="1"; el.dataset.jeda="0";
    el.ontouchstart=()=>{el.dataset.jeda="6";};
    el.onmouseenter=()=>{el.dataset.jeda="6";};
  });
  gulirTeksTimer=setInterval(()=>{
    document.querySelectorAll(".kartu-doa p,.teks-doa-kosong").forEach(el=>{
      if(el.scrollHeight<=el.clientHeight+2) return;
      if(parseInt(el.dataset.jeda||"0",10)>0){ el.dataset.jeda=String(parseInt(el.dataset.jeda,10)-1); return; }
      el.scrollTop+=parseInt(el.dataset.arah||"1",10);
      if(el.scrollTop>=el.scrollHeight-el.clientHeight-1) el.dataset.arah="-1";
      if(el.scrollTop<=0) el.dataset.arah="1";
    });
  },60);
}
function kunciReaksi(nama){ return "aamiin-"+(campaignAktif?campaignAktif.id:0)+"-"+nama; }
async function reaksiDoa(tombol){
  const nama=tombol.dataset.nama, donasiId=tombol.dataset.donasi;
  const k=kunciReaksi(nama), sudah=!!localStorage.getItem(k);
  if(sudah) localStorage.removeItem(k); else localStorage.setItem(k,"1");
  segarkanReaksi();
  if(window.__sb && donasiId){
    try{
      if(sudah) await window.__sb.from("reaksi_doa").delete().eq("donation_id",donasiId).eq("perangkat",tokenPerangkat());
      else await window.__sb.from("reaksi_doa").insert({donation_id:Number(donasiId), perangkat:tokenPerangkat()});
      await muatTotalAamiin();
    }catch(e){}
  }
}
async function muatTotalAamiin(){
  if(!window.__sb || !campaignAktif) return;
  const ids=campaignAktif.donatur.map(d=>d[3]).filter(Boolean);
  if(!ids.length) return;
  const {data,error}=await window.__sb.from("reaksi_doa").select("donation_id").in("donation_id",ids);
  if(error) return;
  window.__totalAamiin={};
  (data||[]).forEach(r=>window.__totalAamiin[r.donation_id]=(window.__totalAamiin[r.donation_id]||0)+1);
  segarkanReaksi();
}
function segarkanReaksi(){
  document.querySelectorAll(".doa-reaksi button").forEach(b=>{
    const aktif=!!localStorage.getItem(kunciReaksi(b.dataset.nama));
    b.classList.toggle("aktif",aktif);
    const totalServer=(window.__totalAamiin||{})[b.dataset.donasi];
    const total=totalServer!==undefined?totalServer:(aktif?1:0);
    b.querySelector(".total-aamiin").textContent=total>0?total:"";
  });
}
let timerDoa=null;
function mulaiGeserDoa(){
  clearInterval(timerDoa);
  const jalur=document.getElementById("jalurDoa");
  if(!jalur || jalur.children.length<2) return;
  let ditahan=false;
  jalur.addEventListener("pointerdown",()=>ditahan=true);
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>jalur.addEventListener(ev,()=>setTimeout(()=>ditahan=false,2500)));
  timerDoa=setInterval(()=>{
    if(ditahan || !document.getElementById("hal-detail").classList.contains("tampil")) return;
    const kartu=jalur.children[0];
    const langkah=kartu.offsetWidth+12;
    if(jalur.scrollLeft+jalur.clientWidth>=jalur.scrollWidth-10) jalur.scrollTo({left:0,behavior:"smooth"});
    else jalur.scrollBy({left:langkah,behavior:"smooth"});
  },3000);
}
function lihatProgramSapa(){
  modeDaftarKhusus={jenis:"sapa"};
  kategoriAktif="Semua"; renderKategori();
  bukaDaftarKhususSesaat=true;
  tampilHalaman("daftar");
  bukaDaftarKhususSesaat=false;
  renderCampaign();
  const judul=document.getElementById("judulJembatan");
  if(judul) judul.textContent="Program SAPA Sesama";
  const judulDonasi=document.getElementById("judulDonasi");
  if(judulDonasi) judulDonasi.textContent="Program SAPA Sesama";
  window.scrollTo({top:0,behavior:"smooth"});
}
function bukaDetailPenerima(){
  const c=campaignAktif; if(!c) return;
  document.getElementById("detailPenerimaNama").textContent=c.namaPenerima||"—";
  document.getElementById("barisDiagnosis").style.display=c.diagnosis?"flex":"none";
  document.getElementById("detailPenerimaDiagnosis").textContent=c.diagnosis||"";
  document.getElementById("barisUsiaPenerima").style.display=c.usiaPenerima?"flex":"none";
  document.getElementById("detailPenerimaUsia").textContent=c.usiaPenerima||"";
  document.getElementById("barisWilayahPenerima").style.display=c.wilayahTampil?"flex":"none";
  document.getElementById("detailPenerimaWilayah").textContent=c.wilayahTampil||"";
  document.getElementById("lembarPenerima").style.display="block";
}
function tutupDetailPenerima(){ document.getElementById("lembarPenerima").style.display="none"; }
async function bukaProfilPenggalang(){
  const c=campaignAktif; if(!c) return;
  document.getElementById("profilPenggalangWilayah").textContent="";
  document.getElementById("profilPenggalangBio").textContent="";
  document.getElementById("profilPenggalangFoto").innerHTML="👤";
  let namaPublik=c.penggalang;
  if(c.namaTampilPenggalang||c.penggalang){
    try{
      const {data:profil}=await klienPublik().from("profil_penggalang").select("nama_tampil,foto_profil,wilayah,bio").eq("nama_tampil",c.namaTampilPenggalang||c.penggalang).maybeSingle();
      if(profil){
        if(profil.nama_tampil) namaPublik=profil.nama_tampil;
        document.getElementById("profilPenggalangFoto").innerHTML="<img src='"+escHTML(urlAman(profil.foto_profil)||FOTO_PROFIL_BAKU)+"' alt='Foto profil penggalang' style='width:100%;height:100%;object-fit:cover'>";
        if(profil.wilayah) document.getElementById("profilPenggalangWilayah").innerHTML="📍 <b>"+escHTML(profil.wilayah)+"</b>";
        if(profil.bio) document.getElementById("profilPenggalangBio").textContent=profil.bio;
      }
    }catch(e){}
  }
  const milik=CAMPAIGNS.filter(x=>x.penggalang===c.penggalang);
  document.getElementById("profilPenggalangNama").textContent=namaPublik;
  const pertama=milik.map(x=>x.dibuatPada).filter(Boolean).sort()[0];
  document.getElementById("profilPenggalangSejak").textContent =
    pertama ? "Mulai aktif "+new Date(pertama).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}) : "";
  document.getElementById("profilPenggalangCampaign").innerHTML =
    milik.map(x=>kartuHTML(x).replace('class="kartu"','class="kartu" style="margin-bottom:12px;cursor:pointer"')).join("")
    || '<p style="color:var(--abu)">Belum ada galang dana.</p>';
  tampilHalaman('penggalang');
}
function cariCampaign(){
  const teks=document.getElementById("kotakCari").value.trim();
  modeDaftarKhusus=null;
  kategoriAktif="Semua"; renderKategori(); renderCampaign(teks);
  const judul=document.getElementById("judulJembatan");
  if(judul) judul.textContent = teks ? 'Hasil pencarian "'+teks+'"' : "Jembatan Kebaikan";
  const judulDonasi=document.getElementById("judulDonasi");
  if(judulDonasi) judulDonasi.textContent = teks ? 'Hasil pencarian "'+teks+'"' : "Donasi";
  bukaDaftarKhususSesaat=true;
  tampilHalaman('daftar');
  bukaDaftarKhususSesaat=false;
  renderCampaign(teks);
  window.scrollTo({top:0,behavior:"smooth"});
}

function pindahTabDetail(tab){
  document.getElementById("isiCerita").style.display=tab==="cerita"?"":"none";
  document.getElementById("dKabar").style.display=tab==="kabar"?"":"none";
  document.getElementById("tabCerita").classList.toggle("aktif",tab==="cerita");
  document.getElementById("tabKabar").classList.toggle("aktif",tab==="kabar");
}
function linkCampaign(c){ return location.origin+"/"+(c.slug||c.id); }
function bukaCampaign(id,lewatKembali){
  const sebelumnya=campaignAktif;
  campaignAktif = CAMPAIGNS.find(c=>c.id===id);
  if(!campaignAktif){ campaignAktif=sebelumnya; return; }
  const c=campaignAktif, persen=persenCampaign(c);
  document.title=c.judul+" | SAPA Sesama";
  if(c.pixelMeta===undefined&&c.tagGoogle===undefined){
    segarkanAngkaCampaign(true).then(()=>{ pasangPixelCampaign(c); lacakEventCampaign(c,"ViewContent",0); });
  }else{
    segarkanAngkaCampaign();
    pasangPixelCampaign(c);
    lacakEventCampaign(c,"ViewContent",0);
  }
  const sampul=document.getElementById("dSampul");
  sampul.style.background=/^linear-gradient\([#0-9a-zA-Z,()%\.\s-]+\)$/.test(c.warna||"")?c.warna:"linear-gradient(120deg,#0a5a84,#0aa6bd)";
  if(urlAman(c.foto)){ sampul.innerHTML=`<img src="${escHTML(urlAman(c.foto))}" alt="Sampul galang dana" decoding="async" onerror="this.outerHTML='<span style=\'padding:20px\'>SAPA Sesama</span>'" style="width:100%;height:100%;object-fit:cover;display:block">`; }
  else { sampul.innerHTML=`<span style="padding:20px">${escHTML(c.kategori||"SAPA Sesama")}</span>`; }
  const galeriUnik=[...new Set((c.galeri||[]).filter(g=>urlAman(g)&&urlAman(g)!==urlAman(c.foto)))];
  const adaIlustrasi=galeriUnik.some(g=>String(g).includes("/sampul-ilustrasi/"));
  document.getElementById("dGaleri").innerHTML=galeriUnik.length?
    '<h2 style="color:var(--biru-gelap);margin:0 0 4px">'+(adaIlustrasi?"Ilustrasi Program":"Dokumentasi")+'</h2>'
    +galeriUnik.map(g=>{
      const ilustrasi=String(g).includes("/sampul-ilustrasi/");
      return `<img src="${escHTML(urlAman(g))}" alt="${ilustrasi?"Ilustrasi program":"Dokumentasi galang dana"}" loading="lazy" decoding="async" onerror="this.remove()" style="width:100%;border-radius:12px;margin-top:10px;display:block">`
        +(ilustrasi?'<p style="color:var(--abu);font-size:13px;margin:6px 0 0">Ilustrasi program SAPA Sesama, bukan foto dokumentasi penerima.</p>':"");
    }).join(""):"";
  const kabar=(typeof LAPORAN!=="undefined"?LAPORAN:[]).filter(l=>Number(l.campaign)===Number(c.id));
  document.getElementById("jumlahKabar").textContent=kabar.length?"("+kabar.length+")":""; pindahTabDetail("cerita"); document.getElementById("dKabar").innerHTML='<h2 style="color:var(--biru-gelap);margin:0 0 4px">Kabar Terbaru</h2>'
    +(kabar.length?'<div style="max-height:900px;overflow-y:auto;padding-right:4px">'+kabar.map(l=>l.kategori==="Laporan Penyaluran"
      ?`<div style="background:#eaf7f0;border:1px solid #bfe6d2;border-radius:14px;padding:14px 16px;margin:12px 0">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b style="font-size:15px;color:#146c43">${escHTML(l.judul)}</b><span style="background:#1faa6b;color:#fff;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;white-space:nowrap">SAPA Sesama</span></div>
        <div style="color:var(--abu);font-size:12.5px;margin-top:2px">${escHTML(l.tanggal||"")} · Pemberitahuan penyaluran dana</div>
        ${l.ringkas?`<div style="color:#23483a;font-size:14px;margin:8px 0 0;line-height:1.6;white-space:pre-line">${typeof renderCerita==="function"?renderCerita(l.ringkas):escHTML(l.ringkas)}</div>`:""}
        ${l.foto?String(l.foto).split("\n").filter(Boolean).map(f=>urlAman(f)?`<img src="${escHTML(urlAman(f))}" alt="Dokumentasi penyaluran" loading="lazy" style="width:100%;border-radius:12px;margin-top:10px;display:block">`:"").join(""):""}
      </div>`
      :`<div style="border-top:1px solid #e6f0f4;padding:12px 0">
        <div style="color:var(--abu);font-size:12.5px">${escHTML(l.tanggal||"")}${l.kategori?" · "+escHTML(l.kategori):""}</div>
        <b style="font-size:15px">${escHTML(l.judul)}</b>
        ${l.ringkas?`<div style="color:#3c4f5e;font-size:14px;margin:6px 0 0;line-height:1.6;white-space:pre-line">${typeof renderCerita==="function"?renderCerita(l.ringkas):escHTML(l.ringkas)}</div>`:""}
        ${l.foto?String(l.foto).split("\n").filter(Boolean).map(f=>urlAman(f)?`<img src="${escHTML(urlAman(f))}" alt="Dokumentasi penyaluran" loading="lazy" style="width:100%;border-radius:12px;margin-top:10px;display:block">`:"").join(""):""}
      </div>`).join("")+"</div>"
      :'<p style="color:var(--abu);font-size:14px;margin:6px 0 0">Belum ada kabar terbaru. Setiap pencairan dan perkembangan galang dana akan dilaporkan di sini secara terbuka.</p>');
  document.getElementById("dKategori").textContent=c.kategori;
  document.getElementById("dJudul").textContent=c.judul;
  document.getElementById("infoPenggalang").textContent=c.namaTampilPenggalang||c.penggalang;
  const fotoPenggalangEl=document.getElementById("infoPenggalangFoto");
  if(fotoPenggalangEl) fotoPenggalangEl.innerHTML="<img src='"+escHTML(urlAman(c.fotoPenggalang)||FOTO_PROFIL_BAKU)+"' alt='Foto profil penggalang' style='width:100%;height:100%;object-fit:cover'>";
  if(c.namaTampilPenggalang||c.penggalang){
    klienPublik().from("profil_penggalang").select("nama_tampil,foto_profil").eq("nama_tampil",c.namaTampilPenggalang||c.penggalang).maybeSingle().then(({data:profil})=>{
      if(!campaignAktif||campaignAktif.id!==c.id||!profil) return;
      if(profil.nama_tampil) document.getElementById("infoPenggalang").textContent=profil.nama_tampil;
      if(fotoPenggalangEl) fotoPenggalangEl.innerHTML="<img src='"+escHTML(urlAman(profil.foto_profil)||FOTO_PROFIL_BAKU)+"' alt='Foto profil penggalang' style='width:100%;height:100%;object-fit:cover'>";
    }).catch(()=>{});
  }
  document.getElementById("centangPenggalang").style.display =
    (c.tingkatVerifikasi==="terverifikasi"||c.tingkatVerifikasi==="optimasi") ? "inline-flex" : "none";
  document.getElementById("labelTerverifikasiInfo").textContent =
    c.tingkatVerifikasi==="optimasi" ? "✓ Terverifikasi & Dioptimasi" :
    c.tingkatVerifikasi==="terverifikasi" ? "✓ Terverifikasi" : "";
  const barisPenerima=document.getElementById("barisPenerimaManfaat");
  if (c.namaPenerima && c.penggalang!=="SAPA Sesama" && c.jenisCampaign!=="program") { barisPenerima.style.display="flex"; document.getElementById("infoPenerima").textContent=c.namaPenerima; }
  else barisPenerima.style.display="none";
  document.getElementById("dBar").style.width=persen+"%";
  document.getElementById("dTerkumpul").textContent=rp(c.terkumpul);
  document.getElementById("dPersen").textContent=persen+"%";
  document.getElementById("dTarget").textContent=rp(c.target);
  document.getElementById("dSisa").textContent=labelSisaHari(c);
  const td=document.getElementById("tombolDonasiUtama");
  if(c.statusCampaign==="selesai"){ td.textContent="Galang Dana Berakhir"; td.disabled=true; td.style.opacity=".55"; td.style.cursor="not-allowed"; }
  else { td.textContent="Donasi Sekarang"; td.disabled=false; td.style.opacity=""; td.style.cursor=""; }
  let ceritaTampil=String(c.cerita||"");
  if(urlAman(c.foto)){
    const fotoEsc=urlAman(c.foto).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    ceritaTampil=ceritaTampil
      .replace(new RegExp("\\[\\[foto:"+fotoEsc+"\\]\\]","g"),"")
      .replace(new RegExp("!\\[[^\\]]*\\]\\("+fotoEsc+"\\)","g"),"")
      .replace(new RegExp("<img[^>]*\\ssrc=[\"']"+fotoEsc+"[\"'][^>]*>","gi"),"");
  }
  document.getElementById("dCerita").innerHTML=renderCerita(ceritaTampil);
  const dsc=document.getElementById("dDisclaimer");
  if(c.penggalang!=="SAPA Sesama"){ dsc.innerHTML='<div style="background:#f2f7fa;border:1px solid #dbe7ee;border-radius:12px;padding:12px 14px;font-size:13px;color:#3c4f5e">'+(c.tingkatVerifikasi==="optimasi"?
    '<b>Terverifikasi &amp; Dioptimasi SAPA Sesama.</b> Galang Dana ini telah terverifikasi oleh SAPA Sesama dan sedang dalam tahap optimasi penggalangan. Penyaluran dana dipantau dan dilaporkan secara terbuka oleh SAPA Sesama.':
    c.tingkatVerifikasi==="terverifikasi"?
    '<b>Terverifikasi SAPA Sesama.</b> Galang Dana ini telah terverifikasi oleh SAPA Sesama. Penyaluran dana dipantau dan dilaporkan secara terbuka oleh SAPA Sesama.':
    '<b>Disclaimer.</b> Galang Dana ini diajukan dan dikelola oleh penggalang dana yang bersangkutan. Isi cerita dan penggunaan dana sepenuhnya menjadi tanggung jawab penggalang dana. SAPA Sesama menyediakan platform dan memfasilitasi penyaluran, serta memantau laporan penyalurannya.')+'</div>'; }
  else dsc.innerHTML="";
  document.getElementById("dDonatur").innerHTML=(c.donatur&&c.donatur.length)?
    '<div class="doa-jalur" id="jalurDoa">'+c.donatur.map(d=>`
    <div class="kartu-doa"><div class="doa-atas"><div class="avatar">${escHTML(String(d[0]||"S").trim().charAt(0).toUpperCase()||"S")}</div>
    <div><b>${escHTML(d[0]||"Sahabat SAPA")}</b><br><span style="color:var(--abu);font-size:13px">berdonasi ${rp(d[1])}</span></div></div>
    ${d[2]?`<p>&ldquo;${escHTML(d[2])}&rdquo;</p>`:""}
    </div>`).join("")+'</div>'
    :'<p class="teks-doa-kosong">Belum ada doa tercatat. Jadilah orang baik pertama yang membantu dan mendoakan galang dana ini.</p>';
  mulaiGeserDoa(); segarkanReaksiCampaign(); mulaiGulirTeksDoa();
  document.getElementById("dStatusDonasi").textContent="";
  tampilHalaman("detail",!!lewatKembali);
  /* Overlay muat tidak boleh menutup hook pada sampul sesudah detail
     terender; gambar sampul boleh selesai dimuat di latar. */
  document.documentElement.classList.remove("muat-campaign");
}

document.querySelectorAll("#dPilihanNominal button").forEach(b=>{
  b.addEventListener("click",()=>{
    document.querySelectorAll("#dPilihanNominal button").forEach(x=>x.classList.remove("aktif"));
    b.classList.add("aktif");
    document.getElementById("dNominal").value=b.dataset.n;
  });
});

function namaTampilDonasi(){
  const sembunyi=document.getElementById("dSembunyi");
  if(sembunyi&&sembunyi.checked){
    const samaran=(document.getElementById("dNamaSamaran")||{}).value||"Sahabat SAPA";
    return String(samaran).trim().slice(0,60)||"Sahabat SAPA";
  }
  return ((document.getElementById("dNama")||{}).value||"").trim().slice(0,60)||"Hamba Allah";
}
async function salinRekeningManual(){
  const status=document.getElementById("dStatusDonasi");
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText) await navigator.clipboard.writeText(REKENING_MANUAL.nomor);
    else{
      const ta=document.createElement("textarea"); ta.value=REKENING_MANUAL.nomor;
      ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove();
    }
    keteranganHasil(status,"berhasil","Nomor rekening BRI "+REKENING_MANUAL.nomor+" berhasil disalin. Silakan transfer, lalu konfirmasi lewat WhatsApp Admin SAPA beserta bukti transfernya.");
  }catch(e){
    keteranganHasil(status,"gagal","Nomor rekening belum berhasil disalin. Catat manual: BRI "+REKENING_MANUAL.nomor+" a.n. "+REKENING_MANUAL.nama+".");
  }
}
function konfirmasiDonasiManualWA(){
  const status=document.getElementById("dStatusDonasi");
  if(!campaignAktif){ keteranganHasil(status,"perbaiki","Pilih galang dana terlebih dahulu, lalu konfirmasi donasi manualnya."); return; }
  const nominal=Math.floor(Number(document.getElementById("dNominal").value||0));
  const nama=namaTampilDonasi();
  const pesan=(document.getElementById("dPesan")||{}).value||"";
  const baris=[
    "Assalamualaikum Admin SAPA, saya "+nama+" ingin konfirmasi donasi manual (transfer BRI) untuk galang dana \""+campaignAktif.judul+"\" (https://sapasesama.github.io/"+(campaignAktif.slug||campaignAktif.id)+").",
    "Nominal: "+(nominal>=1000?rp(nominal):"(saya isi di bukti transfer)"),
    "Rekening tujuan: BRI "+REKENING_MANUAL.nomor+" a.n. "+REKENING_MANUAL.nama,
    pesan.trim()?("Doa/pesan: "+pesan.trim()):"",
    "Bukti transfer saya lampirkan di chat ini. Mohon dicatat sebagai donasi manual. Terima kasih."
  ].filter(Boolean).join("\n");
  keteranganHasil(status,"berhasil","Terima kasih, "+nama+". Anda diarahkan ke WhatsApp Admin SAPA untuk konfirmasi donasi manual galang dana \""+campaignAktif.judul+"\". Lampirkan bukti transfernya di chat WhatsApp.");
  window.open("https://wa.me/"+NOMOR_WA_YAYASAN+"?text="+encodeURIComponent(baris),"_blank","noopener");
}
async function ajukanDonasiManualPublik(){
  const status=document.getElementById("dmPublikStatus");
  const tombol=document.getElementById("btnAjukanDonasiManual");
  if(!campaignAktif){ keteranganHasil(status,"perbaiki","Pilih galang dana terlebih dahulu, lalu kirim konfirmasi donasi manualnya."); return; }
  if(campaignAktif.statusCampaign==="selesai"){ keteranganHasil(status,"perbaiki","Galang dana ini sudah berakhir dan tidak menerima donasi lagi."); return; }
  const nominal=Math.floor(Number(document.getElementById("dNominal").value||0));
  const nama=namaTampilDonasi();
  const email=(document.getElementById("dmPublikEmail").value||"").trim();
  const wa=(document.getElementById("dmPublikWA").value||"").trim();
  const tanggal=document.getElementById("dmPublikTanggal").value;
  const berkas=document.getElementById("dmPublikBukti").files[0];
  const kurang=[];
  if(!(nominal>=1000)) kurang.push("nominal donasi minimal Rp1.000");
  if(!tanggal) kurang.push("tanggal transfer");
  if(tanggal&&tanggal>new Date().toISOString().slice(0,10)) kurang.push("tanggal transfer tidak boleh melebihi hari ini");
  if(!berkas) kurang.push("bukti transfer");
  if(kurang.length){ keteranganHasil(status,"perbaiki","Belum lengkap: "+kurang.join(", ")+". Lengkapi dulu, lalu kirim lagi."); return; }
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ keteranganHasil(status,"perbaiki","Email belum benar. Perbaiki atau kosongkan emailnya."); return; }
  if(berkas.size>5*1024*1024){ keteranganHasil(status,"perbaiki","Bukti transfer lebih dari 5 MB. Kecilkan dulu berkasnya, lalu kirim lagi."); return; }
  if(!/^(image\/|application\/pdf$)/.test(berkas.type||"")&&!/\.(jpe?g|png|webp|gif|pdf)$/i.test(berkas.name)){ keteranganHasil(status,"perbaiki","Bukti transfer harus foto atau PDF."); return; }
  tombol.disabled=true; tombol.textContent="Mengirim konfirmasi…";
  try{
    const namaBerkas="donasi-manual-publik/bukti-"+Date.now()+"-"+Math.random().toString(36).slice(2,10)+"-"+berkas.name.replace(/[^a-zA-Z0-9.]+/g,"-");
    const {error:salahUnggah}=await klienPublik().storage.from("berkas-pribadi").upload(namaBerkas,berkas,{upsert:false});
    if(salahUnggah) throw new Error("unggah");
    const {error}=await klienPublik().rpc("donasi_manual_ajukan",{
      p_campaign_id:campaignAktif.id,p_nama_tampil:nama,p_email:email||null,
      p_whatsapp:wa||null,p_jumlah:nominal,p_tanggal:tanggal,
      p_metode:"Transfer Bank",p_bukti:"pribadi:"+namaBerkas,
      p_pesan:((document.getElementById("dPesan")||{}).value||"").trim()||null});
    if(error) throw new Error(/PGRST202|42883|donasi_manual_ajukan/.test((error.code||"")+" "+(error.message||""))?"belum-aktif":"rpc");
    keteranganHasil(status,"berhasil","Terima kasih, "+nama+". Konfirmasi donasi manual "+rp(nominal)+" untuk galang dana \""+campaignAktif.judul+"\" sudah diterima dan menunggu pemeriksaan Admin SAPA. Donasi tampil dan menambah terkumpul sesudah disetujui.");
    document.getElementById("dmPublikBukti").value="";
  }catch(e){
    keteranganHasil(status,"gagal",e.message==="belum-aktif"
      ?"Konfirmasi donasi manual belum aktif di server. Donasi belum terkirim; silakan konfirmasi lewat WhatsApp Admin SAPA beserta bukti transfernya."
      :"Konfirmasi belum berhasil terkirim. Periksa sambungan internetmu lalu coba lagi, atau konfirmasi lewat WhatsApp Admin SAPA.");
  }finally{ tombol.disabled=false; tombol.textContent="Kirim Konfirmasi Donasi Manual"; }
}
function kirimDonasi(){
  const nominal=Math.floor(Number(document.getElementById("dNominal").value||0));
  const nama=namaTampilDonasi();
  const status=document.getElementById("dStatusDonasi");
  if(!campaignAktif){ status.textContent="Pilih galang dana terlebih dahulu."; return; }
  if(campaignAktif.statusCampaign==="selesai"){ status.textContent="Galang dana ini sudah berakhir dan tidak menerima donasi lagi."; return; }
  if(!Number.isFinite(nominal)||nominal<1000){ keteranganHasil(status,"perbaiki","Belum bisa dilanjutkan: nominal donasi minimal Rp1.000."); return; }
  if(TAUTAN_MIDTRANS){
    status.innerHTML="Terima kasih, "+escHTML(nama)+". Anda akan diarahkan ke halaman pembayaran Midtrans untuk galang dana &ldquo;"+escHTML(campaignAktif.judul)+"&rdquo; sebesar <b>"+rp(nominal)+"</b>.";
    window.open(TAUTAN_MIDTRANS,"_blank","noopener");
  } else if(NOMOR_WA_YAYASAN){
    const teks=encodeURIComponent("Assalamualaikum, saya "+nama+" ingin berdonasi "+rp(nominal)+" untuk galang dana \""+campaignAktif.judul+"\" di SAPA Sesama. Mohon info cara pembayarannya. Terima kasih.");
    status.textContent="Anda akan diarahkan ke WhatsApp pengurus untuk menyelesaikan donasi.";
    window.open("https://wa.me/"+NOMOR_WA_YAYASAN+"?text="+teks,"_blank","noopener");
  } else {
    status.innerHTML="Terima kasih atas niat baik Anda. <b>Tautan pembayaran sedang disiapkan pengurus.</b> Untuk berdonasi saat ini, silakan hubungi pengurus Yayasan SAPA melalui kontak di bagian bawah halaman.";
  }
}
/* Pembungkus donasi Snap (tahap2.js mengganti kirimDonasi sesudah file ini
   dimuat): kunci tombol anti dobel, validasi, sembunyikan nama, onClose,
   event Pixel/Tag per campaign, dan Donasi Rutin hanya lunas sesudah bayar. */
let donasiBerjalan=false, snapDonasiTerbuka=false, timerKunciDonasi=null;
function kunciTombolDonasi(terkunci){
  const tombol=document.querySelector("[onclick='kirimDonasi()']");
  if(!tombol) return;
  if(terkunci){
    if(!tombol.dataset.teksAsli) tombol.dataset.teksAsli=tombol.textContent;
    tombol.disabled=true; tombol.style.opacity=".6"; tombol.textContent="Memproses pembayaran…";
  }else{
    tombol.disabled=false; tombol.style.opacity="";
    if(tombol.dataset.teksAsli) tombol.textContent=tombol.dataset.teksAsli;
  }
}
function lepasKunciDonasi(pesanStatus){
  donasiBerjalan=false; snapDonasiTerbuka=false;
  clearTimeout(timerKunciDonasi);
  kunciTombolDonasi(false);
  if(pesanStatus){
    const status=document.getElementById("dStatusDonasi");
    if(status) keteranganHasil(status,"perbaiki",pesanStatus);
  }
}
async function tandaiRutinSesudahBayar(campaignId){
  try{
    const rutin=JSON.parse(sessionStorage.getItem("donasiRutinMenunggu")||"null");
    if(!rutin||!rutin.id) return;
    if(rutin.campaignId&&rutin.campaignId!==campaignId) return;
    sessionStorage.removeItem("donasiRutinMenunggu");
    localStorage.setItem("donasiRutinLunasTertunda",JSON.stringify(rutin));
    await tandaiSedekahRutin(rutin.id);
    localStorage.removeItem("donasiRutinLunasTertunda");
  }catch(e){}
}
async function prosesRutinLunasTertunda(){
  try{
    const rutin=JSON.parse(localStorage.getItem("donasiRutinLunasTertunda")||"null");
    if(!rutin||!rutin.id) return;
    const {data}=await klienPublik().auth.getSession();
    if(!data.session) return;
    await tandaiSedekahRutin(rutin.id);
    localStorage.removeItem("donasiRutinLunasTertunda");
  }catch(e){}
}
function bungkusSnapDonasi(){
  if(!window.snap||typeof window.snap.pay!=="function"||window.snap.__sapaDibungkus) return;
  const payAsli=window.snap.pay.bind(window.snap);
  window.snap.pay=function(token,callback){
    snapDonasiTerbuka=true;
    const cb=Object.assign({},callback||{});
    const campaignSaatBayar=campaignAktif;
    const nominalSaatBayar=Math.floor(Number((document.getElementById("dNominal")||{}).value||0));
    const suksesAsli=cb.onSuccess, pendingAsli=cb.onPending, errorAsli=cb.onError, tutupAsli=cb.onClose;
    cb.onSuccess=function(hasil){
      lacakEventCampaign(campaignSaatBayar,"Purchase",nominalSaatBayar);
      lacakEventCampaign(campaignSaatBayar,"Donate",nominalSaatBayar);
      tandaiRutinSesudahBayar(campaignSaatBayar?campaignSaatBayar.id:0);
      lepasKunciDonasi();
      if(suksesAsli) suksesAsli(hasil);
    };
    cb.onPending=function(hasil){
      lepasKunciDonasi("Pembayaran menunggu penyelesaian. Selesaikan sesuai petunjuk Midtrans; donasi tercatat sesudah pembayaran berhasil.");
      if(pendingAsli) pendingAsli(hasil);
    };
    cb.onError=function(hasil){
      lepasKunciDonasi("Pembayaran gagal. Periksa metode pembayaranmu lalu coba lagi.");
      if(errorAsli) errorAsli(hasil);
    };
    cb.onClose=function(){
      lepasKunciDonasi("Pembayaran belum selesai karena jendela pembayaran ditutup. Tekan Lanjutkan Pembayaran lagi bila ingin melanjutkan.");
      if(tutupAsli) tutupAsli();
    };
    clearTimeout(timerKunciDonasi);
    timerKunciDonasi=setTimeout(()=>lepasKunciDonasi(),10*60*1000);
    return payAsli(token,cb);
  };
  window.snap.__sapaDibungkus=true;
}
let kirimDonasiTerbungkus=null;
function bungkusKirimDonasi(){
  bungkusSnapDonasi();
  if(typeof window.kirimDonasi!=="function"||window.kirimDonasi===kirimDonasiTerbungkus) return;
  const asli=window.kirimDonasi;
  const terbungkus=async function(){
    if(donasiBerjalan) return;
    const status=document.getElementById("dStatusDonasi");
    const nominal=Math.floor(Number((document.getElementById("dNominal")||{}).value||0));
    if(!campaignAktif){ if(status) keteranganHasil(status,"perbaiki","Pilih galang dana terlebih dahulu."); return; }
    if(campaignAktif.statusCampaign==="selesai"){ if(status) keteranganHasil(status,"perbaiki","Galang dana ini sudah berakhir dan tidak menerima donasi lagi."); return; }
    if(!Number.isFinite(nominal)||nominal<1000){ if(status) keteranganHasil(status,"perbaiki","Belum bisa dilanjutkan: nominal donasi minimal Rp1.000."); return; }
    const pesanDonasi=document.getElementById("dPesan");
    if(pesanDonasi&&pesanDonasi.value.length>500){ if(status) keteranganHasil(status,"perbaiki","Belum bisa dilanjutkan: doa/pesan maksimal 500 karakter."); return; }
    /* Sembunyikan nama: nama asli tidak dikirim sebagai nama tampil. */
    const kolomNama=document.getElementById("dNama");
    const namaAsli=kolomNama?kolomNama.value:"";
    const sembunyi=document.getElementById("dSembunyi");
    if(kolomNama) kolomNama.value=namaTampilDonasi();
    donasiBerjalan=true; snapDonasiTerbuka=false;
    kunciTombolDonasi(true);
    lacakEventCampaign(campaignAktif,"InitiateCheckout",nominal);
    try{
      await asli.apply(this,arguments);
    }catch(e){
      lepasKunciDonasi("Donasi belum bisa diproses. Periksa sambungan internetmu lalu coba lagi.");
      return;
    }finally{
      if(kolomNama&&sembunyi&&sembunyi.checked) kolomNama.value=namaAsli;
    }
    if(!snapDonasiTerbuka) lepasKunciDonasi();
  };
  window.kirimDonasi=terbungkus;
  kirimDonasiTerbungkus=terbungkus;
}
window.addEventListener("load",()=>{ bungkusKirimDonasi(); prosesRutinLunasTertunda(); segarkanAngkaCampaign(true);
setInterval(()=>segarkanAngkaCampaign(),15000); });
setInterval(bungkusKirimDonasi,700);

function renderProgram(){
  const gridProgram=document.getElementById("gridProgram"); if(!gridProgram) return;
  gridProgram.innerHTML = PROGRAM.map(p=>`
    <div class="kotak"><h4>${escHTML(p[0])}</h4><p>${escHTML(p[1])}</p></div>`).join("");
}

/* ===== PWA: daftarkan service worker & tombol pasang aplikasi ===== */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try{
      const adaPengendaliAwal=!!navigator.serviceWorker.controller;
      const pendaftaran=await navigator.serviceWorker.register("/sw.js");
      pendaftaran.update();
      let sudahMuatUlang=false;
      navigator.serviceWorker.addEventListener("controllerchange",()=>{
        if(!adaPengendaliAwal||sudahMuatUlang) return;
        sudahMuatUlang=true;
        location.reload();
      });
    }catch(e){}
  });
}
let acaraPasang = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  acaraPasang = e;
  const tp=document.getElementById("tombolPasang"); if(tp) tp.classList.remove("sembunyi");
});
window.addEventListener("appinstalled", () => {
  const tp=document.getElementById("tombolPasang"); if(tp) tp.classList.add("sembunyi");
  const p = document.getElementById("petunjukPasang");
  p.textContent = "Aplikasi SAPA Sesama berhasil dipasang. Cek ikonnya di layar utama HP Anda.";
  p.classList.remove("sembunyi");
});
function pasangAplikasi() {
  if (acaraPasang) {
    acaraPasang.prompt();
    acaraPasang.userChoice.then(() => { acaraPasang = null; });
  } else {
    const p = document.getElementById("petunjukPasang");
    p.textContent = "Cara memasang: buka menu browser (titik tiga / bagikan), lalu pilih \u201CTambahkan ke Layar Utama\u201D / \u201CInstall App\u201D.";
    p.classList.remove("sembunyi");
  }
}

/* ===== Karosel kartu (Program Prioritas & Program Unggulan) ===== */
function buatKarosel(jalurId, titikId, daftar){
  const jalur=document.getElementById(jalurId);
  const titik=document.getElementById(titikId);
  const kartu=daftar.map(c=>kartuHTML(c).replace('class="kartu"','class="kartu kartu-darurat"')).join("");
  jalur.innerHTML=kartu+kartu; /* duplikat untuk putaran karosel mulus */
  titik.innerHTML=daftar.map((_,i)=>`<button class="${i===0?'aktif':''}" aria-label="Slide ${i+1}"></button>`).join("");
  const K={idx:0, n:daftar.length, timer:null};
  const langkah=()=>{ const k=jalur.querySelector(".kartu-darurat"); return k? k.offsetWidth+16 : 0; };
  const terapkan=(anim=true)=>{
    jalur.style.transition=anim? "transform .6s ease" : "none";
    jalur.style.transform=`translateX(-${K.idx*langkah()}px)`;
    titik.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("aktif",i===((K.idx%K.n)+K.n)%K.n));
  };
  K.geser=(arah)=>{
    if(K.n<2) return;
    K.idx+=arah;
    if(K.idx>=K.n){ terapkan(true); setTimeout(()=>{ K.idx=0; terapkan(false); },650); }
    else if(K.idx<0){ K.idx=K.n-1; terapkan(true); }
    else terapkan(true);
  };
  K.ke=(i)=>{ K.idx=i; terapkan(true); };
  titik.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>K.ke(i));
  if(K.n>1){
    if(jalur._karTimer) clearInterval(jalur._karTimer); /* render ulang: matikan timer lama */
    const mulai=()=>{ clearInterval(K.timer); K.timer=setInterval(()=>K.geser(1),3000); jalur._karTimer=K.timer; };
    const berhenti=()=>clearInterval(K.timer);
    mulai();
    const bk=jalur.parentElement;
    bk.onmouseenter=berhenti;
    bk.onmouseleave=mulai;
    let x0=null, digeser=false;
    bk.onpointerdown=e=>{ x0=e.clientX; digeser=false; berhenti(); };
    const lepas=e=>{
      if(x0!==null && e.clientX!==undefined){
        const dx=e.clientX-x0;
        if(Math.abs(dx)>=40){ digeser=true; K.geser(dx<0?1:-1); }
      }
      x0=null; mulai();
    };
    bk.onpointerup=lepas;
    bk.onpointercancel=()=>{ x0=null; mulai(); };
    bk.onclick=e=>{ if(digeser){ e.stopPropagation(); e.preventDefault(); digeser=false; } };
  }
  window.addEventListener("resize",()=>terapkan(false));
  terapkan(false);
  return K;
}
let karoselD=null, karoselU=null, karoselP=null, karoselS=null;
function geserSlideD(arah){ if(karoselD) karoselD.geser(arah); }
function geserSlideU(arah){ if(karoselU) karoselU.geser(arah); }
function geserSlideP(arah){ if(karoselP) karoselP.geser(arah); }
function geserSlideS(arah){ if(karoselS) karoselS.geser(arah); }
function daftarBagianBeranda(kunci,otomatis){
  const atur=(window.berandaAtur||{})[kunci]||{};
  if(atur.mode==="nonaktif") return [];
  const manual=Array.isArray(atur.manual)?atur.manual:[];
  if(atur.mode==="manual"&&manual.length){
    const dipilih=manual.map(k=>CAMPAIGNS.find(c=>c.slug===k||String(c.id)===String(k))).filter(Boolean);
    if(dipilih.length) return dipilih;
  }
  return otomatis;
}
function urutkanBagianBeranda(){
  const urutan=(window.berandaAtur||{}).urutan;
  if(!Array.isArray(urutan)||!urutan.length) return;
  const peta={prioritas:"seksi-darurat",sapa:"seksi-program-sapa",unggulan:"seksi-unggulan",panjang:"seksi-panjang"};
  const seksi=urutan.map(k=>document.getElementById(peta[k])).filter(Boolean);
  if(seksi.length<2) return;
  const induk=seksi[0].parentElement;
  const sesudah=seksi[seksi.length-1].nextSibling;
  seksi.forEach(el=>induk.insertBefore(el,sesudah));
}
function renderSlider(){
  if(!window.__campaignPublikDimuat&&!window.__campaignPublikGagal){
    ["seksi-darurat","seksi-program-sapa","seksi-unggulan","seksi-panjang"].forEach(id=>{
      const el=document.getElementById(id); if(el) el.classList.add("sembunyi");
    });
    return;
  }
  urutkanBagianBeranda();
  const darurat=daftarBagianBeranda("prioritas",CAMPAIGNS.filter(c=>c.darurat));
  const seksiD=document.getElementById("seksi-darurat");
  if(!darurat.length){ seksiD.classList.add("sembunyi"); }
  else { seksiD.classList.remove("sembunyi"); karoselD=buatKarosel("daruratJalur","sliderTitik",darurat); }
  const gridM=document.getElementById("gridMendesak");
  if(gridM) gridM.innerHTML=darurat.map(kartuHTML).join("")||'<p style="color:var(--abu)">Belum ada program mendesak saat ini.</p>';
  const programSapa=daftarBagianBeranda("sapa",CAMPAIGNS.filter(c=>c.penggalang==="SAPA Sesama"));
  const seksiS=document.getElementById("seksi-program-sapa");
  if(!programSapa.length){ seksiS.classList.add("sembunyi"); }
  else { seksiS.classList.remove("sembunyi"); karoselS=buatKarosel("programSapaJalur","programSapaTitik",programSapa); }
  const batasUnggulan=Number(window.batasUnggulan||0);
  const unggulan=daftarBagianBeranda("unggulan",[...CAMPAIGNS].filter(c=>c.terkumpul>=batasUnggulan && c.terkumpul>0 && c.sisaHari>0).sort((a,b)=>b.terkumpul-a.terkumpul).slice(0,6));
  const seksiU=document.getElementById("seksi-unggulan");
  if(!unggulan.length){
    if(((window.berandaAtur||{}).unggulan||{}).mode==="nonaktif"){ seksiU.classList.add("sembunyi"); }
    else seksiU.classList.remove("sembunyi");
    const jU=document.getElementById("unggulanJalur");
    if(jU._karTimer) clearInterval(jU._karTimer);
    jU.style.transition="none"; jU.style.transform="none";
    jU.innerHTML='<div onclick="tampilHalaman(\'mendesak\')" style="cursor:pointer;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(0,60,100,.14);position:relative"><img id="gambarUnggulanSegera" src="https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/program-unggulan-segera-1.jpg" alt="Program Unggulan Segera Hadir. Mohon doa dan dukungan terbaiknya, semoga segera ada program unggulan yang tampil di sini. Aamiin." style="width:100%;height:auto;display:block;transition:opacity .6s"></div>';
    if(jU._gambarTimer) clearInterval(jU._gambarTimer);
    let giliran=0;
    jU._gambarTimer=setInterval(()=>{
      const g=document.getElementById("gambarUnggulanSegera");
      if(!g){ clearInterval(jU._gambarTimer); return; }
      const daftar=window.gambarUnggulanSegera||["https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/program-unggulan-segera-1.jpg","https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/program-unggulan-segera-2.jpg","https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/program-unggulan-segera-3.jpg"];
      giliran=(giliran+1)%daftar.length;
      g.style.opacity="0";
      setTimeout(()=>{ g.src=daftar[giliran]; g.style.opacity="1"; },350);
    },4000);
    document.getElementById("unggulanTitik").innerHTML="";
  }
  else { seksiU.classList.remove("sembunyi"); karoselU=buatKarosel("unggulanJalur","unggulanTitik",unggulan); }
  const gridU=document.getElementById("gridUnggulan");
  if(gridU) gridU.innerHTML=unggulan.map(kartuHTML).join("")||'<p style="color:var(--abu)">Belum ada program unggulan saat ini.</p>';
  const panjang=daftarBagianBeranda("panjang",[...CAMPAIGNS].filter(c=>c.tanpaBatas||c.sisaHari>120).sort((a,b)=>(b.tanpaBatas?1e9:b.sisaHari)-(a.tanpaBatas?1e9:a.sisaHari)).slice(0,6));
  const seksiP=document.getElementById("seksi-panjang");
  if(!panjang.length){ seksiP.classList.add("sembunyi"); }
  else { seksiP.classList.remove("sembunyi"); karoselP=buatKarosel("panjangJalur","panjangTitik",panjang); }
  const gridP=document.getElementById("gridPanjang");
  if(gridP) gridP.innerHTML=panjang.map(kartuHTML).join("")||'<p style="color:var(--abu)">Belum ada program jangka panjang saat ini.</p>';
}

/* ===== Banner utama otomatis ===== */
const bannerSlides=document.querySelectorAll(".banner-slide");
const bannerTitik=document.getElementById("bannerTitik");
if(bannerSlides.length>1){
  bannerTitik.classList.remove("sembunyi");
  bannerSlides.forEach((_,i)=>{
    const b=document.createElement("button");
    if(i===0)b.classList.add("aktif");
    b.setAttribute("aria-label","Banner "+(i+1));
    b.onclick=e=>{ e.stopPropagation(); keBanner(i); };
    bannerTitik.appendChild(b);
  });
  let bi=0;
  window.keBanner=i=>{
    bannerSlides[bi].classList.remove("aktif");
    bannerTitik.children[bi].classList.remove("aktif");
    bi=i;
    bannerSlides[bi].classList.add("aktif");
    bannerTitik.children[bi].classList.add("aktif");
  };
  setInterval(()=>keBanner((bi+1)%bannerSlides.length),2000);
}
function menuKategori(k){
  k=normalKategori(k);
  tampilHalaman('daftar');
  pilihKategori(k,true);
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ===== Laporan penyaluran & kegiatan ===== */
/* Sengaja kosong: laporan hanya tampil dari database, bukan contoh lama. */
const LAPORAN=[];
function renderLaporan(){
  const daftar=LAPORAN;
  const isi=daftar.map(l=>{
    const fotoLaporan=String(l.foto||"").replace("https://jejaksiranting.github.io/sapa-sesama/","")
      || (CAMPAIGNS.find(c=>Number(c.id)===Number(l.campaign))||{}).foto || "/assets/logo.png";
    return `
   <article class="laporan-kartu" onclick="bukaCampaign(${Number(l.campaign)||0})">
     <div class="lap-foto" style="background-image:url('${escHTML(urlAman(fotoLaporan)||"assets/logo.png")}')"><span class="lap-tgl">${escHTML(l.tanggal)}</span></div>
     <div class="lap-isi">
       <span class="lap-kat">${escHTML(l.kategori)}</span>
       <h3>${escHTML(l.judul)}</h3>
       <p>${escHTML(l.ringkas)}</p>
       <span class="lap-link">Lihat Galang Dana &rarr;</span>
     </div>
   </article>`;}).join("");
  ["jalurLaporan","jalurLaporanHalaman"].forEach(id=>{
    const el=document.getElementById(id);
    if(el){ el.innerHTML=isi||'<p style="color:var(--abu)">Belum ada laporan penyaluran yang tampil.</p>'; if(isi) geserOtomatisLaporan(el); }
  });
}
function geserOtomatisLaporan(el){
  let ditahan=false;
  ["pointerdown","touchstart","mouseenter"].forEach(ev=>el.addEventListener(ev,()=>{ditahan=true;},{passive:true}));
  ["pointerup","touchend","mouseleave"].forEach(ev=>el.addEventListener(ev,()=>{ditahan=false;},{passive:true}));
  setInterval(()=>{
    if(ditahan||!el.isConnected) return;
    const kartu=el.querySelector(".laporan-kartu");
    if(!kartu) return;
    const langkah=kartu.offsetWidth+16;
    const maks=el.scrollWidth-el.clientWidth;
    if(maks<=0) return;
    if(el.scrollLeft>=maks-4) el.scrollTo({left:0,behavior:"smooth"});
    else el.scrollBy({left:langkah,behavior:"smooth"});
  },3000);
}

renderKategori();
renderCampaign();
renderDaftar();
try{ klienPublik(); }catch(e){}
renderSlider();
renderLaporan();
renderProgram();
const paramCampaign=new URLSearchParams(location.search).get("galang dana");
if(paramCampaign) bukaCampaign(Number(paramCampaign));
