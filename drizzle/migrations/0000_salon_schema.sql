
-- ROLES ---------------------------------------------------------------
create type public.app_role as enum ('admin', 'staff');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create or replace function public.admin_exists()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where role = 'admin') $$;
grant execute on function public.admin_exists() to anon, authenticated;

-- First account ever created becomes the salon owner (admin).
create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_assign_admin after insert on auth.users
  for each row execute function public.assign_first_admin();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at := now(); return new; end $$;

-- SITE SETTINGS -------------------------------------------------------
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  salon_name text not null default 'Maison Aurélie',
  tagline text not null default 'Beauty Atelier',
  hero_title text not null default '',
  hero_subtitle text not null default '',
  intro_title text not null default '',
  intro_text text not null default '',
  about_story text not null default '',
  about_philosophy text not null default '',
  about_care text not null default '',
  years_experience int not null default 0,
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  address_line text not null default '',
  city text not null default '',
  postcode text not null default '',
  map_query text not null default '',
  instagram_url text not null default '',
  tiktok_url text not null default '',
  facebook_url text not null default '',
  google_reviews_url text not null default '',
  logo_url text not null default '',
  hero_image text not null default 'asset:hero',
  about_image text not null default 'asset:interior',
  accent_color text not null default '',
  currency text not null default 'GBP',
  timezone text not null default 'Europe/London',
  booking_enabled boolean not null default true,
  require_email boolean not null default false,
  slot_interval_minutes int not null default 30 check (slot_interval_minutes between 5 and 120),
  booking_notice_hours int not null default 2 check (booking_notice_hours between 0 and 168),
  booking_window_days int not null default 60 check (booking_window_days between 1 and 365),
  booking_policy text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Anyone can read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins update settings" on public.site_settings for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- OPENING HOURS & CLOSURES -------------------------------------------
create table public.opening_hours (
  weekday int primary key check (weekday between 0 and 6),
  is_open boolean not null default true,
  open_time time not null default '10:00',
  close_time time not null default '18:00',
  check (close_time > open_time)
);
grant select on public.opening_hours to anon, authenticated;
grant insert, update, delete on public.opening_hours to authenticated;
grant all on public.opening_hours to service_role;
alter table public.opening_hours enable row level security;
create policy "Anyone can read hours" on public.opening_hours for select to anon, authenticated using (true);
create policy "Admins manage hours" on public.opening_hours for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.closures (
  id uuid primary key default gen_random_uuid(),
  closed_on date not null unique,
  reason text not null default '',
  created_at timestamptz not null default now()
);
grant select on public.closures to anon, authenticated;
grant insert, update, delete on public.closures to authenticated;
grant all on public.closures to service_role;
alter table public.closures enable row level security;
create policy "Anyone can read closures" on public.closures for select to anon, authenticated using (true);
create policy "Admins manage closures" on public.closures for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- SERVICES ------------------------------------------------------------
create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.service_categories to anon, authenticated;
grant insert, update, delete on public.service_categories to authenticated;
grant all on public.service_categories to service_role;
alter table public.service_categories enable row level security;
create policy "Anyone can read categories" on public.service_categories for select to anon, authenticated using (true);
create policy "Admins manage categories" on public.service_categories for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price numeric(10,2) not null default 0 check (price >= 0),
  price_from boolean not null default false,
  duration_minutes int not null default 60 check (duration_minutes between 5 and 720),
  image_url text not null default '',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "Anyone can read active services" on public.services for select to anon, authenticated using (is_active);
create policy "Admins read all services" on public.services for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins insert services" on public.services for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update services" on public.services for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete services" on public.services for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create trigger services_touch before update on public.services for each row execute function public.touch_updated_at();

-- STAFF ---------------------------------------------------------------
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_url text not null default '',
  working_days int[] not null default '{2,3,4,5,6}',
  category_ids uuid[] not null default '{}',
  is_bookable boolean not null default true,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.staff to anon, authenticated;
