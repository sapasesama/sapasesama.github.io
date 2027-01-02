const REKENING_MANUAL_ADMIN={bank:"BRI",nomor:"010001002052560",nama:"SAHABAT AMAL PEDULI SESAMA TASIKMALAYA"};
/* Alasan gagal donasi manual dalam bahasa Indonesia yang jelas.
   Pesan asli server yang memang berbahasa Indonesia diteruskan
   maknanya; error teknis (mis. trigger notifikasi) diterjemahkan
   jadi keterangan jujur bahwa ini gangguan sistem, bukan salah
   isian, lengkap dengan langkah berikutnya. */
function alasanGagalDonasiManual(error,namaRpc,aksi){
  const kerja=aksi||"disimpan";
  if(rpcAdminBelumTerpasang(error,namaRpc))
    return "Donasi manual belum bisa "+kerja+" karena pencatatan donasi manual belum aktif di server. Donasi belum tersimpan; hubungi pengelola website untuk mengaktifkannya.";
  const pesan=String((error&&error.message)||"");
  const kode=String((error&&error.code)||"");
  const dikenal=[
    ["Hanya admin keuangan/pusat yang boleh mencatat",
     "akun yang sedang masuk belum berhak mencatat donasi manual. Minta Founder sampai Pengawas memberi jobdesk keuangan/pusat, lalu coba lagi."],
    ["Hanya admin keuangan/pusat yang boleh memutuskan",
     "akun yang sedang masuk belum berhak memutuskan donasi manual. Minta Founder sampai Pengawas memberi jobdesk keuangan/pusat, lalu coba lagi."],
    ["Donasi manual hanya boleh diubah Founder sampai Pengawas",
     "donasi manual hanya boleh diubah Founder sampai Pengawas."],
    ["Campaign tidak ditemukan",
     "campaign yang dipilih tidak ditemukan di server. Muat ulang halaman, pilih lagi campaign-nya, lalu simpan lagi."],
    ["Galang dana tidak ditemukan",
     "galang dana yang dipilih tidak ditemukan di server. Muat ulang halaman, pilih lagi, lalu simpan lagi."],
    ["Nama donatur tampil wajib diisi",
     "nama donatur tampil belum diisi. Isi dulu, misalnya Hamba Allah."],
    ["Nominal donasi harus lebih dari Rp0",
     "nominal donasi harus lebih dari Rp0. Perbaiki nominalnya, lalu simpan lagi."],
    ["Tanggal donasi diterima tidak boleh kosong atau melebihi hari ini",
     "tanggal donasi diterima tidak boleh kosong atau melebihi hari ini. Periksa tanggalnya, lalu simpan lagi."],
    ["Metode donasi manual tidak dikenal",
     "metode donasi manual belum dikenal server. Pilih metode lain, lalu simpan lagi."],
    ["Bukti donasi manual tidak sah",
     "berkas bukti belum sah. Pilih ulang foto/PDF buktinya, lalu simpan lagi."],
    ["Donasi manual tidak ditemukan",
     "donasi manual yang diubah tidak ditemukan, mungkin sudah dihapus. Muat ulang daftar donasi."],
    ["Donasi manual sukses tidak ditemukan",
     "donasi manual sukses yang diubah tidak ditemukan. Muat ulang daftar donasi."],
    ["Donasi manual menunggu persetujuan tidak ditemukan",
     "donasi manual ini sudah diputuskan atau tidak ditemukan. Daftar dimuat ulang."],
    ["Penolakan wajib disertai alasan",
     "penolakan wajib disertai alasan. Isi alasannya, lalu tolak lagi."]];
  for(const [cari,alasan] of dikenal)
    if(pesan.includes(cari))
      return "Donasi manual gagal "+kerja+": "+alasan+" Isian tetap utuh dan donasi belum tercatat.";
  if(/jwt|token|session|not authorized|permission denied|42501|401|403/i.test(pesan+" "+kode))
    return "Donasi manual gagal "+kerja+": sesi masuk sudah berakhir atau akun ini belum berhak. Keluar lalu masuk lagi dengan akun admin keuangan/pusat, kemudian simpan lagi. Isian tetap utuh dan donasi belum tercatat.";
  if(/fetch|network|failed to fetch|load failed|timeout/i.test(pesan))
    return "Donasi manual gagal "+kerja+": koneksi ke server terputus. Periksa internet, lalu periksa daftar Donasi Masuk dulu untuk memastikan donasi ini belum tercatat, baru simpan lagi agar tidak dobel. Isian tetap utuh.";
  return "Donasi manual gagal "+kerja+" karena gangguan di server"+(kode?" (kode "+kode+")":"")+", bukan karena isian. Isian tetap utuh dan donasi belum tercatat. Coba simpan sekali lagi; bila tetap gagal, hubungi pengelola website dan sebutkan jam kejadiannya"+(kode?" serta kode "+kode:"")+".";
}
async function salinRekeningManualAdmin(){
  const status=document.getElementById("dmRekeningStatus");
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText) await navigator.clipboard.writeText(REKENING_MANUAL_ADMIN.nomor);
    else{
      const ta=document.createElement("textarea"); ta.value=REKENING_MANUAL_ADMIN.nomor;
      ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove();
    }
    if(status) status.textContent="Nomor rekening BRI "+REKENING_MANUAL_ADMIN.nomor+" berhasil disalin.";
  }catch(e){
    if(status) status.textContent="Belum berhasil disalin. Catat manual: BRI "+REKENING_MANUAL_ADMIN.nomor+" a.n. "+REKENING_MANUAL_ADMIN.nama+".";
  }
}
async function muatDonasi(){
  const { data, error } = await bacaRpcAdmin("donasi_admin_lengkap",{},()=>
    sb.from("donations").select("*, campaigns(judul,slug,nama_penerima,alamat_penerima,wilayah_tampil)").order("id",{ascending:false}).limit(1000));
  if (error){ const el=document.getElementById("listDonasi"); if(el) el.textContent="Daftar donasi belum bisa dimuat. Muat ulang halaman."; return; }
  DONASI_SEMUA = data || [];
  const sel = document.getElementById("saringDonasiCampaign");
  const terpilih = sel.value;
  const perCampaign = {};
  daftarCampaign.forEach(c=>{ perCampaign[c.id] = c.judul + (c.slug ? "  ·  #"+c.slug : ""); });
  DONASI_SEMUA.forEach(d=>{ if(d.campaign_id && !perCampaign[d.campaign_id]) perCampaign[d.campaign_id] = (d.campaigns?.judul || ("Campaign "+d.campaign_id)) + (d.campaigns?.slug ? "  ·  #"+d.campaigns.slug : ""); });
  sel.innerHTML = '<option value="">Semua campaign</option>' + Object.entries(perCampaign)
    .sort((a,b)=>a[1].localeCompare(b[1]))
    .map(([id,judul])=>`<option value="${esc(id)}">${esc(judul)}</option>`).join("");
  sel.value = terpilih;
  const dl=document.getElementById("daftarDmCampaign");
  if(dl) dl.innerHTML=daftarCampaign.map(c=>`<option value="${esc((c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id))}"></option>`).join("");
  gambarDonasi();
}
function sumberDonasi(d){
  return (d.sumber==="manual"||String(d.order_id||"").startsWith("MANUAL-")) ? "manual" : "otomatis";
}
function donasiTersaring(){
  const id = document.getElementById("saringDonasiCampaign").value;
  const sumber = document.getElementById("saringDonasiSumber")?.value||"";
  const kata = (document.getElementById("cariDonasi").value||"").trim().toLowerCase();
  let data = id ? DONASI_SEMUA.filter(d=>String(d.campaign_id)===id) : DONASI_SEMUA;
  if(sumber) data = data.filter(d=>sumberDonasi(d)===sumber);
  if(kata) data = data.filter(d=>(((d.nama_tampil||"")+" "+((d.campaigns&&d.campaigns.judul)||"")+" #"+((d.campaigns&&d.campaigns.slug)||"")+" "+(d.order_id||"")).toLowerCase().includes(kata)));
  return data;
}
function potonganMidtrans(d){
  if (d.status!=="sukses"||sumberDonasi(d)==="manual") return 0;
  if (d.potongan_midtrans!==null && d.potongan_midtrans!==undefined) return Number(d.potongan_midtrans||0);
  const j = Number(d.jumlah||0), m = String(d.metode||"").toLowerCase();
  if (m.includes("qris")) return Math.round(j*0.007);
  if (m.includes("gopay")||m.includes("ovo")||m.includes("dana")||m.includes("shopeepay")||m.includes("linkaja")) return Math.round(j*0.02);
  if (m.includes("bank_transfer")||m.includes("echannel")||m.includes("permata")||m.includes("bca")||m.includes("bni")||m.includes("bri")||m.includes("mandiri")||m.includes("cimb")) return 4000;
  if (m.includes("credit_card")||m.includes("kartu")) return Math.round(j*0.029)+2000;
  if (m.includes("cstore")||m.includes("indomaret")||m.includes("alfamart")) return 5000;
  return 0;
}
function gambarDonasiMenunggu(){
  const menunggu=DONASI_SEMUA.filter(d=>d.status==="menunggu_persetujuan"&&sumberDonasi(d)==="manual");
  const lencana=document.getElementById("lencanaDonasiMenunggu");
  if(lencana){ lencana.textContent=menunggu.length; lencana.style.display=menunggu.length?"":"none"; }
  const panel=document.getElementById("panelDonasiMenunggu");
  if(!panel) return;
  panel.innerHTML=menunggu.length?`<div style="border:1.5px solid #f0c36d;background:#fff8ec;border-radius:12px;padding:14px;margin-bottom:12px">
    <b style="color:#8a5a00">🔔 ${menunggu.length} donasi manual menunggu persetujuan</b>
    <p style="font-size:13px;color:#5a4a20;margin:6px 0 10px">Periksa bukti transfer dan mutasi rekening dulu. Terkumpul campaign hanya naik sesudah disetujui; penolakan wajib disertai alasan.</p>
    ${menunggu.map(d=>`<div style="background:#fff;border:1px solid #f0d9b5;border-radius:10px;padding:10px;margin-bottom:8px">
      <b>${esc(d.nama_tampil)}</b> · ${rupiah(d.jumlah)} · ${esc(d.metode||"Transfer Bank")}<br>
      <span style="font-size:13px;color:#3c4f5e">${esc(d.campaigns?.judul||"—")}${d.campaigns?.slug?` · <a href="https://sapasesama.github.io/${esc(d.campaigns.slug)}" target="_blank" rel="noopener">sapasesama.github.io/${esc(d.campaigns.slug)}</a>`:""}</span><br>
      <span style="font-size:12.5px;color:#5a7182">Transfer ${new Date(d.dibuat_pada).toLocaleDateString("id-ID")}${d.email?" · "+esc(d.email):""}${d.whatsapp_donatur?" · WA "+esc(d.whatsapp_donatur):""}${d.pesan?" · “"+esc(d.pesan)+"”":""}</span><br>
      <span style="display:inline-flex;gap:6px;flex-wrap:wrap;margin-top:8px">
      ${d.bukti_manual?`<a class="btn btn-abu btn-kecil" ${atributBerkas(d.bukti_manual)} target="_blank" rel="noopener">Lihat Bukti</a>`:""}
      <button class="btn btn-kecil" onclick="putuskanDonasiManual(${Number(d.id)||0},true)">Setujui (Approve)</button>
      <button class="btn btn-merah btn-kecil" onclick="putuskanDonasiManual(${Number(d.id)||0},false)">Tolak</button></span>
    </div>`).join("")}</div>`:"";
  selesaikanBerkasPribadi(panel);
}
async function putuskanDonasiManual(id,setujui){
  if(!wajibJobdesk(["keuangan"],"memutuskan donasi manual")) return;
  const d=DONASI_SEMUA.find(x=>x.id===id);
  if(!d||d.status!=="menunggu_persetujuan"){ alert("Donasi ini sudah diputuskan. Daftar dimuat ulang."); await muatDonasi(); return; }
  let alasan=null;
  if(setujui){
    if(!await konfirmasiSapa("Setujui donasi manual "+rupiah(d.jumlah)+" dari "+d.nama_tampil+" untuk "+(d.campaigns?.judul||"campaign ini")+"?\n\nPastikan dana sudah masuk rekening. Sesudah disetujui donasi tampil publik dan terkumpul campaign bertambah.","Ya, Setujui")) return;
  }else{
    alasan=prompt("Alasan penolakan donasi manual "+rupiah(d.jumlah)+" dari "+d.nama_tampil+" (wajib diisi):","");
    if(alasan===null) return;
    if(!alasan.trim()){ alert("Penolakan wajib disertai alasan. Donasi belum ditolak."); return; }
    alasan=alasan.trim();
  }
  if(!mulaiAksi("putuskanDonasi-"+id)){ alert("Donasi ini sedang diputuskan. Tunggu sampai selesai."); return; }
  try{
    const {error}=await sb.rpc("donasi_manual_putuskan",{p_id:id,p_setujui:setujui,p_alasan:alasan});
    if(error){ alert(alasanGagalDonasiManual(error,"donasi_manual_putuskan","diputuskan")); return; }
    alert(setujui?"Donasi manual disetujui, tampil publik, dan terkumpul campaign sudah bertambah.":"Donasi manual ditolak dengan alasan: "+alasan);
    await muatDonasi(); await muatCampaign();
  } finally{ selesaiAksi("putuskanDonasi-"+id); }
}
function gambarDonasi(){
  gambarDonasiMenunggu();
  const data = donasiTersaring();
  const sukses = data.filter(d=>d.status==="sukses");
  const total = sukses.reduce((a,d)=>a+Number(d.jumlah||0),0);
  const potongan = sukses.reduce((a,d)=>a+potonganMidtrans(d),0);
  const manual = sukses.filter(d=>sumberDonasi(d)==="manual");
  const otomatis = sukses.filter(d=>sumberDonasi(d)==="otomatis");
  const namaCampaign = document.getElementById("saringDonasiCampaign").value && data.length
    ? (data[0].campaigns?.judul||"") + (data[0].campaigns?.slug ? "  ·  sapasesama.github.io/"+data[0].campaigns.slug : "") : "";
  document.getElementById("ringkasDonasi").textContent =
    (namaCampaign ? namaCampaign+" — " : "") +
    sukses.length + " donasi sukses (Manual " + manual.length + " · " + rupiah(manual.reduce((a,d)=>a+Number(d.jumlah||0),0)) +
    " · Otomatis " + otomatis.length + " · " + rupiah(otomatis.reduce((a,d)=>a+Number(d.jumlah||0),0)) + ")" +
    " · kotor " + rupiah(total) + " · potongan " + rupiah(potongan) + " · bersih " + rupiah(total-potongan) +
    (data.filter(d=>d.status==="menunggu_persetujuan").length ? " · " + data.filter(d=>d.status==="menunggu_persetujuan").length + " menunggu persetujuan" : "") + (data.length>sukses.length ? " · " + (data.length-sukses.length) + " belum sukses" : "");
  const lencana = d => sumberDonasi(d)==="manual"
    ? '<span style="background:#e67e22;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700">Manual</span>'
    : '<span style="background:#1a7f8e;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700">Otomatis</span>';
  document.getElementById("listDonasi").innerHTML = data.length ? `<table><tr><th>Waktu</th><th>Nama Tampil</th><th>Program / Campaign</th><th>Sumber</th><th>Jumlah</th><th>Potongan</th><th>Bersih</th><th>Status</th><th>Metode</th><th>Bukti</th><th></th></tr>${
    data.map(d=>{ const p=potonganMidtrans(d); const slug=d.campaigns?.slug||"";
      return `<tr><td>${new Date(d.dibuat_pada).toLocaleString("id-ID")}</td><td>${esc(d.nama_tampil)}</td><td>${esc(d.campaigns?.judul||"—")}${slug?`<br><a href="https://sapasesama.github.io/${esc(slug)}" target="_blank" rel="noopener" style="font-size:12px">sapasesama.github.io/${esc(slug)}</a>`:""}</td><td>${lencana(d)}</td><td>${rupiah(d.jumlah)}</td><td>${p?rupiah(p):"—"}</td><td>${d.status==="sukses"?rupiah(d.jumlah-p):"—"}</td><td>${esc({menunggu_persetujuan:"menunggu persetujuan",ditolak:"ditolak"}[d.status]||d.status)}${d.status==="ditolak"&&d.alasan_tolak?`<br><span style="font-size:12px;color:#c0392b">${esc(d.alasan_tolak)}</span>`:""}</td><td>${esc(d.metode||"—")}</td><td>${d.bukti_manual?`<a ${atributBerkas(d.bukti_manual)} target="_blank" rel="noopener">Lihat bukti</a>`:"—"}</td><td>${sumberDonasi(d)==="manual"&&d.status==="sukses"&&(window.tingkatAdmin??4)<=2?`<button class="btn btn-kecil" onclick="editDonasiManual(${Number(d.id)||0})">Ubah</button>`:""}${d.status==="pending"&&sumberDonasi(d)==="otomatis"?`<button class="btn btn-kecil" onclick="cekStatusDonasi(${Number(d.id)||0})">Cek Status</button> <button class="btn btn-merah btn-kecil" onclick="tandaiGagalDonasi(${Number(d.id)||0})">Tandai Gagal</button>`:""}</td></tr>`; }).join("")}</table>` : "Belum ada donasi tercatat untuk saringan ini.";
  selesaikanBerkasPribadi(document.getElementById("listDonasi"));
}
function bukaFormDonasiManual(){
  if(!wajibJobdesk(["keuangan"],"mencatat donasi manual")) return;
  document.getElementById("dmEditId").value="";
  document.getElementById("dmJudulForm").textContent="Catat Donasi Manual";
  document.getElementById("btnCatatDonasiManual").textContent="Simpan Donasi Manual";
  const f=document.getElementById("formDonasiManual");
  f.style.display="";
  if(!document.getElementById("dmTanggal").value) document.getElementById("dmTanggal").value=new Date().toISOString().slice(0,10);
  f.scrollIntoView({behavior:"smooth",block:"start"});
}
function tutupFormDonasiManual(){ document.getElementById("formDonasiManual").style.display="none"; }
function pilihDmCampaign(){
  const kata=document.getElementById("dmCampaignCari").value.trim().toLowerCase();
  const wadah=document.getElementById("dmCampaignTerpilih");
  const c=daftarCampaign.find(x=>(((x.nama_penerima||"")+" — "+x.judul+" #"+(x.slug||x.id)).toLowerCase()===kata))
       || daftarCampaign.find(x=>((x.nama_penerima||"")+" "+x.judul+" #"+(x.slug||x.id)).toLowerCase().includes(kata));
  if(!kata||!c){ document.getElementById("dmCampaign").value=""; wadah.textContent=kata?"Campaign belum ditemukan, lanjutkan mengetik lalu pilih dari daftar.":"Belum memilih campaign."; return; }
  document.getElementById("dmCampaign").value=c.id;
  wadah.innerHTML="Terpilih: <b>"+esc(c.judul)+"</b>"+(c.slug?' · <a href="https://sapasesama.github.io/'+esc(c.slug)+'" target="_blank" rel="noopener">sapasesama.github.io/'+esc(c.slug)+"</a>":"");
}
function editDonasiManual(id){
  if((window.tingkatAdmin??4)>2){ alert("Donasi manual hanya boleh diubah Founder sampai Pengawas."); return; }
  const d=DONASI_SEMUA.find(x=>x.id===id);
  if(!d||sumberDonasi(d)!=="manual") return;
  bukaFormDonasiManual();
  document.getElementById("dmEditId").value=d.id;
  document.getElementById("dmJudulForm").textContent="Ubah Donasi Manual (Founder–Pengawas)";
  document.getElementById("btnCatatDonasiManual").textContent="Simpan Perubahan Donasi Manual";
  const c=daftarCampaign.find(x=>x.id===d.campaign_id);
  document.getElementById("dmCampaignCari").value=c?((c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id)):(d.campaigns?.judul||"");
  document.getElementById("dmCampaign").value=d.campaign_id||"";
  pilihDmCampaign();
  document.getElementById("dmNama").value=d.nama_tampil||"";
  document.getElementById("dmEmail").value=d.email||"";
  document.getElementById("dmNominal").value=d.jumlah||"";
  document.getElementById("dmTanggal").value=String(d.dibuat_pada||"").slice(0,10);
  const metode=document.getElementById("dmMetode");
  metode.value=[...metode.options].some(o=>o.value===d.metode)?d.metode:"Lainnya";
  document.getElementById("dmPesan").value=d.pesan||"";
  document.getElementById("dmPesanHasil").innerHTML='<div class="pesan ok">Mengubah donasi manual yang sudah tercatat. Bukti lama tetap dipakai bila tidak memilih berkas baru.</div>';
}
async function catatDonasiManual(){
  if(!wajibJobdesk(["keuangan"],"mencatat donasi manual")) return;
  const hasil=document.getElementById("dmPesanHasil");
  const campaignId=Number(document.getElementById("dmCampaign").value||0);
  const nama=document.getElementById("dmNama").value.trim();
  const email=document.getElementById("dmEmail").value.trim();
  const nominal=Number(document.getElementById("dmNominal").value||0);
  const tanggal=document.getElementById("dmTanggal").value;
  const metode=document.getElementById("dmMetode").value;
  const pesanDonatur=document.getElementById("dmPesan").value.trim();
  const berkas=document.getElementById("dmBukti").files[0];
  const kurang=[];
  if(!campaignId) kurang.push("campaign/program");
  if(!nama) kurang.push("nama donatur tampil");
  if(!(nominal>0)) kurang.push("nominal donasi");
  if(!tanggal) kurang.push("tanggal donasi diterima");
  if(kurang.length){ hasil.innerHTML='<div class="pesan err">Belum lengkap: '+esc(kurang.join(", "))+' belum diisi. Lengkapi dulu, lalu simpan lagi.</div>'; return; }
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ hasil.innerHTML='<div class="pesan err">Email donatur belum benar. Perbaiki atau kosongkan emailnya.</div>'; return; }
  if(berkas&&berkas.size>5*1024*1024){ hasil.innerHTML='<div class="pesan err">Bukti lebih dari 5 MB. Kecilkan dulu berkasnya, lalu simpan lagi.</div>'; return; }
  const c=daftarCampaign.find(x=>x.id===campaignId);
  const editId=Number(document.getElementById("dmEditId").value||0);
  if(editId&&(window.tingkatAdmin??4)>2){ hasil.innerHTML='<div class="pesan err">Donasi manual hanya boleh diubah Founder sampai Pengawas.</div>'; return; }
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?\n\nDonasi manual "+rupiah(nominal)+" dari "+nama+" untuk "+(c?c.judul:"campaign terpilih")+(editId?" akan diubah dan terkumpul campaign disesuaikan.":" akan tercatat sukses dan menambah terkumpul campaign itu."),"Ya, Simpan")) return;
  if(!mulaiAksi("donasiManual")){ hasil.innerHTML='<div class="pesan err">Donasi manual sedang disimpan. Tunggu sampai selesai.</div>'; return; }
  const tombol=document.getElementById("btnCatatDonasiManual"); tombol.disabled=true;
  try{
    let bukti=null;
    if(berkas){
      const namaBerkas="berkas-admin/donasi-manual-"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"-"+berkas.name.replace(/[^a-zA-Z0-9.]+/g,"-");
      const {error:salahUnggah}=await sb.storage.from("berkas-pribadi").upload(namaBerkas,berkas,{upsert:false});
      if(salahUnggah) throw new Error("Bukti gagal diunggah. Periksa koneksi lalu coba simpan lagi.");
      bukti="pribadi:"+namaBerkas;
    }
    const namaRpc=editId?"donasi_manual_ubah":"donasi_manual_catat";
    const {error}=await sb.rpc(namaRpc,{
      ...(editId?{p_id:editId}:{}),
      p_campaign_id:campaignId,p_nama_tampil:nama,p_email:email||null,
      p_jumlah:nominal,p_tanggal:tanggal,p_metode:metode,
      p_bukti:bukti,p_pesan:pesanDonatur||null});
    if(error) throw new Error(alasanGagalDonasiManual(error,namaRpc,editId?"diubah":"disimpan"));
    hasil.innerHTML='<div class="pesan ok">'+(editId?"Donasi manual berhasil diubah.":"Donasi manual berhasil dicatat dan tampil di daftar dengan tanda Manual.")+'</div>';
    hasil.scrollIntoView({behavior:"smooth",block:"nearest"});
    document.getElementById("dmEditId").value="";
    document.getElementById("dmJudulForm").textContent="Catat Donasi Manual";
    document.getElementById("btnCatatDonasiManual").textContent="Simpan Donasi Manual";
    ["dmCampaignCari","dmCampaign","dmNama","dmEmail","dmNominal","dmPesan"].forEach(id=>document.getElementById(id).value="");
    document.getElementById("dmBukti").value="";
    document.getElementById("dmCampaignTerpilih").textContent="Belum memilih campaign.";
    await muatDonasi(); await muatCampaign();
  }catch(e){ hasil.innerHTML='<div class="pesan err">'+esc(e.message)+'</div>'; hasil.scrollIntoView({behavior:"smooth",block:"nearest"}); }
  finally{ tombol.disabled=false; selesaiAksi("donasiManual"); }
}
async function cekStatusDonasi(id){
  if(!wajibJobdesk(["keuangan"],"memeriksa status donasi")) return;
  const d = DONASI_SEMUA.find(x=>x.id===id);
  if (!d) return;
  if(!mulaiAksi("donasi-"+id)){ alert("Status donasi ini sedang diperiksa. Tunggu sampai selesai."); return; }
  try{
  const { data, error } = await sb.functions.invoke("midtrans-status", { body:{ order_id:d.order_id } });
  if (error || !data || data.error) { alert("Belum bisa memeriksa status ke Midtrans. Coba lagi nanti."); return; }
  if (data.status==="sukses") alert("Donasi ini SUKSES di Midtrans dan sudah tercatat masuk.");
  else if (data.status==="kedaluwarsa") alert("Donasi ini KEDALUWARSA di Midtrans (tidak dibayar sampai batas waktu). Statusnya sudah diperbarui.");
  else if (data.status==="gagal") alert("Donasi ini GAGAL/dibatalkan di Midtrans. Statusnya sudah diperbarui.");
  else alert("Donasi ini masih MENUNGGU pembayaran di Midtrans.");
  await muatDonasi(); await muatCampaign();
  } finally{ selesaiAksi("donasi-"+id); }
}
async function tandaiGagalDonasi(id){
  if(!wajibJobdesk(["keuangan"],"menandai donasi gagal")) return;
  if (!await konfirmasiSapa("Tandai donasi pending ini sebagai gagal? Hanya lakukan bila sudah dipastikan tidak dibayar.","Ya, Tandai Gagal")) return;
  if(!mulaiAksi("donasi-"+id)){ alert("Donasi ini sedang diproses. Tunggu sampai selesai."); return; }
  try{
    const { data, error } = await sb.from("donations").update({status:"gagal"}).eq("id",id).eq("status","pending").select("id");
    if (error) { alert("Gagal mengubah status. Coba lagi."); return; }
    if (!data||!data.length) { alert("Donasi ini sudah tidak pending (mungkin baru sukses/gagal). Daftar dimuat ulang."); }
    await muatDonasi();
  } finally{ selesaiAksi("donasi-"+id); }
}
function unduhDonasiCSV(){
  const data = donasiTersaring();
  const baris = [["Waktu","Nama Tampil","Program / Campaign","Link Campaign","Sumber","Jumlah Kotor","Potongan Pembayaran","Donasi Bersih","Status","Metode","Doa / Pesan","Order ID"]];
  data.forEach(d=>{ const p=potonganMidtrans(d); baris.push([new Date(d.dibuat_pada).toLocaleString("id-ID"), d.nama_tampil||"", d.campaigns?.judul||"", d.campaigns?.slug?"https://sapasesama.github.io/"+d.campaigns.slug:"", sumberDonasi(d)==="manual"?"Manual":"Otomatis", d.jumlah, p, d.status==="sukses"?d.jumlah-p:"", d.status, d.metode||"", d.pesan||"", d.order_id||""]); });
  const csv = baris.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff"+csv], {type:"text/csv;charset=utf-8"}));
  a.download = "donasi-sapa-sesama.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
function cetakDonasi(){
  const data = donasiTersaring();
  const sukses = data.filter(d=>d.status==="sukses");
  const total = sukses.reduce((a,d)=>a+Number(d.jumlah||0),0);
  const potongan = sukses.reduce((a,d)=>a+potonganMidtrans(d),0);
  const judulCampaign = data.length && document.getElementById("saringDonasiCampaign").value
    ? (data[0].campaigns?.judul || "") : "Semua Campaign";
  const w = window.open("", "_blank");
  if(!w){ alert("Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi."); return; }
  w.document.write(`<html><head><title>Data Donasi — SAPA Sesama</title><style>
    body{font-family:Arial,sans-serif;color:#14303f;padding:28px}
    h1{font-size:19px;margin:0 0 4px} p{margin:2px 0;color:#3c4f5e;font-size:13px}
    table{width:100%;border-collapse:collapse;margin-top:16px;font-size:12.5px}
    th,td{border:1px solid #cfe0ea;padding:7px 9px;text-align:left}
    th{background:#eef6fa} td.angka,th.angka{text-align:right}
    tfoot td{font-weight:bold;background:#eef6fa}
    </style></head><body>
    <h1>Data Donasi SAPA Sesama</h1>
    <p><b>Campaign:</b> ${esc(judulCampaign)}</p>
    ${data.length && data[0].campaigns?.slug ? `<p><b>Link campaign:</b> sapasesama.github.io/${esc(data[0].campaigns.slug)}</p>` : ""}
    ${data.length && data[0].campaigns?.nama_penerima ? `<p><b>Penerima manfaat:</b> ${esc(data[0].campaigns.nama_penerima)}</p>` : ""}
    ${data.length && (data[0].campaigns?.alamat_penerima || data[0].campaigns?.wilayah_tampil) ? `<p><b>Alamat:</b> ${esc(data[0].campaigns.alamat_penerima || data[0].campaigns.wilayah_tampil)}</p>` : ""}
    <p>Dicetak ${new Date().toLocaleString("id-ID")} · ${sukses.length} donasi sukses</p>
    <table><tr><th>No</th><th>Waktu</th><th>Nama Tampil</th><th>Program / Campaign</th><th>Sumber</th><th class="angka">Jumlah</th><th class="angka">Potongan</th><th class="angka">Bersih</th><th>Status</th><th>Metode</th></tr>
    ${data.map((d,i)=>{ const p=potonganMidtrans(d); return `<tr><td>${i+1}</td><td>${new Date(d.dibuat_pada).toLocaleString("id-ID")}</td><td>${esc(d.nama_tampil)}</td><td>${esc(d.campaigns?.judul||"—")}${d.campaigns?.slug?`<br>sapasesama.github.io/${esc(d.campaigns.slug)}`:""}</td><td>${sumberDonasi(d)==="manual"?"Manual":"Otomatis"}</td><td class="angka">${rupiah(d.jumlah)}</td><td class="angka">${p?rupiah(p):"—"}</td><td class="angka">${d.status==="sukses"?rupiah(d.jumlah-p):"—"}</td><td>${esc({menunggu_persetujuan:"menunggu persetujuan",ditolak:"ditolak"}[d.status]||d.status)}${d.status==="ditolak"&&d.alasan_tolak?`<br><span style="font-size:12px;color:#c0392b">${esc(d.alasan_tolak)}</span>`:""}</td><td>${esc(d.metode||"—")}</td></tr>`; }).join("")}
    <tfoot><tr><td colspan="5">Total donasi sukses</td><td class="angka">${rupiah(total)}</td><td class="angka">${rupiah(potongan)}</td><td class="angka">${rupiah(total-potongan)}</td><td colspan="2"></td></tr></tfoot>
    </table></body></html>`);
  w.document.close();
  w.focus();
  w.print();
}

/* ---------- Laporan ---------- */
let semuaKabar=[];
function pilihCampaignKabar(){
  const kata=document.getElementById("lCampaignCari").value.trim().toLowerCase();
  const wadah=document.getElementById("ringkasCampaignKabar");
  if(!kata){ document.getElementById("lCampaign").value=""; wadah.innerHTML="Kabar umum, tidak terkait campaign."; return; }
  const c=daftarCampaign.find(x=>(((x.nama_penerima||"")+" — "+x.judul+" #"+(x.slug||x.id)).toLowerCase()===kata))
       || daftarCampaign.find(x=>((x.nama_penerima||"")+" "+x.judul+" #"+(x.slug||x.id)).toLowerCase().includes(kata));
  if(!c){ document.getElementById("lCampaign").value=""; wadah.innerHTML="Campaign belum ditemukan, lanjutkan mengetik."; return; }
  document.getElementById("lCampaign").value=c.id;
  wadah.innerHTML="<b>"+esc(c.judul)+"</b> · Penggalang: "+esc(c.penggalang||"-")+" · Terkumpul "+rupiah(c.terkumpul||0)+" · Dicairkan "+rupiah(c.dicairkan||0);
}
function formatKabar(jenis){
  document.getElementById("lIsi").focus();
  document.execCommand(jenis==="**"?"bold":"italic");
}
function sisipFotoKabar(){ document.getElementById("lFotoSisipFile").click(); }
async function unggahFotoKabar(){
  if(!wajibJobdesk(["kabar","sapa"],"mengunggah foto kabar")) return;
  const status=document.getElementById("lFotoSisipStatus");
  status.textContent="Mengunggah...";
  try{
    const url=await unggahFoto("lFotoSisipFile");
    if(!url){ status.textContent="Pilih foto dulu."; return; }
    const ed=document.getElementById("lIsi"); ed.focus();
    if(!urlAman(url)){ status.textContent="Alamat foto tidak aman, foto tidak disisipkan."; return; }
    document.execCommand("insertHTML",false,'<img src="'+urlAman(url)+'" style="max-width:100%;border-radius:12px;margin:14px auto;display:block"><p><br></p>');
    status.textContent="Foto tersisip.";
  }catch(e){ status.textContent=e.message; }
  document.getElementById("lFotoSisipFile").value="";
}
function isiKabarKeTeks(){
  const N=String.fromCharCode(10);
  const klon=document.getElementById("lIsi").cloneNode(true);
  klon.querySelectorAll("img").forEach(img=>img.replaceWith(document.createTextNode(N+N+"[[foto:"+img.src+"]]"+N+N)));
  klon.querySelectorAll("b,strong").forEach(el=>el.replaceWith(document.createTextNode("**"+el.textContent+"**")));
  klon.querySelectorAll("i,em").forEach(el=>el.replaceWith(document.createTextNode("*"+el.textContent+"*")));
  klon.querySelectorAll("br").forEach(br=>br.replaceWith(document.createTextNode(N)));
  klon.querySelectorAll("p,div").forEach(el=>el.appendChild(document.createTextNode(N)));
  return klon.textContent.replace(/\n{3,}/g,N+N).trim();
}
function teksKeIsiKabar(teks){
  const ed=document.getElementById("lIsi");
  ed.innerHTML=esc(teks||"")
    .replace(/\[\[foto:((?:https?:\/\/|assets\/)[^\]\s&quot;]+)\]\]/g,'<img src="$1" style="max-width:100%;border-radius:12px;margin:14px auto;display:block">')
    .replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>")
    .split(/\n{2,}/).map(p=>"<p>"+p.replace(/\n/g,"<br>")+"</p>").join("");
}
function resetFormKabar(){
  ["lId","lCampaign","lCampaignCari","lJudul","lKategoriLainnya"].forEach(id=>document.getElementById(id).value="");
  document.getElementById("lKategori").value="Penyaluran Bantuan";
  document.getElementById("lKategoriLainnya").style.display="none";
  document.getElementById("lTanggal").value=new Date().toISOString().slice(0,10);
  document.getElementById("lIsi").innerHTML="";
  document.getElementById("lFotoFile").value="";
  document.getElementById("lFotoLama").innerHTML="";
  document.getElementById("ringkasCampaignKabar").innerHTML="Kabar umum, tidak terkait campaign.";
  document.getElementById("btnSimpanKabar").textContent="Terbitkan Kabar Terbaru";
  document.getElementById("btnBatalKabar").style.display="none";
  document.getElementById("lJudul").disabled=false;
  document.getElementById("lIsi").contentEditable="true";
}
async function muatLaporan(){
  const { data, error } = await sb.from("reports").select("id,judul,kategori,tanggal,foto,campaign_id,ringkasan").order("id",{ascending:false});
  if (error){ const el=document.getElementById("listLaporan"); if(el) el.textContent="Daftar kabar belum bisa dimuat. Muat ulang halaman."; return; }
  semuaKabar=data||[];
  if(!document.getElementById("lTanggal").value) document.getElementById("lTanggal").value=new Date().toISOString().slice(0,10);
  gambarDaftarKabar();
}
function gambarDaftarKabar(){
  const kata=(document.getElementById("cariKabar").value||"").trim().toLowerCase();
  const jenis=document.getElementById("saringJenisKabar").value;
  let data=semuaKabar;
  if(jenis) data=data.filter(r=>(r.kategori||"")===jenis);
  if(kata) data=data.filter(r=>{
    const c=daftarCampaign.find(x=>x.id===r.campaign_id);
    return ((r.judul||"")+" "+(c?c.judul+" "+(c.nama_penerima||""):"")).toLowerCase().includes(kata);
  });
  document.getElementById("listLaporan").innerHTML=data.length?data.slice(0,30).map(r=>{
    const c=daftarCampaign.find(x=>x.id===r.campaign_id);
    const otomatis=r.kategori==="Laporan Penyaluran";
    return `<div style="display:flex;gap:12px;border:1px solid ${otomatis?"#bfe6d2":"#dbe7ee"};background:${otomatis?"#eaf7f0":"#fff"};border-radius:12px;padding:12px;margin-bottom:10px">
      ${urlAman(String(r.foto||"").split("\n")[0])?`<img class="thumb" src="${urlAman(String(r.foto||"").split("\n")[0])}" alt="" style="width:72px;height:54px;object-fit:cover;border-radius:8px">`:""}
      <div style="flex:1"><b>${esc(r.judul)}</b> ${otomatis?'<span style="background:#1faa6b;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700">SAPA Sesama</span>':""}<br>
      <small style="color:#5a7182">${esc(otomatis?"Pemberitahuan otomatis":(r.kategori||""))} · ${esc(r.tanggal||"")}${c?" · "+esc(c.judul):" · Umum"}</small></div>
      <div style="display:flex;gap:6px;align-items:flex-start">
        <button class="btn btn-abu btn-kecil" onclick="editKabar(${Number(r.id)||0})">${otomatis?"Tambah Foto":"Edit"}</button>
        <button class="btn btn-merah btn-kecil" onclick="hapusLaporan(${Number(r.id)||0})">Hapus</button>
      </div></div>`;
  }).join(""):"Belum ada kabar terbaru.";
}
function editKabar(id){
  const r=semuaKabar.find(x=>x.id===id); if(!r) return;
  const otomatis=r.kategori==="Laporan Penyaluran";
  resetFormKabar();
  document.getElementById("lId").value=r.id;
  const c=daftarCampaign.find(x=>x.id===r.campaign_id);
  if(c){ document.getElementById("lCampaignCari").value=(c.nama_penerima?c.nama_penerima+" — ":"")+c.judul+" #"+(c.slug||c.id); pilihCampaignKabar(); }
  const baku=["Penyaluran Bantuan","Perkembangan Penerima Manfaat","Kegiatan Program","Pengumuman"];
  if(baku.includes(r.kategori)) document.getElementById("lKategori").value=r.kategori;
  else if(!otomatis){ document.getElementById("lKategori").value="Lainnya"; const lain=document.getElementById("lKategoriLainnya"); lain.style.display=""; lain.value=r.kategori||""; }
  document.getElementById("lJudul").value=r.judul||"";
  teksKeIsiKabar(r.ringkasan||"");
  if(r.foto) document.getElementById("lFotoLama").innerHTML="Foto dokumentasi saat ini: "+r.foto.split("\n").length+" foto. Unggah baru untuk menggantinya.";
  document.getElementById("btnSimpanKabar").textContent=otomatis?"Simpan Foto":"Simpan Perubahan";
  document.getElementById("btnBatalKabar").style.display="";
  if(otomatis){ document.getElementById("lJudul").disabled=true; document.getElementById("lIsi").contentEditable="false"; }
  document.getElementById("lCampaignCari").scrollIntoView({behavior:"smooth",block:"start"});
}
async function simpanLaporan(){
  if(!wajibJobdesk(["kabar","sapa"],"menyimpan kabar terbaru")) return;
  if(!await konfirmasiSapa("Apakah perubahan data ini sudah benar?","Ya, Terbitkan")) return;
  if(!mulaiAksi("simpanLaporan")){ alert("Kabar sedang disimpan. Tunggu sampai selesai."); return; }
  try{
    const id=document.getElementById("lId").value;
    const lama=id?semuaKabar.find(x=>x.id===Number(id)):null;
    const otomatis=lama&&lama.kategori==="Laporan Penyaluran";
    const berkas=Array.from(document.getElementById("lFotoFile").files||[]);
    let foto=lama?lama.foto:null;
    if(berkas.length){
      const urls=[];
      for(const f of berkas){
        const m=await mampatkanFoto(f);
        const nama=Date.now()+"-"+Math.random().toString(36).slice(2,7)+"-"+m.name.replace(/[^a-zA-Z0-9.]+/g,"-");
        const { error }=await sb.storage.from("media").upload(nama,m,{upsert:true});
        if(error) throw new Error("Unggah foto gagal: "+"terjadi kesalahan");
        urls.push(sb.storage.from("media").getPublicUrl(nama).data.publicUrl);
      }
      foto=urls.join("\n");
    }
    const tgl=document.getElementById("lTanggal").value;
    const tanggal=tgl?new Date(tgl+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):new Date().toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"});
    const jenis=document.getElementById("lKategori").value;
    const data=otomatis?{foto}:{
      judul:document.getElementById("lJudul").value.trim(),
      kategori:jenis==="Lainnya"?(document.getElementById("lKategoriLainnya").value.trim()||"Lainnya"):jenis,
      tanggal, ringkasan:isiKabarKeTeks(), foto,
      campaign_id:document.getElementById("lCampaign").value||null
    };
    if(!otomatis&&!data.judul){ pesan("panelPesan","Judul kabar terbaru belum diisi.",false); return; }
    const { error }=id?await sb.from("reports").update(data).eq("id",id):await sb.from("reports").insert(data);
    if(error) throw new Error("terjadi kesalahan");
    pesan("panelPesan",id?"Kabar terbaru tersimpan.":"Kabar terbaru diterbitkan.");
    resetFormKabar(); await muatLaporan();
  }catch(e){ pesan("panelPesan", e.message, false); }
  finally{ selesaiAksi("simpanLaporan"); }
}
async function hapusLaporan(id){
  if(!wajibJobdesk(["kabar","sapa"],"menghapus kabar terbaru")) return;
  if (!await konfirmasiSapa("Hapus kabar terbaru ini?","Ya, Hapus")) return;
  if(!mulaiAksi("hapusLaporan-"+id)) return;
  try{
    const {data,error}=await sb.from("reports").delete().eq("id", id).select("id");
    if(error){ pesan("panelPesan","Kabar gagal dihapus. Coba lagi.",false); return; }
    if(!data||!data.length){ pesan("panelPesan","Kabar ini sudah tidak ada. Daftar dimuat ulang.",false); }
    else pesan("panelPesan","Kabar terbaru dihapus.");
    await muatLaporan();
  } finally{ selesaiAksi("hapusLaporan-"+id); }
}

/* ---------- Pengaturan ---------- */