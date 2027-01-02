// ====== ISI DUA BARIS INI SETELAH PROYEK SUPABASE DIBUAT ======
const SUPABASE_URL = "https://ltnzgftbhkhnxokbqyem.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kJN92pUB20UKvT4pCFbInQ_YTm4YRKC";
// ==============================================================
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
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
/* Sama seperti website: kategori induk pada kolom kategori selalu menang,
   agar subkategori Kesehatan "Fasilitas Umum" tidak tertukar dengan
   kategori induk Fasilitas Umum. */
function indukCampaignAdmin(c){
  if(!c) return "";
  if(POHON_KATEGORI[c.kategori]) return c.kategori;
  return indukKategori(c.subkategori||c.kategori);
}
function cocokKategori(c, aktif){
  if(aktif==="Fasilitas Umum") return indukCampaignAdmin(c)===aktif;
  return aktif==="Semua" || c.kategori===aktif || c.subkategori===aktif || indukCampaignAdmin(c)===aktif;
}
const rupiah = n => "Rp" + Number(n||0).toLocaleString("id-ID");

/* Kotak konfirmasi buatan sendiri di tengah layar (pengganti confirm() bawaan
   browser, keputusan SAPA 2 Januari 2027). Dialog bawaan dibatalkan otomatis
   di sebagian browser sehingga tombol OK tidak pernah tampil; kotak ini selalu
   tampil di tengah layar, latar digelapkan, tombol besar mudah diklik di HP.
   Mengembalikan Promise<boolean>: true hanya bila tombol "Ya, ..." diklik;
   Batal, klik latar, atau tombol Escape = false dan tidak ada yang berubah. */
let konfirmasiSapaAktif=null;
function konfirmasiSapa(pesan,labelYa){
  return new Promise(selesai=>{
    if(konfirmasiSapaAktif) konfirmasiSapaAktif(false);
    const latar=document.createElement("div");
    latar.id="konfirmasiSapaLatar";
    latar.setAttribute("role","dialog");
    latar.setAttribute("aria-modal","true");
    latar.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(7,42,64,.55);display:flex;align-items:center;justify-content:center;padding:18px";
    const kotak=document.createElement("div");
    kotak.style.cssText="background:#fff;border-radius:16px;box-shadow:0 18px 50px rgba(7,42,64,.35);max-width:440px;width:100%;padding:24px 22px;text-align:left";
    const teks=document.createElement("p");
    teks.style.cssText="font-size:16px;line-height:1.55;color:#17303f;white-space:pre-line;margin:0 0 20px";
    teks.textContent=String(pesan||"Apakah perubahan data ini sudah benar?");
    const baris=document.createElement("div");
    baris.style.cssText="display:flex;gap:10px;flex-wrap:wrap";
    const btnYa=document.createElement("button");
    btnYa.type="button"; btnYa.id="konfirmasiSapaYa";
    btnYa.textContent=labelYa||"Ya, Lanjutkan";
    btnYa.style.cssText="flex:1 1 160px;min-height:54px;background:#0aa6bd;color:#fff;border:none;border-radius:11px;font-weight:700;font-size:16px;cursor:pointer;padding:13px 18px";
    const btnBatal=document.createElement("button");
    btnBatal.type="button"; btnBatal.id="konfirmasiSapaBatal";
    btnBatal.textContent="Batal";
    btnBatal.style.cssText="flex:1 1 120px;min-height:54px;background:#7b8b96;color:#fff;border:none;border-radius:11px;font-weight:700;font-size:16px;cursor:pointer;padding:13px 18px";
    baris.appendChild(btnYa); baris.appendChild(btnBatal);
    kotak.appendChild(teks); kotak.appendChild(baris);
    latar.appendChild(kotak);
    document.body.appendChild(latar);
    const tutup=hasil=>{
      document.removeEventListener("keydown",tombolEsc,true);
      latar.remove();
      if(konfirmasiSapaAktif===tutup) konfirmasiSapaAktif=null;
      selesai(hasil);
    };
    const tombolEsc=e=>{ if(e.key==="Escape"){ e.preventDefault(); tutup(false); } };
    konfirmasiSapaAktif=tutup;
    btnYa.addEventListener("click",()=>tutup(true));
    btnBatal.addEventListener("click",()=>tutup(false));
    latar.addEventListener("click",e=>{ if(e.target===latar) tutup(false); });
    document.addEventListener("keydown",tombolEsc,true);
    btnBatal.focus();
  });
}

let daftarCampaign = [];

/* Escape semua data dari basis data/pengguna sebelum masuk innerHTML/atribut.
   esc() untuk teks & atribut berkutip ganda; argJs() untuk argumen string di
   onclick="..."; urlAman() menolak javascript:/data: selain gambar. */
function esc(v){ return String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function argJs(v){ return esc(JSON.stringify(String(v??""))); }
function urlAman(v){
  const u=String(v??"").trim();
  if(/^https?:\/\//i.test(u)||/^assets\//.test(u)||/^data:image\//i.test(u)) return esc(u);
  return "";
}
function gayaUkuranCerita(ukuran){
  return {kecil:"font-size:14px;line-height:1.55",normal:"font-size:16px;line-height:1.65",
    besar:"font-size:20px;line-height:1.55",
    judul:"display:block;font-size:24px;line-height:1.35;font-weight:800;color:#0a5a84;margin:8px 0"}[ukuran]||"";
}
/* Tempelan Word/Google Docs/dokumen lain dibangun ulang menjadi format
   baku cerita saja: paragraf, tebal, miring, judul, tautan, dan foto.
   Gaya sumber dibaca untuk menentukan tebal/miring/ukuran yang sebenarnya
   (mis. pembungkus <b style="font-weight:normal"> dari Google Docs dan
   <span style="font-weight:700"> di dalamnya), lalu semua gaya, kelas,
   font, warna, dan jarak dari sumber dibuang. Penanda tersimpan
   [[foto:url]], [[ukuran:...]], **tebal**, dan *miring* juga dibuka
   menjadi tampilan editor; [[foto:]] kosong dibuang, tidak ditampilkan. */
function bersihkanHtmlCerita(html){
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
      let s=esc(r.teks);
      if(r.italic) s="<i>"+s+"</i>";
      if(r.bold) s="<b>"+s+"</b>";
      if(r.ukuran&&gayaUkuranCerita(r.ukuran))
        s='<span data-ukuran="'+r.ukuran+'" style="'+gayaUkuranCerita(r.ukuran)+'">'+s+"</span>";
      if(r.href) s='<a href="'+esc(r.href)+'" target="_blank" rel="noopener noreferrer">'+s+"</a>";
      return s;
    }).join("");
  }
  let keluar="";
  for(let i=0;i<hasil.length;i++){
    const b=hasil[i];
    if(b.jenis==="foto"){
      keluar+='<img src="'+esc(b.src)+'" alt="'+esc(b.alt||"Dokumentasi galang dana")+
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
function pesan(el, teks, ok=true){ const wadah=document.getElementById(el); if(wadah){ wadah.innerHTML = teks ? `<div class="pesan ${ok?'ok':'err'}">${esc(teks)}</div>` : "";
  /* Pemberitahuan simpan/terbitkan tampil tepat di bawah tombolnya dan
     digulir ke pandangan, bukan di panel atas yang jauh dari tombol. */
  if(teks&&el==="pesanSimpanCampaign") wadah.scrollIntoView({behavior:"smooth",block:"center"}); } }
/* Anti klik dobel untuk aksi tulis (pencairan, review, banner, dsb). */
const _aksiBerjalan=new Set();
function mulaiAksi(kunci){ if(_aksiBerjalan.has(kunci)) return false; _aksiBerjalan.add(kunci); return true; }
function selesaiAksi(kunci){ _aksiBerjalan.delete(kunci); }
function slugify(t){ return t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60); }

async function masuk(){
  let email = document.getElementById("loginEmail").value.trim();
  const sandi = document.getElementById("loginSandi").value;
  if(email && !email.includes("@")){
    const {data,error} = await sb.rpc("email_dari_id_pekerja",{p_id:email});
    if(error||!data) return pesan("loginPesan","ID pekerja tidak ditemukan. Periksa kembali ID-nya, atau masuk dengan email.",false);
    email=data;
  }
  const { error } = await sb.auth.signInWithPassword({ email, password: sandi });
  if (error) return pesan("loginPesan", "Gagal masuk: email atau kata sandi tidak sesuai.", false);
  tampilPanel();
}
const TAB_JOBDESK={campaign:["dashboard","beranda","campaign","pengajuan","pengguna","program-sapa"],keuangan:["dashboard","beranda","pencairan","donasi"],tampilan:["banner-utama","video","statistik","relawan","atur","pemberitahuan"],kabar:["laporan"],sapa:["program-sapa","campaign","laporan"]};
const NAMA_JOBDESK={pusat:"Pusat (kontrol penuh)",campaign:"Campaign",keuangan:"Keuangan",tampilan:"Tampilan",kabar:"Kabar Terbaru",sapa:"Program SAPA Sesama","data-penuh":"Akses Data Penuh"};
function jobdeskSaya(){ return window.jobdeskAdmin||[window.peranAdmin]; }
function punyaJobdesk(j){ const d=jobdeskSaya(); return d.includes("pusat")||d.includes(j); }
function punyaPusat(){ return jobdeskSaya().includes("pusat"); }
/* Akses data pengguna sepenuhnya: Founder-Pengawas (tingkat <=2) selalu
   boleh; admin di bawahnya hanya bila Founder-Pengawas mencentang
   "Akses Data Penuh" pada akunnya di Akun Admin & Peran. */
function punyaAksesDataPenuh(){ return (window.tingkatAdmin??4)<=2 || punyaJobdesk("data-penuh"); }
/* Izin dicek di fungsi tulis, bukan hanya tab disembunyikan: pemanggilan
   langsung dari konsol/tombol lama tetap tertolak bila jobdesk tidak cocok.
   Pusat (kontrol penuh) selalu boleh. Ini pertahanan klien; aturan final
   tetap RLS di Supabase. */
function bolehTulis(...jobdesk){ return jobdesk.some(j=>punyaJobdesk(j)); }
/* Baca data admin lewat RPC SECURITY DEFINER yang memeriksa tingkat +
   jobdesk di server. Cadangan tabel langsung HANYA bila RPC belum
   terpasang (PGRST202); error izin tidak dialihkan ke cadangan. */
function rpcAdminBelumTerpasang(error,nama){
  if(!error) return false;
  const pesan=String(error.message||"");
  return error.code==="PGRST202"||error.code==="42883"||
    (pesan.includes(nama)&&/schema cache|does not exist|not found|could not find/i.test(pesan));
}
async function bacaRpcAdmin(nama,args,cadangan){
  const hasil=await sb.rpc(nama,args||{});
  if(!hasil.error||!rpcAdminBelumTerpasang(hasil.error,nama)) return hasil;
  return cadangan();
}
async function satuRpcAdmin(nama,args,cadangan){
  const hasil=await bacaRpcAdmin(nama,args,cadangan);
  if(hasil.error) return {data:null,error:hasil.error};
  return {data:Array.isArray(hasil.data)?(hasil.data[0]||null):hasil.data,error:null};
}
async function daftarPeranRingkas(){
  return bacaRpcAdmin("admin_peran_ringkas",{},()=>
    sb.from("admin_peran").select("email,peran,jobdesk,jabatan,tingkat,nama,id_pekerja,foto_profil").order("tingkat"));
}
async function peranRingkasSatu(email){
  const hasil=await daftarPeranRingkas();
  if(hasil.error) return {data:null,error:hasil.error};
  return {data:(hasil.data||[]).find(a=>String(a.email||"").toLowerCase()===String(email||"").toLowerCase())||null,error:null};
}
function wajibJobdesk(jobdesk,aksi){
  const daftar=Array.isArray(jobdesk)?jobdesk:[jobdesk];
  if(bolehTulis(...daftar)) return true;
  const nama=daftar.map(j=>NAMA_JOBDESK[j]||j).join(" / ");
  alert("Tidak bisa "+(aksi||"melakukan tindakan ini")+". Tindakan ini khusus admin "+nama+" (atau Pusat). Jobdesk akunmu: "+(jobdeskSaya().map(j=>NAMA_JOBDESK[j]||j).join(", ")||"belum ada")+".");
  return false;
}
function pimpinanSaja(aksi){
  if((window.tingkatAdmin??4)<=2) return true;
  alert("Tidak bisa "+(aksi||"melakukan tindakan ini")+". Hanya Founder sampai Pengawas yang boleh.");
  return false;
}
function terapkanPeran(){
  const d=jobdeskSaya();
  if(d.includes("pusat")) return;
  const boleh=[...new Set(d.flatMap(j=>TAB_JOBDESK[j]||[]))];
  document.querySelectorAll("button[data-tab]").forEach(b=>{ if(!boleh.includes(b.dataset.tab)) b.style.display="none"; });
  const adaKerja=d.some(j=>["campaign","kabar"].includes(j));
  const adaKeuangan=boleh.some(t=>["donasi","pencairan"].includes(t));
  const adaPengguna=boleh.includes("pengguna");
  const adaSapa=boleh.includes("program-sapa");
  const adaTampilan=boleh.some(t=>["banner-utama","video","statistik","relawan","atur","pemberitahuan"].includes(t));
  const sembunyiKelompok=(id,sembunyi)=>{ const el=document.getElementById(id); if(el&&sembunyi) el.style.display="none"; };
  sembunyiKelompok("kelompokKerja",!adaKerja);
  sembunyiKelompok("kelompokSapa",!adaSapa);
  sembunyiKelompok("kelompokKeuangan",!adaKeuangan);
  sembunyiKelompok("kelompokPengguna",!adaPengguna);
  sembunyiKelompok("kelompokTampilan",!adaTampilan);
  if(!adaKerja&&adaPengguna) pindahKelompok("pengguna");
  else if(!adaKerja&&adaKeuangan) pindahKelompok("keuangan");
  else if(!adaKerja&&adaTampilan) pindahKelompok("tampilan");
}
let daftarPeranCache=[];
async function muatPeran(){
  const {data,error}=await bacaRpcAdmin("admin_peran_semua",{},()=>
    sb.from("admin_peran").select("*").order("tingkat"));
  const el=document.getElementById("listPeran");
  if(error){ el.textContent="Gagal memuat. Coba lagi."; return; }
  daftarPeranCache=data||[];
  const nama={pusat:"Admin Pusat",campaign:"Admin Campaign",keuangan:"Admin Keuangan",tampilan:"Admin Tampilan"};
  const jab=["Founder","Ketua Umum","Wakil Ketua","Sekretaris","Bendahara","Pengawas","Admin Campaign","Admin Keuangan","Admin Tampilan","Staf"];
  const peranNama={pusat:"Admin Pusat",campaign:"Admin Campaign",keuangan:"Admin Keuangan",tampilan:"Admin Tampilan"};
  el.innerHTML="<p style='color:#5a7182;font-size:13px;margin:0 0 10px'>Centang <b>Akses Data Penuh</b> hanya untuk admin yang diizinkan Founder–Pengawas melihat dan mengunduh data pengguna sepenuhnya (WhatsApp, NIK, dan alamat lengkap). Founder–Pengawas selalu mempunyai akses ini.</p>"+(data||[]).map(a=>`<div style="padding:12px 0;border-bottom:1px solid #e3edf3">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><b>${a.nama?esc(a.nama)+" · ":""}${esc(a.email)}</b><div style="color:#5a7182;font-size:13px">${esc(a.jabatan||"-")} · ${esc(String(a.jobdesk||a.peran||"").split(",").map(j=>NAMA_JOBDESK[j.trim()]||j.trim()).join(", "))}${a.id_pekerja?" · ID "+esc(a.id_pekerja):""}${a.nip?" · NIP "+esc(a.nip):""}</div></div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        <select onchange="ubahJabatan(${argJs(a.email)},this.value)" style="width:auto;padding:7px 10px">${jab.map(j=>`<option ${j===a.jabatan?"selected":""}>${esc(j)}</option>`).join("")}</select>
        ${["pusat","campaign","keuangan","tampilan","kabar","sapa","data-penuh"].map(j=>`<label style="display:flex;gap:4px;align-items:center;font-size:13px"><input type="checkbox" ${String(a.jobdesk||a.peran||"").split(",").map(x=>x.trim()).includes(j)?"checked":""} onchange="ubahJobdesk(${argJs(a.email)},'${j}',this.checked)"> ${esc(NAMA_JOBDESK[j])}</label>`).join("")}
        <button class="btn btn-kecil" style="background:#e8f2f7;color:#0a5a84" onclick="editIdentitasAdmin(${argJs(a.email)})">Edit Identitas</button>
        <button class="btn btn-kecil" style="background:#e8f2f7;color:#0a5a84" onclick="ubahIdPekerja(${argJs(a.email)},${argJs(a.id_pekerja||"")})">ID Pekerja</button>
        <button class="btn btn-kecil" style="background:#e8f2f7;color:#0a5a84" onclick="aturUlangSandiStaf(${argJs(a.email)},${argJs(a.id_pekerja||"")},${argJs(a.nama||"")})">Atur Ulang Kata Sandi</button>
        <button class="btn btn-kecil" style="background:#fdecec;color:#b3261e" onclick="hapusPeran(${argJs(a.email)})">Hapus</button>
      </div>
    </div>
    <div id="ident-${esc(String(a.email).replace(/[^a-z0-9]/gi,'_'))}" class="sembunyi" style="margin-top:10px">
      <div class="grid2"><div><label>Nama lengkap</label><input id="nama-${esc(String(a.email).replace(/[^a-z0-9]/gi,'_'))}" value="${esc(a.nama||"")}"></div>
      <div><label>NIK</label><input id="nik-${esc(String(a.email).replace(/[^a-z0-9]/gi,'_'))}" value="${esc(a.nik||"")}" inputmode="numeric"></div></div>
      <div class="grid2" style="margin-top:8px"><div><label>NIP</label><input id="nip-${esc(String(a.email).replace(/[^a-z0-9]/gi,'_'))}" value="${esc(a.nip||"")}"></div>
      <div><label>Jabatan</label><input value="${esc(a.jabatan||"")}" disabled></div></div>
      <button class="btn btn-kecil" style="margin-top:10px" onclick="simpanIdentitasAdmin(${argJs(a.email)})">Simpan Identitas</button>
    </div></div>`).join("")||"Belum ada akun admin.";
}
const TINGKAT_JABATAN={"Founder":0,"Ketua Umum":1,"Wakil Ketua":2,"Sekretaris":2,"Bendahara":2,"Pengawas":2,"Admin Campaign":3,"Admin Keuangan":3,"Admin Tampilan":3,"Staf":4};
async function tingkatSaya(){ const {data:sesi}=await sb.auth.getSession(); if(!sesi.session) return 4; const {data,error}=await peranRingkasSatu(sesi.session.user.email); if(error||!data) return 4; return data.tingkat; }
async function bolehUbah(email){
  const saya=await tingkatSaya();
  if(saya>2){ pesan("peranPesan","Hanya Founder sampai Pengawas yang bisa mengubah akun admin & peran.",false); muatPeran(); return false; }
  const {data:lama,error}=await peranRingkasSatu(email);
  if(error){ pesan("peranPesan","Gagal memeriksa data admin. Coba lagi.",false); muatPeran(); return false; }
  if(lama && lama.tingkat<=saya){ pesan("peranPesan","Tidak bisa mengubah admin setingkat atau lebih tinggi dari jabatanmu.",false); muatPeran(); return false; }
  return true;
}
async function ubahJabatan(email,jabatan){
  if(!(jabatan in TINGKAT_JABATAN)){ pesan("peranPesan","Jabatan tidak dikenal.",false); muatPeran(); return; }
  const {data:lama0,error:errLama0}=await peranRingkasSatu(email);
  if(errLama0){ pesan("peranPesan","Gagal memeriksa data admin. Coba lagi.",false); muatPeran(); return; }
  if(lama0 && lama0.tingkat===0 && jabatan!=="Founder"){
    const saya0=await tingkatSaya();
    const hasilSemua=await daftarPeranRingkas(); const semua=(hasilSemua.data||[]).filter(a=>a.tingkat===0);
    if(saya0!==0){ pesan("peranPesan","Ketua ke bawah tidak bisa menurunkan Founder.",false); muatPeran(); return; }
    if((semua||[]).length<3){ pesan("peranPesan","Founder baru bisa diturunkan Founder lain bila jumlah Founder minimal 3.",false); muatPeran(); return; }
  } else if(!await bolehUbah(email)) return;
  const tingkat=TINGKAT_JABATAN[jabatan]??4;
  const saya=await tingkatSaya();
  if(tingkat<saya||(tingkat===saya&&saya!==0)){ pesan("peranPesan","Tidak bisa memberi jabatan setingkat atau lebih tinggi dari jabatanmu, kecuali Founder mengangkat Founder.",false); muatPeran(); return; }
  const {error}=await sb.from("admin_peran").update({jabatan,tingkat}).eq("email",email);
  pesan("peranPesan",error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):("Jabatan "+email+" menjadi "+jabatan+"."),!error); muatPeran();
}
async function ubahJobdesk(email,jobdesk,aktif){
  if(!["pusat","campaign","keuangan","tampilan","kabar","sapa","data-penuh"].includes(jobdesk)){ pesan("peranPesan","Jobdesk tidak dikenal.",false); muatPeran(); return; }
  /* Cegah eskalasi: jobdesk Pusat hanya boleh diberikan admin yang sudah Pusat. */
  if(jobdesk==="pusat"&&aktif&&!punyaPusat()){ pesan("peranPesan","Tidak bisa memberi jobdesk Pusat (kontrol penuh). Hanya admin Pusat yang dapat mengangkat admin Pusat baru.",false); muatPeran(); return; }
  if(!await bolehUbah(email)) return;
  const {data:lama,error:errLama}=await peranRingkasSatu(email);
  if(errLama||!lama){ pesan("peranPesan","Data admin tidak ditemukan. Muat ulang daftar peran.",false); muatPeran(); return; }
  let daftar=String((lama&&lama.jobdesk)||(lama&&lama.peran)||"").split(",").map(s=>s.trim()).filter(Boolean);
  if(aktif&&!daftar.includes(jobdesk)) daftar.push(jobdesk);
  if(!aktif) daftar=daftar.filter(j=>j!==jobdesk);
  if(!daftar.filter(j=>j!=="data-penuh").length){ pesan("peranPesan","Admin harus punya minimal satu jobdesk selain Akses Data Penuh.",false); muatPeran(); return; }
  if(jobdesk==="pusat"&&!aktif){
    const {data:semuaPusat,error:errPusat}=await daftarPeranRingkas();
    if(errPusat){ pesan("peranPesan","Gagal memeriksa jumlah admin Pusat. Coba lagi.",false); muatPeran(); return; }
    const jumlahPusat=(semuaPusat||[]).filter(a=>String(a.jobdesk||a.peran||"").split(",").map(x=>x.trim()).includes("pusat")).length;
    if(jumlahPusat<=1){ pesan("peranPesan","Tidak bisa mencabut Pusat terakhir. Angkat admin Pusat lain dulu.",false); muatPeran(); return; }
  }
  const peran=daftar.includes("pusat")?"pusat":daftar.find(j=>j!=="data-penuh");
  const {error}=await sb.from("admin_peran").update({jobdesk:daftar.join(","),peran}).eq("email",email);
  pesan("peranPesan",error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):("Jobdesk "+email+": "+daftar.map(j=>NAMA_JOBDESK[j]||j).join(", ")+"."),!error); muatPeran();
}

async function aturUlangSandiStaf(email,idPekerja,nama){
  if(!await bolehUbah(email)) return;
  if(!idPekerja){ pesan("peranPesan","Admin ini belum punya ID pekerja. Isi dulu lewat tombol ID Pekerja.",false); return; }
  const sandi=prompt("Kata sandi baru untuk "+(nama||email)+" ("+idPekerja+"), minimal 6 karakter:");
  if(sandi===null) return;
  if(sandi.length<6){ pesan("peranPesan","Kata sandi minimal 6 karakter.",false); return; }
  const {data,error}=await sb.functions.invoke("buat-akun-staf",{body:{email,id_pekerja:idPekerja,kata_sandi:sandi,nama:nama||null,atur_ulang:true,
    jabatan:(daftarPeranCache.find(x=>x.email===email)||{}).jabatan||"Staf",
    tingkat:(daftarPeranCache.find(x=>x.email===email)||{}).tingkat??4,
    peran:(daftarPeranCache.find(x=>x.email===email)||{}).peran||"campaign",
    jobdesk:(daftarPeranCache.find(x=>x.email===email)||{}).jobdesk||"campaign"}});
  let sebab=data?.error||"";
  if(!sebab&&error?.context){ try{ sebab=(await error.context.json())?.error||""; }catch(e){} }
  pesan("peranPesan",(error||data?.error)?("Gagal: "+(sebab||"coba lagi")):("Kata sandi "+idPekerja+" sudah diganti. Beri tahu staf kata sandi barunya."),!(error||data?.error));
  muatPeran();
}
async function ubahIdPekerja(email,lama){
  if(!await bolehUbah(email)) return;
  const baru=prompt("ID pekerja untuk "+email+" (kosongkan untuk menghapus):",lama||"");
  if(baru===null) return;
  const id=baru.trim().toUpperCase()||null;
  const {error}=await sb.from("admin_peran").update({id_pekerja:id}).eq("email",email);
  pesan("peranPesan",error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):("ID pekerja "+email+(id?" menjadi "+id:" dihapus")+"."),!error); muatPeran();
}
function editIdentitasAdmin(email){ document.getElementById("ident-"+email.replace(/[^a-z0-9]/gi,"_")).classList.toggle("sembunyi"); }
async function simpanIdentitasAdmin(email){
  if(!await bolehUbah(email)) return;
  const k=email.replace(/[^a-z0-9]/gi,"_");
  const nama=document.getElementById("nama-"+k).value.trim();
  const nik=document.getElementById("nik-"+k).value.trim();
  const nip=document.getElementById("nip-"+k).value.trim();
  const {error}=await sb.from("admin_peran").update({nama,nik,nip}).eq("email",email);
  pesan("peranPesan",error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):("Identitas "+email+" tersimpan."),!error); muatPeran();
}
async function simpanPeran(){
  if(!pimpinanSaja("mengubah akun admin & peran")) return;
  const email=document.getElementById("peranEmail").value.trim().toLowerCase();
  const daftar=Array.from(document.querySelectorAll(".jobdeskBaru:checked")).map(x=>x.value)
    .filter(j=>["pusat","campaign","keuangan","tampilan","kabar","sapa"].includes(j));
  if(!daftar.length) return pesan("peranPesan","Centang minimal satu jobdesk.",false);
  /* Cegah eskalasi: memberi Pusat wajib dari admin yang sudah Pusat. */
  if(daftar.includes("pusat")&&!punyaPusat()) return pesan("peranPesan","Tidak bisa memberi jobdesk Pusat (kontrol penuh). Hanya admin Pusat yang dapat mengangkat admin Pusat baru.",false);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return pesan("peranPesan","Format email admin belum benar.",false);
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  const peran=daftar.includes("pusat")?"pusat":daftar[0]; const jabatan=document.getElementById("peranJabatan").value;
  const idPekerja=document.getElementById("peranIdPekerja").value.trim().toUpperCase();
  const sandi=document.getElementById("peranSandi").value;
  if(!email&&!idPekerja) return pesan("peranPesan","Isi email admin atau ID pekerja dulu.",false);
  if(!email&&sandi.length<6) return pesan("peranPesan","Untuk akun staf tanpa email, buatkan kata sandi awal minimal 6 karakter.",false);
  if(!(jabatan in TINGKAT_JABATAN)) return pesan("peranPesan","Jabatan tidak dikenal.",false);
  const tingkat=TINGKAT_JABATAN[jabatan];
  const saya=await tingkatSaya();
  if(saya>2) return pesan("peranPesan","Hanya Founder sampai Pengawas yang bisa mengubah akun admin & peran.",false);
  const {data:lama,error:errLama}=email?await peranRingkasSatu(email):{data:null,error:null};
  if(errLama) return pesan("peranPesan","Gagal memeriksa data admin. Coba lagi.",false);
  if(lama && lama.tingkat<=saya) return pesan("peranPesan","Tidak bisa mengubah admin setingkat atau lebih tinggi dari jabatanmu.",false);
  if(tingkat<saya||(tingkat===saya&&saya!==0)) return pesan("peranPesan","Tidak bisa memberi jabatan setingkat atau lebih tinggi dari jabatanmu, kecuali Founder mengangkat Founder.",false);
  if(sandi){
    const {data,error}=await sb.functions.invoke("buat-akun-staf",{body:{email:email||null,id_pekerja:idPekerja,kata_sandi:sandi,nama:document.getElementById("peranNama").value.trim(),jabatan,tingkat,peran,jobdesk:daftar.join(",")}});
    if(error||data?.error){
      let sebab=data?.error||"";
      if(!sebab&&error?.context){ try{ sebab=(await error.context.json())?.error||""; }catch(e){} }
      return pesan("peranPesan","Gagal: "+(sebab||"coba lagi"),false);
    }
    pesan("peranPesan","Akun staf "+idPekerja+" tersimpan. Ia masuk panel ini dengan ID pekerja "+idPekerja+" dan kata sandi yang asep buatkan, lalu bisa mengubah kata sandinya sendiri.");
    document.getElementById("peranSandi").value=""; muatPeran(); return;
  }
  const {error}=await sb.from("admin_peran").upsert({email,peran,jobdesk:daftar.join(","),jabatan,tingkat,id_pekerja:(idPekerja||null),nama:document.getElementById("peranNama").value.trim()||null});
  pesan("peranPesan",error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):("Peran "+email+" tersimpan. Ia bisa masuk panel ini dengan email tersebut (daftar/masuk Google atau kata sandi)."),!error);
  muatPeran();
}
async function hapusPeran(email){
  const saya=await tingkatSaya();
  if(saya>2){ pesan("peranPesan","Hanya Founder sampai Pengawas yang bisa menghapus akun admin.",false); return; }
  const {data:lama,error:errLama}=await peranRingkasSatu(email);
  if(errLama||!lama){ pesan("peranPesan","Data admin tidak ditemukan. Muat ulang daftar peran.",false); return; }
  if(String(lama.jobdesk||lama.peran||"").split(",").map(x=>x.trim()).includes("pusat")){
    const {data:semuaPusat,error:errPusat}=await daftarPeranRingkas();
    if(errPusat){ pesan("peranPesan","Gagal memeriksa jumlah admin Pusat. Coba lagi.",false); return; }
    if((semuaPusat||[]).filter(a=>String(a.jobdesk||a.peran||"").split(",").map(x=>x.trim()).includes("pusat")).length<=1){
      pesan("peranPesan","Tidak bisa menghapus admin Pusat terakhir. Angkat admin Pusat lain dulu.",false); return;
    }
  }
  if(lama && lama.tingkat===0){
    const hasilSemua=await daftarPeranRingkas(); const semua=(hasilSemua.data||[]).filter(a=>a.tingkat===0);
    if(saya!==0){ pesan("peranPesan","Ketua ke bawah tidak bisa menghapus Founder.",false); return; }
    if((semua||[]).length<3){ pesan("peranPesan","Founder baru bisa diturunkan/dihapus Founder lain bila jumlah Founder minimal 3.",false); return; }
  } else if(lama && lama.tingkat<=saya){ pesan("peranPesan","Tidak bisa menghapus admin setingkat atau lebih tinggi dari jabatanmu.",false); return; }
  if(!await konfirmasiSapa("Hapus hak admin "+email+"? Akunnya tetap ada sebagai pengguna biasa.","Ya, Hapus")) return;
  const {error}=await sb.from("admin_peran").delete().eq("email",email);
  pesan("peranPesan",error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):("Hak admin "+email+" dihapus."),!error);
  muatPeran();
}
async function gantiSandiAdmin(){ const s=prompt("Buat kata sandi baru untuk akun admin (minimal 6 karakter):"); if(!s)return; if(s.length<6){alert("Kata sandi minimal 6 karakter.");return;} const {error}=await sb.auth.updateUser({password:s}); alert(error?("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."):"Kata sandi admin berhasil dibuat. Berikutnya bisa masuk dengan email dan kata sandi ini."); }
async function masukGoogleAdmin(){ const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}}); if(error) pesan("loginPesan","Gagal masuk Google. Coba lagi.",false); }
async function keluar(){ await sb.auth.signOut(); location.reload(); }
document.getElementById("btnKeluar").onclick = keluar;

