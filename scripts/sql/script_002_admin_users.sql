-- =============================================================================
-- script_002_admin_users.sql
-- Number:       002
-- Title:        Admin allowlist + is_admin() helper
-- Purpose:      public.admin_users is the email allowlist for the admin portal.
--               public.is_admin() returns true when the signed-in Supabase Auth
--               user's email is on the list. Every write policy uses it.
--               The table is invisible to the Data API (no grants to anon or
--               authenticated); is_admin() reads it as SECURITY DEFINER.
-- Depends on:   001
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop function if exists public.is_admin();
--   drop table if exists public.admin_users;
--   delete from public._schema_scripts where number = 2;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 1) then
    raise exception 'script_002 requires script_001 to be applied first';
  end if;
end;
$$;

create table if not exists public.admin_users (
  email      text primary key check (email = lower(btrim(email)) and email like '%_@_%'),
  note       text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
-- No policies and no API grants: never readable or writable through the Data API.
revoke all on table public.admin_users from public, anon, authenticated, service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
-- RLS policies evaluate as the calling role, so both API roles need EXECUTE.
-- For anon it always returns false.
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Verification
select ops.assert_rls(array['admin_users']);
select ops.assert_no_grant('admin_users', 'anon');
select ops.assert_no_grant('admin_users', 'authenticated');

insert into public._schema_scripts (number, name)
values (2, 'script_002_admin_users')
on conflict do nothing;

commit;

-- Expect no rows (admin_users has no API grants).
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'admin_users'
  and grantee in ('anon', 'authenticated', 'service_role')
order by grantee, privilege_type;
