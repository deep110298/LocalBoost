-- Free demo: one row per owner who builds a demo card. Doubles as a sales lead.
-- Applied to project ksuyzdqqqheypdbjijfw on 2026-12-14. Run after schema.sql.
create table if not exists public.demo_leads (
  id uuid primary key default gen_random_uuid(),
  token text not null default encode(gen_random_bytes(16), 'hex'),
  owner_name text not null check (char_length(owner_name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 200),
  phone text not null check (char_length(phone) between 7 and 30),
  place_id text,
  shop_name text not null check (char_length(shop_name) between 1 and 80),
  address text,
  category text,
  rating numeric(2,1),
  review_count int,
  lat double precision,
  lng double precision,
  photo_name text,
  reward text not null default 'Free item of your choice' check (char_length(reward) <= 60),
  stamps_required int not null default 8 check (stamps_required between 3 and 20),
  bg_color text not null default '#1c1917' check (bg_color ~ '^#[0-9a-fA-F]{6}$'),
  fg_color text not null default '#ffffff' check (fg_color ~ '^#[0-9a-fA-F]{6}$'),
  accent_color text not null default '#f5c542' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  summary text,
  customers_per_day int check (customers_per_day between 1 and 5000),
  avg_ticket numeric(8,2) check (avg_ticket > 0 and avg_ticket < 10000),
  estimate jsonb,
  added_to_wallet boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists demo_leads_created_idx on public.demo_leads (created_at desc);

-- Who can see leads. Add rows with: insert into lb_admins values ('you@example.com');
create table if not exists public.lb_admins (email text primary key);

alter table public.demo_leads enable row level security;
alter table public.lb_admins enable row level security;

drop policy if exists "admins read leads" on public.demo_leads;
create policy "admins read leads" on public.demo_leads for select
  using (exists (select 1 from public.lb_admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));
drop policy if exists "admins see admins" on public.lb_admins;
create policy "admins see admins" on public.lb_admins for select
  using (lower(email) = lower(auth.jwt() ->> 'email'));

create or replace function public.lb_create_demo(p jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v demo_leads;
begin
  -- simple abuse guard: at most 5 demos per email per day
  if (select count(*) from demo_leads where lower(email) = lower(p->>'email')
      and created_at > now() - interval '1 day') >= 5 then
    raise exception 'too_many';
  end if;
  insert into demo_leads (owner_name, email, phone, place_id, shop_name, address, category,
    rating, review_count, lat, lng, photo_name, reward, stamps_required, bg_color, fg_color, accent_color, summary)
  values (
    left(btrim(p->>'owner_name'), 80), left(btrim(p->>'email'), 200), left(btrim(p->>'phone'), 30),
    left(p->>'place_id', 300), left(btrim(p->>'shop_name'), 80), left(p->>'address', 300), left(p->>'category', 80),
    nullif(p->>'rating', '')::numeric, nullif(p->>'review_count', '')::int,
    nullif(p->>'lat', '')::double precision, nullif(p->>'lng', '')::double precision,
    left(p->>'photo_name', 400),
    coalesce(nullif(left(btrim(p->>'reward'), 60), ''), 'Free item of your choice'),
    coalesce(nullif(p->>'stamps_required', '')::int, 8),
    coalesce(p->>'bg_color', '#1c1917'), coalesce(p->>'fg_color', '#ffffff'), coalesce(p->>'accent_color', '#f5c542'),
    left(p->>'summary', 600))
  returning * into v;
  return json_build_object('id', v.id, 'token', v.token);
end $$;

create or replace function public.lb_get_demo(p_id uuid, p_token text)
returns json language sql stable security definer set search_path = public as $$
  select to_jsonb(d) - 'token' - 'email' - 'phone' from demo_leads d where d.id = p_id and d.token = p_token;
$$;

create or replace function public.lb_update_demo(p_id uuid, p_token text, p jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v demo_leads;
begin
  update demo_leads set
    reward = coalesce(nullif(left(btrim(p->>'reward'), 60), ''), reward),
    stamps_required = coalesce(nullif(p->>'stamps_required', '')::int, stamps_required),
    bg_color = coalesce(p->>'bg_color', bg_color),
    fg_color = coalesce(p->>'fg_color', fg_color),
    accent_color = coalesce(p->>'accent_color', accent_color),
    customers_per_day = coalesce(nullif(p->>'customers_per_day', '')::int, customers_per_day),
    avg_ticket = coalesce(nullif(p->>'avg_ticket', '')::numeric, avg_ticket),
    estimate = coalesce(p->'estimate', estimate),
    added_to_wallet = added_to_wallet or coalesce((p->>'added_to_wallet')::boolean, false),
    updated_at = now()
  where id = p_id and token = p_token
  returning * into v;
  if v.id is null then return null; end if;
  return to_jsonb(v) - 'token' - 'email' - 'phone';
end $$;

grant execute on function public.lb_create_demo(jsonb) to anon, authenticated;
grant execute on function public.lb_get_demo(uuid, text) to anon, authenticated;
grant execute on function public.lb_update_demo(uuid, text, jsonb) to anon, authenticated;
