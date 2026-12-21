-- Perbaikan pilihan "Tidak terbatas" program SAPA Sesama.
-- Formulir Pusat Kendali menyimpan tanggal_berakhir=null dan sisa_hari=null.
-- Bila kolom/constraint database masih mewajibkan nilai, Terbitkan gagal.
-- File ini hanya melonggarkan dua kolom itu; data campaign tidak diubah.

begin;

do $$
declare
  v record;
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'campaigns'
      and column_name = 'tanggal_berakhir'
  ) then
    execute 'alter table public.campaigns alter column tanggal_berakhir drop not null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'campaigns'
      and column_name = 'sisa_hari'
  ) then
    execute 'alter table public.campaigns alter column sisa_hari drop not null';
  end if;

  -- Hapus hanya check constraint yang secara eksplisit mewajibkan
  -- tanggal_berakhir/sisa_hari tidak kosong. Constraint lain tidak disentuh.
  for v in
    select con.conname, pg_get_constraintdef(con.oid) as definisi
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'campaigns'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ~* '(tanggal_berakhir|sisa_hari)'
      and pg_get_constraintdef(con.oid) ~* 'is not null'
  loop
    execute format('alter table public.campaigns drop constraint %I', v.conname);
  end loop;
end $$;

-- Uji terima nilai kosong pada satu campaign SAPA Sesama, lalu batalkan
-- perubahan datanya dengan savepoint. Alter di atas tetap diteruskan.
savepoint uji_tidak_terbatas;
update public.campaigns
set tanggal_berakhir = null,
    sisa_hari = null
where id = (
  select id from public.campaigns
  where penggalang = 'SAPA Sesama'
  order by id
  limit 1
);
select
  (select count(*) from public.campaigns
   where penggalang = 'SAPA Sesama'
     and tanggal_berakhir is null
     and sisa_hari is null) as uji_null_diterima;
rollback to savepoint uji_tidak_terbatas;
release savepoint uji_tidak_terbatas;

select column_name, is_nullable, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'campaigns'
  and column_name in ('tanggal_berakhir', 'sisa_hari')
order by column_name;

select con.conname as constraint_tersisa,
       pg_get_constraintdef(con.oid) as definisi
from pg_constraint con
join pg_class rel on rel.oid = con.conrelid
join pg_namespace nsp on nsp.oid = rel.relnamespace
where nsp.nspname = 'public'
  and rel.relname = 'campaigns'
  and con.contype = 'c'
  and pg_get_constraintdef(con.oid) ~* '(tanggal_berakhir|sisa_hari)';

commit;
