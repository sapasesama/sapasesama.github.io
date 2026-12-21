-- Dokumentasi asli Drive untuk 5 campaign non-kesehatan kandidat PASTI
-- (laporan Excel 21 Des 2026): siaga-bencana, pemulihan-bencana,
-- tenda-darurat, kaki-tangan-palsu, paket-lebaran-lansia.
-- PRASYARAT: 18 berkas gambar sudah diunggah ke Supabase Storage
-- bucket "media" folder "dokumentasi-asli/" dengan nama persis:
--   <slug>-banner.jpg dan <slug>-cerita-1.jpg s.d. cerita-3.jpg
-- (kaki-tangan-palsu hanya cerita-1).
-- Hanya mengubah foto (sampul) dan penanda foto ilustrasi di cerita.
-- Judul, ajakan, rincian, target, kategori kesehatan tidak disentuh.
begin;

update public.campaigns set
  foto = 'https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/siaga-bencana-banner.jpg',
  cerita = replace(cerita,
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/sampul-ilustrasi/siaga-bencana.jpg]]',
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/siaga-bencana-cerita-1.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: relawan menyerahkan bantuan logistik kepada keluarga terdampak bencana.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/siaga-bencana-cerita-2.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: relawan mengemas bantuan logistik di tenda gudang.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/siaga-bencana-cerita-3.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: tim gabungan bekerja di lokasi tanah longsor.')
where slug = 'siaga-bencana';

update public.campaigns set
  foto = 'https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/pemulihan-bencana-banner.jpg',
  cerita = replace(cerita,
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/sampul-ilustrasi/pemulihan-bencana.jpg]]',
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/pemulihan-bencana-cerita-1.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: rumah warga rusak berat pascabencana.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/pemulihan-bencana-cerita-2.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: deretan rumah warga rusak di tepi jalan kampung.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/pemulihan-bencana-cerita-3.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: rumah warga miring dan rusak pascabencana.')
where slug = 'pemulihan-bencana';

update public.campaigns set
  foto = 'https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/tenda-darurat-banner.jpg',
  cerita = replace(cerita,
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/sampul-ilustrasi/tenda-darurat.jpg]]',
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/tenda-darurat-cerita-1.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: tenda terpal pengungsian untuk keluarga terdampak.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/tenda-darurat-cerita-2.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: bagian dalam tenda darurat beralas tikar.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/tenda-darurat-cerita-3.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: keluarga beristirahat di dalam tenda pengungsian.')
where slug = 'tenda-darurat';

update public.campaigns set
  foto = 'https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/kaki-tangan-palsu-banner.jpg',
  cerita = replace(cerita,
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/sampul-ilustrasi/kaki-tangan-palsu.jpg]]',
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/kaki-tangan-palsu-cerita-1.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: penerima menunjukkan kaki palsu yang diterimanya.')
where slug = 'kaki-tangan-palsu';

update public.campaigns set
  foto = 'https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/paket-lebaran-lansia-banner.jpg',
  cerita = replace(cerita,
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/sampul-ilustrasi/paket-lebaran-lansia.jpg]]',
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/paket-lebaran-lansia-cerita-1.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: relawan menyerahkan paket kepada lansia.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/paket-lebaran-lansia-cerita-2.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: penyerahan paket untuk lansia di teras rumahnya.' || chr(10) || chr(10) ||
    '[[foto:https://ltnzgftbhkhnxokbqyem.supabase.co/storage/v1/object/public/media/dokumentasi-asli/paket-lebaran-lansia-cerita-3.jpg]]' || chr(10) || chr(10) ||
    'Dokumentasi SAPA: relawan menemani lansia penerima paket di rumahnya.')
where slug = 'paket-lebaran-lansia';

-- Verifikasi: kelimanya sampul dokumentasi-asli, cerita memuat foto asli,
-- dan tidak ada sisa penanda ilustrasi di kelima campaign ini.
select slug,
  foto like '%/dokumentasi-asli/%-banner.jpg' as sampul_asli,
  cerita like '%/dokumentasi-asli/%' as cerita_asli,
  cerita like '%sampul-ilustrasi%' as sisa_ilustrasi
from public.campaigns
where slug in ('siaga-bencana','pemulihan-bencana','tenda-darurat','kaki-tangan-palsu','paket-lebaran-lansia')
order by slug;

commit;
