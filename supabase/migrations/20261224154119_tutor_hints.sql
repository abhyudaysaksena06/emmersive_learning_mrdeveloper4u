-- One row per hint given, so the tutor can stop at a daily limit per learner
-- and a monthly limit for the whole site. Holds no code and no hint text.
create table public.tutor_hints (
  id         bigint generated always as identity primary key,
  -- kept without its learner when an account is deleted, so the monthly count stays right
  user_id    uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index tutor_hints_user_idx on public.tutor_hints (user_id, created_at);
create index tutor_hints_created_idx on public.tutor_hints (created_at);

-- Only the tutor function reaches this table, using the project's secret key.
alter table public.tutor_hints enable row level security;
revoke all on public.tutor_hints from anon, authenticated;

-- Counts one hint against both limits, or says which limit is used up.
create function public.take_tutor_hint(learner uuid, daily_limit int, monthly_limit int) returns jsonb
language plpgsql set search_path = '' as $$
declare
  used_today int;
  hint_id bigint;
begin
  -- one at a time, so requests sent together can't slip past a limit
  perform pg_advisory_xact_lock(hashtext('take_tutor_hint'));

  if (select count(*) from public.tutor_hints
      where created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc') >= monthly_limit then
    return jsonb_build_object('limit', 'monthly');
  end if;

  select count(*) into used_today from public.tutor_hints
    where user_id = learner and created_at > now() - interval '24 hours';
  if used_today >= daily_limit then
    return jsonb_build_object('limit', 'daily');
  end if;

  insert into public.tutor_hints (user_id) values (learner) returning id into hint_id;
  return jsonb_build_object('id', hint_id, 'left', daily_limit - used_today - 1);
end $$;
revoke execute on function public.take_tutor_hint(uuid, int, int) from public, anon, authenticated;
grant execute on function public.take_tutor_hint(uuid, int, int) to service_role;
grant select, insert, delete on public.tutor_hints to service_role;
