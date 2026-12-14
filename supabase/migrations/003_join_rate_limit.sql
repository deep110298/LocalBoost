-- LocalBoost: rate limit for customer joins (/api/join/<slug>).
-- lb_join is callable with the public anon key, so the limit lives here and
-- can't be skipped by calling the RPC directly. It is per shop: a real
-- counter rush is a few joins a minute, so 40 in 10 minutes only stops
-- scripted floods of fake cards. Over the limit it returns
-- {"error":"rate_limited"} and creates nothing.

create or replace function public.lb_join(p_slug text, p_name text, p_platform text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_business uuid;
  v_pass passes;
begin
  select id into v_business from businesses where slug = p_slug;
  if v_business is null then return null; end if;
  if (select count(*) from passes
      where business_id = v_business
        and created_at > now() - interval '10 minutes') >= 40 then
    return json_build_object('error', 'rate_limited');
  end if;
  insert into passes (business_id, customer_name, platform)
  values (v_business, nullif(left(btrim(coalesce(p_name, '')), 40), ''), left(p_platform, 20))
  returning * into v_pass;
  insert into stamp_events (business_id, pass_id, kind) values (v_business, v_pass.id, 'join');
  return json_build_object('id', v_pass.id, 'auth_token', v_pass.auth_token);
end $$;

grant execute on function public.lb_join(text, text, text) to anon, authenticated;