async function tampilPanel(){
  const {data:sesi}=await sb.auth.getSession();
  if(!sesi.session){ return; }
  const {data:peranData,error:errPeran}=await peranRingkasSatu(sesi.session.user.email);
  if(errPeran){ pesan("loginPesan","Gagal memeriksa hak admin. Periksa koneksi lalu coba masuk lagi.",false); return; }
  if(!peranData){
    await sb.auth.signOut();
    pesan("loginPesan","Panel ini hanya untuk Admin SAPA Sesama. Penggalang dana masuk melalui menu Akun di website.",false);
    return;
  }
  window.peranAdmin=peranData.peran; window.jabatanAdmin=peranData.jabatan; window.tingkatAdmin=peranData.tingkat;
  window.jobdeskAdmin=String(peranData.jobdesk||peranData.peran||"").split(",").map(s=>s.trim()).filter(Boolean);
  window.namaAdmin=peranData.nama||""; window.idPekerjaAdmin=peranData.id_pekerja||"";
  const tombolAkun=document.getElementById("btnAkunAdmin");
  if(tombolAkun){
    document.getElementById("namaSaya").textContent=(peranData.nama||peranData.id_pekerja||sesi.session.user.email)+" · "+(peranData.jabatan||"");
    document.getElementById("fotoSayaKecil").innerHTML=urlAman(peranData.foto_profil)
      ? `<img src="${urlAman(peranData.foto_profil)}" alt="" style="width:26px;height:26px;border-radius:50%;object-fit:cover">`
      : `<span style="display:inline-flex;width:26px;height:26px;border-radius:50%;background:#0a5a84;color:#fff;align-items:center;justify-content:center;font-weight:800;font-size:13px">${esc((peranData.nama||peranData.id_pekerja||"?").trim().charAt(0).toUpperCase())}</span>`;
  }
  terapkanPeran();
  document.getElementById("layarLogin").classList.add("sembunyi");
  document.getElementById("layarPanel").classList.remove("sembunyi");
  document.getElementById("btnKeluar").classList.remove("sembunyi"); document.getElementById("btnSandi").classList.remove("sembunyi"); document.getElementById("btnAkunAdmin").classList.remove("sembunyi"); document.getElementById("menuKelompok").style.display="flex";
  const sel = document.getElementById("cKategori");
  document.getElementById("cSubkategori").innerHTML = Object.entries(POHON_KATEGORI).map(([induk,subs])=>
    `<optgroup label="${induk}">` + subs.map(k=>`<option value="${k}">${k}</option>`).join("") + `</optgroup>`).join("");
  sel.innerHTML = Object.keys(POHON_KATEGORI).map(induk=>
    `<option value="${induk}">${induk} (umum)</option>`).join("");
  await muatCampaign();
  if(bolehTulis("campaign","sapa","kabar")) await terbitkanKabarBerakhirOtomatis();
  if(bolehTulis("campaign","keuangan")) await muatBeranda();
  if(bolehTulis("tampilan")) await muatBanner();
  if(bolehTulis("campaign","sapa")) await muatPengajuan();
  if(bolehTulis("keuangan","campaign")) await muatPencairan();
  if(bolehTulis("keuangan")&&typeof muatDonasi==="function") await muatDonasi();
  if(bolehTulis("kabar","sapa")&&typeof muatLaporan==="function") await muatLaporan();
  if(bolehTulis("tampilan")&&typeof muatPengaturan==="function") await muatPengaturan();
  muatDraftAdmin();
}

function atributBerkas(nilai){
  const v=String(nilai||"");
  return v.startsWith("pribadi:") ? `href="#" data-berkas-pribadi="${esc(v.slice(8))}"` : `href="${urlAman(v)||"#"}"`;
}
async function selesaikanBerkasPribadi(akar){
  const daftar=(akar||document).querySelectorAll("[data-berkas-pribadi]");
  for(const el of daftar){
    const {data,error}=await sb.storage.from("berkas-pribadi").createSignedUrl(el.dataset.berkasPribadi,600);
    if(error) console.warn("Berkas pribadi gagal dibuka:",error.message);
    if(data&&data.signedUrl){ el.href=data.signedUrl; const img=el.querySelector("img"); if(img) img.src=data.signedUrl; }
    else el.textContent="Berkas tidak bisa dibuka";
  }
}
async function muatBeranda(){
  const hasilRingkasan=await satuRpcAdmin("ringkasan_admin",{},async()=>{
    const [a,b,c]=await Promise.all([
      sb.from("pengajuan").select("id",{count:"exact",head:true}).eq("status","menunggu"),
      sb.from("pencairan").select("id",{count:"exact",head:true}).eq("status","menunggu"),
      sb.from("donations").select("id",{count:"exact",head:true}),
    ]);
    const gagal=[a,b,c].find(r=>r.error);
    return gagal?{data:null,error:gagal.error}:{data:[{pengajuan_menunggu:a.count||0,pencairan_menunggu:b.count||0,donasi_total:c.count||0}],error:null};
  });
  const ringkasan=hasilRingkasan.data||{};
  const pengajuan={count:ringkasan.pengajuan_menunggu||0}, pencairan={count:ringkasan.pencairan_menunggu||0}, donasi={count:ringkasan.donasi_total||0};
  const errBeranda=hasilRingkasan.error?hasilRingkasan:null;
  if(errBeranda) pesan("panelPesan","Sebagian ringkasan beranda gagal dimuat. Muat ulang halaman bila angkanya tidak sesuai.",false);
  const selesai=daftarCampaign.filter(c=>c.status==="selesai").length;
  const kartu=(angka,label,tab)=>`<button onclick="pindahTab('${tab}')" style="text-align:left;border:1px solid #d7e5ec;background:#f4fafc;border-radius:14px;padding:16px;cursor:pointer">
    <div style="font-size:28px;font-weight:800;color:var(--biru-gelap)">${angka}</div>
    <div style="color:#5a7182;font-weight:600">${esc(label)}</div></button>`;
  document.getElementById("ringkasanAdmin").innerHTML=
    kartu(pengajuan.count||0,"Review pengajuan menunggu","pengajuan")+
    kartu(pencairan.count||0,"Pencairan menunggu","pencairan")+
    kartu(daftarCampaign.length,"Campaign terdaftar","beranda")+
    kartu(donasi.count||0,"Donasi masuk tercatat","donasi")+
    kartu(selesai,"Campaign selesai","campaign");
  const tandai=(tab,n,label)=>{ const b=document.querySelector(`button[data-tab="${tab}"]`); if(b) b.textContent=label+(n?" ("+n+")":""); };
  tandai("pengajuan",pengajuan.count||0,"Review Pengajuan");
  tandai("pencairan",pencairan.count||0,"Pencairan");
  gambarKelola();
  muatDashboardAdmin(ringkasan);
}

/* ===== Dashboard Pusat Kendali (laporan & evaluasi) =====
   Semua angka dari data yang sama dengan menu lain: daftarCampaign,
   donasi_publik (donasi sukses), pencairan_admin, profil_penggalang_admin,
   dan ringkasan_admin. Trending/menurun membandingkan raihan periode ini
   dengan periode sebelumnya yang sama panjang (7 hari / 30 hari). */
