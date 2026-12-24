-- Counts more moments inside a lesson and each playground step, so the reports
-- show where people stop and not only that they did.
create or replace function public.count_usage(event text, item text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if event not in ('lesson_opened', 'exercise_passed', 'solution_opened', 'quiz_failed', 'lesson_completed',
                   'step_opened', 'step_passed', 'track_locked', 'pricing_opened')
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

drop view public.report_lessons;
create view public.report_lessons with (security_invoker = true) as
  select item as lesson,
         coalesce(sum(count) filter (where event = 'lesson_opened'), 0) as opened,
         coalesce(sum(count) filter (where event = 'exercise_passed'), 0) as exercise_passed,
         coalesce(sum(count) filter (where event = 'solution_opened'), 0) as solution_opened,
         coalesce(sum(count) filter (where event = 'quiz_failed'), 0) as quiz_failed,
         coalesce(sum(count) filter (where event = 'lesson_completed'), 0) as completed,
         round(100.0 * coalesce(sum(count) filter (where event = 'lesson_completed'), 0)
           / nullif(sum(count) filter (where event = 'lesson_opened'), 0)) as completed_percent
  from public.usage_counts
  where event in ('lesson_opened', 'exercise_passed', 'solution_opened', 'quiz_failed', 'lesson_completed')
    and day > (now() at time zone 'Asia/Kolkata')::date - 30
  group by item;

create view public.report_playground with (security_invoker = true) as
  select item as step,
         coalesce(sum(count) filter (where event = 'step_opened'), 0) as opened,
         coalesce(sum(count) filter (where event = 'step_passed'), 0) as passed,
         round(100.0 * coalesce(sum(count) filter (where event = 'step_passed'), 0)
           / nullif(sum(count) filter (where event = 'step_opened'), 0)) as passed_percent
  from public.usage_counts
  where event in ('step_opened', 'step_passed') and day > (now() at time zone 'Asia/Kolkata')::date - 30
  group by item;

revoke all on public.report_lessons, public.report_playground from anon, authenticated;
