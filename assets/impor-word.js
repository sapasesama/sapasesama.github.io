/* Impor cerita dari berkas Word (.docx) untuk editor Pusat Kendali dan
   penggalang. Berkas dibaca langsung di browser: struktur ZIP/XML Word
   diurai sendiri (tanpa pustaka luar dan tanpa mengirim dokumen ke
   server), lalu diubah menjadi format baku editor yang tetap editable:
   paragraf, judul, judul kecil, kutipan, poin, tebal, miring, ukuran
   huruf baku, tautan, dan foto. Foto di dalam dokumen dikompres
   (maks 1600 px, maks 1 MB) lalu diunggah lewat fungsi unggah milik
   masing-masing editor, maksimal 20 foto dalam satu cerita.
   Editor hanya diganti sesudah seluruh dokumen terbaca dan seluruh
   foto berhasil diunggah; bila gagal, cerita lama tidak berubah. */
(function(){
"use strict";
const MAKS_BERKAS=25*1024*1024;
const MAKS_TOTAL_ISI=100*1024*1024;
const MAKS_DOKUMEN=20*1024*1024;
const MAKS_XML_PENDUKUNG=5*1024*1024;
const MAKS_FOTO_ASLI=20*1024*1024;
const MAKS_FOTO=20;
const MAKS_FOTO_UNGGAH=1024*1024;

function gagal(pesan){ const e=new Error(pesan); e.pesanPengguna=pesan; return e; }
function namaLokal(node){ return String(node&&node.localName||node&&node.nodeName||"").split(":").pop().toLowerCase(); }
function anakLokal(node,nama){
  if(!node) return null;
  for(const c of node.childNodes||[]) if(c.nodeType===1&&namaLokal(c)===nama) return c;
  return null;
}
function semuaLokal(node,nama,hasil){
  hasil=hasil||[];
  if(!node) return hasil;
  for(const c of node.childNodes||[]){
    if(c.nodeType!==1) continue;
    if(namaLokal(c)===nama) hasil.push(c);
    semuaLokal(c,nama,hasil);
  }
  return hasil;
}
function atribut(node,nama){
  if(!node||!node.attributes) return "";
  for(const a of node.attributes){
    const lokal=String(a.localName||a.name).split(":").pop().toLowerCase();
    if(lokal===nama.toLowerCase()) return a.value;
  }
  return "";
}
function nilaiOnOff(node){
  if(!node) return undefined;
  const v=String(atribut(node,"val")||"").toLowerCase();
  if(["0","false","off","none","no"].includes(v)) return false;
  return true;
}
function parseXml(teks,label){
  const doc=new DOMParser().parseFromString(teks,"application/xml");
  if(!doc||semuaLokal(doc,"parsererror").length)
    throw gagal("Berkas Word rusak pada bagian "+label+". Simpan ulang dokumennya sebagai .docx, lalu coba lagi.");
  return doc;
}

/* ---------- ZIP (.docx adalah arsip ZIP) ---------- */
const TABEL_CRC=(()=>{ const t=new Uint32Array(256);
  for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; }
  return t; })();
function crc32(bytes){
  let c=0xFFFFFFFF;
  for(let i=0;i<bytes.length;i++) c=TABEL_CRC[(c^bytes[i])&0xFF]^(c>>>8);
  return (c^0xFFFFFFFF)>>>0;
}
function bacaU16(v,o){ return v.getUint16(o,true); }
function bacaU32(v,o){ return v.getUint32(o,true); }
function bacaU64(v,o){
  const rendah=v.getUint32(o,true), tinggi=v.getUint32(o+4,true);
  const n=tinggi*4294967296+rendah;
  if(!Number.isSafeInteger(n)) throw gagal("Berkas Word terlalu besar untuk diimpor.");
  return n;
}
async function bukaZip(file){
  if(!file) throw gagal("Pilih berkas Word .docx dulu.");
  if(file.size>MAKS_BERKAS)
    throw gagal("Berkas Word melebihi 25 MB. Kecilkan foto di dalam dokumen atau bagi dokumennya, lalu coba lagi.");
  const buffer=await file.arrayBuffer();
  const bytes=new Uint8Array(buffer), view=new DataView(buffer);
  if(bytes.length<22) throw gagal("Berkas ini bukan dokumen Word .docx yang valid.");
  if(bytes[0]===0xD0&&bytes[1]===0xCF&&bytes[2]===0x11&&bytes[3]===0xE0)
    throw gagal("Berkas ini format Word lama (.doc). Buka di Word lalu simpan sebagai .docx, kemudian impor lagi.");
  let eocd=-1;
  const awalCari=Math.max(0,bytes.length-22-65536);
  for(let i=bytes.length-22;i>=awalCari;i--){
    if(bacaU32(view,i)===0x06054b50&&i+22+bacaU16(view,i+20)===bytes.length){ eocd=i; break; }
  }
  if(eocd<0) throw gagal("Berkas ini bukan dokumen Word .docx yang valid.");
  let jumlah=bacaU16(view,eocd+10), ukuranPusat=bacaU32(view,eocd+12), offsetPusat=bacaU32(view,eocd+16);
  if(jumlah===0xFFFF||ukuranPusat===0xFFFFFFFF||offsetPusat===0xFFFFFFFF){
    /* ZIP64: locator tepat sebelum EOCD, record-nya sebelum locator. */
    const locator=eocd-20;
    if(locator<0||bacaU32(view,locator)!==0x07064b50)
      throw gagal("Berkas Word ini memakai arsip ZIP64 yang tidak terbaca. Simpan ulang sebagai .docx biasa.");
    const offset64=bacaU64(view,locator+8);
    if(offset64+56>bytes.length||bacaU32(view,offset64)!==0x06064b50)
      throw gagal("Berkas Word ini memakai arsip ZIP64 yang tidak terbaca. Simpan ulang sebagai .docx biasa.");
    jumlah=bacaU64(view,offset64+32);
    ukuranPusat=bacaU64(view,offset64+40);
    offsetPusat=bacaU64(view,offset64+48);
  }
  if(jumlah>2000) throw gagal("Isi berkas Word terlalu banyak untuk diimpor.");
  if(offsetPusat+ukuranPusat>bytes.length) throw gagal("Berkas Word rusak. Simpan ulang sebagai .docx, lalu coba lagi.");
  const entri=new Map(); let totalIsi=0, pos=offsetPusat;
  const dekoderUtf8=new TextDecoder("utf-8",{fatal:true});
  const dekoderCadangan=new TextDecoder("windows-1252");
  for(let n=0;n<jumlah;n++){
    if(pos+46>bytes.length||bacaU32(view,pos)!==0x02014b50)
      throw gagal("Berkas Word rusak. Simpan ulang sebagai .docx, lalu coba lagi.");
    const bendera=bacaU16(view,pos+8), metode=bacaU16(view,pos+10);
    const crc=bacaU32(view,pos+16);
    let ukuranPadat=bacaU32(view,pos+20), ukuranIsi=bacaU32(view,pos+24), offsetLokal=bacaU32(view,pos+42);
    const panjangNama=bacaU16(view,pos+28), panjangEkstra=bacaU16(view,pos+30), panjangKomentar=bacaU16(view,pos+32);
    const namaBytes=bytes.subarray(pos+46,pos+46+panjangNama);
    let nama;
    try{ nama=dekoderUtf8.decode(namaBytes); }catch(e){ nama=dekoderCadangan.decode(namaBytes); }
    nama=nama.replace(/\\/g,"/");
    if(ukuranPadat===0xFFFFFFFF||ukuranIsi===0xFFFFFFFF||offsetLokal===0xFFFFFFFF){
      let p=pos+46+panjangNama; const batas=p+panjangEkstra;
      while(p+4<=batas){
        const id=bacaU16(view,p), len=bacaU16(view,p+2); let q=p+4;
        if(id===0x0001){
          if(ukuranIsi===0xFFFFFFFF){ ukuranIsi=bacaU64(view,q); q+=8; }
          if(ukuranPadat===0xFFFFFFFF){ ukuranPadat=bacaU64(view,q); q+=8; }
          if(offsetLokal===0xFFFFFFFF){ offsetLokal=bacaU64(view,q); q+=8; }
        }
        p+=4+len;
      }
    }
    totalIsi+=ukuranIsi;
    if(totalIsi>MAKS_TOTAL_ISI) throw gagal("Isi berkas Word terlalu besar sesudah dibuka. Kecilkan foto di dalam dokumen, lalu coba lagi.");
    if(nama&&!nama.endsWith("/")){
      if(entri.has(nama)) throw gagal("Berkas Word rusak: ada isi ganda bernama "+nama+". Simpan ulang sebagai .docx.");
      entri.set(nama,{nama,bendera,metode,crc,ukuranPadat,ukuranIsi,offsetLokal});
    }
    pos+=46+panjangNama+panjangEkstra+panjangKomentar;
  }
  async function ambil(nama,maks){
    const e=entri.get(nama); if(!e) return null;
    if(e.bendera&1) throw gagal("Berkas Word ini terkunci kata sandi. Buka kuncinya di Word, simpan ulang, lalu impor lagi.");
    if(maks&&e.ukuranIsi>maks) throw gagal("Bagian "+nama+" di berkas Word terlalu besar untuk diimpor.");
    const p=e.offsetLokal;
    if(p+30>bytes.length||bacaU32(view,p)!==0x04034b50)
      throw gagal("Berkas Word rusak pada bagian "+nama+". Simpan ulang sebagai .docx.");
    const mulai=p+30+bacaU16(view,p+26)+bacaU16(view,p+28);
    if(mulai+e.ukuranPadat>bytes.length) throw gagal("Berkas Word rusak pada bagian "+nama+". Simpan ulang sebagai .docx.");
    const padat=bytes.subarray(mulai,mulai+e.ukuranPadat);
    let isi;
    if(e.metode===0) isi=new Uint8Array(padat);
    else if(e.metode===8){
      if(typeof DecompressionStream==="undefined")
        throw gagal("Browser ini belum mendukung impor Word. Coba browser Chrome/Edge terbaru.");
      try{
        const aliran=new Blob([padat]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        isi=new Uint8Array(await new Response(aliran).arrayBuffer());
      }catch(err){ throw gagal("Berkas Word rusak pada bagian "+nama+". Simpan ulang sebagai .docx."); }
    }else throw gagal("Berkas Word memakai cara pemadatan yang tidak didukung. Simpan ulang sebagai .docx biasa.");
    if(isi.length!==e.ukuranIsi||crc32(isi)!==e.crc)
      throw gagal("Berkas Word rusak pada bagian "+nama+". Simpan ulang sebagai .docx.");
    return isi;
  }
  return {entri,ambil};
}
async function ambilTeks(zip,nama,maks,label){
  const isi=await zip.ambil(nama,maks);
  if(!isi) return null;
  return new TextDecoder("utf-8").decode(isi).replace(/^\uFEFF/,"");
}

/* ---------- Gaya Word ---------- */
function bacaPropertiRun(rPr){
  const hasil={};
  if(!rPr) return hasil;
  const b=nilaiOnOff(anakLokal(rPr,"b")); if(b!==undefined) hasil.bold=b;
  const i=nilaiOnOff(anakLokal(rPr,"i")); if(i!==undefined) hasil.italic=i;
  const sz=anakLokal(rPr,"sz")||anakLokal(rPr,"szcs");
  if(sz){ const n=parseFloat(atribut(sz,"val")); if(n>0) hasil.ukuranPt=n/2; }
  const vert=anakLokal(rPr,"vertalign");
  if(vert){ const v=String(atribut(vert,"val")).toLowerCase();
    if(v==="superscript") hasil.posisi="sup"; else if(v==="subscript") hasil.posisi="sub"; }
  return hasil;
}
function bacaPropertiParagraf(pPr){
  const hasil={};
  if(!pPr) return hasil;
  const gaya=anakLokal(pPr,"pstyle"); if(gaya) hasil.gayaId=atribut(gaya,"val");
  const outline=anakLokal(pPr,"outlinelvl");
  if(outline){ const n=parseInt(atribut(outline,"val"),10); if(!isNaN(n)) hasil.outline=n; }
  const numPr=anakLokal(pPr,"numpr");
  if(numPr){
    const numId=anakLokal(numPr,"numid"), ilvl=anakLokal(numPr,"ilvl");
    hasil.numId=numId?atribut(numId,"val"):"";
    hasil.ilvl=ilvl?Math.max(0,parseInt(atribut(ilvl,"val"),10)||0):0;
  }
  const jc=anakLokal(pPr,"jc");
  if(jc) hasil.rata=String(atribut(jc,"val")).toLowerCase();
  const rPr=anakLokal(pPr,"rpr");
  if(rPr) hasil.run=bacaPropertiRun(rPr);
  return hasil;
}
function normalNamaGaya(nama){ return String(nama||"").toLowerCase().replace(/[^a-z0-9]/g,""); }
function bacaGaya(doc){
  const peta=new Map(); let bawaanRun={}, bawaanParagraf={};
  if(!doc) return {peta,bawaanRun,bawaanParagraf};
  const defaults=semuaLokal(doc,"docdefaults")[0];
  if(defaults){
    const rDef=semuaLokal(defaults,"rprdefault")[0];
    if(rDef) bawaanRun=bacaPropertiRun(anakLokal(rDef,"rpr"));
    const pDef=semuaLokal(defaults,"pprdefault")[0];
    if(pDef) bawaanParagraf=bacaPropertiParagraf(anakLokal(pDef,"ppr"));
  }
  semuaLokal(doc,"style").forEach(el=>{
    const id=atribut(el,"styleid"); if(!id) return;
    const namaEl=anakLokal(el,"name"), basedEl=anakLokal(el,"basedon");
    peta.set(id,{
      id, jenis:String(atribut(el,"type")||"").toLowerCase(),
      nama:namaEl?atribut(namaEl,"val"):"",
      induk:basedEl?atribut(basedEl,"val"):"",
      paragraf:bacaPropertiParagraf(anakLokal(el,"ppr")),
      run:bacaPropertiRun(anakLokal(el,"rpr"))
    });
  });
  return {peta,bawaanRun,bawaanParagraf};
}
function rantaiGaya(gaya,id){
  const rantai=[], terlihat=new Set(); let kini=id;
  while(kini&&gaya.peta.has(kini)&&!terlihat.has(kini)){
    terlihat.add(kini); const g=gaya.peta.get(kini); rantai.unshift(g); kini=g.induk;
  }
  return rantai;
}
function gabungRun(dasar,tambahan){
  const hasil={...dasar};
  if(tambahan) for(const k of Object.keys(tambahan)) if(tambahan[k]!==undefined) hasil[k]=tambahan[k];
  return hasil;
}

/* ---------- Penomoran poin ---------- */
function bacaPenomoran(doc){
  const abstrak=new Map(), nomor=new Map();
  if(!doc) return {abstrak,nomor};
  semuaLokal(doc,"abstractnum").forEach(el=>{
    const id=atribut(el,"abstractnumid"); if(id==="") return;
    const tingkat=new Map();
    [...el.childNodes].filter(c=>c.nodeType===1&&namaLokal(c)==="lvl").forEach(lvl=>{
      const ilvl=Math.max(0,parseInt(atribut(lvl,"ilvl"),10)||0);
      const fmt=anakLokal(lvl,"numfmt"), teks=anakLokal(lvl,"lvltext"), mulai=anakLokal(lvl,"start");
      tingkat.set(ilvl,{
        format:fmt?String(atribut(fmt,"val")).toLowerCase():"bullet",
        teks:teks?atribut(teks,"val"):"",
        mulai:mulai?parseInt(atribut(mulai,"val"),10)||1:1
      });
    });
    abstrak.set(String(id),tingkat);
  });
  semuaLokal(doc,"num").forEach(el=>{
    const id=atribut(el,"numid"); if(id==="") return;
    const abs=anakLokal(el,"abstractnumid");
    const mulaiUlang=new Map();
    semuaLokal(el,"lvloverride").forEach(ov=>{
      const ilvl=Math.max(0,parseInt(atribut(ov,"ilvl"),10)||0);
      const start=anakLokal(ov,"startoverride");
      if(start) mulaiUlang.set(ilvl,parseInt(atribut(start,"val"),10)||1);
    });
    nomor.set(String(id),{abstrakId:abs?String(atribut(abs,"val")):"",mulaiUlang});
  });
  return {abstrak,nomor};
}
function keRomawi(n){
  if(n<=0||n>=4000) return String(n);
  const tabel=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  let hasil=""; for(const [nilai,huruf] of tabel){ while(n>=nilai){ hasil+=huruf; n-=nilai; } }
  return hasil;
}
function keHuruf(n){
  let hasil=""; while(n>0){ n--; hasil=String.fromCharCode(97+(n%26))+hasil; n=Math.floor(n/26); }
  return hasil||"a";
}
function formatNomor(format,n){
  switch(format){
    case "decimal": case "decimalzero": return String(n);
    case "lowerletter": return keHuruf(n);
    case "upperletter": return keHuruf(n).toUpperCase();
    case "lowerroman": return keRomawi(n).toLowerCase();
    case "upperroman": return keRomawi(n);
    default: return String(n);
  }
}

/* ---------- Relasi (tautan & foto) ---------- */
function bacaRelasi(doc){
  const peta=new Map();
  if(!doc) return peta;
  semuaLokal(doc,"relationship").forEach(el=>{
    const id=atribut(el,"id"); if(!id) return;
    peta.set(id,{target:atribut(el,"target"),jenis:atribut(el,"type"),
      eksternal:String(atribut(el,"targetmode")).toLowerCase()==="external"});
  });
  return peta;
}
function selesaikanTarget(target){
  let t=String(target||"").trim();
  try{ t=decodeURIComponent(t); }catch(e){}
  if(t.startsWith("/")) return t.replace(/^\/+/,"");
  const bagian=["word"];
  t.split("/").forEach(s=>{
    if(!s||s===".") return;
    if(s==="..") bagian.pop(); else bagian.push(s);
  });
  return bagian.join("/");
}
function tautanAman(url){
  const u=String(url||"").trim();
  return /^(https?:\/\/|mailto:)/i.test(u)?u:"";
}

/* ---------- Urai dokumen menjadi blok cerita ---------- */
async function uraiDocx(file){
  const zip=await bukaZip(file);
  const teksDokumen=await ambilTeks(zip,"word/document.xml",MAKS_DOKUMEN,"isi dokumen");
  if(teksDokumen===null)
    throw gagal("Berkas ini bukan dokumen Word .docx (isi dokumen tidak ditemukan). Simpan ulang sebagai .docx.");
  const [teksGaya,teksNomor,teksRelasi]=await Promise.all([
    ambilTeks(zip,"word/styles.xml",MAKS_XML_PENDUKUNG,"gaya"),
    ambilTeks(zip,"word/numbering.xml",MAKS_XML_PENDUKUNG,"penomoran"),
    ambilTeks(zip,"word/_rels/document.xml.rels",MAKS_XML_PENDUKUNG,"tautan dan foto")
  ]);
  const dokumen=parseXml(teksDokumen,"isi dokumen");
  const gaya=bacaGaya(teksGaya?parseXml(teksGaya,"gaya"):null);
  const penomoran=bacaPenomoran(teksNomor?parseXml(teksNomor,"penomoran"):null);
  const relasi=bacaRelasi(teksRelasi?parseXml(teksRelasi,"tautan dan foto"):null);
  const badan=semuaLokal(dokumen,"body")[0];
  if(!badan) throw gagal("Isi dokumen Word kosong atau rusak.");

  const blok=[]; const foto=[]; const peringatan=[];
  const penghitung=new Map();
  let jumlahTautan=0;

  function infoPoin(numId,ilvl){
    if(numId===undefined||numId===null||String(numId)==="") return null;
    const num=penomoran.nomor.get(String(numId));
    if(!num) return {jenis:"bullet",ilvl};
    const tingkat=(penomoran.abstrak.get(num.abstrakId)||new Map()).get(ilvl)||{format:"bullet",teks:"",mulai:1};
    if(["bullet","none"].includes(tingkat.format)) return {jenis:"bullet",ilvl};
    const kunci=numId+":"+ilvl;
    if(!penghitung.has(kunci))
      penghitung.set(kunci,(num.mulaiUlang.has(ilvl)?num.mulaiUlang.get(ilvl):tingkat.mulai)-1);
    penghitung.set(kunci,penghitung.get(kunci)+1);
    for(const k of [...penghitung.keys()]){
      const [id,lvl]=k.split(":");
      if(id===String(numId)&&Number(lvl)>ilvl) penghitung.delete(k);
    }
    let label=tingkat.teks||"%1.";
    label=label.replace(/%(\d+)/g,(cocok,n)=>{
      const lvl=Number(n)-1;
      const nilai=penghitung.get(numId+":"+lvl);
      const fmt=((penomoran.abstrak.get(num.abstrakId)||new Map()).get(lvl)||{}).format||"decimal";
      return formatNomor(fmt,nilai===undefined?tingkat.mulai:nilai);
    });
    if(!/[.)\]:]$/.test(label.trim())) label=label.trim()+".";
    return {jenis:"nomor",ilvl,label:label.trim()+" "};
  }

  function tambahFoto(relId,alt){
    const rel=relasi.get(relId);
    if(!rel){ peringatan.push("satu foto tidak ditemukan di dalam dokumen"); return; }
    if(rel.eksternal){
      const url=tautanAman(rel.target);
      if(/^https?:\/\//i.test(url)) blok.push({jenis:"foto",url,alt:alt||"Dokumentasi galang dana",eksternal:true});
      else peringatan.push("satu foto bertautan luar dilewati");
      return;
    }
    const jalur=selesaikanTarget(rel.target);
    if(!zip.entri.has(jalur)){ peringatan.push("satu foto tidak ditemukan di dalam dokumen"); return; }
    const item={jenis:"foto",jalur,alt:/^(picture|gambar|image)\s*\d*$/i.test(String(alt||"").trim())?"Dokumentasi galang dana":(alt||"Dokumentasi galang dana")};
    blok.push(item); foto.push(item);
  }

  function prosesParagraf(p,konteksTabel){
    const pPr=anakLokal(p,"ppr");
    const langsung=bacaPropertiParagraf(pPr);
    const rantai=langsung.gayaId?rantaiGaya(gaya,langsung.gayaId):[];
    let propsParagraf={...gaya.bawaanParagraf};
    let runDasar={...gaya.bawaanRun};
    rantai.forEach(g=>{
      propsParagraf={...propsParagraf,...g.paragraf};
      runDasar=gabungRun(runDasar,g.run);
      if(g.paragraf&&g.paragraf.run) runDasar=gabungRun(runDasar,g.paragraf.run);
    });
    propsParagraf={...propsParagraf,...langsung};
    if(langsung.run) runDasar=gabungRun(runDasar,langsung.run);
    const namaGaya=normalNamaGaya(rantai.length?rantai[rantai.length-1].nama:"");
    const idGaya=normalNamaGaya(langsung.gayaId||"");
    const cocokGaya=pola=>pola.test(namaGaya)||pola.test(idGaya);
    let jenis="p";
    const tingkatJudul=propsParagraf.outline!==undefined?propsParagraf.outline+1:
      cocokGaya(/^title$|^judul$|^subtitle$|^subjudul$/)?1:
      cocokGaya(/^(heading|judul)([1-6])$/)?Number((namaGaya.match(/([1-6])$/)||idGaya.match(/([1-6])$/))[1]):0;
    if(tingkatJudul===1) jenis="judul";
    else if(tingkatJudul>=2) jenis="h3";
    else if(cocokGaya(/quote|kutipan/)) jenis="blockquote";
    const poin=jenis==="p"?infoPoin(propsParagraf.numId,propsParagraf.ilvl||0):null;
    if(poin&&poin.jenis==="bullet") jenis="li";
    const rata=["center","right","both","distribute"].includes(propsParagraf.rata)?propsParagraf.rata:"";
    const keteranganFoto=cocokGaya(/caption|keterangan/);

    let runs=[];
    function siram(){
      const isi=runs.map(r=>r.teks||"").join("").trim();
      if(isi){
        /* Paragraf pendek seluruhnya tebal berbentuk judul menjadi
           Judul kecil, sama seperti standar tempelan Word. */
        let jenisBlok=jenis;
        if(jenisBlok==="p"&&isi.length<=90&&runs.every(r=>r.br||r.bold||!(r.teks||"").trim())){
          const huruf=isi.replace(/[^A-Za-zÀ-ÿ]/g,"");
          if((huruf.length>=4&&huruf===huruf.toUpperCase())||/\?$/.test(isi)) jenisBlok="h3";
        }
        const item={jenis:jenisBlok,runs,ilvl:poin?poin.ilvl:0,rata,keteranganFoto};
        if(poin&&poin.jenis==="nomor") item.awalan=poin.label;
        if(konteksTabel) item.tabel=konteksTabel;
        blok.push(item);
      }
      runs=[];
    }
    function tambahRun(teks,props,href){
      if(!teks) return;
      runs.push({teks,bold:!!props.bold,italic:!!props.italic,
        ukuranPt:props.ukuranPt||0,posisi:props.posisi||"",href:href||""});
    }
    function jalanRun(node,href){
      const tag=namaLokal(node);
      if(tag==="r"){
        const rPr=anakLokal(node,"rpr");
        let props={...runDasar};
        const gayaRun=rPr?anakLokal(rPr,"rstyle"):null;
        if(gayaRun) rantaiGaya(gaya,atribut(gayaRun,"val")).forEach(g=>{ props=gabungRun(props,g.run); });
        props=gabungRun(props,bacaPropertiRun(rPr));
        [...node.childNodes].forEach(c=>{
          if(c.nodeType!==1) return;
          const t=namaLokal(c);
          if(t==="t") tambahRun(c.textContent,props,href);
          else if(t==="tab") tambahRun(" ",props,href);
          else if(t==="br"||t==="cr"){
            const tipe=String(atribut(c,"type")).toLowerCase();
            if(tipe!=="page"&&tipe!=="column") runs.push({br:true});
          }
          else if(t==="nobreakhyphen") tambahRun("-",props,href);
          else if(t==="softhyphen") tambahRun("",props,href);
          else if(t==="drawing"||t==="pict"||t==="object"){
            const sebelum=blok.length;
            semuaLokal(c,"blip").forEach(blip=>{
              const relId=atribut(blip,"embed")||atribut(blip,"link");
              if(!relId) return;
              let alt="";
              const docPr=semuaLokal(c,"docpr")[0];
              if(docPr) alt=atribut(docPr,"descr")||atribut(docPr,"title")||atribut(docPr,"name");
              siram(); tambahFoto(relId,alt);
            });
            semuaLokal(c,"imagedata").forEach(img=>{
              const relId=atribut(img,"id");
              if(!relId) return;
              siram(); tambahFoto(relId,atribut(img,"title")||atribut(img,"alt"));
            });
            if(blok.length===sebelum){
              /* Kotak teks/bentuk tanpa foto: ambil teksnya saja. */
              semuaLokal(c,"t").forEach(t=>tambahRun(t.textContent,props,href));
            }
          }
        });
        return;
      }
      if(tag==="hyperlink"){
        const relId=atribut(node,"id");
        const rel=relId?relasi.get(relId):null;
        const tujuan=tautanAman(rel?rel.target:"");
        if(tujuan) jumlahTautan++;
        [...node.childNodes].forEach(c=>{ if(c.nodeType===1) jalanRun(c,tujuan||href); });
        return;
      }
      if(tag==="fldsimple"){
        const instr=String(atribut(node,"instr")||"");
        const cocok=instr.match(/HYPERLINK\s+"([^"]+)"/i);
        const tujuan=cocok?tautanAman(cocok[1]):"";
        if(tujuan) jumlahTautan++;
        [...node.childNodes].forEach(c=>{ if(c.nodeType===1) jalanRun(c,tujuan||href); });
        return;
      }
      if(tag==="del"||tag==="movefrom"||tag==="customxmlmovefromrangeend"||tag==="commentrangeend") return;
      if(tag==="alternatecontent"){
        const pilihan=[...node.childNodes].find(c=>c.nodeType===1&&namaLokal(c)==="choice");
        if(pilihan) [...pilihan.childNodes].forEach(c=>{ if(c.nodeType===1) jalanRun(c,href); });
        return;
      }
      if(tag==="bookmarkstart"||tag==="bookmarkend"||tag==="proof"||tag==="permstart"||tag==="permend") return;
      [...node.childNodes].forEach(c=>{ if(c.nodeType===1) jalanRun(c,href); });
    }
    [...p.childNodes].forEach(c=>{
      if(c.nodeType===1&&namaLokal(c)!=="ppr") jalanRun(c,"");
    });
    siram();
  }

  function prosesTabel(tbl){
    const baris=[...tbl.childNodes].filter(c=>c.nodeType===1&&namaLokal(c)==="tr");
    baris.forEach((tr,idx)=>{
      const sel=[...tr.childNodes].filter(c=>c.nodeType===1&&["tc","th"].includes(namaLokal(c)));
      const awalBlok=blok.length;
      sel.forEach((tc,selIdx)=>{
        [...tc.childNodes].forEach(c=>{
          if(c.nodeType!==1) return;
          if(namaLokal(c)==="p") prosesParagraf(c,{baris:idx,sel:selIdx,jumlahSel:sel.length});
          else if(namaLokal(c)==="tbl") prosesTabel(c);
        });
      });
      /* Sel-sel satu baris digabung menjadi satu paragraf terbaca
         "sel 1 | sel 2" agar tidak pecah menjadi banyak paragraf. */
      const potongan=blok.splice(awalBlok);
      const teksPotongan=potongan.filter(b=>b.jenis!=="foto");
      const fotoPotongan=potongan.filter(b=>b.jenis==="foto");
      if(teksPotongan.length){
        const perSel=new Map();
        teksPotongan.forEach(b=>{
          const kunci=b.tabel?b.tabel.sel:0;
          if(!perSel.has(kunci)) perSel.set(kunci,[]);
          perSel.get(kunci).push(b);
        });
        const runs=[];
        [...perSel.keys()].sort((a,b)=>a-b).forEach((kunci,i)=>{
          if(i>0) runs.push({teks:" | ",bold:false,italic:false,ukuranPt:0,posisi:"",href:""});
          perSel.get(kunci).forEach((b,j)=>{
            if(j>0) runs.push({teks:" ",bold:false,italic:false,ukuranPt:0,posisi:"",href:""});
            if(b.awalan) runs.push({teks:b.awalan,bold:false,italic:false,ukuranPt:0,posisi:"",href:""});
            b.runs.forEach(r=>runs.push(r.br?{teks:" ",bold:false,italic:false,ukuranPt:0,posisi:"",href:""}:r));
          });
        });
        blok.push({jenis:"p",runs,ilvl:0,rata:"",keteranganFoto:false});
      }
      fotoPotongan.forEach(b=>blok.push(b));
    });
  }

  function jalanBadan(node){
    [...node.childNodes].forEach(c=>{
      if(c.nodeType!==1) return;
      const tag=namaLokal(c);
      if(tag==="p") prosesParagraf(c,null);
      else if(tag==="tbl") prosesTabel(c);
      else if(tag==="sectpr"||tag==="bookmarkstart"||tag==="bookmarkend") return;
      else if(tag==="alternatecontent"){
        const pilihan=[...c.childNodes].find(x=>x.nodeType===1&&namaLokal(x)==="choice");
        if(pilihan) jalanBadan(pilihan);
      }
      else jalanBadan(c);
    });
  }
  jalanBadan(badan);
  const adaTeks=blok.some(b=>b.jenis!=="foto"&&(b.runs||[]).some(r=>(r.teks||"").trim()));
  if(!adaTeks&&!foto.length) throw gagal("Dokumen Word ini kosong, tidak ada cerita yang bisa diimpor.");
  return {blok,foto,peringatan,jumlahTautan,zip};
}

