
-- Runs with the caller's permissions, so row-level security limits it to the salon owner.
create or replace function public.reschedule_appointment(_id uuid, _date date, _time text, _staff_id uuid default null)
returns void
language plpgsql security invoker set search_path = public
as $$
declare tz text;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not allowed.'; end if;
  if _time !~ '^[0-2][0-9]:[0-5][0-9]$' then raise exception 'Please choose a valid time.'; end if;
  select coalesce(nullif(timezone, ''), 'UTC') into tz from public.site_settings where id = 1;
  update public.appointments
     set starts_at = (_date + _time::time) at time zone tz,
         staff_id = _staff_id
   where id = _id;
  if not found then raise exception 'Appointment not found.'; end if;
end $$;
revoke execute on function public.reschedule_appointment(uuid, date, text, uuid) from anon, public;
grant execute on function public.reschedule_appointment(uuid, date, text, uuid) to authenticated;
