-- =============================================================================
-- script_012_seed_admin_users.sql
-- Number:       012
-- Title:        Seed: first admin email(s)
-- Purpose:      Adds the email(s) allowed into the admin portal (/admin).
--               BEFORE RUNNING: replace the placeholder below with the real
--               email address(es). The same email must also exist as a user in
--               Supabase -> Authentication -> Users (create it there).
--               The script refuses to run while the placeholder is present.
-- Depends on:   011
-- Re-runnable:  yes (on conflict do nothing)
--
-- ROLLBACK:
--   delete from public.admin_users where email in (<emails added below>);
--   delete from public._schema_scripts where number = 12;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 11) then
    raise exception 'script_012 requires script_011 to be applied first';
  end if;
end;
$$;

create temporary table _new_admins (email text) on commit drop;

insert into _new_admins (email) values
  ('REPLACE-WITH-ADMIN@EXAMPLE.COM')
  -- , ('second-admin@example.com')
;

do $$
begin
  if exists (select 1 from _new_admins where email ilike 'replace-with-%') then
    raise exception 'Edit script_012: replace REPLACE-WITH-ADMIN@EXAMPLE.COM with the real admin email first';
  end if;
end;
$$;

insert into public.admin_users (email, note)
select lower(btrim(email)), 'seeded by script_012'
from _new_admins
on conflict do nothing;

-- Verification
do $$
begin
  if not exists (select 1 from public.admin_users) then
    raise exception 'No admin users present after script_012';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (12, 'script_012_seed_admin_users')
on conflict do nothing;

commit;

select email, created_at from public.admin_users order by created_at;