/* ---------- Kompres foto ---------- */
async function kompresFoto(blob){
  if(!blob||!/^image\//.test(blob.type||"")&&blob.type!=="")
    throw gagal("satu foto berformat tidak didukung");
  if(blob.type==="image/svg+xml") throw gagal("satu foto SVG tidak didukung");
  let bmp;
  try{ bmp=await createImageBitmap(blob,{imageOrientation:"from-image"}); }
  catch(e){ try{ bmp=await createImageBitmap(blob); }catch(e2){ throw gagal("satu foto tidak bisa dibaca"); } }
  try{
    let skala=Math.min(1,1600/Math.max(bmp.width,bmp.height));
    for(let percobaan=0;percobaan<8;percobaan++){
      const kanvas=document.createElement("canvas");
      kanvas.width=Math.max(1,Math.round(bmp.width*skala));
      kanvas.height=Math.max(1,Math.round(bmp.height*skala));
      const ctx=kanvas.getContext("2d");
      ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,kanvas.width,kanvas.height);
      ctx.drawImage(bmp,0,0,kanvas.width,kanvas.height);
      for(const mutu of [0.9,0.82,0.74,0.66,0.58,0.5,0.42,0.35]){
        const hasil=await new Promise(selesai=>kanvas.toBlob(selesai,"image/jpeg",mutu));
        if(hasil&&hasil.size<=MAKS_FOTO_UNGGAH) return hasil;
      }
      skala*=0.75;
      if(Math.max(bmp.width,bmp.height)*skala<320) break;
    }
    throw gagal("satu foto masih lebih dari 1 MB sesudah dikompres");
  }finally{ if(bmp.close) bmp.close(); }
}
function jenisFotoDariJalur(jalur){
  const ext=String(jalur).split(".").pop().toLowerCase();
  return {jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",gif:"image/gif",
    webp:"image/webp",bmp:"image/bmp",svg:"image/svg+xml",tif:"image/tiff",tiff:"image/tiff"}[ext]||"";
}