let _dashboardAdminTimer=null, _ringkasanAdminTerakhir={};
function saldoCampaignAdmin(c,menunggu){
  const bersih=Math.max(0,(Number(c.terkumpul)||0)-(Number(c.iklan_terpakai)||0)-(Number(c.admin_bank_terpotong)||0));
  const yayasan=c.kunci_yayasan!=null?Math.max(0,Number(c.kunci_yayasan)||0):Math.round(bersih*0.10);
  const platform=c.kunci_platform!=null?Math.max(0,Number(c.kunci_platform)||0):Math.round(bersih*0.05);
  return Math.max(0,bersih-yayasan-platform-(Number(c.dicairkan)||0)-(Number(menunggu)||0));
}
function penggunaSiapDashboard(u){
  if(typeof penggunaSiapMenggalang==="function") return penggunaSiapMenggalang(u);
  const jenis=String(u.jenis||"").trim().toLowerCase(), lembaga=jenis==="lembaga"||jenis==="komunitas";
  return ["pribadi","lembaga","komunitas","relawan individu","relawan"].includes(jenis)
    &&(!lembaga||String(u.nama_lembaga||"").trim())&&String(u.nama||"").trim()
    &&/^\d{16}$/.test(String(u.nik||"").trim())&&String(u.alamat||u.alamat_lengkap||"").trim()
    &&String(u.whatsapp||"").trim();
}
async function muatDashboardAdmin(ringkasan){
  const el=document.getElementById("dashboardAdmin"); if(!el) return;
  if(ringkasan) _ringkasanAdminTerakhir=ringkasan;
  const ring=_ringkasanAdminTerakhir||{};
  const [rDonasi,rPencairan,rPengguna]=await Promise.all([
    sb.from("donasi_publik").select("id,campaign_id,nama_tampil,jumlah,dibuat_pada").order("id",{ascending:false}).limit(10000),
    bacaRpcAdmin("pencairan_admin",{},()=>sb.from("pencairan").select("campaign_id,nominal,status")),
    bacaRpcAdmin("profil_penggalang_admin",{},()=>sb.rpc("profil_semua_admin")),
  ]);
  const donasi=rDonasi.error?[]:(rDonasi.data||[]);
  const pencairan=rPencairan.error?[]:(rPencairan.data||[]);
  const pengguna=rPengguna.error?null:(rPengguna.data||[]);
  const menungguPer={};
  pencairan.filter(p=>p.status==="menunggu").forEach(p=>{ menungguPer[p.campaign_id]=(menungguPer[p.campaign_id]||0)+(Number(p.nominal)||0); });
  const hariIni=new Date(); hariIni.setHours(0,0,0,0);
  const awalBulan=new Date(hariIni.getFullYear(),hariIni.getMonth(),1);
  let totalDonasi=0,donasiHari=0,donasiBulan=0;
  const perBulan=Array.from({length:6},(_,i)=>{
    const t=new Date(hariIni.getFullYear(),hariIni.getMonth()-(5-i),1);
    return {kunci:t.getFullYear()+"-"+t.getMonth(),label:t.toLocaleDateString("id-ID",{month:"short",year:"2-digit"}),total:0};
  });
  donasi.forEach(d=>{
    const t=new Date(d.dibuat_pada), jumlah=Number(d.jumlah)||0;
    totalDonasi+=jumlah;
    if(!isNaN(t)){
      if(t>=hariIni) donasiHari+=jumlah;
      if(t>=awalBulan) donasiBulan+=jumlah;
      const ember=perBulan.find(b=>b.kunci===t.getFullYear()+"-"+t.getMonth());
      if(ember) ember.total+=jumlah;
    }
  });
  if(ring.donasi_hari_ini!=null) donasiHari=Number(ring.donasi_hari_ini)||0;
  if(ring.donasi_bulan_ini!=null) donasiBulan=Number(ring.donasi_bulan_ini)||0;
  const aktif=daftarCampaign.filter(c=>c.status==="aktif").length;
  const selesai=daftarCampaign.filter(c=>c.status==="selesai").length;
  const belumVerif=daftarCampaign.filter(c=>c.status==="aktif"&&!c.terverifikasi&&!["terverifikasi","optimasi"].includes(c.tingkat_verifikasi)).length;
  const totalDonatur=daftarCampaign.reduce((a,c)=>a+(Number(c.donatur)||0),0);
  const totalSaldo=daftarCampaign.reduce((a,c)=>a+saldoCampaignAdmin(c,menungguPer[c.id]||0),0);
  const totalDicairkan=daftarCampaign.reduce((a,c)=>a+(Number(c.dicairkan)||0),0);
  const siap=pengguna?pengguna.filter(penggunaSiapDashboard).length:null;
  const calonRelawan=pengguna?pengguna.filter(u=>u.minat_relawan&&!(u.jenis||"").includes("relawan")).length:null;
  const judulPer={}; daftarCampaign.forEach(c=>{ judulPer[c.id]=c.judul; });
  const terbesar=[...daftarCampaign].sort((a,b)=>(Number(b.terkumpul)||0)-(Number(a.terkumpul)||0)).slice(0,5);
  const terbaru=donasi.slice(0,5);
  const maksBulan=Math.max(1,...perBulan.map(b=>b.total));
  const kartu=(label,nilai,tab)=>`<button type="button" ${tab?`onclick="${tab==="pengguna"?"pindahKelompok('pengguna')":`pindahTab('${tab}')`}"`:""} style="text-align:left;border:1px solid #dbe7ee;background:#f4f9fb;border-radius:10px;padding:9px 10px;min-width:0;${tab?"cursor:pointer":"cursor:default"}"><div style="font-size:11.5px;color:#5a7182;line-height:1.25">${esc(label)}</div><b style="font-size:15px;line-height:1.3;overflow-wrap:anywhere;color:#0a5a84">${esc(nilai)}</b></button>`;
  const barisDaftar=(isi)=>isi||`<div style="color:#5a7182;font-size:13px">Belum ada data.</div>`;
  /* Trending & menurun: periode ini vs periode sebelumnya sama panjang. */
  const trenPeriode=(hari)=>{
    const sekarang=Date.now(), batas=sekarang-hari*86400000, batasLalu=sekarang-2*hari*86400000;
    const kini={}, lalu={};
    donasi.forEach(d=>{
      const t=new Date(d.dibuat_pada).getTime(); if(isNaN(t)) return;
      const jumlah=Number(d.jumlah)||0;
      if(t>=batas) kini[d.campaign_id]=(kini[d.campaign_id]||0)+jumlah;
      else if(t>=batasLalu) lalu[d.campaign_id]=(lalu[d.campaign_id]||0)+jumlah;
    });
    const ids=new Set([...Object.keys(kini),...Object.keys(lalu)]);
    const baris=[...ids].map(id=>({id,judul:judulPer[id]||("Galang dana #"+id),kini:kini[id]||0,lalu:lalu[id]||0,
      persen:(lalu[id]||0)>0?Math.round(((kini[id]||0)-(lalu[id]||0))/(lalu[id]||1)*100):null}));
    const trending=baris.filter(b=>b.kini>0).sort((a,b)=>b.kini-a.kini).slice(0,5);
    const menurun=baris.filter(b=>b.lalu>0&&b.kini<b.lalu).sort((a,b)=>(a.persen-b.persen)||((a.kini-a.lalu)-(b.kini-b.lalu))).slice(0,5);
    const item=(b,naik)=>`<div style="display:flex;gap:8px;justify-content:space-between;padding:6px 0;border-top:1px solid #e6f0f4;font-size:13px"><span style="min-width:0;overflow-wrap:anywhere">${esc(b.judul)}</span><span style="white-space:nowrap;text-align:right"><b>${rupiah(b.kini)}</b> <span style="color:${naik?"#146c2e":"#b3261e"};font-weight:700">${b.persen==null?"baru":(b.persen>0?"▲ "+b.persen+"%":b.persen<0?"▼ "+Math.abs(b.persen)+"%":"0%")}</span><br><small style="color:#5a7182">sebelumnya ${rupiah(b.lalu)}</small></span></div>`;
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">
      <div><b style="font-size:13.5px">🔥 Trending galang dana</b>${barisDaftar(trending.map(b=>item(b,true)).join(""))}</div>
      <div><b style="font-size:13.5px">📉 Galang dana menurun</b>${barisDaftar(menurun.map(b=>item(b,false)).join(""))}</div>
    </div>`;
  };
  el.innerHTML=`
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin-bottom:10px">
      ${kartu("Total donasi masuk",rupiah(totalDonasi),"donasi")}${kartu("Total donatur",totalDonatur,"donasi")}
      ${kartu("Donasi hari ini",rupiah(donasiHari),"donasi")}${kartu("Donasi bulan ini",rupiah(donasiBulan),"donasi")}
      ${kartu("Total galang dana",daftarCampaign.length,"beranda")}${kartu("Galang dana aktif",aktif,"beranda")}
      ${kartu("Galang dana selesai",selesai,"beranda")}${kartu("Belum terverifikasi",belumVerif,"beranda")}
      ${kartu("Review pengajuan menunggu",ring.pengajuan_menunggu||0,"pengajuan")}${kartu("Pencairan menunggu",ring.pencairan_menunggu||0,"pencairan")}
      ${kartu("Pengguna terdaftar",pengguna?pengguna.length:"—","pengguna")}${kartu("Siap menggalang dana",siap==null?"—":siap,"pengguna")}
      ${kartu("Calon relawan",calonRelawan==null?"—":calonRelawan,"pengguna")}
      ${kartu("Saldo keseluruhan bisa dicairkan",rupiah(totalSaldo),"pencairan")}${kartu("Sudah dicairkan",rupiah(totalDicairkan),"pencairan")}
    </div>
    <div style="border:1px solid #dbe7ee;border-radius:10px;padding:10px;margin-bottom:10px">
      <div style="font-size:13px;font-weight:700;margin-bottom:8px">Donasi masuk per bulan (6 bulan terakhir)</div>
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;align-items:end">
        ${perBulan.map(b=>`<div style="display:grid;gap:3px;justify-items:center;min-width:0"><span style="font-size:10.5px;color:#5a7182;white-space:nowrap">${rupiah(b.total)}</span><div title="${esc(b.label)}: ${rupiah(b.total)}" style="width:100%;max-width:52px;height:${Math.max(4,Math.round(b.total/maksBulan*72))}px;background:#0e7fa8;border-radius:5px 5px 0 0"></div><span style="font-size:11px;color:#5a7182">${esc(b.label)}</span></div>`).join("")}
      </div>
    </div>
    <div style="border:1px solid #dbe7ee;border-radius:10px;padding:10px;margin-bottom:10px">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px">
        <b style="font-size:13.5px;flex:1">Tren galang dana (realtime)</b>
        <button type="button" class="btn btn-kecil" id="trenBtnMinggu" onclick="tampilTrenAdmin('minggu')">Per minggu</button>
        <button type="button" class="btn btn-abu btn-kecil" id="trenBtnBulan" onclick="tampilTrenAdmin('bulan')">Per bulan</button>
      </div>
      <div id="trenAdminMinggu">${trenPeriode(7)}</div>
      <div id="trenAdminBulan" class="sembunyi">${trenPeriode(30)}</div>
      <div style="color:#5a7182;font-size:12px;margin-top:8px">Per minggu = 7 hari terakhir dibanding 7 hari sebelumnya. Per bulan = 30 hari terakhir dibanding 30 hari sebelumnya.</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">
      <div><b style="font-size:13.5px">Raihan terbesar</b>${barisDaftar(terbesar.filter(c=>(Number(c.terkumpul)||0)>0).map(c=>`<div style="display:flex;gap:8px;justify-content:space-between;padding:6px 0;border-top:1px solid #e6f0f4;font-size:13px"><span style="overflow-wrap:anywhere">${esc(c.judul)}</span><b style="white-space:nowrap">${rupiah(c.terkumpul)}</b></div>`).join(""))}</div>
      <div><b style="font-size:13.5px">Donasi terbaru</b>${barisDaftar(terbaru.map(d=>`<div style="display:flex;gap:8px;justify-content:space-between;padding:6px 0;border-top:1px solid #e6f0f4;font-size:13px"><span style="overflow-wrap:anywhere">${esc(d.nama_tampil||"Hamba Allah")} · ${esc(judulPer[d.campaign_id]||("Galang dana #"+d.campaign_id))}<br><small style="color:#5a7182">${d.dibuat_pada?new Date(d.dibuat_pada).toLocaleString("id-ID"):""}</small></span><b style="white-space:nowrap">${rupiah(d.jumlah)}</b></div>`).join(""))}</div>
    </div>
    ${(rDonasi.error||rPencairan.error||rPengguna.error)?`<div class="pesan err" style="margin-top:10px">Sebagian angka dashboard gagal dimuat. Tekan Perbarui atau muat ulang halaman.</div>`:""}`;
  const waktu=document.getElementById("dashboardAdminWaktu");
  if(waktu) waktu.textContent="Diperbarui "+new Date().toLocaleTimeString("id-ID");
  if(_dashboardAdminTimer) clearInterval(_dashboardAdminTimer);
  _dashboardAdminTimer=setInterval(()=>{
    const tab=document.getElementById("tab-dashboard");
    if(tab&&!tab.classList.contains("sembunyi")&&document.visibilityState==="visible") muatDashboardAdmin();
  },60000);
}
function tampilTrenAdmin(periode){
  const minggu=document.getElementById("trenAdminMinggu"), bulan=document.getElementById("trenAdminBulan");
  const btnM=document.getElementById("trenBtnMinggu"), btnB=document.getElementById("trenBtnBulan");
  if(!minggu||!bulan) return;
  minggu.classList.toggle("sembunyi",periode!=="minggu");
  bulan.classList.toggle("sembunyi",periode!=="bulan");
  if(btnM) btnM.className="btn btn-kecil"+(periode==="minggu"?"":" btn-abu");
  if(btnB) btnB.className="btn btn-kecil"+(periode==="bulan"?"":" btn-abu");
}
let saringanKelola="semua";
function saringKelola(jenis){ saringanKelola=jenis; gambarKelola(); }
function gambarKelola(){
  gambarKolomUnduh();
  const kata=(document.getElementById("cariKelola")?.value||"").trim().toLowerCase();
  let daftar=daftarCampaign;
  if(saringanKelola==="prioritas") daftar=daftar.filter(c=>c.prioritas);
  if(saringanKelola==="optimasi") daftar=daftar.filter(c=>c.terverifikasi);
  if(saringanKelola==="publik") daftar=daftar.filter(c=>c.email_pengaju && c.penggalang!=="SAPA Tasikmalaya" && c.penggalang!=="SAPA Sesama");
  if(saringanKelola==="yayasan") daftar=daftar.filter(c=>c.penggalang==="SAPA Tasikmalaya");
  if(saringanKelola==="sapa-sesama") daftar=daftar.filter(c=>c.penggalang==="SAPA Sesama");
  if(kata) daftar=daftar.filter(c=>(c.judul+" "+c.kategori+" "+(c.penggalang||"")).toLowerCase().includes(kata));
  document.getElementById("listKelola").innerHTML=daftar.map(c=>`
    <div style="display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 0;border-top:1px solid #e6f0f4">
      <label style="display:flex;align-items:center"><input type="checkbox" class="pilihUnduh" value="${Number(c.id)||0}"></label>
      ${urlAman(c.foto)?`<img src="${urlAman(c.foto)}" alt="" style="width:84px;height:56px;object-fit:cover;border-radius:8px;flex:none">`:""}
      <div style="flex:1;min-width:0"><b>${esc(c.judul)}</b><br><small style="color:#6b7f8d">${esc(c.kategori)} · ${esc(c.status)} · terkumpul ${rupiah(c.terkumpul||0)} · dicairkan ${rupiah(c.dicairkan||0)}</small></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;width:100%">
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'ubah')">Ubah &amp; Rincian</button>
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'pencairan')">Pencairan</button>
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'laporan')">Kabar Terbaru</button>
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'donasi')">Donasi Masuk</button>
        <a class="btn btn-kecil btn-abu" style="text-decoration:none" href="https://sapasesama.github.io/${esc(encodeURIComponent(c.slug||c.id))}" target="_blank">Lihat di Website</a>
        <button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(c.id)||0},'data')">Akses Perbaikan Data</button>
        <button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(c.id)||0},'berkas')">Akses Perbaikan Berkas</button>
        <button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(c.id)||0},'keduanya')">Akses Data &amp; Berkas</button>
        <button class="btn btn-kecil" style="background:#c62828" onclick="hapusCampaign(${Number(c.id)||0})">Hapus Campaign</button>
      </div>
    </div>`).join("");
}

const KOLOM_UNDUH=[
 ["judul","Judul campaign",c=>c.judul],
 ["link","Link campaign",c=>"https://sapasesama.github.io/"+(c.slug||c.id)],
 ["kategori","Kategori",c=>c.kategori],
 ["status","Status",c=>c.status],
 ["tingkat","Tingkat verifikasi",c=>c.tingkat_verifikasi||""],
 ["target","Target",c=>c.target||0],
 ["terkumpul","Terkumpul",c=>c.terkumpul||0],
 ["dicairkan","Dicairkan",c=>c.dicairkan||0],
 ["sisa_hari","Sisa hari",c=>c.sisa_hari??""],
 ["jenis_pengaju","Jenis pengaju",c=>c.jenis_pengaju||""],
 ["penggalang","Nama penggalang",c=>c.nama_lembaga||c.nama_penggalang||c.penggalang||""],
 ["email","Email pengaju",c=>c.email_pengaju||""],
 ["telepon","No telepon/WhatsApp penggalang",c=>c.telepon_penggalang||""],
 ["nik_penggalang","NIK penggalang",c=>c.nik_penggalang||""],
 ["alamat_penggalang","Alamat penggalang",c=>c.alamat_penggalang||""],
 ["penerima","Nama penerima manfaat/program",c=>c.nama_penerima||""],
 ["wilayah","Wilayah tampil",c=>c.wilayah_tampil||""],
 ["nik_penerima","NIK penerima",c=>c.nik_penerima||""],
 ["alamat_penerima","Alamat penerima",c=>c.alamat_penerima||""]
];
function gambarKolomUnduh(){
  const el=document.getElementById("kolomUnduh"); if(!el||el.children.length) return;
  el.innerHTML=KOLOM_UNDUH.map(([k,nama])=>`<label style="display:flex;gap:5px;align-items:center;font-size:13.5px"><input type="checkbox" class="kolomUnduhPilih" value="${k}" ${["judul","link","penggalang","email","telepon","nik_penggalang"].includes(k)?"checked":""}> ${nama}</label>`).join("");
}
function presetUnduh(jenis){
  const pilih={ringkas:["judul","link","penggalang","terkumpul"],
    kontak:["judul","link","penggalang","jenis_pengaju","email","telepon","nik_penggalang","alamat_penggalang"],
    lengkap:KOLOM_UNDUH.map(k=>k[0])}[jenis]||[];
  document.querySelectorAll(".kolomUnduhPilih").forEach(x=>x.checked=pilih.includes(x.value));
}
function daftarUnduh(){
  const dipilih=Array.from(document.querySelectorAll(".pilihUnduh:checked")).map(x=>Number(x.value));
  if(dipilih.length) return daftarCampaign.filter(c=>dipilih.includes(c.id));
  const kata=(document.getElementById("cariKelola")?.value||"").trim().toLowerCase();
  let daftar=daftarCampaign;
  if(saringanKelola==="prioritas") daftar=daftar.filter(c=>c.prioritas);
  if(saringanKelola==="optimasi") daftar=daftar.filter(c=>c.terverifikasi);
  if(saringanKelola==="publik") daftar=daftar.filter(c=>c.email_pengaju && c.penggalang!=="SAPA Tasikmalaya" && c.penggalang!=="SAPA Sesama");
  if(saringanKelola==="yayasan") daftar=daftar.filter(c=>c.penggalang==="SAPA Tasikmalaya");
  if(saringanKelola==="sapa-sesama") daftar=daftar.filter(c=>c.penggalang==="SAPA Sesama");
  if(kata) daftar=daftar.filter(c=>(c.judul+" "+c.kategori+" "+(c.penggalang||"")).toLowerCase().includes(kata));
  return daftar;
}
function unduhCampaignCustom(format){
  gambarKolomUnduh();
  const kolom=KOLOM_UNDUH.filter(([k])=>document.querySelector('.kolomUnduhPilih[value="'+k+'"]')?.checked);
  if(!kolom.length){ alert("Centang minimal satu kolom yang mau diunduh."); return; }
  const daftar=daftarUnduh();
  if(!daftar.length){ alert("Tidak ada campaign pada saringan ini."); return; }
  const tanggal=new Date().toISOString().slice(0,10);
  if(format==="csv"){
    const kutip=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
    const isi=[kolom.map(k=>kutip(k[1])).join(";")].concat(daftar.map(c=>kolom.map(k=>kutip(k[2](c))).join(";"))).join("\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob(["\ufeff"+isi],{type:"text/csv;charset=utf-8"}));
    a.download="data-campaign-sapa-sesama-"+tanggal+".csv"; a.click();
    URL.revokeObjectURL(a.href);
  } else {
    const w=window.open("","_blank");
    w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Data-Campaign-SAPA-Sesama-${tanggal}</title>
    <style>body{font-family:Arial,sans-serif;margin:28px;color:#17303f}h1{font-size:19px;margin:0 0 4px}table{border-collapse:collapse;width:100%;margin-top:12px}td,th{border:1px solid #cfe0ea;padding:6px 8px;font-size:12px;text-align:left;vertical-align:top}</style></head><body>
    <h1>Data Campaign SAPA Sesama</h1><p>${daftar.length} campaign · dicetak ${new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}<br><small>Khusus admin. Berkas ini dapat memuat NIK, alamat, dan nomor telepon; simpan dengan aman.</small></p>
    <table><tr>${kolom.map(k=>"<th>"+esc(k[1])+"</th>").join("")}</tr>
    ${daftar.map(c=>"<tr>"+kolom.map(k=>"<td>"+esc(k[2](c)??"")+"</td>").join("")+"</tr>").join("")}
    </table><script>window.print()<\/script></body></html>`);
    w.document.close();
  }
}
let campaignDikerjakan=null;
function barisTombolCampaign(id){
  const c=daftarCampaign.find(x=>x.id===id); if(!c) return "";
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">
    <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(id)||0},'ubah')">Ubah &amp; Rincian</button>
    <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(id)||0},'pencairan')">Pencairan</button>
    <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(id)||0},'laporan')">Kabar Terbaru</button>
    <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(id)||0},'donasi')">Donasi Masuk</button>
    <a class="btn btn-kecil btn-abu" style="text-decoration:none" href="https://sapasesama.github.io/${esc(encodeURIComponent(c.slug||c.id))}" target="_blank" rel="noopener">Lihat di Website</a>
    <button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(id)||0},'data')">Akses Perbaikan Data</button>
    <button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(id)||0},'berkas')">Akses Perbaikan Berkas</button>
    <button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(id)||0},'keduanya')">Akses Data &amp; Berkas</button>
  </div>`;
}
function gambarTombolSamping(){
  const html=campaignDikerjakan?barisTombolCampaign(campaignDikerjakan):"";
  ["tombolSampingCampaign","tombolSampingKabar"].forEach(id=>{ const el=document.getElementById(id); if(el) el.innerHTML=html; });
}
function kelolaCampaign(id,tujuan){
  campaignDikerjakan=id; gambarTombolSamping();
  tampilKelompok((tujuan==="pencairan"||tujuan==="donasi")?"keuangan":"kerja");
  const c=daftarCampaign.find(x=>x.id===id);
  if(tujuan==="ubah"){ pindahTab("campaign"); ubahCampaign(id); }
  else if(tujuan==="pencairan"){ bukaKeuangan("pencairan"); const el=document.getElementById("pcCampaign"); if(el) el.value=id;
    if(c){ document.getElementById("cariPcCampaign").value=(c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id); sesuaikanPosPencairan(c); }
    window.scrollTo({top:0,behavior:"smooth"}); }
  else if(tujuan==="laporan"){ pindahTab("laporan"); resetFormKabar();
    if(c){ document.getElementById("lCampaignCari").value=(c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id); pilihCampaignKabar(); }
    window.scrollTo({top:0,behavior:"smooth"}); }
  else if(tujuan==="donasi"){ bukaKeuangan("donasi");
    const cari=document.getElementById("cariDonasi"); if(cari) cari.value="";
    const sel=document.getElementById("saringDonasiCampaign"); if(sel) sel.value=String(id);
    if(typeof gambarDonasi==="function") gambarDonasi();
    window.scrollTo({top:0,behavior:"smooth"}); }
}


function tampilKelompok(kelompok){
  [["navKerja","kerja"],["navSapa","sapa"],["navKeuangan","keuangan"],["navPengguna","pengguna"],["navTampilan","tampilan"]].forEach(([id,k])=>{
    document.getElementById(id).classList.toggle("sembunyi",kelompok!==k);
  });
  [["kelompokKerja","kerja"],["kelompokSapa","sapa"],["kelompokKeuangan","keuangan"],["kelompokPengguna","pengguna"],["kelompokTampilan","tampilan"]].forEach(([id,k])=>{
    const b=document.getElementById(id), aktif=kelompok===k;
    b.style.background=aktif?"#fff":"transparent"; b.style.color=aktif?"#0a5a84":"#fff"; b.style.border=aktif?"0":"1.5px solid rgba(255,255,255,.7)";
  });
}
function pindahKelompok(kelompok){
  tampilKelompok(kelompok);
  if(kelompok==="keuangan") bukaKeuangan("donasi");
  else if(kelompok==="pengguna"){ pindahTab("pengguna"); muatPengguna(); }
  else pindahTab(kelompok==="kerja"?"beranda":kelompok==="sapa"?"program-sapa":"banner-utama");
  if(kelompok==="sapa") gambarProgramSapa();
}
/* Bagian Keuangan terpisah dari pekerjaan campaign: Donasi Masuk,
   donasi manual menunggu persetujuan, Pencairan, Laporan Keuangan,
   dan Kwitansi membuka tab/bagian yang sudah ada, tanpa mengubah
   fungsi pencatatan, persetujuan, pencairan, laporan, atau kwitansi. */
function bukaKeuangan(bagian){
  pindahTab((bagian==="donasi"||bagian==="menunggu")?"donasi":"pencairan");
  document.querySelectorAll("#navKeuangan button").forEach(b=>b.classList.toggle("aktif",b.id==="keuangan-"+bagian));
  const tujuan=bagian==="menunggu"?document.getElementById("panelDonasiMenunggu")
    :bagian==="laporan"?document.getElementById("bagianLaporanKeuangan")
    :bagian==="kwitansi"?document.getElementById("bagianKwitansi"):null;
  if(tujuan&&tujuan.innerHTML.trim()!=="") tujuan.scrollIntoView({behavior:"smooth",block:"start"});
  else window.scrollTo({top:0,behavior:"smooth"});
}
function siapkanSaringProgramSapa(){
  const selKategori=document.getElementById("saringKategoriProgramSapa");
  if(!selKategori) return;
  if(selKategori.options.length<=1){
    selKategori.innerHTML='<option value="">Semua kategori</option>'+Object.keys(POHON_KATEGORI).map(k=>`<option value="${esc(k)}">${esc(k)}</option>`).join("");
  }
  aturSubkategoriProgramSapa();
}
function aturSubkategoriProgramSapa(){
  const selKategori=document.getElementById("saringKategoriProgramSapa");
  const selSubkategori=document.getElementById("saringSubkategoriProgramSapa");
  if(!selKategori||!selSubkategori) return;
  const kategori=selKategori.value;
  const pilihanSebelumnya=selSubkategori.value;
  const subkategori=POHON_KATEGORI[kategori]||[];
  selSubkategori.innerHTML='<option value="">Semua subkategori</option>'+subkategori.map(k=>`<option value="${esc(k)}">${esc(k)}</option>`).join("");
  selSubkategori.value=subkategori.includes(pilihanSebelumnya)?pilihanSebelumnya:"";
  selSubkategori.disabled=!kategori;
}
function resetSaringProgramSapa(){
  const cari=document.getElementById("cariProgramSapa");
  const selKategori=document.getElementById("saringKategoriProgramSapa");
  if(cari) cari.value="";
  if(selKategori) selKategori.value="";
  aturSubkategoriProgramSapa();
  gambarProgramSapa();
}
function gambarProgramSapa(){
  siapkanSaringProgramSapa();
  const kata=(document.getElementById("cariProgramSapa")?.value||"").trim().toLowerCase();
  const kategori=document.getElementById("saringKategoriProgramSapa")?.value||"";
  const subkategori=document.getElementById("saringSubkategoriProgramSapa")?.value||"";
  const semuaProgram=daftarCampaign.filter(c=>c.penggalang==="SAPA Sesama");
  let daftar=semuaProgram;
  if(kategori) daftar=daftar.filter(c=>indukCampaignAdmin(c)===kategori);
  if(subkategori) daftar=daftar.filter(c=>c.subkategori===subkategori||c.kategori===subkategori);
  if(kata) daftar=daftar.filter(c=>(c.judul+" "+c.kategori+" "+(c.subkategori||"")+" #"+(c.slug||"")).toLowerCase().includes(kata));
  const jumlah=document.getElementById("jumlahProgramSapa");
  if(jumlah){
    const keterangan=[kategori,subkategori].filter(Boolean).join(" — ");
    jumlah.textContent=`Menampilkan ${daftar.length} dari ${semuaProgram.length} program SAPA Sesama${keterangan?" · "+keterangan:""}.`;
  }
  document.getElementById("listProgramSapa").innerHTML=daftar.length?daftar.map(c=>`
    <div style="display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 0;border-top:1px solid #e6f0f4">
      ${urlAman(c.foto)?`<img src="${urlAman(c.foto)}" alt="" style="width:84px;height:56px;object-fit:cover;border-radius:8px;flex:none">`:""}
      <div style="flex:1;min-width:0"><b>${esc(c.judul)}</b><br><small style="color:#6b7f8d">${esc(indukCampaignAdmin(c))}${c.subkategori&&c.subkategori!==indukCampaignAdmin(c)?" — "+esc(c.subkategori):c.kategori!==indukCampaignAdmin(c)?" — "+esc(c.kategori):""} · ${esc(c.status)} · terkumpul ${rupiah(c.terkumpul||0)} · dicairkan ${rupiah(c.dicairkan||0)}</small></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;width:100%">
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'ubah')">Ubah &amp; Rincian</button>
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'pencairan')">Ajukan Pencairan</button>
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'laporan')">Kabar Terbaru</button>
        <button class="btn btn-kecil" onclick="kelolaCampaign(${Number(c.id)||0},'donasi')">Donasi Masuk</button>
        <a class="btn btn-kecil btn-abu" style="text-decoration:none" href="https://sapasesama.github.io/${esc(encodeURIComponent(c.slug||c.id))}" target="_blank">Lihat di Website</a>
        <button class="btn btn-kecil" style="background:#c62828" onclick="hapusCampaign(${Number(c.id)||0})">Hapus Campaign</button>
      </div>
    </div>`).join(""):((kata||kategori||subkategori)?"Tidak ada campaign SAPA Sesama yang cocok dengan pencarian atau saringan.":"Belum ada campaign SAPA Sesama.");
}

function pindahTab(tab){
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("aktif", b.dataset.tab===tab));
  ["dashboard","beranda","campaign","pengajuan","pengguna","peran","kanal","pencairan","donasi","laporan","program-sapa","banner-utama","video","statistik","relawan","atur","pemberitahuan"].forEach(t=>{
    const el=document.getElementById("tab-"+t);
    if(el) el.classList.toggle("sembunyi", t!==tab);
  });
}

function hitungJudul(input){
  const n=input.value.length, el=document.getElementById("hitungJudul");
  el.textContent=n+" / 80 karakter"+(n>=60&&n<=80?" — ideal":n>80?" — kepanjangan":"");
  el.style.color=(n>=60&&n<=80)?"#1faa6b":"#6b7f8d";
}
function pratinjauFoto(input){
  const img=document.getElementById("pratinjauSampul");
  if(input.files && input.files[0]){ img.src=URL.createObjectURL(input.files[0]); img.classList.remove("sembunyi"); }
}
function pratinjauFotoUrl(url){
  const img=document.getElementById("pratinjauSampul");
  if(url && /^https?:\/\//.test(url)){ img.src=url; img.classList.remove("sembunyi"); }
}
async function mampatkanFoto(f){
  if(!f.type.startsWith("image/") || f.type==="image/svg+xml") return f;
  try{
    const bmp = await createImageBitmap(f);
    const maksLebar = 1200;
    const skala = Math.min(1, maksLebar / bmp.width);
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.round(bmp.width * skala);
    kanvas.height = Math.round(bmp.height * skala);
    kanvas.getContext("2d").drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
    let kualitas = 0.85, blob = null;
    do{
      blob = await new Promise(r => kanvas.toBlob(r, "image/jpeg", kualitas));
      kualitas -= 0.1;
    }while(blob && blob.size > 1024*1024 && kualitas >= 0.4);
    if(blob && blob.size < f.size) return new File([blob], f.name.replace(/\.[^.]+$/, "") + ".jpg", {type:"image/jpeg"});
  }catch(e){}
  return f;
}
async function unggahFoto(fileInputId){
  if(!bolehTulis("campaign","sapa","tampilan","kabar")) throw new Error("Jobdesk akunmu tidak boleh mengunggah berkas ke panel ini.");
  let f = document.getElementById(fileInputId).files[0];
  if (!f) return null;
  f = await mampatkanFoto(f);
  const nama = Date.now() + "-" + f.name.replace(/[^a-zA-Z0-9.]+/g,"-");
  const { error } = await sb.storage.from("media").upload(nama, f, { upsert: true });
  if (error) throw new Error("Unggah foto gagal: " + "terjadi kesalahan");
  return sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
}
async function fotoDariForm(fileId, urlId){
  const up = await unggahFoto(fileId);
  return up || document.getElementById(urlId).value.trim() || null;
}
function pilihPcCampaign(){
  const kata=document.getElementById("cariPcCampaign").value.trim().toLowerCase();
  const c=daftarCampaign.find(x=>(((x.nama_penerima||"")+" — "+x.judul+" #"+(x.slug||x.id)).toLowerCase()===kata))
       || daftarCampaign.find(x=>((x.nama_penerima||"")+" "+x.judul+" #"+(x.slug||x.id)).toLowerCase().includes(kata));
  if(c){ document.getElementById("pcCampaign").value=c.id; sesuaikanPosPencairan(c); }
}
function programCampaignAdmin(c,daftar){
  return String(c.jenis_campaign||"")==="program"||String(c.penggalang||"")==="SAPA Sesama";
}
/* Struktur terkunci: kesehatan satu penerima = pos kesehatan;
   program umum & non-kesehatan satu penerima = Kebutuhan Utama/Lainnya. */
function umumCampaignAdmin(c,daftar){
  return programCampaignAdmin(c,daftar)||indukCampaignAdmin(c)!=="Kesehatan";
}
function posUntukCampaign(c){
  const daftar=Array.isArray(c.rincian)?c.rincian:[];
  const kesehatan=!programCampaignAdmin(c,daftar)&&(String(c.kategori||"").toLowerCase().includes("kesehatan")||daftar.some(r=>["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(r[0])));
  const pribadi=String(c.jenis_pengaju||"").toLowerCase()==="pribadi";
  const baku=kesehatan
    ? ["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"]
    : ["Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping"];
  return baku.filter(nama=>!(pribadi&&nama==="Operasional Lembaga/Relawan Pendamping"));
}
function sesuaikanPosPencairan(c){
  const wadah=document.getElementById("pcDaftarPos"); if(!wadah||!c) return;
  const pos=posUntukCampaign(c);
  const nominal={}; standarkanRincianAdmin(c.rincian,umumCampaignAdmin(c,c.rincian)).forEach(r=>{ nominal[r[0]]=Number(r[1])||0; });
  wadah.innerHTML=pos.map(nama=>`<div style="border:1px solid #e3edf3;border-radius:10px;padding:10px 12px">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
      <span style="font-size:14px"><b>${esc(nama)}</b><br><small style="color:#5a7182">rencana ${rupiah(nominal[nama]||0)}${nominal[nama]?"":" (Rp0, tidak bisa dicairkan)"}</small></span>
      <b data-total-pos="${esc(nama)}" style="white-space:nowrap">Rp0</b>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#5a7182;margin-top:8px"><span style="flex:2 1 180px">Nama kebutuhan</span><span style="flex:1 1 110px">Nominal kebutuhan (Rp)</span><span style="flex:0 1 75px">Banyaknya</span><span style="flex:1 1 110px">Jumlah (Rp)</span><span style="width:62px"></span></div>
    <div data-sub-pos="${esc(nama)}" style="display:grid;gap:6px;margin-top:6px"></div>
    ${nominal[nama]?`<button type="button" class="btn btn-abu" style="margin-top:8px;padding:7px 12px" onclick="tambahSubCair(this)">+ Tambah Sub Rincian</button>`:""}
  </div>`).join("");
  wadah.querySelectorAll("[data-sub-pos]").forEach(w=>{ if(w.nextElementSibling) tambahSubCair(w.nextElementSibling,true); });
  hitungTotalPos();
  const bersih=Math.max(0,(c.terkumpul||0)-(c.iklan_terpakai||0)-(c.admin_bank_terpotong||0));
  const sisa=Math.max(0,bersih-Math.round(bersih*0.10)-Math.round(bersih*0.05)-(c.dicairkan||0));
  document.getElementById("pcInfoPos").textContent=c.judul+" · terkumpul "+rupiah(c.terkumpul||0)+" · sudah dicairkan "+rupiah(c.dicairkan||0)+" · sisa dana bersih "+rupiah(sisa);
}
function tambahSubCair(tombol,awal){
  const wadah=tombol.previousElementSibling; if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;flex-wrap:wrap;align-items:center";
  baris.innerHTML=`<input class="namaSubCairAdmin" placeholder="Nama kebutuhan, mis. Pembayaran tindakan operasi" style="flex:2 1 180px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="hargaSubCairAdmin" type="number" min="0" value="0" placeholder="Nominal kebutuhan (Rp)" oninput="hitungTotalPos()" style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="banyakSubCairAdmin" type="number" min="0" step="any" value="1" placeholder="Banyaknya" oninput="hitungTotalPos()" style="flex:0 1 75px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="jumlahSubCairAdmin" type="number" min="0" value="0" placeholder="Jumlah (Rp)" readonly style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px;background:#f4f8fa;font-weight:700">
    <button type="button" class="btn btn-abu" style="padding:7px 10px" onclick="this.parentElement.remove();hitungTotalPos()">Hapus</button>`;
  wadah.appendChild(baris);
  if(!awal) baris.querySelector("input").focus();
}
function bacaPosPencairan(){
  return [...document.querySelectorAll("#pcDaftarPos [data-sub-pos]")].map(wadah=>{
    const sub=[...wadah.children].map(baris=>{
      const harga=Math.max(0,Number(baris.querySelector(".hargaSubCairAdmin")?.value||0));
      const banyak=Math.max(0,Number(baris.querySelector(".banyakSubCairAdmin")?.value||0));
      const jumlah=Math.round(harga*banyak);
      const el=baris.querySelector(".jumlahSubCairAdmin"); if(el) el.value=jumlah;
      return [baris.querySelector(".namaSubCairAdmin")?.value.trim()||"",jumlah,harga,banyak];
    }).filter(r=>r[1]>0);
    return [wadah.dataset.subPos,sub.reduce((a,r)=>a+r[1],0),sub];
  }).filter(r=>r[1]>0);
}
function hitungTotalPos(){
  const daftar=bacaPosPencairan();
  document.querySelectorAll("#pcDaftarPos [data-total-pos]").forEach(el=>{
    const r=daftar.find(x=>x[0]===el.dataset.totalPos);
    el.textContent=rupiah(r?r[1]:0);
  });
  const total=daftar.reduce((a,r)=>a+r[1],0);
  const el=document.getElementById("pcTotalPos"); if(el) el.textContent=rupiah(total);
  return total;
}
function isiPilihanCampaign(){
  const pc=document.getElementById("pcCampaign");
  if(pc) pc.innerHTML=daftarCampaign.map(c=>`<option value="${Number(c.id)||0}">${esc(c.judul)}</option>`).join("");
  const dl=document.getElementById("daftarPcCampaign");
  if(dl) dl.innerHTML=daftarCampaign.map(c=>`<option value="${esc((c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id))}"></option>`).join("");
  document.getElementById("bDaftarCampaign").innerHTML = daftarCampaign.map(c=>`<option value="${esc(c.judul)} · #${esc(c.slug||c.id)} · ${esc(c.penggalang||"")}"></option>`).join("");
  const dlK=document.getElementById("daftarLCampaign");
  if(dlK) dlK.innerHTML=daftarCampaign.map(c=>`<option value="${esc((c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id))}"></option>`).join("");
}

function formatCerita(depan,belakang){
  document.getElementById("cCerita").focus();
  if(depan==="**") document.execCommand("bold");
  else if(depan==="*") document.execCommand("italic");
  else if(depan==="## ") document.execCommand("formatBlock",false,"h3");
  else if(depan==="- ") document.execCommand("insertUnorderedList");
  else if(depan==="> ") document.execCommand("formatBlock",false,"blockquote");
}
function ukuranCeritaAdmin(ukuran){
  const ed=document.getElementById("cCerita");
  const pilihan=window.getSelection();
  if(!gayaUkuranCerita(ukuran)||!pilihan||!pilihan.rangeCount||pilihan.isCollapsed||
     !ed.contains(pilihan.anchorNode)||!ed.contains(pilihan.focusNode)){
    alert("Blok dulu kata atau paragraf yang mau diubah ukurannya, lalu tekan Kecil, Normal, Besar, atau Judul.");
    ed.focus(); return;
  }
  const rentang=pilihan.getRangeAt(0);
  const isi=rentang.extractContents();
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
function sisipLinkCerita(){
  const dipilih=window.getSelection().toString();
  if(!dipilih){ alert("Blok dulu kata yang mau dijadikan link, misalnya: Sumber: Kemensos"); return; }
  const url=prompt('Alamat link untuk "'+dipilih+'":',"https://");
  if(!url) return;
  if(!/^https?:\/\//i.test(url.trim())){ alert("Alamat link harus diawali http:// atau https://"); return; }
  document.execCommand("createLink",false,url.trim());
}
/* Posisi kursor terakhir di editor cerita disimpan terus, karena klik
   tombol Sisipkan Foto dan unggahan asinkron menghilangkan seleksi;
   tanpa ini foto selalu masuk di awal cerita sesudah ed.focus(). */
let rentangTerakhirCeritaAdmin=null;
document.addEventListener("selectionchange",()=>{
  const ed=document.getElementById("cCerita"), pilihan=window.getSelection();
  if(ed&&pilihan&&pilihan.rangeCount&&ed.contains(pilihan.anchorNode)&&ed.contains(pilihan.focusNode))
    rentangTerakhirCeritaAdmin=pilihan.getRangeAt(0).cloneRange();
});


/* Tempelan dari Word/Google Docs/dokumen lain dibersihkan otomatis saat
   menempel: gaya jarak baris/tinggi/font dari sumber dibuang supaya
   tulisan tidak berdempetan/bertumpuk; isi dan format baku dipertahankan.
   Tempelan teks polos masuk apa adanya. */
document.addEventListener("paste",e=>{
  const ed=document.getElementById("cCerita");
  if(!ed||!ed.contains(e.target)) return;
  const data=e.clipboardData; if(!data) return;
  const html=data.getData("text/html"), teks=data.getData("text/plain");
  if(!html&&!teks) return;
  e.preventDefault();
  if(html) document.execCommand("insertHTML",false,bersihkanHtmlCerita(html));
  /* Teks polos berpenanda naskah ([[foto:]], **tebal**, ## judul,
     paragraf kosong) dibersihkan sama seperti tempelan Word, supaya
     penanda mentah tidak tampil; teks biasa masuk apa adanya. */
  else if(/\[\[foto:|\*\*|^## |\n[ \t]*\n/m.test(teks))
    document.execCommand("insertHTML",false,bersihkanHtmlCerita(esc(teks)));
  else document.execCommand("insertText",false,teks);
});

/* Enter turun menjadi paragraf baru yang terlihat: pemisah paragraf
   baku dipaksa <p> (bukan <div>), dan paragraf kosong hasil Enter
   dipastikan berisi <br> serta terlihat, supaya kursor benar-benar
   pindah ke baris baru dan tidak tampak tertinggal di huruf lama.
   Shift+Enter tetap pindah baris biasa; Enter saat menyusun huruf
   (IME) tidak diganggu. */
document.addEventListener("keydown",e=>{
  const ed=document.getElementById("cCerita");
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
    ["B","Tebal",()=>formatCerita('**','**'),14],
    ["I","Miring",()=>formatCerita('*','*')],
    ["Judul kecil","Judul kecil",()=>formatCerita('## ','')],
    ["\u2022 Poin","Daftar poin",()=>formatCerita('- ','')],
    ["Kutipan","Kutipan",()=>formatCerita('> ','')],
    ["Kecil","Huruf kecil",()=>ukuranCeritaAdmin('kecil'),12],
    ["Normal","Huruf normal",()=>ukuranCeritaAdmin('normal')],
    ["Besar","Huruf besar",()=>ukuranCeritaAdmin('besar'),15],
    ["Judul","Ukuran judul",()=>ukuranCeritaAdmin('judul'),16],
    ["Link","Link",()=>sisipLinkCerita()],
    ["Sisipkan Foto","Sisipkan foto di posisi kursor terakhir",()=>document.getElementById('cFotoSisipFile').click()]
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
    const ed=document.getElementById("cCerita"), pilihan=window.getSelection();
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
function sisipkanFotoDiKursorAdmin(ed,url){
  ed.focus();
  const pilihan=window.getSelection();
  let rentang=rentangTerakhirCeritaAdmin;
  if(!rentang||!ed.contains(rentang.startContainer)||!ed.contains(rentang.endContainer)){
    rentang=document.createRange(); rentang.selectNodeContents(ed); rentang.collapse(false);
  }else rentang=rentang.cloneRange();
  rentang.collapse(false);
  pilihan.removeAllRanges(); pilihan.addRange(rentang);
  document.execCommand("insertHTML",false,'<img src="'+url+'" style="max-width:100%;border-radius:12px;margin:14px auto;display:block"><p><br></p>');
  if(pilihan.rangeCount&&ed.contains(pilihan.anchorNode))
    rentangTerakhirCeritaAdmin=pilihan.getRangeAt(0).cloneRange();
}
async function sisipFotoCerita(){
  if(!wajibJobdesk(["campaign","sapa"],"menyisipkan foto cerita")) return;
  const status=document.getElementById("cFotoSisipStatus");
  const ed=document.getElementById("cCerita");
  if(ed.querySelectorAll("img").length>=20){ status.textContent="Maksimal 20 foto dalam satu cerita."; document.getElementById("cFotoSisipFile").value=""; return; }
  status.textContent="Mengunggah...";
  try{
    const url=await unggahFoto("cFotoSisipFile");
    if(!url){ status.textContent="Pilih foto dulu."; return; }
    sisipkanFotoDiKursorAdmin(ed,url);
    status.textContent="Foto tersisip ("+ed.querySelectorAll("img").length+"/20).";
  }catch(e){ status.textContent=e.message; }
  document.getElementById("cFotoSisipFile").value="";
}
async function imporWordCerita(){
  const input=document.getElementById("cWordFile");
  const status=document.getElementById("cWordStatus");
  const kabari=(teks,jenis)=>{
    status.textContent=teks;
    status.style.color=jenis==="berhasil"?"#137a43":jenis==="gagal"?"#c0392b":jenis==="belum"?"#9a6a00":"#0a5a84";
  };
  try{
    if(!wajibJobdesk(["campaign","sapa"],"mengimpor cerita dari Word")){ input.value=""; return; }
    if(!window.SAPAImporWord) throw new Error("Fitur Impor Word belum termuat. Muat ulang halaman ini, lalu coba lagi.");
    await window.SAPAImporWord.impor({
      file:input.files[0],
      editor:document.getElementById("cCerita"),
      esc,
      status:kabari,
      unggahFoto:async(blob)=>{
        if(!bolehTulis("campaign","sapa")) throw new Error("Jobdesk akunmu tidak boleh mengunggah foto cerita.");
        const nama="cerita-word/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
        const {error}=await sb.storage.from("media").upload(nama,blob,{contentType:"image/jpeg"});
        if(error) throw new Error("penyimpanan foto menolak unggahan");
        return sb.storage.from("media").getPublicUrl(nama).data.publicUrl;
      }
    });
  }catch(e){ kabari(e.pesanPengguna||e.message||"Impor Word gagal. Cerita lama tidak berubah, coba lagi.","gagal"); }
  input.value="";
}
function ceritaKeTeks(){
  const N=String.fromCharCode(10);
  const ed=document.getElementById("cCerita");
  /* Konversi rekursif: format bersarang (tebal di dalam tautan, miring
     di dalam tebal, foto di dalam paragraf) tidak diratakan menjadi
     textContent, dan tebal yang membungkus banyak paragraf ditulis
     per paragraf agar tidak menjadi **...** raksasa yang rusak. */
  function bungkus(isi,penanda){
    return isi.split(new RegExp(N+"{2,}")).map(bagian=>{
      const inti=bagian.trim();
      if(!inti) return bagian;
      const depan=bagian.match(/^\s*/)[0], belakang=bagian.match(/\s*$/)[0];
      return depan+penanda+inti+penanda+belakang;
    }).join(N+N);
  }
  function jalan(node){
    if(node.nodeType===3) return node.textContent.replace(/\u00a0/g," ");
    if(node.nodeType!==1) return "";
    const tag=node.tagName.toLowerCase();
    if(tag==="img") return node.src?N+N+"[[foto:"+node.src+"]]"+N+N:"";
    if(tag==="br") return N;
    if(node.hasAttribute&&node.hasAttribute("data-jeda-paragraf")) return N+N;
    const isi=[...node.childNodes].map(jalan).join("");
    if(tag==="span"){
      const dariData=String(node.getAttribute("data-ukuran")||"").toLowerCase();
      const cocokGaya=String(node.getAttribute("style")||"").match(/font-size\s*:\s*(13|14|15|16|18|20|22|24)px/i);
      const ukuran=gayaUkuranCerita(dariData)?dariData:({"13":"kecil","14":"kecil","15":"normal","16":"normal","18":"besar","20":"besar","22":"judul","24":"judul"}[cocokGaya?cocokGaya[1]:""]||"");
      return ukuran&&isi.trim()?"[[ukuran:"+ukuran+"]]"+isi+"[[/ukuran]]":isi;
    }
    if(tag==="a"){
      const href=node.href||"";
      return /^(https?:\/\/|mailto:)/i.test(href)&&isi.trim()
        ? "["+isi.trim()+"]("+href+")" : isi;
    }
    if(tag==="b"||tag==="strong") return bungkus(isi,"**");
    if(tag==="i"||tag==="em") return bungkus(isi,"*");
    if(tag==="h3") return N+N+"## "+isi.trim()+N+N;
    if(tag==="blockquote")
      return N+N+isi.trim().split(N).map(b=>"> "+b.trim()).join(N)+N+N;
    if(tag==="li") return N+"- "+isi.trim()+N;
    if(["p","div","ul","ol","section","article","figure","figcaption",
        "table","tr"].includes(tag)) return isi+N+N;
    return isi;
  }
  return jalan(ed).split(N).map(x=>x.trimEnd()).join(N)
    .replace(new RegExp(N+"{3,}","g"),N+N).trim();
}
function teksKeCerita(teks){
  const ed=document.getElementById("cCerita");
  /* Satu jalur untuk semua format tersimpan (HTML editor, teks
     penanda foto/tebal/judul, campuran keduanya):
     pembersih yang sama dengan tempelan Word membuka semuanya
     menjadi tampilan editor, penanda mentah tidak pernah tampil. */
  const mentah=String(teks||"");
  ed.innerHTML=bersihkanHtmlCerita(
    /<(div|p|img|br|a|b|strong|span|h3|blockquote|li|ul|ol)[\s>]/i.test(mentah)
      ? mentah : esc(mentah));
}
/* ---------- Campaign ---------- */
async function muatCampaign(){
  const lengkap=bolehTulis("campaign","sapa");
  const { data, error } = lengkap
    ? await bacaRpcAdmin("campaign_admin_lengkap",{},()=>sb.from("campaigns").select("*").order("id",{ascending:false}))
    : await bacaRpcAdmin("campaign_admin_ringkas",{},()=>sb.from("campaigns").select("id,judul,slug,kategori,subkategori,penggalang,target,terkumpul,donatur,sisa_hari,tanggal_berakhir,prioritas,foto,galeri,cerita,ajakan_singkat,rincian,status,terverifikasi,tingkat_verifikasi,dicairkan,iklan_terpakai,admin_bank_terpotong,jenis_pengaju,jenis_campaign,nama_penerima,wilayah_tampil,diagnosa,diagnosis").order("id",{ascending:false}));
  if (error) return pesan("panelPesan", "terjadi kesalahan", false);
  daftarCampaign = data || [];
  gambarKelola();
  isiPilihanCampaign();
}

let saringanCampaign="semua";

const POS_BAKU=["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan","Kebutuhan Utama Program","Kebutuhan Lainnya","Subsidi Silang Program","Operasional Lembaga/Relawan Pendamping","Operasional Yayasan SAPA (maks 10%)","Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)","Estimasi Biaya Optimasi/Iklan"];
const POS_YAYASAN="Operasional Yayasan SAPA (maks 10%)";
const POS_PLATFORM="Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)";
const POS_IKLAN="Estimasi Biaya Optimasi/Iklan";
function normalSubAdmin(sub){
  const jumlahLama=Number(sub&&sub[1])||0;
  const harga=sub&&sub[2]!=null?Math.max(0,Number(sub[2])||0):jumlahLama;
  const banyak=sub&&sub[3]!=null?Math.max(0,Number(sub[3])||0):1;
  return [sub?sub[0]||"":"",Math.round(harga*banyak),harga,banyak];
}
function labelSubAdmin(sub){ const x=normalSubAdmin(sub); return esc(x[0])+" ("+rupiah(x[2])+" × "+x[3]+")"; }
function nilaiPosAdmin(pos){ return pos[2]&&pos[2].length?pos[2].reduce((a,x)=>a+normalSubAdmin(x)[1],0):(Number(pos[1])||0); }
function ubahSubRincianAdmin(i,j,el,jenis){
  const sub=rincianAdmin[i][2][j]; if(!sub) return;
  if(jenis==="harga") sub[2]=Math.max(0,Number(el.value||0));
  if(jenis==="banyak") sub[3]=Math.max(0,Number(el.value||0));
  sub[1]=Math.round((Number(sub[2])||0)*(Number(sub[3])||0));
  const jumlah=el.parentElement.querySelector(".jumlahSubAdmin"); if(jumlah) jumlah.value=sub[1];
  hitungTotalRincianAdmin();
}
/* Pos yayasan (maks 10%) dan platform (5%) terhitung otomatis dari
   harapan capaian: dasar kebutuhan = 85%, yayasan 10%, platform 5%.
   Biaya iklan di luar dasar persen (persen dari dana bersih sesudah
   iklan), sama seperti rumus formulir penggalang. */
function sesuaikanPosPersenAdmin(){
  [POS_YAYASAN,POS_PLATFORM].forEach(nama=>{
    if(!rincianAdmin.some(pos=>pos[0]===nama)) rincianAdmin.push([nama,0,[]]);
  });
  let dasar=0, iklan=0;
  rincianAdmin.forEach(pos=>{
    if(pos[0]===POS_YAYASAN||pos[0]===POS_PLATFORM) return;
    if(pos[0]===POS_IKLAN) iklan+=nilaiPosAdmin(pos); else dasar+=nilaiPosAdmin(pos);
  });
  const bersih=dasar>0?Math.round(dasar/0.85):0;
  const yayasan=Math.round(bersih*0.10);
  const platform=bersih-dasar-yayasan;
  rincianAdmin.forEach(pos=>{
    if(pos[0]===POS_YAYASAN){ pos[1]=yayasan; pos[2]=[]; }
    if(pos[0]===POS_PLATFORM){ pos[1]=platform; pos[2]=[]; }
  });
  return {dasar,iklan,yayasan,platform,total:bersih+iklan};
}
let rincianAdmin=[];
let asalReview=false;
/* Standar rincian satu untuk semua campaign: tidak ada pos khusus
   per campaign. Sub pos khusus lama dipindah ke poin 1 Kebutuhan
   Utama Program (bila masih kosong) atau poin 2 Kebutuhan Lainnya;
   kesehatan perorangan mengikuti pos kesehatan baku. Total tetap. */
function standarkanRincianAdmin(terisi,program){
  const daftar=(terisi||[]).filter(x=>Array.isArray(x)).map(x=>x[0]==="Operasional Yayasan SAPA Tasikmalaya (maks 10%)"?[POS_YAYASAN,x[1],x[2]]:x);
  const kesehatan=!program;
  const nilai=r=>Array.isArray(r[2])&&r[2].length?r[2].reduce((s,x)=>s+normalSubAdmin(x)[1],0):(Number(r[1])||0);
  const utama=daftar.find(r=>r[0]==="Kebutuhan Utama Program");
  const utamaTerisi=utama?nilai(utama)>0:false;
  const targetKhusus=nama=>{
    const low=String(nama||"").toLowerCase();
    if(program) return utamaTerisi?"Kebutuhan Lainnya":"Kebutuhan Utama Program";
    if(low.includes("rumah sakit")||low.includes("operasi")||low.includes("tindakan medis")||low.includes("kemoterapi")) return "Biaya Rumah Sakit";
    if(low.includes("transport")||low.includes("akomodasi")||low.includes("penginapan")) return "Operasional Pengobatan";
    if(low.includes("penunjang")||low.includes("obat")||low.includes("alat bantu")||low.includes("susu khusus")) return "Kebutuhan Penunjang Pengobatan";
    return "Kebutuhan Lainnya";
  };
  const peta={};
  daftar.forEach(r=>{
    const nama=String(r[0]||""), subs=Array.isArray(r[2])?r[2].map(normalSubAdmin):[], nominal=nilai(r);
    let target=nama;
    if(program&&["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(nama)) target=targetKhusus(nama);
    else if(kesehatan&&nama==="Kebutuhan Utama Program") target="Kebutuhan Lainnya";
    else if(!POS_BAKU.includes(nama)) target=targetKhusus(nama);
    if(!peta[target]) peta[target]=[target,0,[]];
    peta[target][1]+=nominal;
    (subs.length?subs:(nominal>0&&target!==nama?[[nama,nominal,nominal,1]]:[])).forEach(x=>peta[target][2].push(x));
  });
  return POS_BAKU.filter(nama=>peta[nama]).map(nama=>peta[nama]);
}
function rincianBaku(terisi){
  const jenis=document.getElementById("cJenisCampaign")?document.getElementById("cJenisCampaign").value:"";
  const kategori=document.getElementById("cKategori")?document.getElementById("cKategori").value:"";
  const umum=jenis==="program"||indukKategori(kategori)!=="Kesehatan";
  const pos=umum?POS_BAKU.filter(n=>!["Biaya Rumah Sakit","Operasional Pengobatan","Kebutuhan Penunjang Pengobatan"].includes(n))
                :POS_BAKU.filter(n=>n!=="Kebutuhan Utama Program");
  const peta={}; standarkanRincianAdmin(terisi,umum).forEach(x=>{ peta[x[0]]=x; });
  return pos.map(nama=>peta[nama]||[nama,0,[]]);
}
const INFO_POS={
"Biaya Rumah Sakit":"Hanya untuk penerima manfaat yang TIDAK memiliki BPJS. Isi biaya perawatan di rumah sakit: rawat inap, tindakan/operasi, obat dari RS, dan pemeriksaan penunjang. Klik + Tambah Rincian untuk tiap kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis. Jika penerima punya BPJS, pos ini dikosongkan saja.",
"Operasional Pengobatan":"Biaya pendukung selama pengobatan di luar biaya rumah sakit: transport ke RS, makan dan penginapan pendamping, serta kebutuhan harian selama perawatan. Klik + Tambah Rincian untuk tiap kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.",
"Kebutuhan Penunjang Pengobatan":"Kebutuhan penunjang di luar rumah sakit, misalnya obat, susu khusus, popok, atau alat bantu. WAJIB berdasarkan resep/rekomendasi dokter. Pencairan dengan sistem reimburse wajib melampirkan kwitansi resmi. Klik + Tambah Rincian untuk tiap kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.",
"Kebutuhan Utama Program":"Kebutuhan inti program penerima manfaat: barang, bantuan, atau kegiatan utama yang menjadi tujuan campaign. Klik + Tambah Rincian untuk tiap kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.",
"Kebutuhan Lainnya":"Kebutuhan tambahan di luar pos utama. WAJIB diberi penjelasan pada nama sub rinciannya agar donatur paham peruntukannya. Kosongkan bila tidak ada. Klik + Tambah Rincian untuk tiap kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.",
"Subsidi Silang Program":"Bagian dana yang dialokasikan untuk membantu program lain yang lebih mendesak. Pos ini dan pengajuannya terpisah; isi hanya bila memang direncanakan. Klik + Tambah Rincian, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.",
"Operasional Lembaga/Relawan Pendamping":"Hanya untuk pengaju lembaga, relawan, atau komunitas (bukan pribadi). Berisi biaya pendampingan dan penyaluran, diisi manual sebagai sub rincian. Relawan/komunitas kecil maksimal 5% kecuali nominal wajar disetujui admin; lembaga tanpa batas persen tetapi tidak melebihi total kebutuhan penerima manfaat. Tidak ada penolakan otomatis, dinilai admin saat verifikasi. Klik + Tambah Rincian untuk tiap kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.",
"Operasional Yayasan SAPA (maks 10%)":"Biaya operasional yayasan, maksimal 10% dari dana bersih setelah biaya iklan dan admin bank. Berlaku sama untuk semua campaign termasuk zakat dan wakaf, kecuali ada kesepakatan dengan penerima manfaat. Nominalnya terhitung otomatis mengikuti total rincian/harapan capaian.",
"Pengembangan & Pemeliharaan Platform SAPA Sesama (5%)":"Biaya pengembangan dan pemeliharaan platform SAPA Sesama, 5% dari dana bersih setelah biaya iklan dan admin bank. Nominalnya terhitung otomatis mengikuti total rincian/harapan capaian.",
"Estimasi Biaya Optimasi/Iklan":"Perkiraan biaya iklan/optimasi penggalangan. Pos ini selalu tampil; isi Rp0 bila campaign tidak diiklankan. Klik + Tambah Rincian, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis."
};
function infoPos(nama){
  let latar=document.getElementById("modalInfoPos");
  if(!latar){
    latar=document.createElement("div");
    latar.id="modalInfoPos";
    latar.style.cssText="position:fixed;inset:0;background:rgba(10,40,60,.55);display:flex;align-items:center;justify-content:center;padding:18px;z-index:9999";
    latar.innerHTML=`<div style="background:#fff;border-radius:16px;max-width:480px;width:100%;padding:24px;box-shadow:0 18px 50px rgba(0,0,0,.25)">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="width:38px;height:38px;border-radius:50%;background:#0a5a84;color:#fff;font-weight:700;font-size:22px;display:flex;align-items:center;justify-content:center;flex:none">!</span>
        <div><div style="font-size:19px;font-weight:700;color:#0a5a84">Mohon Diperhatikan</div>
        <div id="modalInfoPosJudul" style="color:#5a7182;font-size:14px"></div></div>
      </div>
      <p id="modalInfoPosIsi" style="margin:16px 0 20px;line-height:1.7;color:#17303f"></p>
      <button type="button" class="btn" style="width:100%" onclick="document.getElementById('modalInfoPos').style.display='none'">Mengerti</button>
    </div>`;
    latar.addEventListener("click",e=>{ if(e.target===latar) latar.style.display="none"; });
    document.body.appendChild(latar);
  }
  document.getElementById("modalInfoPosJudul").textContent=nama;
  document.getElementById("modalInfoPosIsi").textContent=INFO_POS[nama]||"Klik + Tambah Rincian untuk menambahkan kebutuhan, lalu isi nama kebutuhan, nominal kebutuhan, dan banyaknya; jumlah terhitung otomatis.";
  latar.style.display="flex";
}
function gambarEditorRincian(){
  const el=document.getElementById("editorRincian"); if(!el) return;
  if(!rincianAdmin.length) rincianAdmin=rincianBaku([]);
  sesuaikanPosPersenAdmin();
  el.innerHTML=rincianAdmin.map((pos,i)=>`
    <div style="border:1px solid #d7e5ec;border-radius:12px;padding:12px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
        <b>${i+1}. ${esc(pos[0])} <button type="button" title="Cara pengisian" aria-label="Cara pengisian ${esc(pos[0])}" onclick="infoPos(${argJs(pos[0])})" style="width:20px;height:20px;border-radius:50%;border:none;background:#0a5a84;color:#fff;font-weight:700;font-size:13px;line-height:20px;cursor:pointer;vertical-align:middle">!</button></b>
        <span style="white-space:nowrap"><b>${rupiah(nilaiPosAdmin(pos))}</b>
