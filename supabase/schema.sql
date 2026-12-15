-- LocalBoost — wallet loyalty schema (fresh install).
-- Apply in the Supabase SQL editor, or with `supabase db push`.
--
-- Public pages (join page, web card, Apple's pass web service) never use a
-- service-role key: they call the SECURITY DEFINER functions below with the
-- anon key, and each function checks the pass's own auth token.

create extension if not exists pgcrypto;

-- ── Tables ──────────────────────────────────────────────────────────────

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My business',
  slug text not null unique,
  google_review_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.loyalty_programs (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  stamps_required int not null default 10 check (stamps_required between 3 and 20),
  reward text not null default 'Free item of your choice' check (char_length(reward) <= 60),
  bg_color text not null default '#1c1917' check (bg_color ~ '^#[0-9a-fA-F]{6}$'),
  fg_color text not null default '#ffffff' check (fg_color ~ '^#[0-9a-fA-F]{6}$'),
  accent_color text not null default '#f5c542' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  ask_name boolean not null default true,
  offer text check (char_length(offer) <= 120),
  offer_updated_at timestamptz,
  updated_at timestamptz not null default now()
);

-- One row per customer card. id doubles as the Wallet serial number and
-- is what the card's barcode encodes.
create table if not exists public.passes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_name text check (char_length(customer_name) <= 40),
  auth_token text not null default encode(gen_random_bytes(16), 'hex'),
  stamps int not null default 0 check (stamps >= 0),
  total_stamps int not null default 0,
  rewards_redeemed int not null default 0,
  platform text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_visit_at timestamptz
);
create index if not exists passes_business_idx on public.passes (business_id, created_at desc);

-- Devices that registered a pass with Apple's web service (for push updates).
create table if not exists public.pass_registrations (
  device_library_id text not null,
  pass_type_id text not null,
  pass_id uuid not null references public.passes(id) on delete cascade,
  push_token text not null,
  created_at timestamptz not null default now(),
  primary key (device_library_id, pass_id)
);
create index if not exists pass_registrations_pass_idx on public.pass_registrations (pass_id);

create table if not exists public.stamp_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  pass_id uuid not null references public.passes(id) on delete cascade,
  kind text not null check (kind in ('join', 'stamp', 'redeem')),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists stamp_events_business_idx on public.stamp_events (business_id, created_at desc);

-- Signup / key-action log, read by the signup-watch cron (service role).
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  type text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ── Row-level security: owners see only their own shop ──────────────────

alter table public.businesses enable row level security;
alter table public.loyalty_programs enable row level security;
alter table public.passes enable row level security;
alter table public.pass_registrations enable row level security; -- no policies: functions only
alter table public.stamp_events enable row level security;
alter table public.events enable row level security;

drop policy if exists "owner businesses" on public.businesses;
create policy "owner businesses" on public.businesses for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "owner programs" on public.loyalty_programs;
create policy "owner programs" on public.loyalty_programs for all
  using (business_id in (select id from public.businesses where user_id = auth.uid()))
  with check (business_id in (select id from public.businesses where user_id = auth.uid()));

drop policy if exists "owner passes read" on public.passes;
create policy "owner passes read" on public.passes for select
  using (business_id in (select id from public.businesses where user_id = auth.uid()));
drop policy if exists "owner passes delete" on public.passes;
create policy "owner passes delete" on public.passes for delete
  using (business_id in (select id from public.businesses where user_id = auth.uid()));

drop policy if exists "owner stamp events" on public.stamp_events;
create policy "owner stamp events" on public.stamp_events for select
  using (business_id in (select id from public.businesses where user_id = auth.uid()));

drop policy if exists "own events insert" on public.events;
create policy "own events insert" on public.events for insert with check (user_id = auth.uid());
drop policy if exists "own events read" on public.events;
create policy "own events read" on public.events for select using (user_id = auth.uid());

-- ── Public functions (anon key) ─────────────────────────────────────────

-- Join page: what the card looks like. Nothing private.
create or replace function public.lb_public_program(p_slug text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'business_id', b.id, 'name', b.name, 'slug', b.slug,
    'stamps_required', p.stamps_required, 'reward', p.reward,
    'bg_color', p.bg_color, 'fg_color', p.fg_color, 'accent_color', p.accent_color,
    'ask_name', p.ask_name)
  from businesses b join loyalty_programs p on p.business_id = b.id
  where b.slug = p_slug;
$$;

