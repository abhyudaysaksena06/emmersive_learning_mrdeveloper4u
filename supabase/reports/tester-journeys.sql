-- How far each person in a test group got. Paste this into the Supabase SQL
-- Editor and replace the example address with the testers' addresses there.
-- Only include people who agreed to it, and never save addresses in this file.
with testers as (
  select id, email from auth.users
  where lower(email) in ('someone@example.com')
), saves as (
  select t.email, s.key, s.data, s.updated_at
  from testers t join public.user_saves s on s.user_id = t.id
), passed as (
  select s.email, 'lesson ' || p.key as what, p.value::bigint as at
  from saves s, jsonb_each_text(s.data -> 'done') p where s.key = 'progress'
  union all
  select s.email, case when p.key like 'lesson/%' then 'exercise ' || substr(p.key, 8) else 'playground ' || p.key end,
         p.value::bigint
  from saves s, jsonb_each_text(s.data -> 'steps') p where s.key = 'progress'
), unfinished as ( -- exercises with saved code that never passed its checks
  select s.email, substr(s.key, 10) as lesson from saves s
  where s.key like 'exercise-%'
    and not exists (select 1 from passed p where p.email = s.email and p.what = 'exercise ' || substr(s.key, 10))
)
select t.email,
       (select count(*) from passed p where p.email = t.email and p.what like 'lesson %') as lessons_completed,
       (select count(*) from passed p where p.email = t.email and p.what like 'exercise %') as exercises_passed,
       (select count(*) from passed p where p.email = t.email and p.what like 'playground %') as playground_steps_passed,
       (select count(distinct (to_timestamp(p.at / 1000) at time zone 'Asia/Kolkata')::date)
          from passed p where p.email = t.email) as days_active,
       (select p.what from passed p where p.email = t.email order by p.at desc limit 1) as last_thing_passed,
       (select to_timestamp(max(p.at) / 1000) at time zone 'Asia/Kolkata' from passed p where p.email = t.email) as last_passed_at,
       (select string_agg(u.lesson, ', ' order by u.lesson) from unfinished u where u.email = t.email) as exercises_started_not_passed
from testers t
order by lessons_completed desc, t.email;
