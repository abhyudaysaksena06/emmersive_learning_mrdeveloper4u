-- Payments. Written only by the pay and pay-webhook functions. A record outlives
-- the learner's account, because sales records have to be kept.
create table public.purchases (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users (id) on delete set null,
  email       text,
  order_id    text not null unique,
  payment_id  text,
  amount      integer not null, -- in paise
  currency    text not null,
  status      text not null default 'created' check (status in ('created', 'paid', 'refunded')),
  created_at  timestamptz not null default now(),
  paid_at     timestamptz,
  refunded_at timestamptz
);
create index purchases_user_id on public.purchases (user_id);
alter table public.purchases enable row level security;
revoke all on public.purchases from anon, authenticated;
grant select on public.purchases to authenticated;
create policy "Learners read their own purchases" on public.purchases
  for select to authenticated using ((select auth.uid()) = user_id);

-- Certificates. Written only by the certificate function.
create table public.certificates (
  id           text primary key default upper(left(replace(gen_random_uuid()::text, '-', ''), 12)),
  user_id      uuid not null references auth.users (id) on delete cascade,
  course_id    text not null,
  course_name  text not null,
  learner_name text not null,
  lessons      integer not null,
  issued_at    timestamptz not null default now(),
  unique (user_id, course_id)
);
alter table public.certificates enable row level security;
revoke all on public.certificates from anon, authenticated;
grant select on public.certificates to authenticated;
create policy "Learners read their own certificates" on public.certificates
  for select to authenticated using ((select auth.uid()) = user_id);

-- Lets anyone with a certificate's code check it, without being able to list them.
create function public.get_certificate(code text)
returns table (id text, course_name text, learner_name text, lessons integer, issued_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.course_name, c.learner_name, c.lessons, c.issued_at
  from public.certificates c where c.id = upper(code);
$$;
revoke execute on function public.get_certificate(text) from public;
grant execute on function public.get_certificate(text) to anon, authenticated;

-- Analytics: daily totals only, with nothing about who the visitor was.
create table public.usage_counts (
  day   date not null default (now() at time zone 'Asia/Kolkata')::date,
  event text not null,
  item  text not null,
  count integer not null default 1,
  primary key (day, event, item)
);
alter table public.usage_counts enable row level security;
revoke all on public.usage_counts from anon, authenticated;

create function public.count_usage(event text, item text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if event not in ('lesson_opened', 'lesson_completed', 'track_locked', 'pricing_opened')
     or item !~ '^[a-z0-9-]{1,40}(/[a-z0-9-]{1,80})?$' then
    return;
  end if;
  update public.usage_counts u set count = u.count + 1
    where u.day = today and u.event = count_usage.event and u.item = count_usage.item;
  -- The limit stops made-up items from filling the database.
  if not found and (select count(*) from public.usage_counts u where u.day = today) < 2000 then
    insert into public.usage_counts as u (day, event, item) values (today, count_usage.event, count_usage.item)
    on conflict on constraint usage_counts_pkey do update set count = u.count + 1;
  end if;
end $$;
revoke execute on function public.count_usage(text, text) from public;
grant execute on function public.count_usage(text, text) to anon, authenticated;

-- Reports for the owner. Open them in the Supabase Table Editor.
create view public.report_lessons with (security_invoker = true) as
  select item as lesson,
         coalesce(sum(count) filter (where event = 'lesson_opened'), 0) as opened,
         coalesce(sum(count) filter (where event = 'lesson_completed'), 0) as completed,
         round(100.0 * coalesce(sum(count) filter (where event = 'lesson_completed'), 0)
           / nullif(sum(count) filter (where event = 'lesson_opened'), 0)) as completed_percent
  from public.usage_counts
  where event in ('lesson_opened', 'lesson_completed') and day > (now() at time zone 'Asia/Kolkata')::date - 30
  group by item;

create view public.report_sales with (security_invoker = true) as
  select (created_at at time zone 'Asia/Kolkata')::date as day,
         count(*) as checkouts_started,
         count(*) filter (where paid_at is not null) as paid,
         count(*) filter (where status = 'refunded') as refunded,
         coalesce(sum(amount) filter (where status = 'paid'), 0) / 100.0 as kept_rupees
  from public.purchases
  group by 1;

revoke all on public.report_lessons, public.report_sales from anon, authenticated;
