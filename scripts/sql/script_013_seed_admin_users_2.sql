-- =============================================================================
-- script_013_seed_admin_users_2.sql
-- Number:       013
-- Title:        Seed: additional admin email(s)
-- Purpose:      Adds more emails to the admin allowlist (public.admin_users).
--               Same as script_012, for accounts created later.
--               BEFORE RUNNING: replace the placeholder below with the real
--               email address(es). Each email must also exist as a user in
--               Supabase -> Authentication -> Users.
--               The script refuses to run while the placeholder is present.
-- Depends on:   012
-- Re-runnable:  yes (on conflict do nothing)
--
-- ROLLBACK:
--   delete from public.admin_users where email in (<emails added below>);
--   delete from public._schema_scripts where number = 13;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 12) then
    raise exception 'script_013 requires script_012 to be applied first';
  end if;
end;
$$;

create temporary table _new_admins (email text) on commit drop;

insert into _new_admins (email) values
  ('REPLACE-WITH-ADMIN@EXAMPLE.COM')
  -- , ('another-admin@example.com')
;

do $$
begin
  if exists (select 1 from _new_admins where email ilike 'replace-with-%') then
    raise exception 'Edit script_013: replace REPLACE-WITH-ADMIN@EXAMPLE.COM with the real admin email first';
  end if;
end;
$$;

insert into public.admin_users (email, note)
select lower(btrim(email)), 'seeded by script_013'
from _new_admins
on conflict do nothing;

-- Verification: every email above is now on the allowlist.
do $$
begin
  if exists (
    select 1 from _new_admins n
    where not exists (select 1 from public.admin_users a where a.email = lower(btrim(n.email)))
  ) then
    raise exception 'An email from script_013 is missing from admin_users';
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (13, 'script_013_seed_admin_users_2')
on conflict do nothing;

commit;

select email, note, created_at from public.admin_users order by created_at;
