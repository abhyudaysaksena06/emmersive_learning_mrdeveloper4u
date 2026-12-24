-- Also accept code drafts from lesson exercises: 'exercise-<course>/<lesson>'.
alter table public.user_saves drop constraint user_saves_key_check;
alter table public.user_saves add constraint user_saves_key_check
  check (key ~ '^(progress|playground-[a-z0-9-]{1,80}|exercise-[a-z0-9-]{1,40}/[a-z0-9-]{1,80})$');
