-- Ganti campaign wakaf-sumur menjadi versi santri air keruh (materi asep 2026-12-21).
-- Hanya judul, cerita, dan ajakan_singkat. Target, rincian, foto, status tidak diubah.
-- Data pesantren hanya Kabupaten Tasikmalaya (1.448 / 48.956 santri, Kemenag);
-- angka Kota tidak dipakai karena sumber pastinya belum ditemukan.

update public.campaigns
set
  judul = 'Ratusan Santri Penghafal Qur''an Mengais Air Keruh!',
  ajakan_singkat = 'Bantu lebih dari 200 santri penghafal Qur''an mendapatkan air bersih untuk wudhu, mandi, dan mencuci melalui sumur wakaf.',
  cerita = $cerita$Saad bin Ubadah RA bertanya kepada Rasulullah SAW, “Wahai Rasulullah, sedekah apa yang paling utama?” Beliau menjawab, “Memberi air.” (HR. Abu Daud)

Dalam hadits tersebut, Rasulullah SAW menganjurkan sedekah air karena air adalah sumber kehidupan. Adanya air, insya Allah ada kehidupan.

Tasikmalaya dikenal sebagai kota santri. Di Kabupaten Tasikmalaya saja, data Kementerian Agama yang disampaikan Kepala Kemenag Kabupaten Tasikmalaya pada Oktober 2026 mencatat 1.448 pondok pesantren dengan 48.956 santri. [Sumber: Kementerian Agama Kabupaten Tasikmalaya](https://discoverynews.id/2026/10/17/kemenag-tasikmalaya-gelar-seminar-edukasi-santri-2026-perkuat-pesantren-aman-dan-ramah-anak/) Di balik besarnya jumlah itu, masih ada pesantren yang santrinya kesulitan mendapatkan air bersih.

Lebih dari 200 santri di Kabupaten Tasikmalaya sehari-hari harus mengais air keruh dari satu-satunya sumur di pesantren. Mereka sebenarnya ingin membuat sumur bor dengan teknologi geolistrik dan sudah mencari titik airnya, tetapi pesantren tidak memiliki biaya.

Untuk mendapatkan air bersih, para santri harus berjalan sekitar 500 meter melewati jalan bebatuan menuju saluran air. Sumber itu juga dipakai warga sekitar, sehingga mereka harus bergantian. Tak jarang para santri mengalah dan tetap menggunakan air keruh untuk berwudhu, mandi, dan mencuci pakaian, sampai kulit mereka gatal-gatal.

“Apakah kamu tidak memperhatikan, bahwa sesungguhnya Allah menurunkan air dari langit, maka diaturnya menjadi sumber-sumber air di bumi, kemudian ditumbuhkan-Nya dengan air itu tanam-tanaman yang bermacam-macam warnanya.” (QS. Az-Zumar: 21)

Meski menggunakan air keruh, para santri tidak mengeluh. Mereka tetap menuntut ilmu dan menghafal Al-Qur'an dibimbing para ustaz. “Kami berdoa semoga bisa memiliki sumber air bersih untuk berwudhu agar tidak gatal-gatal,” ucap salah seorang santri penghafal Qur'an.

Dengan semangat gotong royong, Yayasan Sahabat Amal Peduli Sesama (SAPA) berikhtiar membangun sumur wakaf air bersih di pesantren dan sekolah yang membutuhkan, dimulai dari Tasikmalaya. Sumur wakaf ini menjadi jawaban atas kebutuhan dasar para santri dan guru, agar mereka dapat beribadah dan belajar dengan lebih layak. Rencana kebutuhannya terbuka di rincian penggunaan dana, mulai dari survei titik air, pengeboran, pompa, tandon, pipa distribusi, sampai titik kran dan tempat wudhu.

Sahabat, jangan biarkan mereka bertahun-tahun menggunakan air keruh dalam beribadah dan beraktivitas. Mari ikut membangun sumur air bersih untuk lebih dari 200 santri yatim dan kurang mampu di Tasikmalaya. Bila berkenan, titipkan donasi terbaikmu melalui tombol Donasi Sekarang. Bila belum dapat berdonasi, membagikan campaign ini juga sudah sangat membantu. Terima kasih atas kepeduliannya, semoga kebaikanmu menjadi ladang pahala serta diberi kesehatan dan kelapangan rezeki. Jika nanti sudah terkumpul, penyalurannya akan kami laporkan secara terbuka di SAPA Sesama.

Insya Allah, setiap butir air yang mengalir akan mengalirkan pahala sampai hari akhir kelak. Sehat selalu #SahabatSAPA$cerita$
where slug = 'wakaf-sumur';

-- Verifikasi: judul/ajakan baru, data Kabupaten ada, angka Kota tidak ada,
-- target dan total rincian tetap.
select
  slug,
  judul,
  ajakan_singkat,
  target,
  (cerita like '%1.448 pondok pesantren dengan 48.956 santri%') as data_kabupaten_ada,
  (cerita like '%281 pondok pesantren%' or cerita like '%8.938%') as angka_kota_ada,
  length(cerita) as panjang_cerita
from public.campaigns
where slug = 'wakaf-sumur';
