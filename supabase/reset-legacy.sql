-- Reset skema lama MyBestia (v2) sebelum memasang skema v3.
-- AMAN HANYA untuk project tanpa data produksi: seluruh tabel publik dihapus.
-- Pemakaian: psql "$DATABASE_URL" -f supabase/reset-legacy.sql lalu supabase/schema.sql
begin;
drop trigger if exists on_auth_user_created on auth.users;
drop table if exists public.care_logs cascade;
drop table if exists public.reminder_states cascade;
drop table if exists public.care_schedules cascade;
drop table if exists public.animal_photos cascade;
drop table if exists public.molt_logs cascade;
drop table if exists public.substrate_logs cascade;
drop table if exists public.feeding_logs cascade;
drop table if exists public.feeder_colonies cascade;
drop table if exists public.animals cascade;
drop table if exists public.enclosures cascade;
drop table if exists public.profiles cascade;
drop table if exists public.feeder_colony_statuses cascade;
drop table if exists public.care_task_types cascade;
drop table if exists public.enclosure_setup_types cascade;
drop table if exists public.molt_event_types cascade;
drop table if exists public.substrate_action_types cascade;
drop table if exists public.feeding_responses cascade;
drop table if exists public.genders cascade;
drop table if exists public.animal_statuses cascade;
drop table if exists public.animal_categories cascade;
drop function if exists public.due_reminders();
drop function if exists public.refresh_animal_feeding();
drop function if exists public.refresh_animal_substrate();
drop function if exists public.refresh_animal_molt();
drop function if exists public.assert_animal_owner();
drop function if exists public.assert_enclosure_owner();
drop function if exists public.set_updated_at();
drop function if exists public.handle_new_user();
commit;
