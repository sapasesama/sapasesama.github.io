-- Perbaikan error donasi manual:
--   malformed array literal: "dibuat" (SQLSTATE 22P02)
--
-- Penyebab: di public.sapa_buat_notifikasi(), daftar kolom/nilai
-- notifikasi (text[]) ditambah dengan operator || dan literal teks
-- polos, mis. v_kolom := v_kolom || 'dibuat'. PostgreSQL menafsirkan
-- literal itu sebagai text[] (bukan satu elemen text), sehingga
-- insert notifikasi gagal. Karena notifikasi dibuat oleh trigger
-- sesudah insert donasi sukses, seluruh transaksi donasi manual
-- ikut dibatalkan (rollback) dan donasi tidak tersimpan.
--
-- Perbaikan: pakai array_append() yang tegas menambah SATU elemen.
-- Isi fungsi lain (saklar Pemberitahuan, kolom opsional kanal/
-- tujuan/status/dibuat) dipertahankan persis seperti versi aktif.
-- Kegagalan membuat notifikasi juga tidak lagi membatalkan donasi:
-- notifikasi adalah pemberitahuan pendamping, sedangkan pencatatan
-- donasi adalah data keuangan utama. Kegagalannya dicatat sebagai
-- WARNING di log Postgres agar tetap bisa ditelusuri.
--
-- SQL ini TIDAK mengubah data donasi/campaign apa pun: hanya
-- mengganti definisi satu fungsi. Uji di bagian akhir berjalan
-- dalam transaksi yang di-rollback, jadi tidak ada notifikasi uji
-- yang tersimpan.

begin;

create or replace function public.sapa_buat_notifikasi(
  p_email text, p_campaign_id bigint, p_slug text, p_judul text, p_pesan text)
returns void language plpgsql security definer
set search_path = public, auth
as $$
declare
  v_kolom text[] := array['email','judul','pesan','campaign_id','slug'];
  v_nilai text[] := array['$1','$2','$3','$4','$5'];
  v_opsional text;
  v_izin boolean;
begin
  if p_email is null or trim(p_email) = '' then
    return;
  end if;
  select case
           when p_judul ilike '%donasi masuk%' then coalesce(p.notif_donasi,true)
           when p_judul ilike '%kabar terbaru%' then coalesce(p.notif_kabar,true)
           else coalesce(p.notif_galang,true)
         end
    into v_izin
    from public.profil_penggalang p
   where lower(p.email) = lower(p_email);
  if v_izin is false then
    return;
  end if;
  foreach v_opsional in array array['kanal','tujuan','status'] loop
    if exists (select 1 from information_schema.columns
               where table_schema='public'
                 and table_name='notifikasi_penggalang'
                 and column_name=v_opsional) then
      v_kolom := array_append(v_kolom, v_opsional);
      v_nilai := array_append(v_nilai, case v_opsional
        when 'kanal' then '''akun'''
        when 'tujuan' then '$1'
        else '''siap_dikirim''' end);
    end if;
  end loop;
  if exists (select 1 from information_schema.columns
             where table_schema='public'
               and table_name='notifikasi_penggalang'
               and column_name='dibuat') then
    v_kolom := array_append(v_kolom, 'dibuat');
    v_nilai := array_append(v_nilai, 'now()');
  end if;
  begin
    execute format('insert into public.notifikasi_penggalang (%s) values (%s)',
                   array_to_string(v_kolom, ','),
                   array_to_string(v_nilai, ','))
      using lower(p_email), p_judul, p_pesan, p_campaign_id, p_slug;
  exception when others then
    -- Jangan batalkan transaksi utama (mis. pencatatan donasi)
    -- hanya karena notifikasi pendamping gagal dibuat.
    raise warning 'sapa_buat_notifikasi gagal untuk % (%): %',
      lower(p_email), p_judul, sqlerrm;
  end;
end $$;

revoke all on function public.sapa_buat_notifikasi(text,bigint,text,text,text)
  from public, anon, authenticated;

commit;

-- Verifikasi 1: definisi aktif sudah memakai array_append untuk
-- kolom 'dibuat' dan tidak ada lagi pola lama yang error.
-- Verifikasi 2: jumlah donasi manual saat ini (SQL ini tidak
-- mengubahnya; catat angkanya sebelum/sesudah menjalankan).
select
  position('array_append(v_kolom, ''dibuat'')'
           in pg_get_functiondef(
             'public.sapa_buat_notifikasi(text,bigint,text,text,text)'::regprocedure)
          ) > 0 as perbaikan_terpasang,
  position('v_kolom || ''dibuat'''
           in pg_get_functiondef(
             'public.sapa_buat_notifikasi(text,bigint,text,text,text)'::regprocedure)
          ) = 0 as pola_lama_hilang,
  (select count(*) from public.donations where sumber = 'manual')
    as jumlah_donasi_manual;

-- Verifikasi 3 (uji tanpa menyimpan): buat satu notifikasi uji
-- lewat jalur fungsi yang sama, periksa barisnya ada DI DALAM
-- transaksi, lalu rollback. Hasil yang benar:
--   notifikasi_uji_dalam_transaksi = 1
--   notifikasi_uji_setelah_rollback = 0
begin;

select public.sapa_buat_notifikasi(
  'uji-perbaikan-notifikasi@sapasesama.id', null, null,
  'Uji Perbaikan Notifikasi Donasi Manual',
  'Baris uji ini di-rollback dan tidak disimpan.');

select count(*) as notifikasi_uji_dalam_transaksi
  from public.notifikasi_penggalang
 where email = 'uji-perbaikan-notifikasi@sapasesama.id'
   and judul = 'Uji Perbaikan Notifikasi Donasi Manual';

rollback;

select count(*) as notifikasi_uji_setelah_rollback
  from public.notifikasi_penggalang
 where email = 'uji-perbaikan-notifikasi@sapasesama.id'
   and judul = 'Uji Perbaikan Notifikasi Donasi Manual';
