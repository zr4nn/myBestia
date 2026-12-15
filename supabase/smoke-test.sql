-- Smoke test MyBestia v3: RLS, integritas kepemilikan, dan trigger ringkasan.
-- Jalankan di SQL Editor / psql. Semua perubahan di-rollback di akhir.
begin;

insert into auth.users (id, email, aud, role, created_at, updated_at, raw_user_meta_data)
values
  ('11111111-1111-4111-8111-111111111111', 'uji-a@mybestia.local', 'authenticated', 'authenticated', now(), now(), '{"display_name":"Uji A"}'),
  ('22222222-2222-4222-8222-222222222222', 'uji-b@mybestia.local', 'authenticated', 'authenticated', now(), now(), '{"display_name":"Uji B"}');

do $$
begin
  if (select count(*) from public.profiles where id in (
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222'
  )) <> 2 then
    raise exception 'GAGAL: trigger handle_new_user tidak membuat profil';
  end if;
end $$;

insert into public.animals (user_id, name, category_code, species)
values
  ('11111111-1111-4111-8111-111111111111', 'Hewan A', 'reptil', 'Spesies A'),
  ('22222222-2222-4222-8222-222222222222', 'Hewan B', 'reptil', 'Spesies B');

-- Ringkasan pakan diperbarui trigger, lalu kembali null setelah log dihapus.
insert into public.feeding_logs (user_id, animal_id, prey_type, quantity_text, supplement)
select '11111111-1111-4111-8111-111111111111', id, 'Jangkrik', '2 ekor', 'CalciNut'
from public.animals where name = 'Hewan A';

do $$
begin
  if (select feed_summary from public.animals where name = 'Hewan A')
     is distinct from 'Jangkrik · 2 ekor + CalciNut' then
    raise exception 'GAGAL: ringkasan pakan tidak diperbarui';
  end if;
end $$;

delete from public.feeding_logs
where animal_id = (select id from public.animals where name = 'Hewan A');

do $$
begin
  if (select last_fed from public.animals where name = 'Hewan A') is not null then
    raise exception 'GAGAL: ringkasan pakan tidak kembali null';
  end if;
end $$;

-- Log untuk hewan milik pengguna lain harus ditolak trigger.
do $$
begin
  begin
    insert into public.feeding_logs (user_id, animal_id, prey_type)
    select '11111111-1111-4111-8111-111111111111', id, 'Curian'
    from public.animals where name = 'Hewan B';
  exception when others then
    return;
  end;
  raise exception 'GAGAL: log lintas pemilik tidak ditolak';
end $$;

-- Kandang milik pengguna lain tidak boleh dipasang ke hewan sendiri.
insert into public.enclosures (user_id, code_or_label)
values ('22222222-2222-4222-8222-222222222222', 'Kandang B');

do $$
begin
  begin
    update public.animals
    set enclosure_id = (select id from public.enclosures where code_or_label = 'Kandang B')
    where name = 'Hewan A';
  exception when others then
    return;
  end;
  raise exception 'GAGAL: kandang lintas pemilik tidak ditolak';
end $$;

-- RLS: pengguna A hanya melihat barisnya sendiri, lookup tetap terbaca.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

do $$
declare
  n int;
begin
  select count(*) into n from public.animals;
  if n <> 1 then
    raise exception 'GAGAL: RLS hewan, terlihat % baris (harus 1)', n;
  end if;

  select count(*) into n from public.animals
  where user_id = '22222222-2222-4222-8222-222222222222';
  if n <> 0 then
    raise exception 'GAGAL: RLS membocorkan data pengguna lain';
  end if;

  select count(*) into n from public.animal_categories;
  if n < 6 then
    raise exception 'GAGAL: lookup kategori tidak terbaca pengguna login';
  end if;
end $$;

reset role;

-- Fungsi tugas jatuh tempo (dipakai cron) menghormati snooze & email terkirim.
insert into public.care_schedules (user_id, animal_id, task_type_code, interval_days, enabled)
select '11111111-1111-4111-8111-111111111111', id, 'feeding', 2, true
from public.animals where name = 'Hewan A';

update public.animals
set last_fed = now() - interval '3 days'
where name = 'Hewan A';

do $$
begin
  if (select count(*) from public.due_reminders() where animal_name = 'Hewan A') <> 1 then
    raise exception 'GAGAL: due_reminders tidak mengembalikan tugas jatuh tempo';
  end if;
end $$;

insert into public.reminder_states (user_id, animal_id, task_type_code, snoozed_until)
select '11111111-1111-4111-8111-111111111111', id, 'feeding', now() + interval '1 day'
from public.animals where name = 'Hewan A';

do $$
begin
  if (select count(*) from public.due_reminders() where animal_name = 'Hewan A') <> 0 then
    raise exception 'GAGAL: snooze tidak menyembunyikan tugas';
  end if;
end $$;

update public.reminder_states
set snoozed_until = null, last_notified_at = now()
where animal_id = (select id from public.animals where name = 'Hewan A');

do $$
begin
  if (select count(*) from public.due_reminders() where animal_name = 'Hewan A') <> 0 then
    raise exception 'GAGAL: email bisa terkirim dobel pada siklus yang sama';
  end if;
end $$;

update public.reminder_states
set last_notified_at = now() - interval '10 days'
where animal_id = (select id from public.animals where name = 'Hewan A');

do $$
begin
  if (select count(*) from public.due_reminders() where animal_name = 'Hewan A') <> 1 then
    raise exception 'GAGAL: tugas tidak muncul kembali setelah siklus baru';
  end if;
end $$;

select 'SMOKE TEST LULUS' as hasil;
rollback;
