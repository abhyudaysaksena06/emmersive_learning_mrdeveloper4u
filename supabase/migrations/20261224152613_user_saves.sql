-- One row per learner per saved thing: 'progress' (lessons, quizzes, review
-- schedule) or 'playground-<mission>' (the learner's code for that mission).
create table public.user_saves (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key        text not null check (key ~ '^(progress|playground-[a-z0-9-]{1,80})$'),
  data       jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 500000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_saves enable row level security;

revoke all on public.user_saves from anon, authenticated;
grant select, insert, update, delete on public.user_saves to authenticated;

create policy "Learners read their own saves" on public.user_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Learners add their own saves" on public.user_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Learners change their own saves" on public.user_saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Learners delete their own saves" on public.user_saves
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Lets a signed-in learner delete their own account; their saves go with it.
create function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