-- Join: creates a card. Returns its id and secret token.
create or replace function public.lb_join(p_slug text, p_name text, p_platform text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_business uuid;
  v_pass passes;
begin
  select id into v_business from businesses where slug = p_slug;
  if v_business is null then return null; end if;
  insert into passes (business_id, customer_name, platform)
  values (v_business, nullif(left(btrim(coalesce(p_name, '')), 40), ''), left(p_platform, 20))
  returning * into v_pass;
  insert into stamp_events (business_id, pass_id, kind) values (v_business, v_pass.id, 'join');
  return json_build_object('id', v_pass.id, 'auth_token', v_pass.auth_token);
end $$;

-- Everything needed to render one card, if the token matches.
create or replace function public.lb_pass_bundle(p_pass_id uuid, p_token text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', c.id, 'auth_token', c.auth_token, 'customer_name', c.customer_name,
    'stamps', c.stamps, 'rewards_redeemed', c.rewards_redeemed,
    'updated_at', c.updated_at,
    'business_name', b.name, 'slug', b.slug, 'google_review_url', b.google_review_url,
    'stamps_required', p.stamps_required, 'reward', p.reward, 'offer', p.offer,
    'bg_color', p.bg_color, 'fg_color', p.fg_color, 'accent_color', p.accent_color)
  from passes c
  join businesses b on b.id = c.business_id
  join loyalty_programs p on p.business_id = c.business_id
  where c.id = p_pass_id and c.auth_token = p_token;
$$;

-- Apple web service: register a device for push updates.
-- Returns an HTTP status: 201 new, 200 already registered, 401 bad token.
create or replace function public.lb_register_device(
  p_device text, p_pass_type text, p_pass_id uuid, p_token text, p_push text)
returns int language plpgsql volatile security definer set search_path = public as $$
begin
  if not exists (select 1 from passes where id = p_pass_id and auth_token = p_token) then
    return 401;
  end if;
  if exists (select 1 from pass_registrations where device_library_id = p_device and pass_id = p_pass_id) then
    update pass_registrations set push_token = p_push, pass_type_id = p_pass_type
    where device_library_id = p_device and pass_id = p_pass_id;
    return 200;
  end if;
  insert into pass_registrations (device_library_id, pass_type_id, pass_id, push_token)
  values (p_device, p_pass_type, p_pass_id, p_push);
  return 201;
end $$;

create or replace function public.lb_unregister_device(p_device text, p_pass_id uuid, p_token text)
returns int language plpgsql volatile security definer set search_path = public as $$
begin
  if not exists (select 1 from passes where id = p_pass_id and auth_token = p_token) then
    return 401;
  end if;
  delete from pass_registrations where device_library_id = p_device and pass_id = p_pass_id;
  return 200;
end $$;

-- Apple web service: which of this device's passes changed since a tag.
-- The tag is epoch seconds (with fractions) as text.
create or replace function public.lb_updated_passes(p_device text, p_pass_type text, p_since text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'serialNumbers', coalesce(json_agg(c.id::text), '[]'::json),
    'lastUpdated', coalesce(max(extract(epoch from c.updated_at))::text, '0'))
  from pass_registrations r join passes c on c.id = r.pass_id
  where r.device_library_id = p_device and r.pass_type_id = p_pass_type
    and (p_since is null or p_since = ''
         or c.updated_at > to_timestamp(p_since::double precision));
$$;

-- ── Owner functions (signed-in shop owner) ──────────────────────────────

-- Stamp or redeem a card. Returns the new state and the push tokens to ping.
create or replace function public.lb_stamp(p_pass_id uuid, p_action text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_pass passes;
  v_required int;
begin
  select c.* into v_pass from passes c join businesses b on b.id = c.business_id
  where c.id = p_pass_id and b.user_id = auth.uid() for update of c;
  if v_pass.id is null then raise exception 'not_found'; end if;
  select stamps_required into v_required from loyalty_programs where business_id = v_pass.business_id;

  if p_action = 'stamp' then
    if v_pass.stamps >= v_required then raise exception 'reward_ready'; end if;
    update passes set stamps = stamps + 1, total_stamps = total_stamps + 1,
      updated_at = now(), last_visit_at = now()
    where id = p_pass_id returning * into v_pass;
  elsif p_action = 'redeem' then
    if v_pass.stamps < v_required then raise exception 'not_enough_stamps'; end if;
    update passes set stamps = stamps - v_required, rewards_redeemed = rewards_redeemed + 1,
      updated_at = now(), last_visit_at = now()
    where id = p_pass_id returning * into v_pass;
  else
    raise exception 'bad_action';
  end if;

  insert into stamp_events (business_id, pass_id, kind, user_id)
  values (v_pass.business_id, v_pass.id, p_action, auth.uid());

  return json_build_object(
    'id', v_pass.id, 'customer_name', v_pass.customer_name, 'stamps', v_pass.stamps,
    'rewards_redeemed', v_pass.rewards_redeemed, 'stamps_required', v_required,
    'push_tokens', coalesce((select json_agg(push_token) from pass_registrations where pass_id = v_pass.id), '[]'::json));
end $$;

-- Change the card's "latest offer" (or card design) and get every push
-- token so all cards refresh. A changed offer shows on the lock screen.
create or replace function public.lb_touch_all_passes(p_business_id uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  if not exists (select 1 from businesses where id = p_business_id and user_id = auth.uid()) then
    raise exception 'not_found';
  end if;
  update passes set updated_at = now() where business_id = p_business_id;
  return coalesce((
    select json_agg(distinct r.push_token)
    from pass_registrations r join passes c on c.id = r.pass_id
    where c.business_id = p_business_id), '[]'::json);
end $$;

revoke all on function public.lb_stamp(uuid, text) from public, anon;
revoke all on function public.lb_touch_all_passes(uuid) from public, anon;
grant execute on function public.lb_public_program(text) to anon, authenticated;
grant execute on function public.lb_join(text, text, text) to anon, authenticated;
grant execute on function public.lb_pass_bundle(uuid, text) to anon, authenticated;
grant execute on function public.lb_register_device(text, text, uuid, text, text) to anon, authenticated;
grant execute on function public.lb_unregister_device(text, uuid, text) to anon, authenticated;
grant execute on function public.lb_updated_passes(text, text, text) to anon, authenticated;
grant execute on function public.lb_stamp(uuid, text) to authenticated;
grant execute on function public.lb_touch_all_passes(uuid) to authenticated;