</span>
      </div>
      ${(pos[0]===POS_YAYASAN||pos[0]===POS_PLATFORM)
        ? `<div style="color:#5a7182;font-size:13px;margin-top:8px">Terhitung otomatis ${pos[0]===POS_YAYASAN?"maks 10%":"5%"} dari harapan capaian, mengikuti total rincian secara realtime.</div>`
        : `<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#5a7182;margin-top:10px"><span style="flex:2 1 180px">Nama kebutuhan</span><span style="flex:1 1 110px">Nominal kebutuhan (Rp)</span><span style="flex:0 1 75px">Banyaknya</span><span style="flex:1 1 110px">Jumlah (Rp)</span><span style="width:38px"></span></div>
      <div style="display:grid;gap:8px;margin-top:6px">
      ${pos[2].map((subAwal,j)=>{const sub=normalSubAdmin(subAwal);rincianAdmin[i][2][j]=sub;return `<div style="display:flex;gap:8px;flex-wrap:wrap">
        <input value="${esc(sub[0])}" placeholder="Nama kebutuhan" style="flex:2 1 180px;min-width:0" oninput="rincianAdmin[${i}][2][${j}][0]=this.value">
        <input type="number" min="0" value="${sub[2]}" placeholder="Nominal kebutuhan (Rp)" style="flex:1 1 110px;min-width:0" oninput="ubahSubRincianAdmin(${i},${j},this,'harga')">
        <input type="number" min="0" step="any" value="${sub[3]}" placeholder="Banyaknya" style="flex:0 1 75px;min-width:0" oninput="ubahSubRincianAdmin(${i},${j},this,'banyak')">
        <input class="jumlahSubAdmin" type="number" min="0" value="${sub[1]}" placeholder="Jumlah (Rp)" readonly style="flex:1 1 110px;min-width:0;background:#f4f8fa;font-weight:700">
        <button type="button" class="btn btn-merah btn-kecil" onclick="hapusSubRincianAdmin(${i},${j})">×</button>
      </div>`}).join("")}
      </div>
      <button type="button" class="btn btn-kecil" style="margin-top:10px" onclick="rincianAdmin[${i}][2].push(['',0,0,1]);gambarEditorRincian()">+ Tambah Rincian</button>`}
    </div>`).join("") || '<p style="color:#6b7f8d">Belum ada pos. Tambahkan pos dari pilihan di bawah.</p>';
  hitungTotalRincianAdmin();
}
function hitungTotalRincianAdmin(){
  const hitung=sesuaikanPosPersenAdmin();
  const total=hitung.total;
  const el=document.getElementById("totalRincianAdmin");
  if(el) el.textContent="Total rincian / harapan capaian: "+rupiah(total);
  document.querySelectorAll("#editorRincian > div").forEach((blok,i)=>{
    const pos=rincianAdmin[i]; if(!pos) return;
    const b=blok.querySelector("span b"); if(b) b.textContent=rupiah(nilaiPosAdmin(pos));
  });
  const target=document.getElementById("cTarget");
  if(target&&hitung.dasar>0) target.value=total;
  return hitung;
}
async function hapusSubRincianAdmin(i,j){
  const sub=rincianAdmin[i]&&rincianAdmin[i][2][j]; if(!sub) return;
  const nama=(sub[0]||"").trim();
  if(!await konfirmasiSapa("Hapus rincian"+(nama?" \""+nama+"\"":" ini")+"?","Ya, Hapus")) return;
  rincianAdmin[i][2].splice(j,1); gambarEditorRincian();
}
function tambahPosRincian(){
  const el=document.getElementById("posBaru"); if(!el) return;
  const nama=el.value;
  if(!POS_BAKU.includes(nama)){ alert("Pos rincian harus mengikuti standar: masukkan ke Kebutuhan Utama Program atau Kebutuhan Lainnya."); return; }
  if(rincianAdmin.some(p=>p[0]===nama)){ alert("Pos itu sudah ada."); return; }
  rincianAdmin.push([nama,0,[]]); gambarEditorRincian();
}
function hapusPosRincian(i){ /* Pos baku tidak dihapus; kosongkan sub rinciannya bila tidak dipakai. */ gambarEditorRincian(); }
function rincianDariEditor(){
  sesuaikanPosPersenAdmin();
  return rincianAdmin.map(pos=>{
    if(pos[0]===POS_YAYASAN||pos[0]===POS_PLATFORM) return [pos[0],pos[1],[]];
    const sub=pos[2].map(normalSubAdmin).filter(x=>x[0].trim());
    return [pos[0], sub.length?sub.reduce((a,x)=>a+x[1],0):pos[1], sub];
  });
}

function unduhInstrumen(){
  const v=id=>{ const el=document.getElementById(id); return el?el.value.trim():""; };
  const baris=(label,nilai)=> nilai?`<tr><td style="width:260px;color:#5a7182">${esc(label)}</td><td><b>${esc(nilai)}</b></td></tr>`:"";
  const rincian=rincianDariEditor();
  const totalRincian=rincian.reduce((a,p)=>a+p[1],0);
  const slug=v("cSlug")||"campaign";
  const w=window.open("","_blank");
  if(!w){ alert("Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi."); return; }
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Instrumen-${esc(slug)}</title>
  <style>body{font-family:Arial,sans-serif;margin:32px;color:#17303f}h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 8px;color:#0a5a84}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cfe0ea;padding:7px 9px;font-size:13.5px;text-align:left;vertical-align:top}.kanan{text-align:right}</style></head><body>
  <h1>Instrumen Penggalangan Dana SAPA Sesama</h1>
  <p>Arsip lembaga · Dicetak ${new Date().toLocaleString("id-ID")}</p>
  <h2>Data Campaign</h2><table>
  ${baris("Judul campaign",v("cJudul"))}
  ${baris("Link campaign","sapasesama.github.io/"+slug)}
  ${baris("Kategori",v("cKategori"))}
  ${baris("Penggalang dana (tampil)",v("cPenggalang"))}
  ${baris("Target / harapan capaian",v("cTarget")?rupiah(Number(v("cTarget"))):"")}
  ${baris("Sisa hari",v("cSisa"))}
  ${baris("Status",v("cStatus"))}
  ${baris("Tingkat verifikasi",v("cTerverifikasi"))}
  ${baris("Biaya iklan terpakai",rupiah(Number(v("cIklanTerpakai")||0)))}
  ${baris("Biaya admin bank manual di luar potongan Midtrans",rupiah(Number(v("cAdminBank")||0)))}
  ${baris("Dana sudah dicairkan",rupiah(Number(v("cDicairkan")||0)))}
  </table>
  <h2>Data Pengajuan</h2><table>
  ${baris("Jenis pengaju",v("cJenisPengaju"))}
  ${baris("Jenis campaign",v("cJenisCampaign"))}
  ${baris("Nama lembaga/komunitas",v("cNamaLembaga"))}
  </table>
  <h2>${v("cJenisCampaign")==="program"?"Program":"Penerima Manfaat"}</h2><table>
  ${baris(v("cJenisCampaign")==="program"?"Nama program":"Nama penerima manfaat / program",v("cNamaPenerima"))}
  ${v("cJenisCampaign")==="program"?"":baris("NIK penerima manfaat",v("cNikPenerima"))}
  ${baris("Alamat lengkap penerima",v("cAlamatPenerima"))}
  ${baris("No telepon/WhatsApp penerima",v("cTeleponPenerima"))}
  ${baris("Wilayah yang ditampilkan",v("cWilayah"))}
  ${baris("Hasil diagnosis",v("cDiagnosis"))}
  ${baris("Usia penerima manfaat",v("cUsia"))}
  </table>
  <h2>Penggalang Dana</h2><table>
  ${baris("Nama penggalang (sesuai KTP)",v("cNamaPenggalang"))}
  ${baris("NIK penggalang",v("cNikPenggalang"))}
  ${baris("Alamat lengkap penggalang",v("cAlamatPenggalang"))}
  ${baris("No telepon/WhatsApp penggalang",v("cTeleponPenggalang"))}
  ${baris("Hubungan penggalang dengan penerima",v("cHubungan")||v("cHubunganPilih"))}
  </table>
  <h2>Rincian Penggunaan Dana</h2>
  <table><tr><th>Pos / Sub rincian</th><th class="kanan">Nominal</th></tr>
  ${rincian.map((pos,i)=>`<tr><td><b>${i+1}. ${esc(pos[0])}</b></td><td class="kanan"><b>${rupiah(pos[1])}</b></td></tr>`+
    pos[2].map((sub,j)=>`<tr><td style="padding-left:28px">${String.fromCharCode(97+j)}. ${labelSubAdmin(sub)}</td><td class="kanan">${rupiah(normalSubAdmin(sub)[1])}</td></tr>`).join("")).join("")}
  <tr><td><b>Total rincian</b></td><td class="kanan"><b>${rupiah(totalRincian)}</b></td></tr></table>
  <h2>Cerita &amp; Latar Belakang Program</h2>
  <div style="font-size:13.5px;line-height:1.7;text-align:justify;text-justify:inter-word">${bersihkanHtmlCerita(document.getElementById("cCerita").innerHTML)}</div>
  <script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
}
function sesuaikanJenisCampaignAdmin(){
  const program=document.getElementById("cJenisCampaign").value==="program";
  /* Program (banyak penerima): tidak ada identitas penerima perorangan,
     jadi NIK dan Nomor KK penerima disembunyikan dan tidak wajib diisi.
     Kolom nama tetap ada sebagai Nama program, wilayah tetap tampil. */
  ["cNikPenerima","cKkPenerima","cAlamatPenerima","cTeleponPenerima","cDiagnosis","cBpjsStatus","cBpjsKelas","cBpjsNomor","cBpjsIuran","cUsia"].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&el.parentElement) el.parentElement.style.display=program?"none":"";
  });
  const labelNama=document.getElementById("labelNamaPenerima");
  if(labelNama) labelNama.textContent=program?"Nama program":"Nama penerima manfaat / nama program";
  const judulPenerima=document.getElementById("judulPenerimaManfaat");
  if(judulPenerima) judulPenerima.textContent=program?"Program":"Penerima Manfaat";
  if(program){ document.getElementById("cJenisPengaju").value="platform"; }
  ["cNamaPenggalang","cNikPenggalang","cAlamatPenggalang","cTeleponPenggalang","cHubungan","cNamaLembaga","cSamaPenggalang"].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&el.parentElement) el.parentElement.style.display=program?"none":"";
  });
  if(typeof rincianAdmin!=="undefined"&&rincianAdmin.length&&document.getElementById("editorRincian")){
    rincianAdmin=rincianBaku(rincianDariEditor()); gambarEditorRincian();
  }
  if(typeof sesuaikanTidakTerbatasAdmin==="function") sesuaikanTidakTerbatasAdmin();
}
const KUNCI_DRAFT_ADMIN="draftAdminSapa";
const KOLOM_DRAFT_ADMIN=["cJudul","cSlug","cKategori","cSubkategori","cJenisCampaign","cJenisPengaju","cPenggalang","cTarget","cSisa","cBerakhir","cStatus","cPrioritas","cTerverifikasi","cFotoUrl","cNamaPenerima","cNikPenerima","cKkPenerima","cAlamatPenerima","cTeleponPenerima","cWilayah","cDiagnosis","cAjakan","cUsia","cNamaLembaga","cNamaPenggalang","cNikPenggalang","cAlamatPenggalang","cTeleponPenggalang"];
function programSapaSesamaAdmin(){
  const penggalang=document.getElementById("cPenggalang");
  return !!penggalang&&penggalang.value.trim()==="SAPA Sesama";
}
function batasBerakhirPublikAdmin(){
  const batas=new Date(); batas.setHours(0,0,0,0); batas.setDate(batas.getDate()+365);
  return batas.getFullYear()+"-"+String(batas.getMonth()+1).padStart(2,"0")+"-"+String(batas.getDate()).padStart(2,"0");
}
function sesuaikanTidakTerbatasAdmin(){
  const tidak=document.getElementById("cTidakTerbatas"), tanggal=document.getElementById("cBerakhir"), keterangan=document.getElementById("keteranganTidakTerbatas");
  if(!tidak||!tanggal) return;
  const programSapa=programSapaSesamaAdmin();
  tidak.disabled=!programSapa;
  if(!programSapa) tidak.checked=false;
  tanggal.max=programSapa?"":batasBerakhirPublikAdmin();
  tanggal.disabled=programSapa&&tidak.checked;
  if(programSapa&&tidak.checked) tanggal.value="";
  if(keterangan) keterangan.textContent=programSapa?"Centang “Tidak terbatas” untuk mengosongkan tanggal berakhir program SAPA Sesama.":"Tidak terbatas hanya untuk program SAPA Sesama. Penggalang publik maksimal 1 tahun.";
}
async function simpanDraftAdmin(){
  if(!wajibJobdesk(["campaign","sapa"],"menyimpan draft campaign")) return;
  const isi={cerita:document.getElementById("cCerita").innerHTML,rincian:rincianDariEditor(),disimpan:new Date().toISOString(),cTidakTerbatas:document.getElementById("cTidakTerbatas").checked};
  KOLOM_DRAFT_ADMIN.forEach(id=>{ const el=document.getElementById(id); if(el) isi[id]=el.value; });
  try{ localStorage.setItem(KUNCI_DRAFT_ADMIN,JSON.stringify(isi)); }
  catch(e){ pesan("pesanSimpanCampaign","Draft gagal disimpan di browser ini (penyimpanan penuh/diblokir). Salin isian pentingmu dulu, lalu coba Simpan Campaign lagi.",false); return; }
  pesan("pesanSimpanCampaign","Draft campaign tersimpan di browser ini. Belum tampil publik; draft dibuka kembali otomatis saat panel dimuat, atau lewat tombol Buka Draft Tersimpan.",true);
}
/* Draft yang dulu hanya disimpan kini dibaca kembali ke formulir.
   Hanya mengisi formulir kosong (tidak menimpa campaign yang sedang diubah);
   paksa=true dari tombol Buka Draft Tersimpan. */
async function muatDraftAdmin(paksa){
  let isi=null;
  try{ isi=JSON.parse(localStorage.getItem(KUNCI_DRAFT_ADMIN)||"null"); }catch(e){ isi=null; }
  if(!isi||typeof isi!=="object"){ if(paksa) alert("Belum ada draft campaign tersimpan di browser ini."); return false; }
  const idEl=document.getElementById("cId"), judulEl=document.getElementById("cJudul");
  if(!paksa&&((idEl&&idEl.value)||(judulEl&&judulEl.value.trim()))) return false;
  if(paksa&&idEl&&idEl.value&&!await konfirmasiSapa("Formulir sedang mengubah campaign lain. Ganti isinya dengan draft tersimpan?","Ya, Buka Draft")) return false;
  if(idEl) idEl.value="";
  KOLOM_DRAFT_ADMIN.forEach(id=>{ const el=document.getElementById(id); if(el&&isi[id]!==undefined) el.value=isi[id]; });
  const katDraft=document.getElementById("cKategori"), subDraft=document.getElementById("cSubkategori");
  if(katDraft&&subDraft){
    if(katDraft.value==="Fasilitas Umum"&&POHON_KATEGORI["Kesehatan"].includes(subDraft.value)&&!POHON_KATEGORI["Fasilitas Umum"].includes(subDraft.value)) katDraft.value="Kesehatan";
    else if(!POHON_KATEGORI[katDraft.value]) katDraft.value=indukKategori(katDraft.value);
  }
  document.getElementById("cTidakTerbatas").checked=!!isi.cTidakTerbatas; sesuaikanTidakTerbatasAdmin();
  if(typeof sesuaikanPengaju==="function") sesuaikanPengaju();
  if(typeof sesuaikanJenisCampaignAdmin==="function") sesuaikanJenisCampaignAdmin();
  /* sesuaikan* dapat mengubah cJenisPengaju/cPenggalang; pulihkan nilai draft. */
  ["cJenisPengaju","cPenggalang"].forEach(id=>{ const el=document.getElementById(id); if(el&&isi[id]!==undefined) el.value=isi[id]; });
  rincianAdmin=rincianBaku(Array.isArray(isi.rincian)?isi.rincian:[]);
  gambarEditorRincian();
  document.getElementById("cCerita").innerHTML=bersihkanHtmlCerita(isi.cerita||"");
  const fotoUrl=document.getElementById("cFotoUrl");
  if(fotoUrl&&fotoUrl.value) pratinjauFotoUrl(fotoUrl.value);
  const kapan=isi.disimpan?new Date(isi.disimpan).toLocaleString("id-ID"):"";
  pesan("panelPesan","Draft campaign tersimpan"+(kapan?" ("+kapan+")":"")+" sudah dibuka kembali di formulir Pengajuan & Perubahan Program. Periksa isinya, lalu Terbitkan bila sudah lengkap.");
  return true;
}
function hapusDraftAdmin(){ try{ localStorage.removeItem(KUNCI_DRAFT_ADMIN); }catch(e){} }
function pesanGagalSimpanCampaign(error){
  const kode=String((error&&error.code)||"");
  const teks=[error&&error.message,error&&error.details,error&&error.hint].filter(Boolean).join(" ");
  const rendah=teks.toLowerCase();
  if(kode==="23502"&&(rendah.includes("tanggal_berakhir")||rendah.includes("sisa_hari")))
    return "Campaign belum tersimpan: pilihan “Tidak terbatas” belum diterima database karena tanggal berakhir/sisa hari masih wajib diisi di server. Isianmu tetap utuh; hubungi Founder agar perbaikan database dijalankan, lalu klik Terbitkan lagi tanpa mengubah isian.";
  if(kode==="23502")
    return "Campaign belum tersimpan: ada kolom wajib yang ditolak server ("+teks+"). Isianmu tetap utuh; lengkapi bagian itu lalu klik Terbitkan lagi.";
  if(kode==="23505"||rendah.includes("duplicate key")||rendah.includes("already exists"))
    return "Campaign belum tersimpan: link program sudah dipakai campaign lain. Ganti link program, lalu klik Terbitkan lagi.";
  if(kode==="23514")
    return "Campaign belum tersimpan: ada isian yang melanggar aturan data server ("+teks+"). Isianmu tetap utuh; perbaiki isian yang disebut lalu klik Terbitkan lagi.";
  if(kode==="42501"||rendah.includes("row-level security")||rendah.includes("permission denied"))
    return "Campaign belum tersimpan: akun ini tidak punya izin mengubah campaign tersebut. Masuk dengan akun admin yang berhak, lalu klik Terbitkan lagi.";
  if(kode==="PGRST204"||rendah.includes("could not find")&&rendah.includes("column"))
    return "Campaign belum tersimpan: struktur database belum cocok dengan formulir ("+teks+"). Isianmu tetap utuh; hubungi Founder agar database diselaraskan.";
  if(rendah.includes("jwt")||rendah.includes("session")||rendah.includes("not authenticated"))
    return "Campaign belum tersimpan: sesi masuk sudah berakhir. Masuk lagi, lalu klik Terbitkan lagi.";
  if(rendah.includes("failed to fetch")||rendah.includes("network"))
    return "Campaign belum tersimpan: koneksi ke server terputus. Periksa internet, lalu klik Terbitkan lagi; isianmu tetap utuh.";
  return "Campaign belum tersimpan karena server menolak perubahan"+(kode?" (kode "+kode+")":"")+(teks?": "+teks:"")+". Isianmu tetap utuh; coba klik Terbitkan lagi, dan bila tetap gagal sampaikan pesan ini ke Founder.";
}

/* Aturan kunci campaign (keputusan SAPA 2 Januari 2027): campaign yang
   tingkat verifikasinya "Terverifikasi & Dioptimasi" terkunci otomatis
   untuk penggalang dana publik. Admin tetap dapat mengubahnya, tetapi
   admin di bawah Founder sampai Pengawas (tingkat > 2) hanya dengan
   persetujuan (Acc) Founder sampai Pengawas lewat Kanal Admin, mengikuti
   pola permintaan hapus permanen yang sudah ada. Persetujuan berlaku
   sekali pakai: sesudah perubahan tersimpan, permintaannya ditandai
   selesai. Mengembalikan true bila perubahan boleh dilanjutkan. */
async function accUbahCampaignTerkunci(campaign,ringkasan){
  if(!campaign||campaign.tingkat_verifikasi!=="optimasi") return true;
  if((window.tingkatAdmin??4)<=2) return true;
  const {data:sesi}=await sb.auth.getSession();
  if(!sesi.session){ alert("Sesi masuk sudah berakhir. Masuk lagi dulu."); return false; }
  const email=sesi.session.user.email;
  const {data:disetujui,error:errCek}=await sb.from("kanal_admin").select("id")
    .eq("jenis","Ubah campaign terkunci").eq("campaign_id",campaign.id)
    .eq("dari_email",email).eq("status","disetujui")
    .order("id",{ascending:false}).limit(1);
  if(errCek){ alert("Gagal memeriksa persetujuan perubahan campaign terkunci. Coba lagi."); return false; }
  if(disetujui&&disetujui.length){ window.accTerkunciDipakai=disetujui[0].id; return true; }
  if(!await konfirmasiSapa("Campaign ini sudah Terverifikasi & Dioptimasi, datanya terkunci.\n\nPerubahan oleh admin di bawah Founder sampai Pengawas hanya boleh dengan persetujuan Founder sampai Pengawas. Kirim permintaan persetujuan ke Kanal Admin sekarang?\n\nPerubahan belum tersimpan. Sesudah disetujui, ulangi perubahan yang sama lalu klik Terbitkan lagi.","Ya, Minta Persetujuan")) return false;
  const {error}=await sb.from("kanal_admin").insert({jenis:"Ubah campaign terkunci",
    isi:"Campaign #"+campaign.id+" — "+(campaign.judul||"")+" (link #"+(campaign.slug||campaign.id)+") sudah Terverifikasi & Dioptimasi dan terkunci untuk penggalang dana publik. Admin meminta persetujuan mengubah datanya:\n"+(ringkasan||"-"),
    dari_email:email,status:"menunggu",campaign_id:campaign.id});
  if(error){ alert("Gagal mengirim permintaan persetujuan ke Kanal Admin. Coba lagi."); return false; }
  alert("Permintaan persetujuan sudah dikirim ke Kanal Admin untuk diputuskan Founder sampai Pengawas. Perubahan belum tersimpan; sesudah disetujui, ulangi perubahan yang sama lalu klik Terbitkan lagi.");
  return false;
}
async function tandaiAccTerkunciSelesai(){
  if(!window.accTerkunciDipakai) return;
  const id=window.accTerkunciDipakai; window.accTerkunciDipakai=null;
  await sb.from("kanal_admin").update({status:"selesai",dibaca:true}).eq("id",id).eq("status","disetujui");
}
async function simpanCampaign(){
  if(!wajibJobdesk(["campaign","sapa"],"menerbitkan/mengubah campaign")) return;
  const idAwal=document.getElementById("cId").value;
  const lamaTerkunci=idAwal?daftarCampaign.find(x=>x.id==idAwal):null;
  if(lamaTerkunci&&lamaTerkunci.tingkat_verifikasi==="optimasi"){
    const ringkasan="Judul: "+(lamaTerkunci.judul||"-")+" -> "+(document.getElementById("cJudul").value.trim()||"-")
      +"\nTingkat verifikasi: Terverifikasi & Dioptimasi -> "+document.getElementById("cTerverifikasi").value
      +"\nStatus: "+(lamaTerkunci.status||"-")+" -> "+document.getElementById("cStatus").value;
    if(!await accUbahCampaignTerkunci(lamaTerkunci,ringkasan)) return;
  }
  sesuaikanTidakTerbatasAdmin();
  if(!programSapaSesamaAdmin()&&document.getElementById("cBerakhir").value>batasBerakhirPublikAdmin())
    return pesan("pesanSimpanCampaign","Tanggal berakhir penggalang publik maksimal 1 tahun. Perbaiki tanggalnya, lalu terbitkan lagi.",false);
  /* Tanggal kosong tanpa centang Tidak terbatas tidak boleh diam-diam
     menjadi +90 hari: berhenti di sini dengan keterangan di bawah tombol. */
  if(!(programSapaSesamaAdmin()&&document.getElementById("cTidakTerbatas").checked)&&!document.getElementById("cBerakhir").value)
    return pesan("pesanSimpanCampaign",programSapaSesamaAdmin()?"Campaign belum diterbitkan: tanggal berakhir masih kosong. Centang “Tidak terbatas” untuk program SAPA Sesama tanpa batas waktu, atau isi tanggal berakhirnya, lalu klik Terbitkan lagi.":"Campaign belum diterbitkan: tanggal berakhir masih kosong. Isi tanggal berakhirnya (penggalang publik maksimal 1 tahun), lalu klik Terbitkan lagi. Pilihan “Tidak terbatas” hanya untuk program SAPA Sesama.",false);
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Terbitkan")) return;
  if(!mulaiAksi("simpanCampaign")){ alert("Campaign sedang disimpan. Tunggu sampai selesai."); return; }
  try{
    const id = document.getElementById("cId").value;
    const judul = document.getElementById("cJudul").value.trim();
    if (!judul) return pesan("pesanSimpanCampaign", "Judul campaign wajib diisi.", false);
    const foto = await fotoDariForm("cFotoFile","cFotoUrl");
    if(foto&&!urlAman(foto)) return pesan("pesanSimpanCampaign","Alamat foto sampul harus diawali http://, https://, atau assets/.",false);
    const lamaAwal = id ? daftarCampaign.find(x=>x.id==id) : null;
    const sudahIklan = lamaAwal && (lamaAwal.tingkat_verifikasi==="optimasi" || (lamaAwal.iklan_terpakai||0)>0);
    const data = {
      judul: (sudahIklan && !punyaJobdesk("campaign")) ? lamaAwal.judul : judul,
      slug: (sudahIklan && !punyaJobdesk("campaign") && lamaAwal.slug) ? lamaAwal.slug : (document.getElementById("cSlug").value.trim() || slugify(judul) + "-" + (id || Date.now())),
      kategori: document.getElementById("cKategori").value,
      penggalang: document.getElementById("cPenggalang").value.trim() || "SAPA Tasikmalaya",
      target: (()=>{ const r=rincianDariEditor(); const dasar=r.filter(x=>x[0]!==POS_YAYASAN&&x[0]!==POS_PLATFORM&&x[0]!==POS_IKLAN).reduce((a,x)=>a+x[1],0); return dasar>0?r.reduce((a,x)=>a+x[1],0):Number(document.getElementById("cTarget").value||0); })(),
      sisa_hari: (programSapaSesamaAdmin()&&document.getElementById("cTidakTerbatas").checked)?null:Math.max(0,Math.round((new Date(document.getElementById("cBerakhir").value+"T00:00:00")-new Date(new Date().toDateString()))/86400000)),
      tanggal_berakhir: (programSapaSesamaAdmin()&&document.getElementById("cTidakTerbatas").checked)?null:document.getElementById("cBerakhir").value,
      status: document.getElementById("cStatus").value,
      prioritas: document.getElementById("cPrioritas").value === "true",
      terverifikasi: document.getElementById("cTerverifikasi").value === "optimasi", tingkat_verifikasi: document.getElementById("cTerverifikasi").value,
      iklan_terpakai: Number(document.getElementById("cIklanTerpakai").value||0),
      admin_bank_manual: Number(document.getElementById("cAdminBank").value||0),
      galeri: (daftarCampaign.find(x=>x.id==document.getElementById("cId").value)||{}).galeri||[],
      rincian: rincianDariEditor(),
      cerita: ceritaKeTeks(),
      jenis_campaign: document.getElementById("cJenisCampaign").value,
      nama_penerima: document.getElementById("cNamaPenerima").value.trim()||null,
      nik_penerima: document.getElementById("cJenisCampaign").value==="program"?null:(document.getElementById("cNikPenerima").value.trim()||null),
      nomor_kk_penerima: document.getElementById("cJenisCampaign").value==="program"?null:(document.getElementById("cKkPenerima").value.trim()||null),
      alamat_penerima: document.getElementById("cAlamatPenerima").value.trim()||null,
      wilayah_tampil: document.getElementById("cWilayah").value.trim()||null,
      diagnosis: document.getElementById("cDiagnosis").value.trim()||null,
      diagnosa: document.getElementById("cDiagnosis").value.trim()||null,
      subkategori: document.getElementById("cSubkategori").value||null,
      bpjs_status: document.getElementById("cBpjsStatus").value||null,
      bpjs_kelas: document.getElementById("cBpjsKelas").value.trim()||null,
      bpjs_nomor: document.getElementById("cBpjsNomor").value.trim()||null,
      bpjs_iuran: Number(document.getElementById("cBpjsIuran").value)||0,
      pixel_meta: document.getElementById("cPixelMeta").value.trim()||null,
      tag_google: document.getElementById("cTagGoogle").value.trim()||null,
      ajakan_singkat: document.getElementById("cAjakan").value.trim()||null,
      usia_penerima: document.getElementById("cUsia").value.trim()||null,
      hubungan_penggalang: (document.getElementById("cHubunganPilih").value==="Lainnya"?document.getElementById("cHubungan").value.trim():document.getElementById("cHubunganPilih").value)||null,
      jenis_pengaju: document.getElementById("cJenisPengaju").value,
      telepon_penerima: document.getElementById("cTeleponPenerima").value.trim()||null,
      telepon_penggalang: document.getElementById("cTeleponPenggalang").value.trim()||null,
      nama_lembaga: document.getElementById("cNamaLembaga").value.trim()||null,
      nama_penggalang: document.getElementById("cNamaPenggalang").value.trim()||null,
      nik_penggalang: document.getElementById("cNikPenggalang").value.trim()||null,
      alamat_penggalang: document.getElementById("cAlamatPenggalang").value.trim()||null,
    };
    if (foto) data.foto = foto;
    const lamaC = id ? daftarCampaign.find(x=>x.id==id) : null;
    if (data.status === "selesai" && lamaC) {
      const bersih = Math.max(0,(lamaC.terkumpul||0)-data.iklan_terpakai-((lamaC.admin_bank_terpotong||0)-(lamaC.admin_bank_manual||0)+data.admin_bank_manual));
      data.kunci_yayasan = Math.round(bersih*0.10);
      data.kunci_platform = Math.round(bersih*0.05);
    } else { data.kunci_yayasan = null; data.kunci_platform = null; }
    const hasil = id ? await sb.from("campaigns").update(data).eq("id", id)
      : await sb.from("campaigns").insert(data).select("id").single();
    if (hasil.error) throw new Error(pesanGagalSimpanCampaign(hasil.error));
    const idTersimpan = id ? Number(id) : (hasil.data&&hasil.data.id);
    const dicairkanForm = Number(document.getElementById("cDicairkan").value||0);
    if(idTersimpan && dicairkanForm !== Number((lamaC&&lamaC.dicairkan)||0)){
      const rDicairkan = await sb.rpc("campaign_admin_dicairkan",{p_id:idTersimpan,p_nilai:dicairkanForm});
      if(rDicairkan.error && !rpcAdminBelumTerpasang(rDicairkan.error,"campaign_admin_dicairkan"))
        throw new Error("Campaign tersimpan, tetapi total dicairkan gagal diperbarui. Periksa kembali angka dicairkan.");
      if(rDicairkan.error){
        const {error:errDicairkan}=await sb.from("campaigns").update({dicairkan:dicairkanForm}).eq("id",idTersimpan);
        if(errDicairkan) throw new Error("Campaign tersimpan, tetapi total dicairkan gagal diperbarui. Periksa kembali angka dicairkan.");
      }
    }
    let kabarGagal=false;
    if(id&&lamaC){
      if(data.tingkat_verifikasi==="optimasi"&&lamaC.tingkat_verifikasi!=="optimasi") kabarGagal=!(await kabarOtomatisSapa(Number(id),"optimasi"))||kabarGagal;
      else if(data.tingkat_verifikasi!=="optimasi"&&lamaC.tingkat_verifikasi==="optimasi"&&data.status!=="selesai") kabarGagal=!(await kabarOtomatisSapa(Number(id),"iklanBerakhir"))||kabarGagal;
      if(data.status==="selesai"&&lamaC.status!=="selesai") kabarGagal=!(await kabarOtomatisSapa(Number(id),"berakhir"))||kabarGagal;
    }
    hapusDraftAdmin();
    await tandaiAccTerkunciSelesai();
    resetFormCampaign(true);
    pesan("pesanSimpanCampaign", kabarGagal?"Campaign tersimpan, tetapi kabar otomatisnya gagal diterbitkan. Terbitkan manual lewat Formulir Kabar Terbaru.":"Berhasil diterbitkan dan tersimpan.", !kabarGagal);
    await muatCampaign();
    if(asalReview){ asalReview=false; await muatPengajuan(); pindahTab("pengajuan"); }
  }catch(e){ pesan("pesanSimpanCampaign", e.message, false); }
  finally{ selesaiAksi("simpanCampaign"); }
}
function salinPenggalang(){
  const sama=document.getElementById("cSamaPenggalang").checked;
  const pasangan=[["cNamaPenerima","cNamaPenggalang"],["cNikPenerima","cNikPenggalang"],["cAlamatPenerima","cAlamatPenggalang"],["cTeleponPenerima","cTeleponPenggalang"]];
  pasangan.forEach(([a,b])=>{ const el=document.getElementById(b); if(sama) el.value=document.getElementById(a).value; el.disabled=sama; });
  if(sama) document.getElementById("cHubunganPilih").value="Diri sendiri";
  ikutiNamaPenggalang();
}
function ikutiNamaPenggalang(){
  const lembaga=document.getElementById("cNamaLembaga").value.trim();
  const nama=document.getElementById("cNamaPenggalang").value.trim();
  const tampil=document.getElementById("cPenggalang");
  if(lembaga) tampil.value=lembaga;
  else if(nama) tampil.value=nama;
}
function sesuaikanPengaju(){
  const jenis=document.getElementById("cJenisPengaju").value;
  const lembaga=jenis==="lembaga", komunitas=jenis==="komunitas";
  document.getElementById("barisNamaLembaga").classList.toggle("sembunyi",!(lembaga||komunitas));
  document.getElementById("labelNamaLembaga").textContent=lembaga?"Nama lembaga":"Nama komunitas";
  document.getElementById("labelNamaPenggalang").textContent=(lembaga||komunitas)?"Nama penanggung jawab (sesuai KTP)":"Nama penggalang (sesuai KTP)";
  document.getElementById("labelNikPenggalang").textContent=(lembaga||komunitas)?"NIK penanggung jawab (hanya admin)":"NIK penggalang (hanya admin)";
  document.getElementById("labelAlamatPenggalang").textContent=lembaga?"Alamat lembaga (hanya admin)":komunitas?"Alamat komunitas (hanya admin)":"Alamat lengkap penggalang (hanya admin)";
  ikutiNamaPenggalang();
  if(lembaga) document.getElementById("cHubunganPilih").value="Lembaga/Yayasan";
  if(komunitas) document.getElementById("cHubunganPilih").value="Komunitas";
  if(typeof sesuaikanTidakTerbatasAdmin==="function") sesuaikanTidakTerbatasAdmin();
}
function gambarHasilPerubahan(){
  const kata=(document.getElementById("cariPerubahan")?.value||"").trim().toLowerCase();
  const el=document.getElementById("hasilPerubahan");
  if(!kata){ el.innerHTML=""; return; }
  const daftar=daftarCampaign.filter(c=>(c.judul+" "+(c.nama_penerima||"")+" "+(c.slug||"")+" "+(c.penggalang||"")).toLowerCase().includes(kata)).slice(0,10);
  el.innerHTML=daftar.length?daftar.map(c=>`<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #e6f0f4"><div><b>${esc(c.judul)}</b><br><small style="color:#6b7f8d">${esc(c.nama_penerima||c.penggalang||"")} · ${esc(c.kategori)}</small></div><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-kecil" onclick="ubahCampaign(${Number(c.id)||0})">Pilih &amp; Ubah</button><button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(c.id)||0},'data')">Akses Perbaikan Data</button><button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(c.id)||0},'berkas')">Akses Perbaikan Berkas</button><button class="btn btn-abu btn-kecil" onclick="beriAksesCampaign(${Number(c.id)||0},'keduanya')">Akses Data &amp; Berkas</button></span></div>`).join(""):"Tidak ditemukan. Coba kata kunci lain.";
}
async function beriAksesCampaign(campaignId,akses){
  if(!wajibJobdesk(["campaign","sapa"],"membuka akses perbaikan campaign")) return;
  if(!["data","berkas","keduanya"].includes(akses)) return;
  const c=daftarCampaign.find(x=>x.id===campaignId); if(!c) return;
  if(!await accUbahCampaignTerkunci(c,"Membuka akses perbaikan "+akses+" untuk penggalang dana.")) return;
  const isi=prompt("Tuliskan data/berkas yang salah dan harus diperbaiki penggalang dana:","");
  if(isi===null) return;
  if(!isi.trim()){ alert("Keterangan perbaikan wajib ditulis agar penggalang dana tahu yang harus diperbaiki."); return; }
  const {data:ada,error:errAda}=await bacaRpcAdmin("pengajuan_admin_per_campaign",{p_campaign_id:campaignId},()=>
      sb.from("pengajuan").select("id").eq("campaign_id",campaignId).order("id",{ascending:false}).limit(1));
  if(errAda){ alert("Gagal memeriksa pengajuan campaign ini. Coba lagi."); return; }
  let error=null;
  if(ada&&ada.length){
    ({error}=await sb.from("pengajuan").update({akses_perbaikan:akses,catatan_admin:isi.trim(),status:"menunggu"}).eq("id",ada[0].id));
  } else {
    ({error}=await sb.from("pengajuan").insert({campaign_id:campaignId,email:c.email_pengaju,nama_pengaju:c.nama_penggalang||c.penggalang,whatsapp:c.telepon_penggalang,judul:c.judul,kategori:c.kategori,target:c.target,cerita:c.cerita,rincian:c.rincian,status:"menunggu",akses_perbaikan:akses,catatan_admin:isi.trim()}));
  }
  if(error){ alert("Gagal membuka akses perbaikan. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
  alert("Akses perbaikan "+(akses==="data"?"data":akses==="berkas"?"berkas":"data dan berkas")+" sudah dibuka untuk penggalang dana. Akses tertutup kembali sesudah perbaikan dikirim.");
  await tawarkanNotifikasiPenggalang({email:c.email_pengaju,whatsapp:c.telepon_penggalang,nama:c.nama_penggalang||c.penggalang,
    judul:"Akses Perbaikan Galang Dana Dibuka — SAPA Sesama",campaignId:campaignId,slug:c.slug||String(campaignId),
    pesan:"Admin membuka akses perbaikan "+(akses==="data"?"data":akses==="berkas"?"berkas":"data dan berkas")+" untuk galang dana \""+c.judul+"\".\n\nYang perlu diperbaiki:\n"+isi.trim()+"\n\nBuka akunmu, masuk Galang Dana Saya, lalu Kelola Galang Dana. Sesudah perbaikan dikirim, akses tertutup kembali dan admin mereview ulang."});
}
function ubahCampaign(id){
  const c = daftarCampaign.find(x=>x.id===id); if(!c) return;
  document.getElementById("judulFormCampaign").textContent = "Perubahan Program: " + c.judul;
  document.getElementById("cId").value = c.id;
  document.getElementById("cJudul").value = c.judul; document.getElementById("cSlug").value = c.slug || "";
  const sudahIklan = c.tingkat_verifikasi==="optimasi" || (c.iklan_terpakai||0)>0;
  const kontrolPenuh = punyaJobdesk("campaign");
  document.getElementById("cSlug").disabled = sudahIklan && !kontrolPenuh;
  document.getElementById("cSlugKunci").textContent = !sudahIklan
    ? "Link masih dapat diganti sebelum diiklankan."
    : kontrolPenuh ? "Sudah diiklankan: hanya admin kontrol penuh dan admin campaign yang dapat mengganti link."
    : "Link terkunci: sudah diiklankan.";
  document.getElementById("cJudul").disabled = sudahIklan && !kontrolPenuh;
  document.getElementById("hitungJudul").textContent = sudahIklan ? (kontrolPenuh ? "Sudah diiklankan: hanya admin kontrol penuh dan admin campaign yang dapat mengganti nama." : "Nama campaign terkunci: sudah diiklankan, tidak dapat diganti.") : "";
  document.getElementById("cKategori").value = indukCampaignAdmin(c);
  document.getElementById("cPenggalang").value = c.penggalang;
  document.getElementById("cTarget").value = c.target;
  document.getElementById("cSisa").value = c.sisa_hari??""; document.getElementById("cTidakTerbatas").checked=!c.tanggal_berakhir; document.getElementById("cBerakhir").value = c.tanggal_berakhir || ""; sesuaikanTidakTerbatasAdmin();
  document.getElementById("cStatus").value = c.status;
  document.getElementById("cPrioritas").value = String(c.prioritas);
  document.getElementById("cTerverifikasi").value = c.tingkat_verifikasi || (c.terverifikasi?"optimasi":"belum");
  document.getElementById("cIklanTerpakai").value = c.iklan_terpakai||0;
  document.getElementById("cAdminBank").value = c.admin_bank_manual||0;
  document.getElementById("cDicairkan").value = c.dicairkan||0;
  document.getElementById("cFotoUrl").value = c.foto || ""; pratinjauFotoUrl(c.foto || "");
  document.getElementById("cJenisCampaign").value = c.jenis_campaign || "program"; sesuaikanJenisCampaignAdmin();
  rincianAdmin=rincianBaku(c.rincian||[]);
  gambarEditorRincian();
  teksKeCerita(c.cerita || "");
  document.getElementById("cNamaPenerima").value = c.nama_penerima || "";
  document.getElementById("cNikPenerima").value = c.nik_penerima || "";
  document.getElementById("cKkPenerima").value = c.nomor_kk_penerima || "";
  document.getElementById("cAlamatPenerima").value = c.alamat_penerima || "";
  document.getElementById("cWilayah").value = c.wilayah_tampil || "";
  document.getElementById("cDiagnosis").value = c.diagnosis || c.diagnosa || "";
  document.getElementById("cSubkategori").value = c.subkategori || c.kategori || "";
  document.getElementById("cBpjsStatus").value = c.bpjs_status || "";
  document.getElementById("cBpjsKelas").value = c.bpjs_kelas || "";
  document.getElementById("cBpjsNomor").value = c.bpjs_nomor || "";
  document.getElementById("cBpjsIuran").value = c.bpjs_iuran || 0;
  document.getElementById("cPixelMeta").value = c.pixel_meta || "";
  document.getElementById("cTagGoogle").value = c.tag_google || "";
  document.getElementById("cAjakan").value = c.ajakan_singkat || "";
  document.getElementById("cUsia").value = c.usia_penerima || "";
  const hub=c.hubungan_penggalang||""; const opsiHub=["Diri sendiri","Keluarga","Tetangga","Relawan","Lembaga/Yayasan","Komunitas"];
  document.getElementById("cHubunganPilih").value=opsiHub.includes(hub)?hub:"Lainnya";
  document.getElementById("cHubungan").value=opsiHub.includes(hub)?"":hub;
  document.getElementById("cHubungan").classList.toggle("sembunyi",opsiHub.includes(hub));
  document.getElementById("cJenisPengaju").value=(c.jenis_campaign==="program"?"platform":(c.jenis_pengaju||"pribadi")); sesuaikanPengaju(); sesuaikanJenisCampaignAdmin();
  document.getElementById("cTeleponPenerima").value=c.telepon_penerima||"";
  document.getElementById("cTeleponPenggalang").value=c.telepon_penggalang||"";
  document.getElementById("cNamaLembaga").value=c.nama_lembaga||"";
  document.getElementById("cSamaPenggalang").checked=false; salinPenggalang();
  document.getElementById("cNamaPenggalang").value = c.nama_penggalang || "";
  ikutiNamaPenggalang();
  document.getElementById("cNikPenggalang").value = c.nik_penggalang || "";
  document.getElementById("cAlamatPenggalang").value = c.alamat_penggalang || "";
  /* ikutiNamaPenggalang() di atas dapat menimpa cPenggalang sesudah
     sesuaikanTidakTerbatasAdmin() terakhir, dan sesuaikan* di tengah dapat
     menimpa cPenggalang/melepas centang karena nilai lama formulir sebelum
     nama lembaga/penggalang campaign ini dimuat. Bila keduanya kosong,
     pulihkan penggalang tampil dari data campaign; tetapkan ulang centang
     dari data campaign, lalu sesuaikan enabled/disabled dengan penggalang akhir. */
  if(!document.getElementById("cNamaLembaga").value.trim()&&!document.getElementById("cNamaPenggalang").value.trim())
    document.getElementById("cPenggalang").value=c.penggalang||"";
  document.getElementById("cTidakTerbatas").checked=!c.tanggal_berakhir;
  if(c.tanggal_berakhir) document.getElementById("cBerakhir").value=c.tanggal_berakhir;
  sesuaikanTidakTerbatasAdmin();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function bukaKanalAdmin(){
  ["navKerja","navSapa","navKeuangan","navPengguna","navTampilan"].forEach(id=>document.getElementById(id).classList.add("sembunyi"));
  pindahTab("kanal");
  muatKanalAdmin();
}
function bukaAkunAdmin(){
  ["navKerja","navSapa","navKeuangan","navPengguna","navTampilan"].forEach(id=>document.getElementById(id).classList.add("sembunyi"));
  pindahTab("peran");
  if(typeof muatPeran==="function") muatPeran();
  window.scrollTo({top:0,behavior:"smooth"});
}
async function muatKanalAdmin(){
  const pimpinan=(window.tingkatAdmin??4)<=2;
  document.getElementById("formInstruksi").style.display=pimpinan?"grid":"none";
  const tombolAkun=document.getElementById("tombolAkunAdmin");
  if(tombolAkun) tombolAkun.style.display=pimpinan?"":"none";
  await gambarKinerjaWebsite();
  try{
    const {data:peran,error:errPeran}=await daftarPeranRingkas();
    if(errPeran) console.warn("Daftar admin untuk instruksi gagal dimuat:",errPeran.message);
    const sel=document.getElementById("instruksiUntuk");
    if(sel&&peran&&peran.length&&!sel.dataset.orang){
      sel.dataset.orang="1";
      peran.filter(a=>a.email).forEach(a=>{
        const o=document.createElement("option");
        o.value=a.email; o.textContent=(a.nama||a.email)+" ("+(a.jabatan||"admin")+")";
        sel.appendChild(o);
      });
    }
  }catch(e){ console.warn("Daftar admin untuk instruksi gagal dimuat:",e.message); }
  const {data,error}=await bacaRpcAdmin("kanal_admin_semua",{},()=>
    sb.from("kanal_admin").select("*").order("id",{ascending:false}).limit(100));
  const el=document.getElementById("listKanalAdmin"), elI=document.getElementById("listInstruksi");
  if(error){ el.textContent="Belum bisa dimuat: "+"terjadi kesalahan"; elI.textContent=""; return; }
  const semua=data||[];
  const notif=semua.filter(k=>k.jenis!=="Instruksi");
  const instruksi=semua.filter(k=>k.jenis==="Instruksi");
  el.innerHTML=notif.length?notif.map(k=>`<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;margin-bottom:10px;${k.dibaca?"opacity:.65":""}">
    <b>${esc(k.jenis)}</b> <span style="color:#5a7182">(${esc(k.status)})</span><br>
    <span style="font-size:13px;color:#5a7182">Dari ${esc(k.dari_email||"-")} · ${k.dibuat?new Date(k.dibuat).toLocaleString("id-ID"):""}</span>
    <p style="font-size:13.5px;margin:8px 0;white-space:pre-line">${esc(k.isi)}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
    ${k.status==="menunggu"&&/donasi manual/i.test(k.jenis||"")?`<button class="btn btn-kecil" onclick="pindahKelompok('keuangan');muatDonasi()">Buka Donasi Masuk untuk Approve/Tolak</button>`:k.status==="menunggu"&&pimpinan?`<button class="btn btn-kecil" onclick="putuskanKanalAdmin(${Number(k.id)||0},'disetujui')">Setujui</button><button class="btn btn-abu btn-kecil" onclick="putuskanKanalAdmin(${Number(k.id)||0},'ditolak')">Tolak</button>`:""}
    ${!k.dibaca?`<button class="btn btn-abu btn-kecil" onclick="tandaiKanalAdmin(${Number(k.id)||0},{dibaca:true})">Tandai Sudah Dibaca</button>`:""}
    </div>
  </div>`).join(""):"Belum ada notifikasi.";
  elI.innerHTML=instruksi.length?instruksi.map(k=>`<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;margin-bottom:10px;${k.status==="selesai"?"opacity:.65":""}">
    <b>Instruksi untuk ${esc({semua:"semua admin",campaign:"Admin Campaign",keuangan:"Admin Keuangan",tampilan:"Admin Tampilan"}[k.untuk]||k.untuk||"-")}</b> <span style="color:#5a7182">(${esc(k.status)})</span><br>
    <span style="font-size:13px;color:#5a7182">Dari ${esc(k.dari_email||"-")} · ${k.dibuat?new Date(k.dibuat).toLocaleString("id-ID"):""}</span>
    <p style="font-size:13.5px;margin:8px 0;white-space:pre-line">${esc(k.isi)}</p>
    ${k.balasan?`<p style="font-size:13.5px;margin:8px 0;background:#f4f9fb;border-radius:8px;padding:8px 10px;white-space:pre-line"><b>Balasan:</b> ${esc(k.balasan)}</p>`:""}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
    ${!k.dibaca&&k.status!=="selesai"?`<button class="btn btn-abu btn-kecil" onclick="tandaiKanalAdmin(${Number(k.id)||0},{dibaca:true})">Sudah Dibaca</button>`:""}
    ${k.status!=="selesai"?`<button class="btn btn-kecil" onclick="tandaiKanalAdmin(${Number(k.id)||0},{status:'selesai',dibaca:true})">Selesai</button>
    <button class="btn btn-abu btn-kecil" onclick="balasInstruksi(${Number(k.id)||0})">Balas</button>`:""}
    </div>
  </div>`).join(""):"Belum ada instruksi.";
}
async function tandaiKanalAdmin(id,ubah){
  const aman={};
  if(ubah&&typeof ubah==="object"){
    if("dibaca" in ubah) aman.dibaca=!!ubah.dibaca;
    if(ubah.status==="selesai") aman.status="selesai";
    if(typeof ubah.balasan==="string") aman.balasan=ubah.balasan.slice(0,4000);
  }
  if(!Object.keys(aman).length) return;
  const {error}=await sb.from("kanal_admin").update(aman).eq("id",id);
  if(error){ alert("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
  muatKanalAdmin();
}
async function balasInstruksi(id){
  const balasan=prompt("Balasan untuk instruksi ini (misalnya kendala yang dihadapi):","");
  if(balasan===null||!balasan.trim()) return;
  await tandaiKanalAdmin(id,{balasan:balasan.trim(),dibaca:true});
}
async function kirimInstruksi(){
  if(!pimpinanSaja("mengirim instruksi")) return;
  const isi=document.getElementById("instruksiIsi").value.trim();
  if(!isi){ alert("Tulis instruksinya dulu."); return; }
  const {data:sesi}=await sb.auth.getSession();
  if(!sesi.session){ alert("Sesi masuk sudah berakhir. Masuk lagi dulu."); return; }
  const {error}=await sb.from("kanal_admin").insert({jenis:"Instruksi",isi:isi,untuk:document.getElementById("instruksiUntuk").value,dari_email:sesi.session.user.email,status:"menunggu"});
  if(error){ alert("Gagal mengirim instruksi. Coba lagi."); return; }
  document.getElementById("instruksiIsi").value="";
  muatKanalAdmin();
}
async function gambarKinerjaWebsite(){
  const el=document.getElementById("kinerjaWebsite"); if(!el) return;
  const awalHari=new Date(); awalHari.setHours(0,0,0,0);
  const awalBulan=new Date(awalHari.getFullYear(),awalHari.getMonth(),1);
  const hasilKinerja=await satuRpcAdmin("ringkasan_admin",{},async()=>{
    const [a,b,c]=await Promise.all([
      sb.from("pengajuan").select("id",{count:"exact",head:true}).eq("status","menunggu"),
      sb.from("pencairan").select("id",{count:"exact",head:true}).eq("status","menunggu"),
      sb.from("donations").select("jumlah,status,dibuat_pada").eq("status","sukses").gte("dibuat_pada",awalBulan.toISOString())
    ]);
    const gagal=[a,b,c].find(r=>r.error);
    if(gagal) return {data:null,error:gagal.error};
    return {data:[{pengajuan_menunggu:a.count||0,pencairan_menunggu:b.count||0,
      donasi_hari_ini:(c.data||[]).filter(d=>new Date(d.dibuat_pada)>=awalHari).reduce((x,d)=>x+(d.jumlah||0),0),
      donasi_bulan_ini:(c.data||[]).reduce((x,d)=>x+(d.jumlah||0),0)}],error:null};
  });
  const ringkasanKinerja=hasilKinerja.data||{};
  const pengajuan={count:ringkasanKinerja.pengajuan_menunggu||0}, pencairan={count:ringkasanKinerja.pencairan_menunggu||0};
  const errKinerja=hasilKinerja.error?hasilKinerja:null;
  if(errKinerja) console.warn("Kinerja website sebagian gagal dimuat:",errKinerja.error.message);
  const aktif=daftarCampaign.filter(c=>c.status==="aktif").length;
  const donasiBulan=ringkasanKinerja.donasi_bulan_ini||0;
  const donasiHari=ringkasanKinerja.donasi_hari_ini||0;
  const kartu=(judul,nilai)=>`<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px"><div style="font-size:20px;font-weight:800;color:#0a5a84">${esc(nilai)}</div><div style="font-size:13px;color:#5a7182">${esc(judul)}</div></div>`;
  const segeraBerakhir=daftarCampaign.filter(c=>c.status==="aktif"&&c.tanggal_berakhir&&(new Date(c.tanggal_berakhir)-new Date())<7*86400000&&(new Date(c.tanggal_berakhir)-new Date())>=0).length;
  const peringatan=[];
  if((pengajuan.count||0)>0) peringatan.push(pengajuan.count+" pengajuan galang dana menunggu review.");
  if((pencairan.count||0)>0) peringatan.push(pencairan.count+" pengajuan pencairan menunggu pemeriksaan.");
  if(segeraBerakhir>0) peringatan.push(segeraBerakhir+" campaign berakhir dalam 7 hari ke depan.");
  el.innerHTML=(peringatan.length?`<div style="background:#fdf3e7;border:1px solid #f0d9b5;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px"><b>Perlu perhatian:</b><br>${peringatan.join("<br>")}</div>`:"")
    +(errKinerja?`<div class="pesan err">Sebagian angka kinerja gagal dimuat. Muat ulang Kanal Admin.</div>`:"")
    +`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    ${kartu("Campaign aktif",aktif)}
    ${kartu("Pengajuan menunggu review",pengajuan.count||0)}
    ${kartu("Pencairan menunggu",pencairan.count||0)}
    ${kartu("Donasi masuk hari ini",rupiah(donasiHari))}
    ${kartu("Donasi masuk bulan ini",rupiah(donasiBulan))}
  </div>`;
}
async function putuskanKanalAdmin(id,status){
  if(!pimpinanSaja("memutuskan permintaan Kanal Admin")) return;
  if(!["disetujui","ditolak"].includes(status)) return;
  if(!mulaiAksi("kanal-"+id)){ alert("Keputusan ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const {data:baris,error:errBaris}=await satuRpcAdmin("kanal_admin_satu",{p_id:id},async()=>{
      const r=await sb.from("kanal_admin").select("*").eq("id",id).single();
      return {data:r.data?[r.data]:null,error:r.error};
    });
    if(errBaris||!baris){ alert("Permintaan tidak ditemukan. Muat ulang Kanal Admin."); return; }
    if(baris.status!=="menunggu"){ alert("Permintaan ini sudah diputuskan ("+baris.status+"). Muat ulang Kanal Admin."); await muatKanalAdmin(); return; }
    if(status==="disetujui"&&baris.campaign_id&&/hapus/i.test(baris.jenis||"")){
      if(!await konfirmasiSapa("Setujui dan hapus campaign ini secara permanen sekarang? Tindakan ini tidak bisa dibatalkan.","Ya, Setujui")) return;
      const {error:errPengajuan}=await sb.from("pengajuan").delete().eq("campaign_id",baris.campaign_id);
      if(errPengajuan){ alert("Penghapusan pengajuan terkait gagal, campaign belum dihapus. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
      const {error:errHapus}=await sb.from("campaigns").delete().eq("id",baris.campaign_id);
      if(errHapus){ alert("Penghapusan campaign gagal. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
    } else if(!await konfirmasiSapa((status==="disetujui"?"Setujui":"Tolak")+" permintaan ini?\n\n"+(baris.jenis||"")+"\n"+String(baris.isi||"").slice(0,300),(status==="disetujui"?"Ya, Setujui":"Ya, Tolak"))) return;
    const {data:terubah,error}=await sb.from("kanal_admin").update({status:status,dibaca:true}).eq("id",id).eq("status","menunggu").select("id");
    if(error){ alert("Gagal menyimpan keputusan. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
    if(!terubah||!terubah.length){ alert("Permintaan ini baru saja diputuskan admin lain. Muat ulang Kanal Admin."); await muatKanalAdmin(); return; }
    /* Notifikasi keputusan untuk peminta, tampil di Kanal Admin. */
    let notifGagal=false;
    if(baris.dari_email){
      const {data:sesi}=await sb.auth.getSession();
      const {error:errNotif}=await sb.from("kanal_admin").insert({
        jenis:"Keputusan: "+(baris.jenis||"Permintaan Kanal Admin"),
        isi:"Permintaanmu "+(status==="disetujui"?"DISETUJUI":"DITOLAK")+".\n\nPermintaan awal:\n"+String(baris.isi||""),
        untuk:baris.dari_email,
        dari_email:sesi.session?sesi.session.user.email:null,
        status:status,campaign_id:baris.campaign_id||null});
      if(errNotif){ notifGagal=true; console.warn("Notifikasi keputusan gagal dicatat:",errNotif.message); }
    }
    alert((status==="disetujui"?"Permintaan disetujui dan sudah dilaksanakan.":"Permintaan ditolak.")+(notifGagal?" Catatan: notifikasi keputusan untuk peminta gagal dicatat, sampaikan manual.":" Keputusan tercatat sebagai notifikasi untuk peminta."));
    await muatKanalAdmin();
    if(typeof muatCampaign==="function") await muatCampaign();
  } finally{ selesaiAksi("kanal-"+id); }
}
async function mintaHapusPermanen(jenis,isi,campaignId){
  const {data:sesi}=await sb.auth.getSession();
  if(!sesi.session){ alert("Sesi masuk sudah berakhir. Masuk lagi dulu."); return false; }
  const {error}=await sb.from("kanal_admin").insert({jenis:jenis,isi:isi,dari_email:sesi.session.user.email,status:"menunggu",campaign_id:campaignId||null});
  if(error){ alert("Gagal mengirim permintaan ke Kanal Admin. Coba lagi."); return false; }
  alert("Penghapusan permanen tidak dilakukan langsung. Permintaan sudah dikirim ke Kanal Admin untuk diputuskan Founder sampai Pengawas.");
  return true;
}
async function hapusCampaign(id){
  if(!wajibJobdesk(["campaign","sapa"],"menghapus campaign")) return;
  const c=daftarCampaign.find(x=>x.id===id);
  if(!c){ alert("Campaign gagal dihapus karena datanya tidak ditemukan di daftar ini. Muat ulang halaman lalu coba lagi."); return; }
  const nama=c.judul||"campaign ini";
  const link="sapasesama.github.io/"+(c.slug||c.id);
  if((window.tingkatAdmin??4)>2){
    if(!await konfirmasiSapa("Minta penghapusan permanen campaign \""+nama+"\" ke Kanal Admin?\n\nLink: "+link+"\nCampaign belum terhapus sekarang. Penghapusan baru berjalan bila disetujui Founder sampai Pengawas di Kanal Admin.\n\nKlik Ya, Kirim Permintaan untuk mengirim, Batal untuk membatalkan.","Ya, Kirim Permintaan")) return;
    await mintaHapusPermanen("Hapus campaign","Campaign #"+id+" — "+nama+" (link #"+(c.slug||c.id)+")",id);
    return;
  }
  if(!await konfirmasiSapa("Hapus campaign \""+nama+"\" secara permanen?\n\nLink: "+link+"\nCampaign akan hilang dari website dan dari daftar ini. Tindakan ini tidak bisa dibatalkan.\n\nKlik Ya, Hapus untuk menghapus, Batal untuk membatalkan.","Ya, Hapus")) return;
  if(!mulaiAksi("hapus-campaign-"+id)) return;
  try{
    const { data, error } = await sb.from("campaigns").delete().eq("id", id).select("id");
    if(error||!data||!data.length){
      const gagal="Campaign \""+nama+"\" gagal dihapus. Campaign masih ada; muat ulang halaman lalu coba lagi.";
      pesan("panelPesan",gagal,false); alert(gagal); return;
    }
    if(campaignDikerjakan===id){ campaignDikerjakan=null; gambarTombolSamping(); }
    await muatCampaign(); gambarProgramSapa();
    const berhasil="Campaign \""+nama+"\" berhasil dihapus permanen dan sudah tidak tampil di website.";
    pesan("panelPesan",berhasil); alert(berhasil);
  } finally{ selesaiAksi("hapus-campaign-"+id); }
}
async function resetFormCampaign(tanpaTanya){
  if(!tanpaTanya && document.getElementById("cJudul").value.trim() && !await konfirmasiSapa("Kosongkan formulir untuk Pengajuan Program Baru? Isian yang belum disimpan akan hilang.","Ya, Bersihkan")) return;
  document.getElementById("judulFormCampaign").textContent = "Pengajuan Program Baru";
  ["cId","cJudul","cTarget","cFotoUrl","cNamaPenerima","cNikPenerima","cKkPenerima","cAlamatPenerima","cTeleponPenerima","cWilayah","cDiagnosis","cSubkategori","cAjakan","cUsia","cHubungan","cNamaPenggalang","cNikPenggalang","cAlamatPenggalang","cTeleponPenggalang","cariPerubahan"].forEach(i=>{const el=document.getElementById(i); if(el) el.value="";});
  document.getElementById("hasilPerubahan").innerHTML=""; document.getElementById("cCerita").innerHTML="";
  document.getElementById("pratinjauSampul").classList.add("sembunyi");
  document.getElementById("cFotoFile").value=""; document.getElementById("cSisa").value=90; document.getElementById("cTidakTerbatas").checked=false; document.getElementById("cBerakhir").value=new Date(Date.now()+90*86400000).toISOString().slice(0,10); sesuaikanTidakTerbatasAdmin();
  document.getElementById("cPenggalang").value="SAPA Tasikmalaya";
  const slugEl=document.getElementById("cSlug"); slugEl.value=""; slugEl.disabled=false;
  document.getElementById("cJudul").disabled=false; document.getElementById("hitungJudul").textContent="";
  document.getElementById("cSlugKunci").textContent="Link ditetapkan saat pendaftaran dan tidak dapat diganti.";
  rincianAdmin=rincianBaku([]); gambarEditorRincian();
}

/* ---------- Banner ---------- */
let semuaBanner=[];
async function muatBanner(){
  const { data, error } = await sb.from("banners").select("*, campaigns(judul)").order("urutan");
  const el=document.getElementById("listBanner");
  if (error){ if(el) el.textContent="Daftar banner belum bisa dimuat. Muat ulang halaman."; return; }
  semuaBanner=data||[];
  const maks=semuaBanner.reduce((m,b)=>Math.max(m,b.urutan||0),0);
  document.getElementById("bDaftarUrutan").innerHTML=Array.from({length:maks+3},(_,i)=>`<option value="${i}"></option>`).join("");
  if(!document.getElementById("bId")||!document.getElementById("bId").value) document.getElementById("bUrutan").value=maks+1;
  if(el) el.innerHTML = semuaBanner.length ? `<table><tr><th>Gambar</th><th>Tujuan Klik</th><th>Urutan</th><th>Aktif</th><th></th></tr>${
    semuaBanner.map(b=>`<tr><td>${urlAman(b.foto)?`<img class="thumb" style="width:120px;height:56px" src="${urlAman(b.foto)}" alt="">`:""}</td><td>${esc(b.campaigns?.judul||"—")}</td><td>${Number(b.urutan)||0}</td><td>${b.aktif?"Ya":"Tidak (nonaktif)"}</td><td style="white-space:nowrap"><button class="btn btn-kecil" onclick="editBanner(${Number(b.id)||0})">Edit</button> <button class="btn btn-abu btn-kecil" onclick="ubahAktifBanner(${Number(b.id)||0},${b.aktif?"false":"true"})">${b.aktif?"Nonaktifkan":"Aktifkan"}</button> <button class="btn btn-merah btn-kecil" onclick="hapusBanner(${Number(b.id)||0})">Hapus</button></td></tr>`).join("")}</table>` : "Belum ada banner. Selama kosong, beranda menampilkan banner bawaan (Wahyu).";
}
function editBanner(id){
  if(!wajibJobdesk(["tampilan"],"mengubah banner")) return;
  const b=semuaBanner.find(x=>x.id===id); if(!b) return;
  document.getElementById("bId").value=b.id;
  document.getElementById("bFotoUrl").value=b.foto||"";
  document.getElementById("bFotoFile").value="";
  document.getElementById("bUrutan").value=b.urutan||0;
  document.getElementById("bCampaign").value=b.campaign_id||"";
  const c=daftarCampaign.find(x=>x.id===b.campaign_id);
  document.getElementById("bCariCampaign").value=c?(c.judul+" · #"+(c.slug||c.id)+" · "+(c.penggalang||"")):"";
  document.getElementById("bCampaignTerpilih").textContent=c?("Terkait: "+c.judul+" · #"+(c.slug||c.id)+" · "+(c.penggalang||"")):"Belum terkait campaign.";
  document.getElementById("btnSimpanBanner").textContent="Simpan Perubahan Banner";
  document.getElementById("btnBatalBanner").classList.remove("sembunyi");
  document.getElementById("bFotoUrl").scrollIntoView({behavior:"smooth",block:"center"});
}
function batalEditBanner(){
  document.getElementById("bId").value="";
  document.getElementById("bFotoUrl").value=""; document.getElementById("bFotoFile").value="";
  document.getElementById("bCariCampaign").value=""; document.getElementById("bCampaign").value="";
  document.getElementById("bCampaignTerpilih").textContent="Belum terkait campaign.";
  document.getElementById("btnSimpanBanner").textContent="Simpan Banner";
  document.getElementById("btnBatalBanner").classList.add("sembunyi");
  muatBanner();
}
async function ubahAktifBanner(id,aktif){
  if(!wajibJobdesk(["tampilan"],aktif?"mengaktifkan banner":"menonaktifkan banner")) return;
  if(!await konfirmasiSapa(aktif?"Aktifkan banner ini di beranda?":"Nonaktifkan banner ini? Banner tidak tampil di beranda, tetapi datanya tetap tersimpan.",(aktif?"Ya, Aktifkan":"Ya, Nonaktifkan"))) return;
  if(!mulaiAksi("banner-aktif-"+id)) return;
  try{
    const {data,error}=await sb.from("banners").update({aktif:!!aktif}).eq("id",id).select("id");
    if(error||!data||!data.length){ pesan("panelPesan","Gagal mengubah status banner. Muat ulang daftar banner lalu coba lagi.",false); return; }
    pesan("panelPesan",aktif?"Banner diaktifkan dan tampil di beranda.":"Banner dinonaktifkan dan tidak tampil di beranda.");
    await muatBanner();
  } finally{ selesaiAksi("banner-aktif-"+id); }
}

function pilihBannerCampaign(){
  const teks=document.getElementById("bCariCampaign").value.trim().toLowerCase();
  const c=daftarCampaign.find(x=>teks===((x.judul+" · #"+(x.slug||x.id)+" · "+(x.penggalang||"")).toLowerCase()))
    || daftarCampaign.find(x=>teks && (x.judul+" #"+(x.slug||"")+" "+(x.penggalang||"")).toLowerCase().includes(teks));
  document.getElementById("bCampaign").value=c?c.id:"";
  document.getElementById("bCampaignTerpilih").textContent=c?("Terkait: "+c.judul+" · #"+(c.slug||c.id)+" · "+(c.penggalang||"")):"Belum terkait campaign.";
}
async function simpanBanner(){
  if(!wajibJobdesk(["tampilan"],"menyimpan banner")) return;
  const id=document.getElementById("bId")?document.getElementById("bId").value:"";
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  if(!mulaiAksi("simpanBanner")){ alert("Banner sedang disimpan. Tunggu sampai selesai."); return; }
  try{
    const foto = await fotoDariForm("bFotoFile","bFotoUrl");
    if (!foto) return pesan("panelPesan", "Banner wajib punya gambar.", false);
    if(!urlAman(foto)) return pesan("panelPesan", "Alamat gambar banner harus diawali http://, https://, atau assets/.", false);
    const urutan=Number(document.getElementById("bUrutan").value||0);
    if(!Number.isFinite(urutan)||urutan<0) return pesan("panelPesan", "Urutan tampil banner harus angka 0 atau lebih.", false);
    const isi={foto, campaign_id: document.getElementById("bCampaign").value || null, urutan};
    if(id){
      const lama=semuaBanner.find(b=>String(b.id)===String(id));
      const {data,error}=await sb.from("banners").update(isi).eq("id",id).select("id");
      if(error||!data||!data.length) throw new Error("Banner gagal diperbarui. Muat ulang daftar banner lalu coba lagi.");
      pesan("panelPesan", "Perubahan banner tersimpan."+(lama&&!lama.aktif?" Banner ini masih nonaktif; aktifkan dari daftar banner bila ingin ditampilkan.":""));
      batalEditBanner();
    } else {
      const { error } = await sb.from("banners").insert({...isi, aktif:true});
      if (error) throw new Error("Banner gagal disimpan. Coba lagi.");
      pesan("panelPesan", "Banner tersimpan dan aktif di beranda.");
      document.getElementById("bFotoUrl").value=""; document.getElementById("bFotoFile").value="";
      await muatBanner();
    }
  }catch(e){ pesan("panelPesan", e.message, false); }
  finally{ selesaiAksi("simpanBanner"); }
}
async function hapusBanner(id){
  if(!wajibJobdesk(["tampilan"],"menghapus banner")) return;
  if (!await konfirmasiSapa("Hapus banner ini permanen? Bila hanya ingin menyembunyikan sementara, pakai tombol Nonaktifkan.","Ya, Hapus")) return;
  if(!mulaiAksi("banner-hapus-"+id)) return;
  try{
    const {data,error}=await sb.from("banners").delete().eq("id",id).select("id");
    if(error||!data||!data.length){ pesan("panelPesan","Banner gagal dihapus. Muat ulang daftar banner lalu coba lagi.",false); return; }
    if(document.getElementById("bId")&&String(document.getElementById("bId").value)===String(id)) batalEditBanner();
    pesan("panelPesan","Banner dihapus.");
    await muatBanner();
  } finally{ selesaiAksi("banner-hapus-"+id); }
}

/* ---------- Donasi ---------- */

let semuaPengajuan=[];
function nomorWaInternasional(nomor){
  let n=String(nomor||"").replace(/\D/g,"");
  if(n.startsWith("62")) return n;
  if(n.startsWith("0")) return "62"+n.slice(1);
  if(n.startsWith("8")) return "62"+n;
  return n;
}
async function tawarkanNotifikasiPenggalang({email,whatsapp,nama,judul,pesan,campaignId,slug}){
  const sapaan=nama?("Halo "+nama+","):"Halo Sahabat SAPA,";
  const isi=sapaan+"\n\n"+pesan+"\n\nTerima kasih.\nAdmin SAPA Sesama\nMari Peduli, Mari Berbagi! Dari Kita untuk Sesama!";
  const wa=nomorWaInternasional(whatsapp);
  const kanal=wa?"whatsapp":"email";
  const tujuan=wa||email||"";
  if(!tujuan) return;
  let catatanId=null;
  const {data:catatan,error:errCatatan}=await sb.from("notifikasi_penggalang").insert({email:email||null,whatsapp:whatsapp||null,kanal:kanal,tujuan:tujuan,judul:judul,pesan:isi,status:"siap_dikirim",campaign_id:campaignId||null,slug:slug||null}).select("id").single();
  if(errCatatan) console.warn("Notifikasi penggalang gagal dicatat:",errCatatan.message);
  else if(catatan) catatanId=catatan.id;
  const mau=await konfirmasiSapa("Kirim pemberitahuan ini ke penggalang dana sekarang lewat "+(wa?"WhatsApp":"email")+"?\n\n"+isi,"Ya, Kirim");
  if(!mau) return;
  if(wa) window.open("https://wa.me/"+wa+"?text="+encodeURIComponent(isi),"_blank");
  else window.open("mailto:"+encodeURIComponent(email)+"?subject="+encodeURIComponent(judul)+"&body="+encodeURIComponent(isi),"_blank");
  if(catatanId){
    const {error:errDibuka}=await sb.from("notifikasi_penggalang").update({status:"dibuka_admin",dibuka_pada:new Date().toISOString()}).eq("id",catatanId);
    if(errDibuka) console.warn("Status notifikasi penggalang gagal diperbarui:",errDibuka.message);
  }
}
async function notifikasiDariCampaign(campaignId,judul,pesan){
  const c=daftarCampaign.find(x=>x.id===campaignId);
  let email=c?c.email_pengaju:null, whatsapp=c?c.telepon_penggalang:null, nama=c?c.penggalang:null;
  if(email&&!whatsapp){
    const {data:profil,error:errProfil}=await satuRpcAdmin("profil_kontak_admin",{p_email:email},async()=>{
      const r=await sb.from("profil_penggalang").select("nama,whatsapp").eq("email",email).maybeSingle();
      return {data:r.data?[r.data]:null,error:r.error};
    });
    if(errProfil) console.warn("Profil penggalang untuk notifikasi gagal dimuat:",errProfil.message);
    if(profil){ whatsapp=profil.whatsapp; nama=nama||profil.nama; }
  }
  await tawarkanNotifikasiPenggalang({email,whatsapp,nama,judul,pesan,campaignId,slug:c?c.slug:null});
}
async function muatPengajuan(){
  const el=document.getElementById("listPengajuan");
  const {data,error}=await bacaRpcAdmin("pengajuan_admin",{},()=>
    sb.from("pengajuan").select("*").order("dibuat",{ascending:false}));
  if(error){ el.innerHTML="Belum bisa dimuat: "+"terjadi kesalahan"; return; }
  semuaPengajuan=data||[];
  gambarPengajuan();
}
function gambarPengajuan(){
  const el=document.getElementById("listPengajuan");
  const kata=(document.getElementById("cariPengajuan").value||"").trim().toLowerCase();
  let data=semuaPengajuan;
  if(kata) data=data.filter(p=>((p.nama_pengaju||"")+" "+(p.judul||"")+" #"+(p.campaign_id||"")+" "+(p.email||"")).toLowerCase().includes(kata));
  if(!data.length){ el.innerHTML=kata?"Tidak ditemukan. Coba kata kunci lain.":"Belum ada pengajuan menunggu review."; return; }
  el.innerHTML=data.slice(0,20).map(p=>`<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;margin-bottom:10px">
    <b>${esc(p.judul)}</b> <span style="color:#5a7182">(${esc(p.status)})</span><br>
    <span style="font-size:13px;color:#5a7182">${esc(p.nama_pengaju)} · WA ${esc(p.whatsapp)} · ${esc(p.kategori)} · target ${rupiah(p.target)}</span>
    <details style="margin:8px 0"><summary style="cursor:pointer;font-weight:700;color:#0a5a84">Lihat detail pengajuan</summary>
    <div style="font-size:13.5px;margin-top:8px;line-height:1.6">
    <b>Data Pengajuan</b><br>
    Jenis pengaju: ${esc(p.jenis_pengaju||"-")} · Jenis campaign: ${esc(p.jenis_campaign||"-")}<br>
    ${p.jenis_campaign==="program"?`Nama program: ${esc(p.nama_penerima||"-")}<br>
    Lokasi program: ${esc(p.alamat_penerima||"-")} · Wilayah tampil: ${esc(p.wilayah_tampil||"-")}<br>`:`Penerima manfaat: ${esc(p.nama_penerima||"-")} · NIK: ${esc(p.nik_penerima||"-")} · Nomor KK: ${esc(p.nomor_kk_penerima||"-")}<br>
    Alamat penerima: ${esc(p.alamat_penerima||"-")} · Wilayah tampil: ${esc(p.wilayah_tampil||"-")}<br>`}
    Penggalang: ${esc(p.nama_pengaju)} · NIK: ${esc(p.nik_penggalang||"-")} · Nomor KK: ${esc(p.nomor_kk_penggalang||"-")} · Alamat: ${esc(p.alamat_penggalang||"-")}<br>
    ${p.nama_penanggung_jawab?"Penanggung jawab: "+esc(p.nama_penanggung_jawab)+" · ":""}${p.nomor_sk_akta?"Nomor SK/Akta: "+esc(p.nomor_sk_akta)+" · ":""}${p.tempat_lahir_penggalang||p.tanggal_lahir_penggalang?"Tempat, tanggal lahir: "+esc(p.tempat_lahir_penggalang||"-")+", "+(p.tanggal_lahir_penggalang?new Date(p.tanggal_lahir_penggalang).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}):"-")+"<br>":""}
    Hubungan: ${esc(p.hubungan_penggalang||"-")} · Email: ${esc(p.email)} · WA: ${esc(p.whatsapp)}<br>
    Kategori: ${esc(p.kategori)}${p.subkategori?" — "+esc(p.subkategori):""} · Target: ${rupiah(p.target)}<br>
    ${p.diagnosa?"Diagnosa: "+esc(p.diagnosa)+"<br>":""}
    ${p.ajakan_singkat?"Ajakan singkat: "+esc(p.ajakan_singkat)+"<br>":""}
    ${p.berkas_admin?(()=>{ const b=p.berkas_admin, nama={ktp_penggalang:"KTP penggalang/penanggung jawab",kk_penggalang:"KK penggalang/penanggung jawab",ktp_penerima:"KTP penerima manfaat",kk_penerima:"KK penerima manfaat",diagnosa:"File diagnosa"};
      const tautan=Object.keys(nama).filter(k=>b[k]).map(k=>`<a ${atributBerkas(b[k])} download target="_blank" rel="noopener">Unduh ${esc(nama[k])}</a>`);
      const pelengkap=(Array.isArray(b.pelengkap_data)?b.pelengkap_data:[]).map((x,i)=>`<a ${atributBerkas(x&&x.url)} download target="_blank" rel="noopener">Unduh pelengkap data ${i+1}${x&&x.keterangan?" ("+esc(x.keterangan)+")":""}</a>`);
      const semua=[...tautan,...pelengkap];
      return semua.length?"<b>Berkas admin:</b><br>"+semua.join("<br>")+"<br>":""; })():""}
    <b>Rincian:</b><br>${standarkanRincianAdmin(p.rincian,String(p.jenis_campaign||"")==="program"||indukCampaignAdmin(p)!=="Kesehatan").map(pos=>esc(pos[0])+": "+rupiah(pos[1])+(Array.isArray(pos[2])?"<br>"+pos[2].map(sub=>"&nbsp;&nbsp;- "+labelSubAdmin(sub)+": "+rupiah(normalSubAdmin(sub)[1])).join("<br>"):"")).join("<br>")||"-"}<br>
    <b>Cerita &amp; Latar Belakang Program:</b>
    <p style="white-space:pre-line;margin:6px 0">${esc(p.cerita||"")}</p>
    </div></details>
    ${urlAman(p.foto)?`<a href="${urlAman(p.foto)}" target="_blank" rel="noopener">Foto</a> `:''}${urlAman(p.dokumen)?`<a href="${urlAman(p.dokumen)}" target="_blank" rel="noopener">Dokumen</a>`:''}
    ${p.campaign_id?`<div style="margin-top:8px;font-size:13.5px">Link campaign: <a href="https://sapasesama.github.io/${esc(encodeURIComponent(p.campaign_id))}" target="_blank" rel="noopener">sapasesama.github.io/${esc(p.campaign_id)}</a></div>`:''}
    ${p.status!=="ditolak"?`<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
      ${p.campaign_id?`<button class="btn btn-abu" onclick="asalReview=true;ubahCampaign(${Number(p.campaign_id)||0});pindahTab('campaign')">Edit Campaign</button>`:''}
      ${p.status==="menunggu"?`<button class="btn" onclick="reviewPengajuan(${Number(p.id)||0},'terverifikasi')">Terverifikasi</button>
      <button class="btn" onclick="reviewPengajuan(${Number(p.id)||0},'optimasi')">Terverifikasi &amp; Dioptimasi</button>
      <button class="btn btn-abu" onclick="tolakPengajuan(${Number(p.id)||0})">Tarik Campaign</button>`:""}
      <button class="btn" style="background:#e67e22" onclick="infoKekurangan(${Number(p.id)||0})">Info Kekurangan</button>
      <button class="btn btn-abu" onclick="beriAksesPerbaikan(${Number(p.id)||0},'data')">Beri Akses Perbaikan Data</button>
      <button class="btn btn-abu" onclick="beriAksesPerbaikan(${Number(p.id)||0},'berkas')">Beri Akses Perbaikan Berkas</button>
      <button class="btn btn-abu" onclick="beriAksesPerbaikan(${Number(p.id)||0},'keduanya')">Beri Akses Data &amp; Berkas</button>
      ${p.status==="menunggu"?`<button class="btn btn-merah" onclick="tolakHapusPengajuan(${Number(p.id)||0})">Tolak &amp; Hapus</button>`:""}</div>
      ${p.catatan_admin?`<div style="margin-top:10px;background:#fdf3e7;border:1px solid #f0d9b5;border-radius:10px;padding:10px 12px;font-size:13.5px"><b>Info kekurangan untuk pengaju:</b><br><span style="white-space:pre-line">${esc(p.catatan_admin)}</span></div>`:''}`:''}
  </div>`).join("");
  selesaikanBerkasPribadi(el);
}
async function kabarOtomatisSapa(campaignId,peristiwa){
  const k=window.kataKabar||{};
  const isi={
    optimasi:[k.kabar_optimasi_judul||"Campaign Ini Sedang Dioptimasi 😊",k.kabar_optimasi_isi||"Halo Sahabat SAPA 😊 Campaign ini sudah terverifikasi dan sedang dioptimasi penggalangannya oleh SAPA Sesama agar semakin banyak orang baik yang tergerak membantu. Terima kasih sudah menjadi bagian dari kebaikan ini. Semoga kebaikannya berlipat ganda Aamiin. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama!"],
    iklanBerakhir:[k.kabar_iklan_judul||"Masa Optimasi Berakhir 😊",k.kabar_iklan_isi||"Halo Sahabat SAPA 😊 Masa optimasi campaign ini sudah berakhir, tetapi penggalangan dananya masih berjalan dan bantuanmu tetap bisa disalurkan. Terima kasih sudah menjadi bagian dari kebaikan ini. Semoga kebaikannya berlipat ganda Aamiin. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama!"],
    berakhir:[k.kabar_berakhir_judul||"Penggalangan Dana Berakhir 😊",k.kabar_berakhir_isi||"Halo Sahabat SAPA 😊 Penggalangan dana campaign ini sudah berakhir. Dana yang terkumpul akan disalurkan dan dilaporkan secara terbuka di halaman ini. Terima kasih sudah menjadi bagian dari kebaikan ini. Semoga kebaikannya berlipat ganda Aamiin. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama!"]
  }[peristiwa];
  if(!isi||!campaignId) return false;
  const {error}=await sb.from("reports").insert({judul:isi[0],kategori:"Laporan Penyaluran",
    tanggal:new Date().toLocaleDateString("id-ID",{month:"short",year:"numeric"}),
    ringkasan:isi[1],campaign_id:campaignId});
  if(error){ console.warn("Kabar otomatis gagal diterbitkan:",error.message); return false; }
  return true;
}

async function terbitkanKabarBerakhirOtomatis(){
  /* Aksi tulis otomatis hanya dari admin campaign/sapa/pusat, bukan setiap
     admin yang membuka panel. */
  if(!bolehTulis("campaign","sapa")) return;
  const hariIni=new Date(); hariIni.setHours(0,0,0,0);
  const lewat=(daftarCampaign||[]).filter(c=>c.status==="aktif"&&c.tanggal_berakhir&&new Date(c.tanggal_berakhir+"T00:00:00")<hariIni);
  for(const c of lewat){
    const {data:sudah,error:errSudah}=await sb.from("reports").select("id").eq("campaign_id",c.id).eq("kategori","Laporan Penyaluran").ilike("judul","%Penggalangan Dana Berakhir%").limit(1);
    if(errSudah){ console.warn("Pemeriksaan kabar berakhir gagal:",errSudah.message); continue; }
    const {error:errStatus}=await sb.from("campaigns").update({status:"selesai"}).eq("id",c.id).eq("status","aktif");
    if(errStatus){ console.warn("Campaign berakhir gagal ditandai selesai:",errStatus.message); continue; }
    if(!sudah||!sudah.length) await kabarOtomatisSapa(c.id,"berakhir");
  }
  if(lewat.length) await muatCampaign();
}
async function reviewPengajuan(id,tingkat){
  if(!wajibJobdesk(["campaign","sapa"],"mereview pengajuan")) return;
  if(!["terverifikasi","optimasi"].includes(tingkat)) return;
  if(!mulaiAksi("review-"+id)){ alert("Review ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const {data:p,error:errP}=await satuRpcAdmin("pengajuan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pengajuan").select("*").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
    if(errP||!p){ alert("Pengajuan tidak ditemukan. Muat ulang Review Pengajuan."); return; }
    if(p.status!=="menunggu"){ alert("Pengajuan ini sudah diproses ("+p.status+"). Muat ulang Review Pengajuan."); await muatPengajuan(); return; }
    if(!await konfirmasiSapa("Review selesai sebagai "+(tingkat==="optimasi"?"Terverifikasi & Dioptimasi":"Terverifikasi")+"?\n\n"+(p.judul||""),"Ya, Selesaikan Review")) return;
    /* Klaim dulu secara atomik (menunggu -> disetujui) agar klik dobel /
       dua admin tidak menerbitkan campaign dua kali. Gagal di tengah:
       status dikembalikan ke menunggu. */
    const {data:klaim,error:errKlaim}=await sb.from("pengajuan").update({status:"disetujui"}).eq("id",id).eq("status","menunggu").select("id");
    if(errKlaim){ alert("Gagal memproses review. Coba lagi."); return; }
    if(!klaim||!klaim.length){ alert("Pengajuan ini baru saja diproses admin lain. Muat ulang Review Pengajuan."); await muatPengajuan(); return; }
    const batalkanKlaim=async()=>{ const {error}=await sb.from("pengajuan").update({status:"menunggu"}).eq("id",id).eq("status","disetujui"); if(error) console.warn("Status pengajuan gagal dikembalikan:",error.message); };
    let kabarGagal=false;
    if(p.campaign_id){
      const lama=daftarCampaign.find(x=>x.id===p.campaign_id);
      const {error}=await sb.from("campaigns").update({tingkat_verifikasi:tingkat,terverifikasi:tingkat==="optimasi",status:"aktif"}).eq("id",p.campaign_id);
      if(error){ await batalkanKlaim(); alert("Gagal memperbarui campaign. Review dibatalkan, coba lagi."); return; }
      if(tingkat==="optimasi"&&(!lama||lama.tingkat_verifikasi!=="optimasi")) kabarGagal=!(await kabarOtomatisSapa(p.campaign_id,"optimasi"));
      if(tingkat!=="optimasi"&&lama&&lama.tingkat_verifikasi==="optimasi") kabarGagal=!(await kabarOtomatisSapa(p.campaign_id,"iklanBerakhir"))||kabarGagal;
    } else {
      const {error}=await sb.from("campaigns").insert({judul:p.judul,kategori:p.kategori,subkategori:p.subkategori||null,penggalang:p.nama_pengaju,target:p.target,sisa_hari:90,prioritas:false,foto:p.foto||"",galeri:[],cerita:p.cerita,status:"aktif",email_pengaju:p.email,terverifikasi:tingkat==="optimasi",tingkat_verifikasi:tingkat,rincian:p.rincian||[],jenis_pengaju:p.jenis_pengaju,jenis_campaign:p.jenis_campaign,nama_penerima:p.nama_penerima,nik_penerima:p.nik_penerima,alamat_penerima:p.alamat_penerima,wilayah_tampil:p.wilayah_tampil,nama_penggalang:p.nama_pengaju,nik_penggalang:p.nik_penggalang,alamat_penggalang:p.alamat_penggalang,hubungan_penggalang:p.hubungan_penggalang,telepon_penggalang:p.whatsapp});
      if(error){ await batalkanKlaim(); alert("Gagal menerbitkan campaign. Review dibatalkan, coba lagi."); return; }
    }
    alert("Review selesai: campaign "+(tingkat==="optimasi"?"Terverifikasi & Dioptimasi":"Terverifikasi")+"."+(kabarGagal?" Kabar otomatisnya gagal diterbitkan; terbitkan manual lewat Formulir Kabar Terbaru.":""));
    await tawarkanNotifikasiPenggalang({email:p.email,whatsapp:p.whatsapp,nama:p.nama_pengaju,
      judul:"Galang Dana Terverifikasi — SAPA Sesama",campaignId:p.campaign_id,slug:p.campaign_id?String(p.campaign_id):null,
      pesan:"Galang dana \""+p.judul+"\" sudah selesai direview dan tingkat verifikasinya sekarang "+(tingkat==="optimasi"?"Terverifikasi & Dioptimasi":"Terverifikasi SAPA Sesama")+"."+(p.campaign_id?"\n\nLihat galang danamu: https://sapasesama.github.io/"+p.campaign_id:"")});
    await muatPengajuan(); await muatCampaign();
  } finally{ selesaiAksi("review-"+id); }
}
async function tolakPengajuan(id){
  if(!wajibJobdesk(["campaign","sapa"],"menarik campaign")) return;
  const alasan=prompt("Alasan menarik campaign ini (dikirimkan ke penggalang dana):","");
  if(alasan===null) return;
  if(!alasan.trim()){ alert("Alasan wajib ditulis agar penggalang dana tahu sebabnya."); return; }
  if(!await konfirmasiSapa("Tarik campaign ini dari website?","Ya, Tarik")) return;
  const {data:p,error:errP}=await satuRpcAdmin("pengajuan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pengajuan").select("campaign_id,judul,email,whatsapp,nama_pengaju").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
  if(errP||!p){ alert("Pengajuan tidak ditemukan. Muat ulang Review Pengajuan."); return; }
  if(p.campaign_id){
    const {error:errArsip}=await sb.from("campaigns").update({status:"arsip"}).eq("id",p.campaign_id);
    if(errArsip){ alert("Campaign gagal ditarik dari website. Coba lagi."); return; }
  }
  const {error:errTolak}=await sb.from("pengajuan").update({status:"ditolak",catatan_admin:alasan.trim()}).eq("id",id);
  if(errTolak){ alert("Campaign sudah ditarik, tetapi status pengajuan gagal diperbarui. Muat ulang dan periksa kembali."); return; }
  await muatPengajuan(); await muatCampaign();
  if(p) await tawarkanNotifikasiPenggalang({email:p.email,whatsapp:p.whatsapp,nama:p.nama_pengaju,
    judul:"Galang Dana Ditarik — SAPA Sesama",campaignId:p.campaign_id,slug:p.campaign_id?String(p.campaign_id):null,
    pesan:"Galang dana \""+p.judul+"\" kami tarik dari website.\n\nAlasan: "+alasan.trim()+"\n\nBila ada yang perlu ditanyakan atau dilengkapi, balas pesan ini ya."});
}



async function infoKekurangan(id){
  if(!wajibJobdesk(["campaign","sapa"],"mengirim info kekurangan")) return;
  const {data:p,error:errP}=await satuRpcAdmin("pengajuan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pengajuan").select("catatan_admin,email,whatsapp,nama_pengaju,judul,campaign_id").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
  if(errP||!p){ alert("Pengajuan tidak ditemukan. Muat ulang Review Pengajuan."); return; }
  const isi=prompt("Tuliskan kekurangan yang harus dilengkapi pengaju. Catatan ini tampil di akun pengaju (Galang Dana Saya):",(p&&p.catatan_admin)||"");
  if(isi===null) return;
  const {error}=await sb.from("pengajuan").update({catatan_admin:isi.trim()||null}).eq("id",id);
  if(error){ alert("Gagal. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
  alert("Info kekurangan tersimpan dan tampil di akun pengaju.");
  await muatPengajuan();
  if(p&&isi.trim()) await tawarkanNotifikasiPenggalang({email:p.email,whatsapp:p.whatsapp,nama:p.nama_pengaju,
    judul:"Info Kekurangan Galang Dana — SAPA Sesama",campaignId:p.campaign_id,slug:p.campaign_id?String(p.campaign_id):null,
    pesan:"Ada yang perlu dilengkapi pada galang dana \""+p.judul+"\":\n\n"+isi.trim()+"\n\nCatatan ini juga tampil di akunmu pada menu Galang Dana Saya. Mohon dilengkapi ya."});
}
async function beriAksesPerbaikan(id,akses){
  if(!wajibJobdesk(["campaign","sapa"],"membuka akses perbaikan")) return;
  if(!["data","berkas","keduanya"].includes(akses)) return;
  const {data:p,error:errP}=await satuRpcAdmin("pengajuan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pengajuan").select("catatan_admin,email,whatsapp,nama_pengaju,judul,campaign_id").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
  if(errP||!p){ alert("Pengajuan tidak ditemukan. Muat ulang Review Pengajuan."); return; }
  const campaignTerkunci=p.campaign_id?daftarCampaign.find(x=>x.id===p.campaign_id):null;
  if(campaignTerkunci&&!await accUbahCampaignTerkunci(campaignTerkunci,"Membuka akses perbaikan "+akses+" untuk penggalang dana.")) return;
  const isi=prompt("Tuliskan data/berkas yang salah dan harus diperbaiki penggalang dana:",(p&&p.catatan_admin)||"");
  if(isi===null) return;
  if(!isi.trim()){ alert("Keterangan perbaikan wajib ditulis agar penggalang dana tahu yang harus diperbaiki."); return; }
  const {error}=await sb.from("pengajuan").update({akses_perbaikan:akses,catatan_admin:isi.trim(),status:"menunggu"}).eq("id",id);
  if(error){ alert("Gagal membuka akses perbaikan. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
  alert("Akses perbaikan "+(akses==="data"?"data":akses==="berkas"?"berkas":"data dan berkas")+" sudah dibuka untuk penggalang dana. Akses tertutup kembali sesudah perbaikan dikirim.");
  await muatPengajuan();
  if(p) await tawarkanNotifikasiPenggalang({email:p.email,whatsapp:p.whatsapp,nama:p.nama_pengaju,
    judul:"Akses Perbaikan Galang Dana Dibuka — SAPA Sesama",campaignId:p.campaign_id,slug:p.campaign_id?String(p.campaign_id):null,
    pesan:"Admin membuka akses perbaikan "+(akses==="data"?"data":akses==="berkas"?"berkas":"data dan berkas")+" untuk galang dana \""+p.judul+"\".\n\nYang perlu diperbaiki:\n"+isi.trim()+"\n\nBuka akunmu, masuk Galang Dana Saya, lalu Kelola Galang Dana. Sesudah perbaikan dikirim, akses tertutup kembali dan admin mereview ulang."});
}
async function tolakHapusPengajuan(id){
  if(!wajibJobdesk(["campaign","sapa"],"menolak pengajuan")) return;
  const alasan=prompt("Alasan penolakan (untuk arsip lembaga):","");
  if(alasan===null) return;
  const {data:p,error:errP}=await satuRpcAdmin("pengajuan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pengajuan").select("campaign_id,judul,email,whatsapp,nama_pengaju").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
  if(errP||!p){ alert("Pengajuan tidak ditemukan. Muat ulang Review Pengajuan."); return; }
  if((window.tingkatAdmin??4)>2){
    if(p.campaign_id){
      const {error:errArsip}=await sb.from("campaigns").update({status:"arsip"}).eq("id",p.campaign_id);
      if(errArsip){ alert("Campaign gagal ditarik dari website. Permintaan hapus belum dikirim, coba lagi."); return; }
    }
    await mintaHapusPermanen("Tolak & hapus pengajuan","Pengajuan #"+id+" — "+(p?p.judul:"")+" dari "+(p?p.email:"")+". Campaign sudah ditarik (arsip). Alasan: "+(alasan.trim()||"-"));
    await muatPengajuan(); await muatCampaign();
    return;
  }
  if(!await konfirmasiSapa("Tolak dan hapus pengajuan ini? Campaign ditarik dari website dan pengajuannya dihapus. Tindakan ini tidak bisa dibatalkan.","Ya, Tolak dan Hapus")) return;
  if(p.campaign_id){
    const {error:errArsip}=await sb.from("campaigns").update({status:"arsip"}).eq("id",p.campaign_id);
    if(errArsip){ alert("Campaign gagal ditarik dari website. Pengajuan belum dihapus, coba lagi."); return; }
  }
  const {error}=await sb.from("pengajuan").delete().eq("id",id);
  if(error){ alert("Gagal menghapus. Coba lagi."); return; }
  alert("Pengajuan ditolak dan dihapus. Campaign ditarik dari website."+(alasan.trim()?" Alasan: "+alasan.trim():""));
  await muatPengajuan(); await muatCampaign();
  if(p) await tawarkanNotifikasiPenggalang({email:p.email,whatsapp:p.whatsapp,nama:p.nama_pengaju,
    judul:"Pengajuan Galang Dana Ditolak — SAPA Sesama",campaignId:p.campaign_id,slug:p.campaign_id?String(p.campaign_id):null,
    pesan:"Pengajuan galang dana \""+p.judul+"\" belum bisa kami terima dan campaign-nya kami tarik dari website."+(alasan.trim()?"\n\nAlasan: "+alasan.trim():"")+"\n\nBila ada yang perlu ditanyakan, balas pesan ini ya."});
}
function unduhSlipPencairan(id){
  const p=semuaPencairan.find(x=>x.id===id); if(!p) return;
  const c=daftarCampaign.find(x=>x.id===p.campaign_id); if(!c) return;
  const tahap=semuaPencairan.filter(x=>x.campaign_id===c.id&&x.status==="disetujui").sort((a,b)=>a.id-b.id);
  const nomor=tahap.findIndex(x=>x.id===id)+1;
  const bersih=Math.max(0,(c.terkumpul||0)-(c.iklan_terpakai||0)-(c.admin_bank_terpotong||0));
  const yayasan=c.kunci_yayasan!=null?c.kunci_yayasan:Math.round(bersih*0.10);
  const platform=c.kunci_platform!=null?c.kunci_platform:Math.round(bersih*0.05);
  let sisaAwal=bersih-yayasan-platform;
  tahap.slice(0,nomor-1).forEach(x=>{ sisaAwal-=(x.nominal||0)+(x.admin_bank_transfer||0); });
  const sisaAkhir=sisaAwal-(p.nominal||0)-(p.admin_bank_transfer||0);
  const rencana={}; standarkanRincianAdmin(c.rincian,umumCampaignAdmin(c,c.rincian)).forEach(r=>{ rencana[r[0]]=Number(r[1])||0; });
  const cair={}, subCair={};
  (Array.isArray(p.rincian_pos)&&p.rincian_pos.length?p.rincian_pos:[[p.pos,p.nominal]]).forEach(r=>{
    cair[r[0]]=(cair[r[0]]||0)+(Number(r[1])||0);
    if(Array.isArray(r[2])&&r[2].length) subCair[r[0]]=(subCair[r[0]]||[]).concat(r[2]);
  });
  const pos=posUntukCampaign(c);
  const tanggal=p.tanggal_cair?new Date(p.tanggal_cair+"T00:00:00"):new Date(p.dibuat||Date.now());
  const w=window.open("","_blank");
  if(!w){ alert("Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi."); return; }
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Slip-Pencairan-Tahap-${nomor}-${esc(c.slug||c.id)}</title>
  <style>body{font-family:Arial,sans-serif;margin:32px;color:#17303f}h1{font-size:20px;margin:0 0 4px}table{border-collapse:collapse;width:100%;margin-top:14px}td,th{border:1px solid #cfe0ea;padding:7px 9px;font-size:13.5px;text-align:left}.kanan{text-align:right}.ttd{display:flex;gap:60px;margin-top:48px}.ttd div{flex:1}</style></head><body>
  <h1>Slip Pencairan Dana — Tahap ${nomor}</h1>
  <p><b>${esc(c.judul)}</b><br>Link campaign: sapasesama.github.io/${esc(c.slug||c.id)}<br>
  Penerima manfaat: ${esc(c.nama_penerima||"-")}<br>Penggalang dana: ${esc(c.penggalang||"-")}<br>
  Tanggal pencairan: ${tanggal.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}<br>
  Keperluan: ${esc(p.keperluan||"")}</p>
  <table><tr><th>Pos kebutuhan</th><th class="kanan">Dicairkan tahap ini</th></tr>
  ${pos.map(nama=>`<tr><td><b>${esc(nama)}</b>${(subCair[nama]||[]).map((x,j)=>`<br><span style="padding-left:14px">${String.fromCharCode(97+j)}. ${esc(x[0])} — ${rupiah(x[1])}</span>`).join("")}</td><td class="kanan">${rupiah(cair[nama]||0)}</td></tr>`).join("")}
  <tr><td><b>Total dicairkan tahap ini</b></td><td class="kanan"><b>${rupiah(p.nominal)}</b></td></tr>
  <tr><td>Biaya admin bank untuk transfer</td><td class="kanan">${rupiah(p.admin_bank_transfer||0)}</td></tr>
  <tr><td>Sisa dana bersih sebelum tahap ini</td><td class="kanan">${rupiah(Math.max(0,sisaAwal))}</td></tr>
  <tr><td><b>Sisa dana bersih sesudah tahap ini</b></td><td class="kanan"><b>${rupiah(Math.max(0,sisaAkhir))}</b></td></tr></table>
  <p style="font-size:12.5px;color:#5a7182">Slip ini sama dengan Realisasi Tahap ${nomor} yang diterbitkan di halaman campaign SAPA Sesama.</p>
  <div class="ttd"><div>Penggalang dana,<br><br><br><br>( ______________________ )</div><div>Admin keuangan SAPA Sesama,<br><br><br><br>( ______________________ )</div></div>
  <script>window.print()<\/script></body></html>`);
  w.document.close();
}
function dataLaporanPencairan(){
  const id=Number(document.getElementById("pcCampaign").value);
  const c=daftarCampaign.find(x=>x.id===id);
  if(!c) return null;
  const tahap=semuaPencairan.filter(p=>p.campaign_id===id&&p.status==="disetujui").sort((a,b)=>a.id-b.id);
  const terkumpul=c.terkumpul||0, iklan=c.iklan_terpakai||0, adminBank=c.admin_bank_terpotong||0;
  const bersih=Math.max(0,terkumpul-iklan-adminBank);
  const yayasan=c.kunci_yayasan!=null?c.kunci_yayasan:Math.round(bersih*0.10);
  const platform=c.kunci_platform!=null?c.kunci_platform:Math.round(bersih*0.05);
  const boleh=bersih-yayasan-platform;
  const dicairkan=tahap.reduce((a,p)=>a+(p.nominal||0)+(p.admin_bank_transfer||0),0);
  return {c,tahap,terkumpul,iklan,adminBank,bersih,yayasan,platform,boleh,dicairkan,sisa:boleh-dicairkan};
}
function unduhLaporanPencairan(){
  const d=dataLaporanPencairan(); if(!d){ alert("Pilih campaign dulu."); return; }
  const c=d.c, slug=c.slug||c.id;
  let sisa=d.boleh;
  const barisTahap=d.tahap.map((p,i)=>{ sisa-=(p.nominal||0)+(p.admin_bank_transfer||0);
    const tanggal=p.tanggal_cair||p.dibuat;
    const rincian=(Array.isArray(p.rincian_pos)?p.rincian_pos:[]).map(r=>"<b>"+esc(r[0])+"</b>: "+rupiah(r[1])+(r[2]||[]).map(s=>"<br>&nbsp;&nbsp;· "+labelSubAdmin(s)+": "+rupiah(normalSubAdmin(s)[1])).join("")).join("<br>");
    return `<tr><td>${i+1}</td><td>${tanggal?new Date(tanggal).toLocaleDateString("id-ID"):"-"}</td><td>${rincian||esc(p.pos||"-")}</td><td>${esc(p.keperluan||"")}</td><td class="kanan">${rupiah(p.nominal)}</td><td class="kanan">${rupiah(p.admin_bank_transfer||0)}</td><td class="kanan">${rupiah(sisa)}</td></tr>`; }).join("");
  const w=window.open("","_blank");
  if(!w){ alert("Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi."); return; }
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Laporan-Pencairan-${esc(slug)}</title>
  <style>body{font-family:Arial,sans-serif;margin:32px;color:#17303f}h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 8px;color:#0a5a84}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cfe0ea;padding:7px 9px;font-size:13.5px;text-align:left;vertical-align:top}.kanan{text-align:right}</style></head><body>
  <h1>Laporan Pencairan Dana SAPA Sesama</h1>
  <p><b>${esc(c.judul)}</b><br>Link campaign: sapasesama.github.io/${esc(slug)}<br>
  ${c.nama_penerima?"Penerima manfaat: <b>"+esc(c.nama_penerima)+"</b>"+(c.alamat_penerima?" · "+esc(c.alamat_penerima):"")+"<br>":""}
  Penggalang dana: <b>${esc(c.penggalang||"-")}</b><br>Dicetak ${new Date().toLocaleString("id-ID")}</p>
  <h2>Ringkasan Dana</h2><table>
  <tr><td>Total terkumpul</td><td class="kanan">${rupiah(d.terkumpul)}</td></tr>
  <tr><td>Biaya iklan terpakai</td><td class="kanan">${rupiah(d.iklan)}</td></tr>
  <tr><td>Biaya admin bank terpotong</td><td class="kanan">${rupiah(d.adminBank)}</td></tr>
  <tr><td>Dana bersih</td><td class="kanan"><b>${rupiah(d.bersih)}</b></td></tr>
  <tr><td>Operasional Yayasan SAPA (maks 10%)</td><td class="kanan">${rupiah(d.yayasan)}</td></tr>
  <tr><td>Pengembangan &amp; Pemeliharaan Platform SAPA Sesama (5%)</td><td class="kanan">${rupiah(d.platform)}</td></tr>
  <tr><td>Sisa dana bersih yang boleh dicairkan</td><td class="kanan"><b>${rupiah(d.boleh)}</b></td></tr>
  <tr><td>Total sudah dicairkan</td><td class="kanan">${rupiah(d.dicairkan)}</td></tr>
  <tr><td>Sisa belum dicairkan</td><td class="kanan"><b>${rupiah(d.sisa)}</b></td></tr></table>
  <h2>Rincian per Tahap Pencairan</h2>
  <table><tr><th>Tahap</th><th>Tanggal</th><th>Pos tujuan</th><th>Keperluan</th><th class="kanan">Nominal</th><th class="kanan">Admin bank transfer</th><th class="kanan">Sisa setelah tahap</th></tr>
  ${barisTahap||'<tr><td colspan="7">Belum ada pencairan disetujui.</td></tr>'}</table>
  <p style="margin-top:22px;font-size:13.5px">Laporan ini sama dengan yang diterbitkan di halaman campaign dan Kabar Terbaru. Dokumentasi penyaluran diperbarui melalui Kabar Terbaru.</p>
  <table style="margin-top:36px"><tr><td style="border:none;width:50%">Penggalang dana<br><br><br><br>( ______________________ )</td><td style="border:none">Admin keuangan<br><br><br><br>( ______________________ )</td></tr></table>
  <script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
}
function unduhLaporanPencairanCSV(){
  const d=dataLaporanPencairan(); if(!d){ alert("Pilih campaign dulu."); return; }
  const c=d.c;
  let sisa=d.boleh;
  const baris=[["Laporan Pencairan Dana SAPA Sesama"],["Campaign",c.judul],["Link campaign","sapasesama.github.io/"+(c.slug||c.id)],
  ["Penerima manfaat",c.nama_penerima||""],["Penggalang dana",c.penggalang||""],[],
  ["Total terkumpul",d.terkumpul],["Biaya iklan terpakai",d.iklan],["Biaya admin bank terpotong",d.adminBank],["Dana bersih",d.bersih],
  ["Operasional Yayasan SAPA (maks 10%)",d.yayasan],["Platform SAPA Sesama (5%)",d.platform],["Sisa dana bersih yang boleh dicairkan",d.boleh],
  ["Total sudah dicairkan",d.dicairkan],["Sisa belum dicairkan",d.sisa],[],
  ["Tahap","Tanggal","Pos tujuan","Keperluan","Nominal","Admin bank transfer","Sisa setelah tahap"]];
  d.tahap.forEach((p,i)=>{ sisa-=(p.nominal||0)+(p.admin_bank_transfer||0);
    const tanggal=p.tanggal_cair||p.dibuat;
    baris.push([i+1,tanggal?new Date(tanggal).toLocaleDateString("id-ID"):"",p.pos||"",p.keperluan||"",p.nominal||0,p.admin_bank_transfer||0,sisa]);
    (Array.isArray(p.rincian_pos)?p.rincian_pos:[]).forEach(r=>{
      baris.push(["","","  "+r[0],"",r[1]||0,"",""]);
      (r[2]||[]).forEach(s=>baris.push(["","","    "+s[0],"",s[1]||0,"",""]));
    }); });
  const isi="\ufeff"+baris.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(";")).join("\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([isi],{type:"text/csv;charset=utf-8"}));
  a.download="Laporan-Pencairan-"+(c.slug||c.id)+".csv"; a.click(); URL.revokeObjectURL(a.href);
}
async function catatPencairanManual(){
  if(!wajibJobdesk(["keuangan"],"mencatat pencairan")) return;
  const campaignId=Number(document.getElementById("pcCampaign").value);
  const rincianPos=bacaPosPencairan();
  const nominal=rincianPos.reduce((a,r)=>a+r[1],0);
  const keperluan=document.getElementById("pcKeperluan").value.trim();
  const pos=rincianPos.length===1?rincianPos[0][0]:rincianPos.map(r=>r[0]).join(", ");
  const tanggalCair=document.getElementById("pcTanggal").value||null;
  const adminTransfer=Number(document.getElementById("pcAdminTransfer").value||0);
  if(!campaignId||!nominal||!keperluan){ alert("Pilih campaign, isi nominal per pos dan keperluan."); return; }
  if(!Number.isFinite(adminTransfer)||adminTransfer<0){ alert("Biaya admin bank transfer harus angka 0 atau lebih."); return; }
  const c=daftarCampaign.find(x=>x.id===campaignId);
  if(!c){ alert("Campaign tidak ditemukan. Muat ulang panel."); return; }
  const bersih=Math.max(0,(c.terkumpul||0)-(c.iklan_terpakai||0)-(c.admin_bank_terpotong||0));
  const yayasan=c.kunci_yayasan!=null?c.kunci_yayasan:Math.round(bersih*0.10);
  const platform=c.kunci_platform!=null?c.kunci_platform:Math.round(bersih*0.05);
  const sisa=bersih-yayasan-platform-(c.dicairkan||0);
  if(nominal+adminTransfer>sisa){ alert("Nominal + admin transfer melebihi sisa dana bersih ("+rupiah(sisa)+")."); return; }
  if(!await konfirmasiSapa("Catat pencairan ini sebagai SUDAH dicairkan?\n\nCampaign: "+c.judul+"\nNominal: "+rupiah(nominal)+(adminTransfer?"\nAdmin bank transfer: "+rupiah(adminTransfer):"")+"\nKeperluan: "+keperluan+"\n\nRealisasinya langsung terbit di halaman campaign.","Ya, Catat Pencairan")) return;
  if(!mulaiAksi("catatPencairanManual")){ alert("Pencairan sedang dicatat. Tunggu sampai selesai."); return; }
  try{
    const rRpc=await sb.rpc("catat_pencairan_manual",{p_campaign_id:campaignId,p_nominal:nominal,p_keperluan:keperluan,p_pos:pos,p_rincian_pos:rincianPos,p_tanggal_cair:tanggalCair,p_admin_bank_transfer:adminTransfer});
    if(rRpc.error && !rpcAdminBelumTerpasang(rRpc.error,"catat_pencairan_manual")){
      alert("Pencairan gagal dicatat di server. Status belum berubah; periksa kembali lalu coba lagi."); return;
    }
    if(rRpc.error){
      const {data:baru,error}=await sb.from("pencairan").insert({campaign_id:campaignId,email:"admin.sapasesama@gmail.com",nominal,keperluan,pos,rincian_pos:rincianPos,tanggal_cair:tanggalCair,admin_bank_transfer:adminTransfer,status:"disetujui"}).select("id").single();
      if(error||!baru){ alert("Pencairan gagal dicatat. Coba lagi, atau hubungi Founder bila masih gagal."); return; }
      const {error:errDicairkan}=await sb.from("campaigns").update({dicairkan:(c.dicairkan||0)+nominal+adminTransfer}).eq("id",campaignId);
      if(errDicairkan){
        const {error:errBatal}=await sb.from("pencairan").delete().eq("id",baru.id);
        alert(errBatal
          ?"Pencairan tercatat tetapi total dicairkan campaign gagal diperbarui dan catatan gagal dibatalkan otomatis. Jangan catat ulang; periksa data campaign ini manual."
          :"Total dicairkan campaign gagal diperbarui, catatan pencairan dibatalkan. Coba lagi.");
        await muatCampaign(); await muatPencairan();
        return;
      }
    }
    const tglCair=(tanggalCair?new Date(tanggalCair+"T00:00:00"):new Date()).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});
    const {error:errKabar}=await sb.from("reports").insert({judul:(window.kataKabar&&window.kataKabar.kabar_cair_judul)||"Bantuanmu Sudah Tersalurkan 😊",kategori:"Laporan Penyaluran",
      tanggal:new Date().toLocaleDateString("id-ID",{month:"short",year:"numeric"}),
      ringkasan:((window.kataKabar&&window.kataKabar.kabar_cair_isi)||"Halo Sahabat SAPA 😊 Bantuanmu untuk campaign ini sudah tersalurkan ke Rek penerima manfaat pada {tanggal}. Terima kasih sudah menjadi bagian dari kebaikan ini. Semoga kebaikannya berlipat ganda Aamiin. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama!").replace("{tanggal}",tglCair),
      campaign_id:campaignId});
    alert(errKabar
      ?"Pencairan tercatat, tetapi laporan penyaluran otomatis gagal diterbitkan. Terbitkan manual lewat Formulir Kabar Terbaru."
      :"Pencairan tercatat dan realisasi tahapnya terbit di halaman campaign.");
    await muatCampaign(); await muatPencairan(); await muatLaporan();
  } finally{ selesaiAksi("catatPencairanManual"); }
}

let semuaPencairan=[];
async function muatPencairan(){
  const el=document.getElementById("listPencairan"); if(!el) return;
  const {data,error}=await bacaRpcAdmin("pencairan_admin",{},()=>
    sb.from("pencairan").select("*").order("id",{ascending:false}));
  if(error){ el.innerHTML="Belum bisa dimuat: "+"terjadi kesalahan"; return; }
  semuaPencairan=data||[];
  gambarPencairan();
  muatKwitansi();
}
async function muatKwitansi(){
  const el=document.getElementById("listKwitansi"); if(!el) return;
  const {data,error}=await bacaRpcAdmin("kwitansi_admin",{},()=>
    sb.from("kwitansi_pencairan").select("*").order("id",{ascending:false}));
  if(error){ el.innerHTML="Belum bisa dimuat: "+"terjadi kesalahan"; return; }
  if(!data||!data.length){ el.innerHTML="Belum ada laporan kwitansi."; return; }
  el.innerHTML=data.slice(0,30).map(k=>{ const c=daftarCampaign.find(x=>x.id===k.campaign_id);
    const label=k.status==="disetujui"?"Disetujui":k.status==="ditolak"?"Ditolak":"Menunggu pemeriksaan";
    return `<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;margin-bottom:10px">
    <b>${esc(c?c.judul:"Campaign #"+k.campaign_id)}</b> <span style="color:#5a7182">(${esc(label)})</span><br>
    <span style="font-size:13px;color:#5a7182">${esc(k.pos)} · ${esc(k.email)}${k.dibuat?" · "+new Date(k.dibuat).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):""}</span>
    <div style="display:flex;gap:12px;align-items:flex-start;margin-top:10px;flex-wrap:wrap">
      <a ${atributBerkas(k.foto)} target="_blank" rel="noopener"><img src="${String(k.foto||"").startsWith("pribadi:")?"":urlAman(k.foto)}" alt="Foto kwitansi" style="width:140px;height:140px;object-fit:cover;border-radius:10px;background:#eef4f7"></a>
      <div style="flex:1;min-width:220px;font-size:13.5px">
        <span style="white-space:pre-line">${esc(k.deskripsi||"Tanpa deskripsi.")}</span><br>
        <span style="color:#5a7182">Link campaign: sapasesama.github.io/${esc(c?(c.slug||c.id):k.campaign_id)}</span>
        ${k.status==="ditolak"&&k.catatan_admin?`<br><span style="color:#9c1f1f"><b>Alasan penolakan:</b> ${esc(k.catatan_admin)}</span>`:""}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <a class="btn btn-abu" ${atributBerkas(k.foto)} download target="_blank" rel="noopener">Unduh Kwitansi</a>
          ${k.status==="menunggu"?`<button class="btn" onclick="setujuiKwitansi(${Number(k.id)||0})">Setujui Kwitansi</button>
          <button class="btn btn-abu" onclick="tolakKwitansi(${Number(k.id)||0})">Tolak Kwitansi</button>`:""}
        </div>
      </div>
    </div>
  </div>`;}).join("");
  selesaikanBerkasPribadi(el);
}
async function setujuiKwitansi(id){
  if(!wajibJobdesk(["keuangan"],"menyetujui kwitansi")) return;
  if(!await konfirmasiSapa("Setujui laporan kwitansi ini? Pastikan penggalang dana sudah memperbarui Kabar Terbaru galang dananya.","Ya, Setujui")) return;
  if(!mulaiAksi("kwitansi-"+id)){ alert("Kwitansi ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const {data:k,error:errK}=await satuRpcAdmin("kwitansi_admin_satu",{p_id:id},async()=>{ const r=await sb.from("kwitansi_pencairan").select("campaign_id,email,pos,status").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
    if(errK||!k){ alert("Kwitansi tidak ditemukan. Muat ulang daftar kwitansi."); return; }
    if(k.status!=="menunggu"){ alert("Kwitansi ini sudah diproses ("+k.status+"). Muat ulang daftar kwitansi."); await muatKwitansi(); return; }
    const {data,error}=await sb.from("kwitansi_pencairan").update({status:"disetujui",catatan_admin:null}).eq("id",id).eq("status","menunggu").select("id");
    if(error){ alert("Gagal menyetujui kwitansi. Coba lagi."); return; }
    if(!data||!data.length){ alert("Kwitansi ini baru saja diproses admin lain. Muat ulang daftar kwitansi."); await muatKwitansi(); return; }
    alert("Laporan kwitansi disetujui.");
    await muatKwitansi();
    const c=daftarCampaign.find(x=>x.id===k.campaign_id);
    await notifikasiDariCampaign(k.campaign_id,"Laporan Kwitansi Disetujui — SAPA Sesama",
      "Laporan kwitansi"+(k.pos?" pos "+k.pos:"")+" pada galang dana \""+(c?c.judul:"")+"\" sudah kami setujui. Terima kasih sudah melaporkan penggunaan dananya dengan tertib.");
  } finally{ selesaiAksi("kwitansi-"+id); }
}
async function tolakKwitansi(id){
  if(!wajibJobdesk(["keuangan"],"menolak kwitansi")) return;
  const alasan=prompt("Tulis alasan penolakan kwitansi untuk dikirimkan ke penggalang dana:");
  if(alasan===null) return;
  if(!alasan.trim()){ alert("Alasan penolakan wajib ditulis."); return; }
  if(!mulaiAksi("kwitansi-"+id)){ alert("Kwitansi ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const {data:k,error:errK}=await satuRpcAdmin("kwitansi_admin_satu",{p_id:id},async()=>{ const r=await sb.from("kwitansi_pencairan").select("campaign_id,email,pos,status").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
    if(errK||!k){ alert("Kwitansi tidak ditemukan. Muat ulang daftar kwitansi."); return; }
    if(k.status!=="menunggu"){ alert("Kwitansi ini sudah diproses ("+k.status+"). Muat ulang daftar kwitansi."); await muatKwitansi(); return; }
    const {data,error}=await sb.from("kwitansi_pencairan").update({status:"ditolak",catatan_admin:alasan.trim()}).eq("id",id).eq("status","menunggu").select("id");
    if(error){ alert("Gagal menolak kwitansi. Coba lagi."); return; }
    if(!data||!data.length){ alert("Kwitansi ini baru saja diproses admin lain. Muat ulang daftar kwitansi."); await muatKwitansi(); return; }
    await muatKwitansi();
    const c=daftarCampaign.find(x=>x.id===k.campaign_id);
    await notifikasiDariCampaign(k.campaign_id,"Laporan Kwitansi Perlu Diperbaiki — SAPA Sesama",
      "Laporan kwitansi"+(k.pos?" pos "+k.pos:"")+" pada galang dana \""+(c?c.judul:"")+"\" belum bisa kami setujui.\n\nAlasan: "+alasan.trim()+"\n\nMohon perbaiki dan kirim ulang laporan kwitansinya dari akunmu pada menu Galang Dana Saya.");
  } finally{ selesaiAksi("kwitansi-"+id); }
}
function gambarPencairan(){
  const el=document.getElementById("listPencairan"); if(!el) return;
  const kata=(document.getElementById("cariPencairan").value||"").trim().toLowerCase();
  let data=semuaPencairan;
  if(kata) data=data.filter(p=>{ const c=daftarCampaign.find(x=>x.id===p.campaign_id);
    return (((c&&c.judul)||"")+" #"+((c&&c.slug)||p.campaign_id)+" "+(p.email||"")+" "+(p.keperluan||"")).toLowerCase().includes(kata); });
  if(!data.length){ el.innerHTML=kata?"Tidak ditemukan. Coba kata kunci lain.":"Belum ada pengajuan pencairan."; return; }
  el.innerHTML=data.slice(0,20).map(p=>{ const c=daftarCampaign.find(x=>x.id===p.campaign_id);
    const bersih=c?Math.max(0,(c.terkumpul||0)-(c.iklan_terpakai||0)-(c.admin_bank_terpotong||0)):0;
    const sisa=c?bersih-Math.round(bersih*0.10)-Math.round(bersih*0.05)-(c.dicairkan||0):0;
    return `<div style="border:1px solid #dbe7ee;border-radius:12px;padding:12px;margin-bottom:10px">
    <b>${esc(c?c.judul:"Campaign #"+p.campaign_id)}</b> <span style="color:#5a7182">(${esc(p.status)})</span><br>
    <span style="font-size:13px;color:#5a7182">${esc(p.email)} · ${rupiah(p.nominal)}</span>
    <p style="font-size:13.5px;margin:8px 0;white-space:pre-line">${esc(p.keperluan)}</p>
    <details style="margin:8px 0"><summary style="cursor:pointer;font-weight:700;color:#0a5a84">Lihat detail pengajuan</summary>
    <div style="font-size:13.5px;margin-top:8px;line-height:1.6;display:grid;gap:8px">
      <span>Link campaign: sapasesama.github.io/${esc(c?(c.slug||c.id):p.campaign_id)}<br>
      Penerima manfaat: ${esc((c&&c.nama_penerima)||"-")} · Penggalang: ${esc((c&&c.penggalang)||"-")}<br>
      Terkumpul: ${c?rupiah(c.terkumpul):"-"} · Sudah dicairkan: ${c?rupiah(c.dicairkan||0):"-"} · Sisa dana bersih: <b>${rupiah(Math.max(0,sisa))}</b></span>
      ${p.status==="menunggu"&&punyaJobdesk("keuangan")?`
      <span><b>Nominal per pos</b> (mengikuti jenis campaign; sub rincian dapat diganti namanya sesuai kwitansi)</span>
      <div id="editCairDaftarPos${Number(p.id)||0}" style="display:grid;gap:8px">${gambarPosEditCair(p,c)}</div>
      <span>Total nominal: <b id="editCairTotal${Number(p.id)||0}">${rupiah(p.nominal)}</b></span>
      <label>Keperluan<input id="editCairKeperluan${Number(p.id)||0}" value="${esc(p.keperluan||"")}" style="width:100%;padding:10px;border:1px solid #cfdde6;border-radius:9px"></label>
      <label>Tanggal pencairan<input id="editCairTanggal${Number(p.id)||0}" type="date" value="${esc(p.tanggal_cair||"")}" style="width:100%;padding:10px;border:1px solid #cfdde6;border-radius:9px"></label>
      <label>Biaya admin bank transfer (Rp)<input id="editCairAdmin${Number(p.id)||0}" type="number" min="0" value="${Number(p.admin_bank_transfer)||0}" style="width:100%;padding:10px;border:1px solid #cfdde6;border-radius:9px"></label>`
      :`<span>Pos tujuan: <b>${esc(p.pos||"-")}</b> · Nominal: <b>${rupiah(p.nominal)}</b>${p.tanggal_cair?" · Tanggal pencairan: "+new Date(p.tanggal_cair).toLocaleDateString("id-ID"):""}${p.admin_bank_transfer?" · Admin bank transfer: "+rupiah(p.admin_bank_transfer):""}</span>
      ${(Array.isArray(p.rincian_pos)?p.rincian_pos:[]).map(r=>`<span><b>${esc(r[0])}</b>: ${rupiah(r[1])}${(r[2]||[]).map(s=>"<br>&nbsp;&nbsp;· "+labelSubAdmin(s)+": "+rupiah(normalSubAdmin(s)[1])).join("")}</span>`).join("")}
      ${p.status==="menunggu"?"<span style='color:#5a7182'>Isi pengajuan hanya dapat diubah admin kontrol penuh dan admin keuangan. Admin bidang lain dapat menyetujui atau menolak.</span>":""}` }
      ${p.status==="menunggu"&&punyaJobdesk("keuangan")?`<button type="button" class="btn" onclick="simpanEditPencairan(${Number(p.id)||0})">Edit &amp; Simpan Pengajuan</button>`:""}
    </div></details>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
    ${p.status==="menunggu"?`<button class="btn" onclick="setujuiPencairan(${Number(p.id)||0})">Setujui & Cairkan</button>
      <button class="btn btn-abu" onclick="tolakPencairan(${Number(p.id)||0})">Tolak</button>`:""}
    ${p.status==="disetujui"?`<button class="btn btn-abu" onclick="unduhSlipPencairan(${Number(p.id)||0})">Unduh Slip Pencairan</button>`:""}
    </div>
  </div>`;}).join("");
}
function gambarPosEditCair(p,c){
  if(!c) return "";
  const nominal={}; standarkanRincianAdmin(c.rincian,umumCampaignAdmin(c,c.rincian)).forEach(r=>{ nominal[r[0]]=Number(r[1])||0; });
  const terisi={}; (Array.isArray(p.rincian_pos)?p.rincian_pos:[]).forEach(r=>{ terisi[r[0]]=r[2]||[]; });
  if(!Object.keys(terisi).length&&p.pos&&nominal[p.pos]) terisi[p.pos]=[["",p.nominal||0]];
  return posUntukCampaign(c).map(nama=>{
    const sub=terisi[nama]&&terisi[nama].length?terisi[nama]:(nominal[nama]?[["",0]]:[]);
    return `<div style="border:1px solid #e3edf3;border-radius:10px;padding:10px 12px">
      <span style="font-size:14px"><b>${esc(nama)}</b><br><small style="color:#5a7182">rencana ${rupiah(nominal[nama]||0)}${nominal[nama]?"":" (Rp0, tidak bisa dicairkan)"}</small></span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#5a7182;margin-top:8px"><span style="flex:2 1 180px">Nama kebutuhan</span><span style="flex:1 1 110px">Nominal kebutuhan (Rp)</span><span style="flex:0 1 75px">Banyaknya</span><span style="flex:1 1 110px">Jumlah (Rp)</span><span style="width:62px"></span></div>
      <div data-edit-sub-pos="${esc(nama)}" style="display:grid;gap:6px;margin-top:6px">${sub.map(sAwal=>{const s=normalSubAdmin(sAwal);return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="namaSubEditCair" placeholder="Nama kebutuhan" value="${esc(s[0]||"")}" style="flex:2 1 180px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px"><input class="hargaSubEditCair" type="number" min="0" value="${s[2]}" placeholder="Nominal kebutuhan (Rp)" oninput="hitungTotalEditCair(${Number(p.id)||0})" style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px"><input class="banyakSubEditCair" type="number" min="0" step="any" value="${s[3]}" placeholder="Banyaknya" oninput="hitungTotalEditCair(${Number(p.id)||0})" style="flex:0 1 75px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px"><input class="jumlahSubEditCair" type="number" min="0" value="${s[1]}" placeholder="Jumlah (Rp)" readonly style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px;background:#f4f8fa;font-weight:700"><button type="button" class="btn btn-abu" style="padding:7px 10px" onclick="this.parentElement.remove();hitungTotalEditCair(${Number(p.id)||0})">Hapus</button></div>`}).join("")}</div>
      ${nominal[nama]?`<button type="button" class="btn btn-abu" style="margin-top:8px;padding:7px 12px" onclick="tambahSubEditCair(this,${Number(p.id)||0})">+ Tambah Sub Rincian</button>`:""}
    </div>`;
  }).join("");
}
function tambahSubEditCair(tombol,id){
  const wadah=tombol.previousElementSibling; if(!wadah) return;
  const baris=document.createElement("div");
  baris.style.cssText="display:flex;gap:8px;flex-wrap:wrap;align-items:center";
  baris.innerHTML=`<input class="namaSubEditCair" placeholder="Nama kebutuhan" style="flex:2 1 180px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="hargaSubEditCair" type="number" min="0" value="0" placeholder="Nominal kebutuhan (Rp)" oninput="hitungTotalEditCair(${id})" style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="banyakSubEditCair" type="number" min="0" step="any" value="1" placeholder="Banyaknya" oninput="hitungTotalEditCair(${id})" style="flex:0 1 75px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px">
    <input class="jumlahSubEditCair" type="number" min="0" value="0" placeholder="Jumlah (Rp)" readonly style="flex:1 1 110px;min-width:0;padding:9px;border:1px solid #cfdde6;border-radius:9px;background:#f4f8fa;font-weight:700">
    <button type="button" class="btn btn-abu" style="padding:7px 10px" onclick="this.parentElement.remove();hitungTotalEditCair(${id})">Hapus</button>`;
  wadah.appendChild(baris); baris.querySelector("input").focus();
}
function bacaPosEditCair(id){
  return [...document.querySelectorAll("#editCairDaftarPos"+id+" [data-edit-sub-pos]")].map(wadah=>{
    const sub=[...wadah.children].map(baris=>{
      const harga=Math.max(0,Number(baris.querySelector(".hargaSubEditCair")?.value||0));
      const banyak=Math.max(0,Number(baris.querySelector(".banyakSubEditCair")?.value||0));
      const jumlah=Math.round(harga*banyak);
      const el=baris.querySelector(".jumlahSubEditCair"); if(el) el.value=jumlah;
      return [baris.querySelector(".namaSubEditCair")?.value.trim()||"",jumlah,harga,banyak];
    }).filter(r=>r[1]>0);
    return [wadah.dataset.editSubPos,sub.reduce((x,r)=>x+r[1],0),sub];
  }).filter(r=>r[1]>0);
}
function hitungTotalEditCair(id){
  const total=bacaPosEditCair(id).reduce((x,r)=>x+r[1],0);
  const el=document.getElementById("editCairTotal"+id); if(el) el.textContent=rupiah(total);
  return total;
}
async function simpanEditPencairan(id){
  if(!wajibJobdesk(["keuangan"],"mengubah pengajuan pencairan")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Simpan")) return;
  if(!mulaiAksi("editCair-"+id)){ alert("Perubahan pencairan sedang disimpan. Tunggu sampai selesai."); return; }
  try{ await simpanEditPencairanDalam(id); }
  finally{ selesaiAksi("editCair-"+id); }
}
async function simpanEditPencairanDalam(id){
  const rincianPos=bacaPosEditCair(id);
  const nominal=rincianPos.reduce((x,r)=>x+r[1],0);
  const lama=semuaPencairan.find(p=>p.id===id);
  if(lama && nominal!==lama.nominal){
    const c=daftarCampaign.find(x=>x.id===lama.campaign_id);
    const bersih=c?Math.max(0,(c.terkumpul||0)-(c.iklan_terpakai||0)-(c.admin_bank_terpotong||0)):0;
    const sisa=c?Math.max(0,bersih-Math.round(bersih*0.10)-Math.round(bersih*0.05)-(c.dicairkan||0)):0;
    const catatan=prompt("Nominal diubah dari "+rupiah(lama.nominal)+" menjadi "+rupiah(nominal)+". Sisa dana bersih yang tersedia: "+rupiah(sisa)+".\n\nTuliskan informasi untuk penggalang (tampil di akunnya), misalnya dana sebenarnya tidak cukup dan sisa dananya sekian:",
      "Dana yang tersedia sebenarnya tidak cukup untuk nominal yang diajukan. Sisa dana bersih saat ini "+rupiah(sisa)+", sehingga nominal pencairan disesuaikan menjadi "+rupiah(nominal)+".");
    if(catatan===null) return;
    if(catatan.trim()){
      const hasilPj=await bacaRpcAdmin("pengajuan_admin_per_campaign",{p_campaign_id:lama.campaign_id},()=>
        sb.from("pengajuan").select("id,catatan_admin").eq("campaign_id",lama.campaign_id));
      const pj=(hasilPj.data||[])[0]||null, errPj=hasilPj.error;
      if(errPj) console.warn("Catatan penyesuaian gagal dimuat:",errPj.message);
      else if(pj){
        const rCatatan=await sb.rpc("pengajuan_catatan_admin",{p_campaign_id:lama.campaign_id,p_catatan:catatan.trim()});
        let errCatatan=rCatatan.error;
        if(errCatatan && rpcAdminBelumTerpasang(errCatatan,"pengajuan_catatan_admin")){
          const r=await sb.from("pengajuan").update({catatan_admin:((pj.catatan_admin?pj.catatan_admin+"\n":"")+catatan.trim())}).eq("id",pj.id).select("id");
          errCatatan=r.error||(!(r.data&&r.data.length)?new Error("catatan tidak tersimpan"):null);
        }
        if(errCatatan) alert("Catatan penyesuaian untuk penggalang gagal disimpan. Sampaikan manual lewat notifikasi.");
      }
    }
  }
  const keperluan=document.getElementById("editCairKeperluan"+id).value.trim();
  const pos=rincianPos.length===1?rincianPos[0][0]:rincianPos.map(r=>r[0]).join(", ");
  const adminTransfer=Number(document.getElementById("editCairAdmin"+id).value||0);
  const tanggalCair=document.getElementById("editCairTanggal"+id).value||null;
  if(!nominal||nominal<=0){ alert("Nominal harus lebih dari Rp0."); return; }
  if(!keperluan){ alert("Keperluan wajib diisi."); return; }
  if(!Number.isFinite(adminTransfer)||adminTransfer<0){ alert("Biaya admin bank transfer harus angka 0 atau lebih."); return; }
  const {data:terubah,error}=await sb.from("pencairan").update({nominal:nominal,keperluan:keperluan,pos:pos,rincian_pos:rincianPos,tanggal_cair:tanggalCair,admin_bank_transfer:adminTransfer}).eq("id",id).eq("status","menunggu").select("id");
  if(error){ alert("Gagal menyimpan. Coba lagi."); return; }
  if(!terubah||!terubah.length){ alert("Pengajuan ini sudah diproses (tidak lagi menunggu), perubahan tidak disimpan. Muat ulang daftar pencairan."); await muatPencairan(); return; }
  alert("Perubahan pengajuan pencairan tersimpan.");
  await muatPencairan();
  if(lama&&nominal!==lama.nominal){
    const c=daftarCampaign.find(x=>x.id===lama.campaign_id);
    await notifikasiDariCampaign(lama.campaign_id,"Penyesuaian Nominal Pencairan — SAPA Sesama",
      "Nominal pengajuan pencairan galang dana \""+(c?c.judul:"")+"\" disesuaikan dari "+rupiah(lama.nominal)+" menjadi "+rupiah(nominal)+". Catatan penyesuaiannya tampil di akunmu pada menu Galang Dana Saya.");
  }
}
async function setujuiPencairan(id){
  if(!wajibJobdesk(["keuangan"],"menyetujui pencairan")) return;
  if(!mulaiAksi("cair-"+id)){ alert("Pencairan ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const {data:p,error:errP}=await satuRpcAdmin("pencairan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pencairan").select("*").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
    if(errP||!p){ alert("Pengajuan pencairan tidak ditemukan. Muat ulang daftar pencairan."); return; }
    if(p.status!=="menunggu"){ alert("Pengajuan ini sudah diproses ("+p.status+"), tidak dicairkan lagi. Muat ulang daftar pencairan."); await muatPencairan(); return; }
    const c=daftarCampaign.find(x=>x.id===p.campaign_id);
    if(!c){ alert("Campaign pengajuan ini tidak ditemukan. Muat ulang panel."); return; }
    const bersih=Math.max(0,(c.terkumpul||0)-(c.iklan_terpakai||0)-(c.admin_bank_terpotong||0));
    const yayasan=c.kunci_yayasan!=null?c.kunci_yayasan:Math.round(bersih*0.10);
    const platform=c.kunci_platform!=null?c.kunci_platform:Math.round(bersih*0.05);
    const sisa=bersih-yayasan-platform-(c.dicairkan||0);
    const totalCair=(p.nominal||0)+(p.admin_bank_transfer||0);
    if(totalCair>sisa){ alert("Nominal + admin transfer melebihi sisa dana bersih ("+rupiah(sisa)+"). Pencairan tidak bisa disetujui."); return; }
    if(!await konfirmasiSapa("Setujui dan cairkan pengajuan ini?\n\nCampaign: "+c.judul+"\nNominal: "+rupiah(p.nominal)+(p.admin_bank_transfer?"\nAdmin bank transfer: "+rupiah(p.admin_bank_transfer):"")+"\nKeperluan: "+(p.keperluan||"-")+"\nSisa dana bersih sesudah cair: "+rupiah(sisa-totalCair)+"\n\nDana langsung tercatat dicairkan dan laporan penyaluran terbit di halaman campaign.","Ya, Setujui dan Cairkan")) return;
    const tanggalCair=p.tanggal_cair||new Date().toISOString().slice(0,10);
    /* 1) RPC atomik bila tersedia di Supabase: satu transaksi mengubah
       status pencairan + total dicairkan campaign. Fungsi belum ada
       (PGRST202/404) -> fallback aman di bawah. Error lain = berhenti,
       jangan fallback agar tidak dobel. */
    let lewatRpc=false;
    const rpc=await sb.rpc("setujui_pencairan",{p_id:id,p_tanggal_cair:tanggalCair});
    if(!rpc.error){
      lewatRpc=true;
    } else if(!(rpc.error.code==="PGRST202"||rpc.error.status===404||/could not find the function|function .* does not exist/i.test(rpc.error.message||""))){
      alert("Pencairan gagal diproses di server. Status belum berubah; periksa kembali lalu coba lagi.");
      console.warn("RPC setujui_pencairan gagal:",rpc.error.message);
      return;
    }
    if(!lewatRpc){
      /* 2) Fallback aman: klaim status menunggu -> disetujui secara atomik
         per baris dulu. Hanya pemenang klaim yang menambah dicairkan,
         sehingga klik dobel / dua admin tidak menghitung dua kali. */
      const {data:klaim,error:errKlaim}=await sb.from("pencairan").update({status:"disetujui",tanggal_cair:tanggalCair}).eq("id",id).eq("status","menunggu").select("id");
      if(errKlaim){ alert("Gagal menyetujui pencairan. Status belum berubah, coba lagi."); return; }
      if(!klaim||!klaim.length){ alert("Pengajuan ini baru saja diproses admin lain. Muat ulang daftar pencairan."); await muatPencairan(); return; }
      const hasilSegar=await bacaRpcAdmin("campaign_admin_ringkas",{},async()=>{
        const r=await sb.from("campaigns").select("id,dicairkan").eq("id",p.campaign_id).single();
        return {data:r.data?[r.data]:null,error:r.error};
      });
      const cSegar=(hasilSegar.data||[]).find(x=>x.id===p.campaign_id)||null, errSegar=hasilSegar.error;
      const dicairkanBaru=((cSegar&&cSegar.dicairkan)||c.dicairkan||0)+totalCair;
      const {error:errDicairkan}=errSegar?{error:errSegar}:await sb.from("campaigns").update({dicairkan:dicairkanBaru}).eq("id",p.campaign_id);
      if(errDicairkan){
        const {error:errBatal}=await sb.from("pencairan").update({status:"menunggu"}).eq("id",id).eq("status","disetujui");
        alert(errBatal
          ?"Pencairan terlanjur berstatus disetujui tetapi total dicairkan campaign gagal diperbarui dan status gagal dikembalikan otomatis. Jangan setujui ulang; periksa data campaign ini manual."
          :"Total dicairkan campaign gagal diperbarui, persetujuan dibatalkan dan pengajuan kembali menunggu. Coba lagi.");
        await muatCampaign(); await muatPencairan();
        return;
      }
    }
    const tglCair=new Date(tanggalCair+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});
    const {error:errKabar}=await sb.from("reports").insert({judul:(window.kataKabar&&window.kataKabar.kabar_cair_judul)||"Bantuanmu Sudah Tersalurkan 😊",kategori:"Laporan Penyaluran",
      tanggal:new Date().toLocaleDateString("id-ID",{month:"short",year:"numeric"}),
      ringkasan:((window.kataKabar&&window.kataKabar.kabar_cair_isi)||"Halo Sahabat SAPA 😊 Bantuanmu untuk campaign ini sudah tersalurkan ke Rek penerima manfaat pada {tanggal}. Terima kasih sudah menjadi bagian dari kebaikan ini. Semoga kebaikannya berlipat ganda Aamiin. Mari Peduli, Mari Berbagi! Dari Kita untuk Sesama!").replace("{tanggal}",tglCair),
      campaign_id:p.campaign_id});
    alert(errKabar
      ?"Pencairan disetujui dan dana tercatat dicairkan, tetapi laporan penyaluran otomatis gagal diterbitkan. Terbitkan manual lewat Formulir Kabar Terbaru."
      :"Pencairan disetujui, dana tercatat dicairkan, dan laporan penyaluran diterbitkan di halaman campaign.");
    await muatCampaign(); await muatPencairan(); await muatLaporan();
    /* Notifikasi keputusan untuk penggalang. */
    await notifikasiDariCampaign(p.campaign_id,"Pengajuan Pencairan Disetujui — SAPA Sesama",
      "Pengajuan pencairan sebesar "+rupiah(p.nominal)+" pada galang dana \""+c.judul+"\" sudah kami setujui dan dicairkan pada "+tglCair+"."+(p.keperluan?"\n\nKeperluan: "+p.keperluan:"")+"\n\nMohon unggah laporan kwitansi penggunaan dananya dari akunmu pada menu Galang Dana Saya.");
  } finally{ selesaiAksi("cair-"+id); }
}
async function tolakPencairan(id){
  if(!wajibJobdesk(["keuangan"],"menolak pencairan")) return;
  const alasan=prompt("Tulis alasan penolakan pencairan untuk dikirimkan ke penggalang dana:");
  if(alasan===null) return;
  if(!alasan.trim()){ alert("Alasan penolakan wajib ditulis."); return; }
  if(!mulaiAksi("cair-"+id)){ alert("Pencairan ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const {data:p,error:errP}=await satuRpcAdmin("pencairan_admin_satu",{p_id:id},async()=>{ const r=await sb.from("pencairan").select("campaign_id,email,nominal,status").eq("id",id).single(); return {data:r.data?[r.data]:null,error:r.error}; });
    if(errP||!p){ alert("Pengajuan pencairan tidak ditemukan. Muat ulang daftar pencairan."); return; }
    if(p.status!=="menunggu"){ alert("Pengajuan ini sudah diproses ("+p.status+"). Muat ulang daftar pencairan."); await muatPencairan(); return; }
    if(!await konfirmasiSapa("Tolak pengajuan pencairan sebesar "+rupiah(p.nominal)+" ini?","Ya, Tolak")) return;
    const rRpc=await sb.rpc("tolak_pencairan",{p_id:id,p_catatan_admin:alasan.trim()});
    if(rRpc.error && !rpcAdminBelumTerpasang(rRpc.error,"tolak_pencairan")){
      alert("Gagal menolak pencairan di server. Status belum berubah; periksa kembali lalu coba lagi."); return;
    }
    if(rRpc.error){
      const {data,error}=await sb.from("pencairan").update({status:"ditolak",catatan_admin:alasan.trim()}).eq("id",id).eq("status","menunggu").select("id");
      if(error){ alert("Gagal menolak pencairan. Coba lagi."); return; }
      if(!data||!data.length){ alert("Pengajuan ini baru saja diproses admin lain. Muat ulang daftar pencairan."); await muatPencairan(); return; }
    }
    await muatPencairan();
    const c=daftarCampaign.find(x=>x.id===p.campaign_id);
    await notifikasiDariCampaign(p.campaign_id,"Pengajuan Pencairan Ditolak — SAPA Sesama",
      "Pengajuan pencairan sebesar "+rupiah(p.nominal)+" pada galang dana \""+(c?c.judul:"")+"\" belum bisa kami setujui.\n\nAlasan: "+alasan.trim()+"\n\nAlasan ini juga tampil di akunmu pada menu Galang Dana Saya.");
  } finally{ selesaiAksi("cair-"+id); }
}
