-- MyBestia v3 — skema lengkap (mybestia_v3_teknis.md §4)
-- Jalankan sekali di project Supabase baru.

-- ============================================================
-- 4.1 Tabel Lookup
-- ============================================================
create table if not exists public.animal_categories (
  code text primary key,
  label text not null unique
);
insert into public.animal_categories (code, label) values
  ('reptil','Reptil'), ('amfibi','Amfibi'), ('invertebrata','Invertebrata'),
  ('mamalia','Mamalia'), ('burung','Burung'), ('lainnya','Lainnya')
on conflict (code) do nothing;

create table if not exists public.animal_statuses (
  code text primary key,
  label text not null unique
);
insert into public.animal_statuses (code, label) values
  ('sehat','Sehat'), ('sakit','Sakit'), ('karantina','Karantina'), ('masa_pemulihan','Masa Pemulihan')
on conflict (code) do nothing;

create table if not exists public.genders (
  code text primary key,
  label text not null unique
);
insert into public.genders (code, label) values
  ('jantan','Jantan'), ('betina','Betina'), ('unsexed','Unsexed')
on conflict (code) do nothing;

create table if not exists public.feeding_responses (
  code text primary key,
  label text not null unique
);
insert into public.feeding_responses (code, label) values
  ('lahap','Lahap'), ('sebagian','Sebagian'), ('ditolak','Ditolak')
on conflict (code) do nothing;

create table if not exists public.substrate_action_types (
  code text primary key,
  label text not null unique
);
insert into public.substrate_action_types (code, label) values
  ('ganti_total','Ganti Total'), ('top_up','Top Up'),
  ('spot_clean','Spot Clean'), ('misting_reset','Reset Misting')
on conflict (code) do nothing;

create table if not exists public.molt_event_types (
  code text primary key,
  label text not null unique
);
insert into public.molt_event_types (code, label) values
  ('molt','Molt'), ('shed','Shed')
on conflict (code) do nothing;

create table if not exists public.enclosure_setup_types (
  code text primary key,
  label text not null unique
);
insert into public.enclosure_setup_types (code, label) values
  ('bioaktif','Bioaktif'), ('semi_bioaktif','Semi-Bioaktif'), ('alas_kering','Alas Kering'),
  ('enclosure_sling','Enclosure Sling'), ('lainnya','Lainnya')
on conflict (code) do nothing;

create table if not exists public.care_task_types (
  code text primary key,
  label text not null unique
);
insert into public.care_task_types (code, label) values
  ('feeding','Pakan'), ('substrate','Substrate'), ('molt_check','Cek Molting')
on conflict (code) do nothing;

create table if not exists public.feeder_colony_statuses (
  code text primary key,
  label text not null unique
);
insert into public.feeder_colony_statuses (code, label) values
  ('aktif','Aktif'), ('panen','Panen'), ('habis','Habis'), ('gagal','Gagal')
on conflict (code) do nothing;

