-- Rollback penuh MyBestia v3. HANYA untuk project uji/tanpa data produksi.
begin;
drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.due_reminders();
drop function if exists public.refresh_animal_feeding();
drop function if exists public.refresh_animal_substrate();
drop function if exists public.refresh_animal_molt();
drop function if exists public.assert_animal_owner();
drop function if exists public.assert_enclosure_owner();
drop function if exists public.set_updated_at();
drop function if exists public.handle_new_user();

drop table if exists
  public.reminder_states,
  public.care_schedules,
  public.animal_photos,
  public.molt_logs,
  public.substrate_logs,
  public.feeding_logs,
  public.feeder_colonies,
  public.animals,
  public.enclosures,
  public.profiles
cascade;

drop table if exists
  public.feeder_colony_statuses,
  public.care_task_types,
  public.enclosure_setup_types,
  public.molt_event_types,
  public.substrate_action_types,
  public.feeding_responses,
  public.genders,
  public.animal_statuses,
  public.animal_categories
cascade;

delete from storage.objects where bucket_id = 'animal-photos';
delete from storage.buckets where id = 'animal-photos';
commit;
