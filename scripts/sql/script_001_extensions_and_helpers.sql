-- =============================================================================
-- script_001_extensions_and_helpers.sql
-- Number:       001
-- Title:        Script tracking table, private helper schema, shared triggers
-- Purpose:      * public._schema_scripts records which scripts have been applied.
--               * Schema `ops` (NOT exposed by the Data API) holds assertion
--                 helpers used by every later script's verification step.
--               * public.set_updated_at() trigger function for updated_at columns.
-- Depends on:   nothing (first script)
-- Re-runnable:  yes (idempotent)
--
-- Project settings assumed: Data API ON, auto-grant on new tables OFF,
-- auto-RLS on new tables ON. Grants and RLS are still set explicitly here.
--
-- ROLLBACK:
--   drop function if exists public.set_updated_at() cascade;
--   drop schema if exists ops cascade;
--   drop table if exists public._schema_scripts;
-- =============================================================================

begin;

-- gen_random_uuid() is built into Postgres 13+; pgcrypto kept for digest() etc.
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Tracking table
-- ---------------------------------------------------------------------------
create table if not exists public._schema_scripts (
  number     int primary key,
  name       text not null,
  applied_at timestamptz not null default now()
);

alter table public._schema_scripts enable row level security;
-- No policies and no API grants on purpose: only the SQL Editor (postgres) uses it.
revoke all on table public._schema_scripts from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Private helper schema (not in the Data API's exposed schemas)
-- ---------------------------------------------------------------------------
create schema if not exists ops;
revoke all on schema ops from public, anon, authenticated;

-- Raise unless RLS is enabled on every listed public table.
create or replace function ops.assert_rls(tables text[])
returns void
language plpgsql
set search_path = ''
as $$
declare
  missing text;
begin
  select string_agg(t, ', ') into missing
  from unnest(tables) as t
  where not exists (
    select 1
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = t and c.relrowsecurity
  );
  if missing is not null then
    raise exception 'RLS is not enabled on: %', missing;
  end if;
end;
$$;

-- Raise unless `grantee` holds every privilege in `privs` on public.<tbl>
-- (checked via information_schema.role_table_grants).
create or replace function ops.assert_grant(tbl text, grantee text, privs text[])
returns void
language plpgsql
set search_path = ''
as $$
declare
  missing text;
begin
  select string_agg(p, ', ') into missing
  from unnest(privs) as p
  where not exists (
    select 1
    from information_schema.role_table_grants g
    where g.table_schema = 'public'
      and g.table_name = tbl
      and g.grantee = assert_grant.grantee
      and g.privilege_type = upper(p)
  );
  if missing is not null then
    raise exception 'Missing grant(s) % on public.% for role %', missing, tbl, grantee;
  end if;
end;
$$;

-- Raise if `grantee` holds any privilege in `privs` (default: any) on public.<tbl>.
create or replace function ops.assert_no_grant(tbl text, grantee text, privs text[] default null)
returns void
language plpgsql
set search_path = ''
as $$
declare
  found text;
begin
  select string_agg(g.privilege_type, ', ') into found
  from information_schema.role_table_grants g
  where g.table_schema = 'public'
    and g.table_name = tbl
    and g.grantee = assert_no_grant.grantee
    and (privs is null or g.privilege_type = any (select upper(x) from unnest(privs) x));
  if found is not null then
    raise exception 'Unexpected grant(s) % on public.% for role %', found, tbl, grantee;
  end if;
end;
$$;

revoke all on function ops.assert_rls(text[]) from public;
revoke all on function ops.assert_grant(text, text, text[]) from public;
revoke all on function ops.assert_no_grant(text, text, text[]) from public;

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Verification
-- ---------------------------------------------------------------------------
select ops.assert_rls(array['_schema_scripts']);
select ops.assert_no_grant('_schema_scripts', 'anon');
select ops.assert_no_grant('_schema_scripts', 'authenticated');
select ops.assert_no_grant('_schema_scripts', 'service_role');

insert into public._schema_scripts (number, name)
values (1, 'script_001_extensions_and_helpers')
on conflict do nothing;

commit;

-- Result shown in the SQL Editor: grants on the tracking table (expect no rows).
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = '_schema_scripts'
  and grantee in ('anon', 'authenticated', 'service_role')
order by grantee, privilege_type;