-- ============================================================
-- 4.2 Profil & Trigger Registrasi
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  city text,
  timezone text not null default 'Asia/Jakarta',
  preferred_view text not null default 'grid' check (preferred_view in ('grid','table')),
  email_reminders boolean not null default true,
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 4.3 Kandang, Hewan, Foto
-- ============================================================
create table if not exists public.enclosures (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  code_or_label text not null,
  location_zone text,
  dimensions text,
  setup_type_code text references public.enclosure_setup_types(code),
  target_humidity text,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.animals (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  enclosure_id bigint references public.enclosures(id) on delete set null,
  name text not null,
  category_code text not null references public.animal_categories(code),
  species text not null,
  age_or_size text,
  gender_code text not null default 'unsexed' references public.genders(code),
  status_code text not null default 'sehat' references public.animal_statuses(code),
  last_fed timestamptz,
  feed_summary text,
  last_substrate_change timestamptz,
  substrate_summary text,
  last_molted timestamptz,
  molt_summary text,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.animal_photos (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  animal_id bigint not null references public.animals(id) on delete cascade,
  storage_path text not null unique,
  caption text,
  taken_at timestamptz,
  is_cover boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_animal_photos_cover
  on public.animal_photos(animal_id) where is_cover;

-- ============================================================
-- 4.4 Log Perawatan
-- ============================================================
create table if not exists public.feeding_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  animal_id bigint not null references public.animals(id) on delete cascade,
  fed_at timestamptz not null default now(),
  prey_type text not null,
  quantity_text text,
  supplement text,
  response_code text not null default 'lahap' references public.feeding_responses(code),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.substrate_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  animal_id bigint not null references public.animals(id) on delete cascade,
  enclosure_id bigint references public.enclosures(id) on delete set null,
  changed_at timestamptz not null default now(),
  substrate_mix text not null,
  action_type_code text not null default 'ganti_total'
    references public.substrate_action_types(code),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.molt_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  animal_id bigint not null references public.animals(id) on delete cascade,
  molted_at timestamptz not null default now(),
  event_type_code text not null default 'molt' references public.molt_event_types(code),
  outcome text not null,
  size_before text,
  size_after text,
  sex_result text,
  note text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 4.5 Kultur Pakan, Jadwal, Pengingat
-- ============================================================
create table if not exists public.feeder_colonies (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  culture_name text not null,
  organism text not null,
  container_label text,
  substrate_media text,
  food_diet text,
  last_checked timestamptz,
  status_code text not null default 'aktif' references public.feeder_colony_statuses(code),
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.care_schedules (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  animal_id bigint not null references public.animals(id) on delete cascade,
  task_type_code text not null references public.care_task_types(code),
  interval_days integer not null check (interval_days between 1 and 365),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (animal_id, task_type_code)
);

create table if not exists public.reminder_states (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  animal_id bigint not null references public.animals(id) on delete cascade,
  task_type_code text not null references public.care_task_types(code),
  snoozed_until timestamptz,
  last_notified_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (animal_id, task_type_code)
);

-- ============================================================
-- 4.6 Index
-- ============================================================
create index if not exists idx_enclosures_user
  on public.enclosures(user_id) where archived_at is null;
create index if not exists idx_animals_user_active
  on public.animals(user_id) where archived_at is null;
create index if not exists idx_animals_enclosure
  on public.animals(enclosure_id);
create index if not exists idx_animal_photos_animal
  on public.animal_photos(animal_id, sort_order);
create index if not exists idx_feeding_logs_animal
  on public.feeding_logs(animal_id, fed_at desc);
create index if not exists idx_substrate_logs_animal
  on public.substrate_logs(animal_id, changed_at desc);
create index if not exists idx_molt_logs_animal
  on public.molt_logs(animal_id, molted_at desc);
create index if not exists idx_feeder_colonies_user
  on public.feeder_colonies(user_id) where archived_at is null;
create index if not exists idx_care_schedules_user
  on public.care_schedules(user_id);
create index if not exists idx_reminder_states_user
  on public.reminder_states(user_id);

-- ============================================================
-- 4.7 Trigger updated_at
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_enclosures_updated on public.enclosures;
create trigger trg_enclosures_updated before update on public.enclosures
  for each row execute function public.set_updated_at();

drop trigger if exists trg_animals_updated on public.animals;
create trigger trg_animals_updated before update on public.animals
  for each row execute function public.set_updated_at();

drop trigger if exists trg_feeder_colonies_updated on public.feeder_colonies;
create trigger trg_feeder_colonies_updated before update on public.feeder_colonies
  for each row execute function public.set_updated_at();

drop trigger if exists trg_care_schedules_updated on public.care_schedules;
create trigger trg_care_schedules_updated before update on public.care_schedules
  for each row execute function public.set_updated_at();

drop trigger if exists trg_reminder_states_updated on public.reminder_states;
create trigger trg_reminder_states_updated before update on public.reminder_states
  for each row execute function public.set_updated_at();

-- ============================================================
-- 4.8 Trigger Integritas Kepemilikan
-- ============================================================
create or replace function public.assert_animal_owner()
returns trigger
language plpgsql
as $$
declare
  v_owner uuid;
begin
  select user_id into v_owner from public.animals where id = new.animal_id;
  if v_owner is null then
    raise exception 'Hewan % tidak ditemukan', new.animal_id;
  end if;
  if v_owner <> new.user_id then
    raise exception 'Hewan % bukan milik pengguna ini', new.animal_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_feeding_owner on public.feeding_logs;
create trigger trg_feeding_owner before insert or update on public.feeding_logs
  for each row execute function public.assert_animal_owner();

drop trigger if exists trg_substrate_owner on public.substrate_logs;
create trigger trg_substrate_owner before insert or update on public.substrate_logs
  for each row execute function public.assert_animal_owner();

drop trigger if exists trg_molt_owner on public.molt_logs;
create trigger trg_molt_owner before insert or update on public.molt_logs
  for each row execute function public.assert_animal_owner();

drop trigger if exists trg_photo_owner on public.animal_photos;
create trigger trg_photo_owner before insert or update on public.animal_photos
  for each row execute function public.assert_animal_owner();

drop trigger if exists trg_schedule_owner on public.care_schedules;
create trigger trg_schedule_owner before insert or update on public.care_schedules
  for each row execute function public.assert_animal_owner();

drop trigger if exists trg_reminder_owner on public.reminder_states;
create trigger trg_reminder_owner before insert or update on public.reminder_states
  for each row execute function public.assert_animal_owner();

create or replace function public.assert_enclosure_owner()
returns trigger
language plpgsql
as $$
begin
  if new.enclosure_id is not null then
    if not exists (
      select 1 from public.enclosures
      where id = new.enclosure_id and user_id = new.user_id
    ) then
      raise exception 'Kandang % bukan milik pengguna ini', new.enclosure_id;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_animal_enclosure_owner on public.animals;
create trigger trg_animal_enclosure_owner before insert or update on public.animals
  for each row execute function public.assert_enclosure_owner();

drop trigger if exists trg_substrate_enclosure_owner on public.substrate_logs;
create trigger trg_substrate_enclosure_owner before insert or update on public.substrate_logs
  for each row execute function public.assert_enclosure_owner();

-- ============================================================
-- 4.9 Trigger Ringkasan animals
-- ============================================================
create or replace function public.refresh_animal_feeding()
returns trigger
language plpgsql
as $$
declare
  v_animal_id bigint;
begin
  if tg_op = 'DELETE' then
    v_animal_id := old.animal_id;
  else
    v_animal_id := new.animal_id;
  end if;

  update public.animals a
  set last_fed = l.fed_at,
      feed_summary = l.summary
  from (
    select fl.fed_at,
           fl.prey_type
             || coalesce(' · ' || nullif(fl.quantity_text, ''), '')
             || coalesce(' + ' || nullif(fl.supplement, ''), '') as summary
    from public.feeding_logs fl
    where fl.animal_id = v_animal_id
    order by fl.fed_at desc
    limit 1
  ) l
  where a.id = v_animal_id;

  if not found then
    update public.animals
    set last_fed = null, feed_summary = null
    where id = v_animal_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_feeding_summary on public.feeding_logs;
create trigger trg_feeding_summary
  after insert or update or delete on public.feeding_logs
  for each row execute function public.refresh_animal_feeding();

create or replace function public.refresh_animal_substrate()
returns trigger
language plpgsql
as $$
declare
  v_animal_id bigint;
begin
  if tg_op = 'DELETE' then
    v_animal_id := old.animal_id;
  else
    v_animal_id := new.animal_id;
  end if;

  update public.animals a
  set last_substrate_change = l.changed_at,
      substrate_summary = l.summary
  from (
    select sl.changed_at,
           sl.substrate_mix || ' · ' || t.label as summary
    from public.substrate_logs sl
    join public.substrate_action_types t on t.code = sl.action_type_code
    where sl.animal_id = v_animal_id
    order by sl.changed_at desc
    limit 1
  ) l
  where a.id = v_animal_id;

  if not found then
    update public.animals
    set last_substrate_change = null, substrate_summary = null
    where id = v_animal_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_substrate_summary on public.substrate_logs;
create trigger trg_substrate_summary
  after insert or update or delete on public.substrate_logs
  for each row execute function public.refresh_animal_substrate();

create or replace function public.refresh_animal_molt()
returns trigger
language plpgsql
as $$
declare
  v_animal_id bigint;
begin
  if tg_op = 'DELETE' then
    v_animal_id := old.animal_id;
  else
    v_animal_id := new.animal_id;
  end if;

  update public.animals a
  set last_molted = l.molted_at,
      molt_summary = l.summary
  from (
    select ml.molted_at,
           t.label || ' · ' || ml.outcome as summary
    from public.molt_logs ml
    join public.molt_event_types t on t.code = ml.event_type_code
    where ml.animal_id = v_animal_id
    order by ml.molted_at desc
    limit 1
  ) l
  where a.id = v_animal_id;

  if not found then
    update public.animals
    set last_molted = null, molt_summary = null
    where id = v_animal_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_molt_summary on public.molt_logs;
create trigger trg_molt_summary
  after insert or update or delete on public.molt_logs
  for each row execute function public.refresh_animal_molt();

-- ============================================================
-- 4.10 Row Level Security
-- ============================================================
alter table public.profiles              enable row level security;
alter table public.enclosures            enable row level security;
alter table public.animals               enable row level security;
alter table public.animal_photos         enable row level security;
alter table public.feeding_logs          enable row level security;
alter table public.substrate_logs        enable row level security;
alter table public.molt_logs             enable row level security;
alter table public.feeder_colonies       enable row level security;
alter table public.care_schedules        enable row level security;
alter table public.reminder_states       enable row level security;

alter table public.animal_categories      enable row level security;
alter table public.animal_statuses        enable row level security;
alter table public.genders                enable row level security;
alter table public.feeding_responses      enable row level security;
alter table public.substrate_action_types enable row level security;
alter table public.molt_event_types       enable row level security;
alter table public.enclosure_setup_types   enable row level security;
alter table public.care_task_types        enable row level security;
alter table public.feeder_colony_statuses enable row level security;

drop policy if exists lookup_animal_categories_read on public.animal_categories;
create policy lookup_animal_categories_read on public.animal_categories
  for select to authenticated using (true);
drop policy if exists lookup_animal_statuses_read on public.animal_statuses;
create policy lookup_animal_statuses_read on public.animal_statuses
  for select to authenticated using (true);
drop policy if exists lookup_genders_read on public.genders;
create policy lookup_genders_read on public.genders
  for select to authenticated using (true);
drop policy if exists lookup_feeding_responses_read on public.feeding_responses;
create policy lookup_feeding_responses_read on public.feeding_responses
  for select to authenticated using (true);
drop policy if exists lookup_substrate_actions_read on public.substrate_action_types;
create policy lookup_substrate_actions_read on public.substrate_action_types
  for select to authenticated using (true);
drop policy if exists lookup_molt_events_read on public.molt_event_types;
create policy lookup_molt_events_read on public.molt_event_types
  for select to authenticated using (true);
drop policy if exists lookup_enclosure_setup_read on public.enclosure_setup_types;
create policy lookup_enclosure_setup_read on public.enclosure_setup_types
  for select to authenticated using (true);
drop policy if exists lookup_care_tasks_read on public.care_task_types;
create policy lookup_care_tasks_read on public.care_task_types
  for select to authenticated using (true);
drop policy if exists lookup_feeder_status_read on public.feeder_colony_statuses;
create policy lookup_feeder_status_read on public.feeder_colony_statuses
  for select to authenticated using (true);

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (auth.uid() = id);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists enclosures_all_own on public.enclosures;
create policy enclosures_all_own on public.enclosures
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists animals_all_own on public.animals;
create policy animals_all_own on public.animals
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists animal_photos_all_own on public.animal_photos;
create policy animal_photos_all_own on public.animal_photos
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists feeding_logs_all_own on public.feeding_logs;
create policy feeding_logs_all_own on public.feeding_logs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists substrate_logs_all_own on public.substrate_logs;
create policy substrate_logs_all_own on public.substrate_logs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists molt_logs_all_own on public.molt_logs;
create policy molt_logs_all_own on public.molt_logs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists feeder_colonies_all_own on public.feeder_colonies;
create policy feeder_colonies_all_own on public.feeder_colonies
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists care_schedules_all_own on public.care_schedules;
create policy care_schedules_all_own on public.care_schedules
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists reminder_states_all_own on public.reminder_states;
create policy reminder_states_all_own on public.reminder_states
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- 4.11 Storage Foto
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'animal-photos', 'animal-photos', false, 5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do nothing;

drop policy if exists animal_photos_storage_read on storage.objects;
create policy animal_photos_storage_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'animal-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists animal_photos_storage_insert on storage.objects;
create policy animal_photos_storage_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'animal-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists animal_photos_storage_update on storage.objects;
create policy animal_photos_storage_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'animal-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'animal-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists animal_photos_storage_delete on storage.objects;
create policy animal_photos_storage_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'animal-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================
-- 4.12 Fungsi Tugas Jatuh Tempo (cron, service role)
-- ============================================================
create or replace function public.due_reminders()
returns table (
  user_id uuid,
  email text,
  animal_name text,
  animal_id bigint,
  task_type_code text,
  last_done timestamptz,
  interval_days integer
)
language sql
security definer
set search_path = public
as $$
  with schedule_state as (
    select
      a.id as animal_id,
      a.user_id,
      a.name as animal_name,
      cs.task_type_code,
      cs.interval_days,
      coalesce(
        case cs.task_type_code
          when 'feeding' then a.last_fed
          when 'substrate' then a.last_substrate_change
          else a.last_molted
        end,
        a.created_at
      ) as last_done
    from public.care_schedules cs
    join public.animals a on a.id = cs.animal_id
    join public.profiles p on p.id = a.user_id
    where cs.enabled
      and a.archived_at is null
      and p.email_reminders
  )
  select
    s.user_id,
    u.email,
    s.animal_name,
    s.animal_id,
    s.task_type_code,
    s.last_done,
    s.interval_days
  from schedule_state s
  join auth.users u on u.id = s.user_id
  left join public.reminder_states rs
    on rs.animal_id = s.animal_id
   and rs.task_type_code = s.task_type_code
  where now() >= s.last_done + make_interval(days => s.interval_days)
    and (rs.snoozed_until is null or rs.snoozed_until < now())
    and (rs.last_notified_at is null or rs.last_notified_at < s.last_done);
$$;

revoke all on function public.due_reminders() from public, anon, authenticated;
grant execute on function public.due_reminders() to service_role;