/* ---------- Render blok menjadi HTML editor ---------- */
function ukuranBaku(pt,jenis){
  if(!pt||jenis==="judul"||jenis==="h3") return "";
  if(pt<=10.5) return "kecil";
  if(pt<=13) return "";
  if(pt<=17) return "besar";
  return "judul";
}
function gayaUkuran(ukuran){
  return {kecil:"font-size:14px;line-height:1.55",normal:"font-size:16px;line-height:1.65",
    besar:"font-size:20px;line-height:1.55",
    judul:"display:block;font-size:24px;line-height:1.35;font-weight:800;color:#0a5a84;margin:8px 0"}[ukuran]||"";
}
function renderBlok(blok,esc){
  function renderRuns(runs,jenis){
    return (runs||[]).map(r=>{
      if(r.br) return "<br>";
      let s=esc(r.teks);
      if(r.posisi==="sup") s="<sup>"+s+"</sup>";
      if(r.posisi==="sub") s="<sub>"+s+"</sub>";
      if(r.italic) s="<i>"+s+"</i>";
      if(r.bold&&jenis!=="judul"&&jenis!=="h3") s="<b>"+s+"</b>";
      const ukuran=ukuranBaku(r.ukuranPt,jenis);
      if(ukuran) s='<span data-ukuran="'+ukuran+'" style="'+gayaUkuran(ukuran)+'">'+s+"</span>";
      if(r.href) s='<a href="'+esc(r.href)+'" target="_blank" rel="noopener noreferrer">'+s+"</a>";
      return s;
    }).join("");
  }
  let keluar="";
  for(let i=0;i<blok.length;i++){
    const b=blok[i];
    if(b.jenis==="foto"){
      if(b.url) keluar+='<img src="'+esc(b.url)+'" alt="'+esc(b.alt||"Dokumentasi galang dana")+
        '" style="max-width:100%;border-radius:12px;margin:8px auto;display:block">';
    }else if(b.jenis==="li"){
      const butir=[];
      while(i<blok.length&&blok[i].jenis==="li"){
        const item=blok[i];
        const indent=item.ilvl?Math.min(item.ilvl,4)*18:0;
        butir.push('<li'+(indent?' style="margin-left:'+indent+'px"':"")+">"+renderRuns(item.runs,"li")+"</li>");
        i++;
      }
      i--; keluar+="<ul>"+butir.join("")+"</ul>";
    }else if(b.jenis==="judul"){
      keluar+='<p><span data-ukuran="judul" style="'+gayaUkuran("judul")+'">'+
        renderRuns(b.runs,"judul")+"</span></p>";
    }else if(b.jenis==="h3") keluar+="<h3>"+renderRuns(b.runs,"h3")+"</h3>";
    else if(b.jenis==="blockquote") keluar+="<blockquote>"+renderRuns(b.runs,"blockquote")+"</blockquote>";
    else{
      const gaya=[];
      if(b.rata==="center"||b.keteranganFoto) gaya.push("text-align:center");
      else if(b.rata==="right") gaya.push("text-align:right");
      if(b.ilvl) gaya.push("margin-left:"+(Math.min(b.ilvl,4)*18)+"px");
      const awalan=b.awalan?esc(b.awalan):"";
      keluar+="<p"+(gaya.length?' style="'+gaya.join(";")+'"':"")+">"+awalan+renderRuns(b.runs,"p")+"</p>";
    }
  }
  return keluar;
}