grant insert, update, delete on public.staff to authenticated;
grant all on public.staff to service_role;
alter table public.staff enable row level security;
create policy "Anyone can read active staff" on public.staff for select to anon, authenticated using (is_active);
create policy "Admins read all staff" on public.staff for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins insert staff" on public.staff for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update staff" on public.staff for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete staff" on public.staff for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- PROMOTIONS ----------------------------------------------------------
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  badge text not null default '',
  description text not null default '',
  terms text not null default '',
  starts_on date,
  ends_on date,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.promotions to anon, authenticated;
grant insert, update, delete on public.promotions to authenticated;
grant all on public.promotions to service_role;
alter table public.promotions enable row level security;
create policy "Anyone can read current promotions" on public.promotions for select to anon, authenticated
  using (is_active and (starts_on is null or starts_on <= current_date) and (ends_on is null or ends_on >= current_date));
create policy "Admins read all promotions" on public.promotions for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins insert promotions" on public.promotions for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update promotions" on public.promotions for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete promotions" on public.promotions for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- GALLERY -------------------------------------------------------------
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  category text not null default 'Hair',
  media_type text not null default 'image' check (media_type in ('image','video')),
  media_url text not null,
  before_url text not null default '',
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.gallery_items to anon, authenticated;
grant insert, update, delete on public.gallery_items to authenticated;
grant all on public.gallery_items to service_role;
alter table public.gallery_items enable row level security;
create policy "Anyone can read gallery" on public.gallery_items for select to anon, authenticated using (true);
create policy "Admins manage gallery" on public.gallery_items for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- TESTIMONIALS (genuine reviews only; none seeded) ---------------------
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  quote text not null,
  service text not null default '',
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Anyone can read published testimonials" on public.testimonials for select to anon, authenticated using (is_published);
create policy "Admins read all testimonials" on public.testimonials for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins insert testimonials" on public.testimonials for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update testimonials" on public.testimonials for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete testimonials" on public.testimonials for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- APPOINTMENTS --------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  price numeric(10,2) not null default 0,
  duration_minutes int not null check (duration_minutes between 5 and 720),
  staff_id uuid references public.staff(id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  customer_phone text not null check (char_length(customer_phone) between 7 and 20),
  customer_email text check (customer_email is null or char_length(customer_email) <= 255),
  notes text check (notes is null or char_length(notes) <= 500),
  admin_notes text not null default '',
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled','no_show')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index appointments_starts_idx on public.appointments (starts_at);
grant select, insert, update, delete on public.appointments to authenticated;
grant all on public.appointments to service_role;
alter table public.appointments enable row level security;
create policy "Admins manage appointments" on public.appointments for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- Keep end time in sync and block double-bookings (also on reschedule).
create or replace function public.appointments_guard()
returns trigger language plpgsql set search_path = public
as $$
begin
  new.ends_at := new.starts_at + make_interval(mins => new.duration_minutes);
  new.updated_at := now();
  if new.status in ('pending','confirmed') then
    if exists (
      select 1 from public.appointments a
      where a.id <> new.id
        and a.status in ('pending','confirmed')
        and a.starts_at < new.ends_at and a.ends_at > new.starts_at
        and ((new.staff_id is null and a.staff_id is null) or a.staff_id = new.staff_id)
    ) then
      raise exception 'This time overlaps another appointment.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
create trigger appointments_guard_trg before insert or update on public.appointments
  for each row execute function public.appointments_guard();

-- AVAILABILITY --------------------------------------------------------
create or replace function public.get_available_slots(_service_id uuid, _date date, _staff_id uuid default null)
returns table(slot_time text)
language plpgsql stable security definer set search_path = public
as $$
declare
  s public.site_settings%rowtype;
  svc public.services%rowtype;
  oh public.opening_hours%rowtype;
  tz text; today date; dur interval;
  open_ts timestamptz; close_ts timestamptz; start_ts timestamptz; end_ts timestamptz;
  salon_mode boolean; candidate uuid[];
begin
  select * into s from public.site_settings where id = 1;
  if not found or not s.booking_enabled then return; end if;
  tz := coalesce(nullif(s.timezone, ''), 'UTC');
  today := (now() at time zone tz)::date;
  if _date < today or _date > today + s.booking_window_days then return; end if;
  select * into svc from public.services where id = _service_id and is_active;
  if not found then return; end if;
  if exists (select 1 from public.closures where closed_on = _date) then return; end if;
  select * into oh from public.opening_hours where weekday = extract(dow from _date)::int;
  if not found or not oh.is_open then return; end if;

  dur := make_interval(mins => svc.duration_minutes);
  salon_mode := not exists (select 1 from public.staff where is_active and is_bookable);
  if not salon_mode then
    select coalesce(array_agg(st.id), '{}') into candidate from public.staff st
    where st.is_active and st.is_bookable
      and extract(dow from _date)::int = any(st.working_days)
      and (cardinality(st.category_ids) = 0 or svc.category_id = any(st.category_ids))
      and (_staff_id is null or st.id = _staff_id);
    if cardinality(candidate) = 0 then return; end if;
  end if;

  open_ts := (_date + oh.open_time) at time zone tz;
  close_ts := (_date + oh.close_time) at time zone tz;
  start_ts := open_ts;
  while start_ts + dur <= close_ts loop
    end_ts := start_ts + dur;
    if start_ts >= now() + make_interval(hours => s.booking_notice_hours) then
      if salon_mode then
        if not exists (select 1 from public.appointments a
          where a.status in ('pending','confirmed') and a.starts_at < end_ts and a.ends_at > start_ts) then
          slot_time := to_char(start_ts at time zone tz, 'HH24:MI'); return next;
        end if;
      else
        if exists (select 1 from unnest(candidate) as c(sid)
          where not exists (select 1 from public.appointments a
            where a.staff_id = c.sid and a.status in ('pending','confirmed')
              and a.starts_at < end_ts and a.ends_at > start_ts)) then
          slot_time := to_char(start_ts at time zone tz, 'HH24:MI'); return next;
        end if;
      end if;
    end if;
    start_ts := start_ts + make_interval(mins => s.slot_interval_minutes);
  end loop;
end $$;
grant execute on function public.get_available_slots(uuid, date, uuid) to anon, authenticated;

-- BOOKING -------------------------------------------------------------
create or replace function public.create_booking(
  _service_id uuid, _date date, _time text, _staff_id uuid,
  _name text, _phone text, _email text, _notes text)
returns json
language plpgsql volatile security definer set search_path = public
as $$
declare
  s public.site_settings%rowtype;
  svc public.services%rowtype;
  tz text; start_ts timestamptz; end_ts timestamptz;
  chosen uuid; salon_mode boolean; new_id uuid; ref text; chosen_name text;
begin
  _name := btrim(coalesce(_name, ''));
  _phone := btrim(coalesce(_phone, ''));
  _email := nullif(btrim(coalesce(_email, '')), '');
  _notes := nullif(btrim(coalesce(_notes, '')), '');
  if char_length(_name) < 2 or char_length(_name) > 100 then raise exception 'Please enter your full name.'; end if;
  if _phone !~ '^\+?[0-9 ()\-]{7,20}$' then raise exception 'Please enter a valid phone number.'; end if;
  if _email is not null and (char_length(_email) > 255 or _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'Please enter a valid email address.'; end if;
  if _notes is not null and char_length(_notes) > 500 then raise exception 'Notes must be 500 characters or fewer.'; end if;
  if _time !~ '^[0-2][0-9]:[0-5][0-9]$' then raise exception 'Please choose a time.'; end if;

  select * into s from public.site_settings where id = 1;
  if not found or not s.booking_enabled then raise exception 'Online booking is currently unavailable.'; end if;
  if s.require_email and _email is null then raise exception 'Please enter your email address.'; end if;

  if (select count(*) from public.appointments where customer_phone = _phone and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Too many booking requests from this number. Please contact the salon directly.';
  end if;
  if (select count(*) from public.appointments where created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'We are receiving a lot of requests. Please try again in a few minutes.';
  end if;

  select * into svc from public.services where id = _service_id and is_active;
  if not found then raise exception 'Please choose a service.'; end if;

  perform pg_advisory_xact_lock(hashtext('booking:' || _date::text));

  if not exists (select 1 from public.get_available_slots(_service_id, _date, _staff_id) g where g.slot_time = _time) then
    raise exception 'Sorry, that time is no longer available. Please choose another.';
  end if;

  tz := coalesce(nullif(s.timezone, ''), 'UTC');
  start_ts := (_date + _time::time) at time zone tz;
  end_ts := start_ts + make_interval(mins => svc.duration_minutes);
  salon_mode := not exists (select 1 from public.staff where is_active and is_bookable);

  if not salon_mode then
    if _staff_id is not null then
      chosen := _staff_id;
    else
      select st.id into chosen from public.staff st
      where st.is_active and st.is_bookable
        and extract(dow from _date)::int = any(st.working_days)
        and (cardinality(st.category_ids) = 0 or svc.category_id = any(st.category_ids))
        and not exists (select 1 from public.appointments a
          where a.staff_id = st.id and a.status in ('pending','confirmed')
            and a.starts_at < end_ts and a.ends_at > start_ts)
      order by (select count(*) from public.appointments a2
        where a2.staff_id = st.id and a2.status in ('pending','confirmed')
          and (a2.starts_at at time zone tz)::date = _date), st.sort_order
      limit 1;
      if chosen is null then raise exception 'Sorry, that time is no longer available. Please choose another.'; end if;
    end if;
  end if;

  ref := upper(substr(md5(gen_random_uuid()::text), 1, 6));
  insert into public.appointments (reference, service_id, service_name, price, duration_minutes, staff_id,
    starts_at, ends_at, customer_name, customer_phone, customer_email, notes, status)
  values (ref, svc.id, svc.name, svc.price, svc.duration_minutes, chosen,
    start_ts, end_ts, _name, _phone, _email, _notes, 'pending')
  returning id into new_id;

  select name into chosen_name from public.staff where id = chosen;
  return json_build_object('id', new_id, 'reference', ref, 'starts_at', start_ts,
    'service_name', svc.name, 'staff_name', chosen_name, 'status', 'pending',
    'duration_minutes', svc.duration_minutes, 'price', svc.price);
end $$;
grant execute on function public.create_booking(uuid, date, text, uuid, text, text, text, text) to anon, authenticated;

-- SEED CONTENT (sample, editable in the dashboard) -----------------------
insert into public.site_settings (id, salon_name, tagline, hero_title, hero_subtitle, intro_title, intro_text,
  about_story, about_philosophy, about_care, years_experience, phone, whatsapp, email, address_line, city, postcode,
  map_query, instagram_url, tiktok_url, facebook_url, google_reviews_url, booking_policy)
values (1, 'Maison Aurélie', 'Beauty Atelier',
  'Quiet luxury for hair, skin & nails',
  'An intimate Notting Hill atelier where every appointment is unhurried, considered and entirely about you.',
  'A slower, more personal kind of beauty',
  'Maison Aurélie is a small, appointment-led salon created for people who want exceptional results without the rush. From knotless braids and silk presses to sculpted brows, glass-skin facials and bridal artistry, each service is tailored after a proper consultation — and finished with the kind of detail you notice for weeks.',
  'Maison Aurélie began in 2014 as a single chair and a simple idea: that a salon visit should feel like being looked after by someone who genuinely knows your hair and skin. Over a decade later we are a close team of specialists working from a light-filled atelier, still booking by appointment so that every guest has our full attention.',
  'We believe in beauty that looks like you on your best day. That means healthy hair before high drama, skin-first makeup, and nails that last. We choose professional, cruelty-free products, explain every step, and never rush a result.',
  'Every visit starts with a consultation and ends with aftercare advice you can actually follow at home. We keep appointments on time, sanitise every tool between guests, and are always happy to adjust until you love what you see.',
  12, '+44 20 7946 0321', '447700900321', 'hello@maisonaurelie.example',
  '14 Elgin Crescent', 'London', 'W11 2JA', '14 Elgin Crescent, London W11 2JA',
  'https://instagram.com/', 'https://tiktok.com/', 'https://facebook.com/', '',
  'Please arrive 5 minutes before your appointment. If you need to cancel or move your booking, let us know at least 24 hours in advance so we can offer the time to another guest.');

insert into public.opening_hours (weekday, is_open, open_time, close_time) values
  (0, true, '11:00', '16:00'),
  (1, false, '10:00', '18:00'),
  (2, true, '10:00', '19:00'),
  (3, true, '10:00', '19:00'),
  (4, true, '10:00', '20:00'),
  (5, true, '10:00', '20:00'),
  (6, true, '09:00', '18:00');

insert into public.service_categories (id, name, description, image_url, sort_order) values
  ('11111111-0000-4000-8000-000000000001', 'Hair Styling & Braids', 'Protective styles, silk presses and restorative treatments for every texture.', 'asset:braids', 1),
  ('11111111-0000-4000-8000-000000000002', 'Cuts & Colour', 'Precision cutting, lived-in colour and glossing for natural movement and shine.', 'asset:silkpress', 2),
  ('11111111-0000-4000-8000-000000000003', 'Nails', 'Long-wearing gel, BIAB and pedicures with meticulous cuticle care.', 'asset:nails', 3),
  ('11111111-0000-4000-8000-000000000004', 'Makeup & Bridal', 'Soft glam for events and calm, camera-ready bridal artistry.', 'asset:bridal', 4),
  ('11111111-0000-4000-8000-000000000005', 'Facials & Skincare', 'Results-led facials that leave skin calm, clear and luminous.', 'asset:facial', 5),
  ('11111111-0000-4000-8000-000000000006', 'Lashes & Brows', 'Lifts, lamination and extensions that frame the face naturally.', 'asset:lashes', 6);

insert into public.services (category_id, name, description, price, price_from, duration_minutes, image_url, is_featured, sort_order) values
  ('11111111-0000-4000-8000-000000000001', 'Knotless Braids', 'Lightweight, tension-free knotless braids, mid-back length. Hair included in a choice of shades.', 180, true, 300, 'asset:braids', true, 1),
  ('11111111-0000-4000-8000-000000000001', 'Silk Press & Trim', 'Deep cleanse, treatment and a glossy, swing-ready silk press with a light trim.', 85, false, 120, 'asset:silkpress', true, 2),
  ('11111111-0000-4000-8000-000000000001', 'Treatment & Blow-dry', 'Bond-repair or moisture treatment followed by a smooth, bouncy blow-dry.', 55, false, 75, '', false, 3),
  ('11111111-0000-4000-8000-000000000002', 'Precision Cut & Finish', 'Consultation, wash, tailored cut and finish for your texture and lifestyle.', 65, false, 60, '', false, 1),
  ('11111111-0000-4000-8000-000000000002', 'Balayage', 'Hand-painted, soft-grown-out colour including toner and finish.', 190, true, 180, '', false, 2),
  ('11111111-0000-4000-8000-000000000002', 'Gloss & Tone', 'Refresh tone and add mirror shine between colour appointments.', 75, false, 60, '', false, 3),
  ('11111111-0000-4000-8000-000000000003', 'Signature Gel Manicure', 'Shaping, cuticle care and a long-wearing gel finish in your choice of shade.', 42, false, 60, 'asset:nails', true, 1),
  ('11111111-0000-4000-8000-000000000003', 'BIAB Extensions', 'Builder gel overlay or extensions for strong, natural-looking length.', 65, false, 90, '', false, 2),
  ('11111111-0000-4000-8000-000000000003', 'Luxe Pedicure', 'Soak, exfoliation, callus care, massage and gel polish.', 55, false, 75, '', false, 3),
  ('11111111-0000-4000-8000-000000000004', 'Soft Glam Makeup', 'Skin-first event makeup with lashes, built to last all evening.', 85, false, 75, 'asset:makeup', true, 1),
  ('11111111-0000-4000-8000-000000000004', 'Bridal Trial', 'A relaxed trial of your wedding hair and makeup, with notes for the day.', 150, false, 150, 'asset:bridal', false, 2),
  ('11111111-0000-4000-8000-000000000004', 'Bridal Day Hair & Makeup', 'Full bridal hair and makeup on the morning, with touch-up kit.', 450, true, 180, 'asset:bridal', false, 3),
  ('11111111-0000-4000-8000-000000000005', 'Aurélie Signature Facial', 'Double cleanse, enzyme exfoliation, sculpting massage and a tailored mask.', 95, false, 60, 'asset:facial', true, 1),
  ('11111111-0000-4000-8000-000000000005', 'Hydra-Glow Facial', 'Deep hydration and gentle extraction for an instant, lit-from-within glow.', 120, false, 75, '', false, 2),
  ('11111111-0000-4000-8000-000000000006', 'Lash Lift & Tint', 'Lifted, defined natural lashes that last six to eight weeks.', 60, false, 60, 'asset:lashes', false, 1),
  ('11111111-0000-4000-8000-000000000006', 'Brow Lamination & Shape', 'Brushed-up, fuller-looking brows with shaping and tint.', 50, false, 45, '', false, 2),
  ('11111111-0000-4000-8000-000000000006', 'Classic Lash Extensions', 'One extension per natural lash for a soft, mascara-free look.', 85, false, 105, '', false, 3);

insert into public.staff (name, role, bio, photo_url, working_days, category_ids, sort_order) values
  ('Amara Okafor', 'Founder & Creative Director', 'Amara has spent fifteen years perfecting protective styles, silk presses and bridal hair. She leads every new-guest hair consultation.', 'asset:team-amara', '{2,3,4,5,6}',
    '{11111111-0000-4000-8000-000000000001,11111111-0000-4000-8000-000000000002}', 1),
  ('Sofia Marín', 'Lead Nail Technician', 'Sofia is known for flawless cuticle work and minimalist nail art that lasts. BIAB and structured manicures are her speciality.', 'asset:team-sofia', '{0,2,3,4,5,6}',
    '{11111111-0000-4000-8000-000000000003}', 2),
  ('Léa Dubois', 'Makeup Artist & Skin Therapist', 'Trained in Paris, Léa brings a skin-first approach to facials, brows, lashes and bridal makeup.', 'asset:team-lea', '{0,3,4,5,6}',
    '{11111111-0000-4000-8000-000000000004,11111111-0000-4000-8000-000000000005,11111111-0000-4000-8000-000000000006}', 3);

insert into public.promotions (title, badge, description, terms, starts_on, ends_on, sort_order) values
  ('Welcome to the Maison', 'New clients', 'Enjoy 15% off your first appointment with any of our specialists.', 'First visit only. Mention the offer when booking. Not valid with other offers or bridal packages.', '2026-10-01', '2027-03-31', 1),
  ('Winter Glow Ritual', 'Seasonal', 'Signature Facial with a Lash Lift & Tint in one restorative visit — £140 (save £15).', 'Book both services in one visit. Subject to availability.', '2026-10-15', '2027-01-31', 2),
  ('The Bridal Party', 'Packages', 'Hair and makeup for the bride plus three guests, on location or in the atelier, from £895.', 'Trial included for the bride. A consultation is required to confirm the date.', null, null, 3);

insert into public.gallery_items (title, category, media_url, is_featured, sort_order) values
  ('Waist-length knotless braids', 'Hair', 'asset:braids', true, 1),
  ('Rose-gold chrome almond nails', 'Nails', 'asset:nails', true, 2),
  ('Soft bronze glam', 'Makeup', 'asset:makeup', true, 3),
  ('Pearl-pinned bridal chignon', 'Bridal', 'asset:bridal', true, 4),
  ('Silk press with soft curls', 'Hair', 'asset:silkpress', true, 5),
  ('Laminated brows & lash lift', 'Lashes & Brows', 'asset:lashes', true, 6),
  ('Signature facial ritual', 'Skincare', 'asset:facial', false, 7),
  ('The atelier', 'Salon', 'asset:interior', false, 8),
  ('Sculpted updo & evening glam', 'Hair', 'asset:hero', false, 9);
