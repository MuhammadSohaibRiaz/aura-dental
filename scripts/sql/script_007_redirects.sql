-- =============================================================================
-- script_007_redirects.sql
-- Number:       007
-- Title:        Redirects (slug renames → 301)
-- Purpose:      When an admin renames a product/category/kit slug, the old
--               path is stored here and served as a 301 (applied in
--               src/proxy.ts from a cached map). A trigger collapses chains:
--               adding A→B when C→A exists rewrites C→B (no redirect chains).
--               anon: SELECT (paths only, nothing sensitive). Admins: write.
-- Depends on:   006
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop table if exists public.redirects cascade;
--   drop function if exists public.redirects_collapse_chains();
--   delete from public._schema_scripts where number = 7;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 6) then
    raise exception 'script_007 requires script_006 to be applied first';
  end if;
end;
$$;

create table if not exists public.redirects (
  id          uuid primary key default gen_random_uuid(),
  from_path   text not null unique check (from_path ~ '^/[^?#]*$'),
  to_path     text not null check (to_path ~ '^/[^?#]*$'),
  status_code int not null default 301 check (status_code in (301, 308)),
  created_at  timestamptz not null default now(),
  check (from_path <> to_path)
);

create or replace function public.redirects_collapse_chains()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Existing redirects that pointed at the new source now point at its target.
  update public.redirects set to_path = new.to_path
  where to_path = new.from_path and id <> new.id;
  -- A redirect back to a path that already redirects here is removed.
  delete from public.redirects where from_path = new.to_path and to_path = new.from_path;
  return new;
end;
$$;

drop trigger if exists redirects_collapse_chains on public.redirects;
create trigger redirects_collapse_chains
  after insert or update of to_path, from_path on public.redirects
  for each row execute function public.redirects_collapse_chains();

-- RLS + grants
alter table public.redirects enable row level security;
revoke all on table public.redirects from public, anon, authenticated;
grant select on table public.redirects to anon;
grant select, insert, update, delete on table public.redirects to authenticated; -- RLS: admins only for writes
grant all on table public.redirects to service_role;

drop policy if exists "redirects: public read" on public.redirects;
create policy "redirects: public read"
  on public.redirects for select
  to anon, authenticated
  using (true);

drop policy if exists "redirects: admins write" on public.redirects;
create policy "redirects: admins write"
  on public.redirects for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Verification
select ops.assert_rls(array['redirects']);
select ops.assert_grant('redirects', 'anon', array['SELECT']);
select ops.assert_no_grant('redirects', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);
select ops.assert_grant('redirects', 'authenticated', array['SELECT', 'INSERT', 'UPDATE', 'DELETE']);

insert into public._schema_scripts (number, name)
values (7, 'script_007_redirects')
on conflict do nothing;

commit;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'redirects'
  and grantee in ('anon', 'authenticated', 'service_role')
order by grantee, privilege_type;