/* ---------- Impor penuh ---------- */
async function imporWord(pilihan){
  const {file,editor,status,esc,unggahFoto,cekIzin}=pilihan||{};
  const kabari=(teks,jenis)=>{ if(status) status(teks,jenis||"proses"); };
  if(!editor) throw gagal("Editor cerita tidak ditemukan.");
  if(typeof unggahFoto!=="function") throw gagal("Fungsi unggah foto tidak tersedia.");
  if(cekIzin) await cekIzin();
  kabari("Membaca berkas Word…");
  const hasil=await uraiDocx(file);
  const {blok,foto,peringatan,jumlahTautan,zip}=hasil;

  const fotoDiCerita=blok.filter(b=>b.jenis==="foto");
  const berlebih=Math.max(0,fotoDiCerita.length-MAKS_FOTO);
  if(berlebih){
    let terlihat=0;
    for(let i=blok.length-1;i>=0;i--){
      if(blok[i].jenis!=="foto") continue;
      terlihat++;
      if(terlihat<=berlebih) blok.splice(i,1);
    }
    peringatan.push(berlebih+" foto terakhir tidak dimasukkan karena maksimal 20 foto");
  }
  const adaIsiLama=(editor.textContent||"").trim()||editor.querySelector("img");
  if(adaIsiLama&&!await konfirmasiSapa("Impor Word akan mengganti seluruh cerita yang sekarang tampil di editor.\n\nTekan Ya, Ganti Cerita untuk mengganti, atau Batal untuk membatalkan impor (cerita lama tidak berubah).","Ya, Ganti Cerita")){
    kabari("Impor dibatalkan. Cerita lama tidak berubah.","belum");
    return {dibatalkan:true};
  }

  /* Unggah foto unik satu per satu; foto yang sama dipakai ulang. */
  const unik=new Map();
  foto.forEach(item=>{ if(blok.includes(item)&&!unik.has(item.jalur)) unik.set(item.jalur,item); });
  const daftarUnik=[...unik.keys()];
  const urlPerJalur=new Map();
  for(let i=0;i<daftarUnik.length;i++){
    const jalur=daftarUnik[i];
    kabari("Mengunggah foto "+(i+1)+" dari "+daftarUnik.length+"…");
    const isi=await zip.ambil(jalur,MAKS_FOTO_ASLI);
    if(!isi) throw gagal("Foto "+jalur+" tidak ditemukan di dalam dokumen. Cerita lama tidak berubah.");
    const blobAsli=new Blob([isi],{type:jenisFotoDariJalur(jalur)});
    let blob;
    try{ blob=await kompresFoto(blobAsli); }
    catch(e){
      /* Foto berformat tidak didukung (mis. EMF/TIFF) dilewati dengan
         catatan, bukan menggagalkan seluruh impor cerita. */
      peringatan.push("foto ke-"+(i+1)+" dilewati: "+(e.pesanPengguna||e.message));
      urlPerJalur.set(jalur,"");
      continue;
    }
    let url;
    try{ url=await unggahFoto(blob,"foto-word-"+(i+1)+".jpg"); }
    catch(e){
      throw gagal("Unggah foto ke-"+(i+1)+" gagal: "+(e&&e.message?e.message:"periksa sambungan internet")+". Cerita lama tidak berubah, coba impor lagi.");
    }
    if(!/^https?:\/\//i.test(String(url||"")))
      throw gagal("Unggah foto ke-"+(i+1)+" tidak menghasilkan alamat foto. Cerita lama tidak berubah.");
    urlPerJalur.set(jalur,url);
  }
  blok.forEach(b=>{ if(b.jenis==="foto"&&b.jalur) b.url=urlPerJalur.get(b.jalur)||""; });

  const html=renderBlok(blok,esc);
  if(!html.trim()) throw gagal("Dokumen Word ini kosong, tidak ada cerita yang bisa diimpor.");
  editor.innerHTML=html;
  editor.dispatchEvent(new Event("input",{bubbles:true}));
  editor.focus();
  try{
    const pilihanSel=window.getSelection(), rentang=document.createRange();
    rentang.selectNodeContents(editor); rentang.collapse(false);
    pilihanSel.removeAllRanges(); pilihanSel.addRange(rentang);
  }catch(e){}
  const jumlahParagraf=blok.filter(b=>b.jenis!=="foto").length;
  const jumlahFoto=blok.filter(b=>b.jenis==="foto"&&b.url).length;
  let pesan="Berhasil. Cerita dari Word masuk: "+jumlahParagraf+" bagian teks"+
    (jumlahFoto?", "+jumlahFoto+" foto":"")+
    (jumlahTautan?", "+jumlahTautan+" tautan":"")+
    ". Periksa hasilnya, masih bisa diedit sebelum disimpan/diterbitkan.";
  if(peringatan.length) pesan+=" Catatan: "+[...new Set(peringatan)].join("; ")+".";
  kabari(pesan,peringatan.length?"belum":"berhasil");
  return {jumlahParagraf,jumlahFoto,jumlahTautan,peringatan};
}

window.SAPAImporWord={impor:imporWord,_urai:uraiDocx,_render:renderBlok,_kompres:kompresFoto};
})();
