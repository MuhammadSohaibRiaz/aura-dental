-- =============================================================================
-- script_006_site_settings_and_promotions.sql
-- Number:       006
-- Title:        Site settings + promotions
-- Purpose:      * site_settings: key/value overrides editable from the admin
--                 (e.g. promo bar text, WhatsApp number override). Only rows
--                 with is_public = true are readable by anon.
--               * promotions: dated promo-bar messages. anon reads active ones.
--               src/config/site.ts stays the default; these rows override it.
-- Depends on:   005
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop table if exists public.promotions, public.site_settings cascade;
--   delete from public._schema_scripts where number = 6;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 5) then
    raise exception 'script_006 requires script_005 to be applied first';
  end if;
end;
$$;

create table if not exists public.site_settings (
  key        text primary key check (key ~ '^[a-z0-9_]+$'),
  value      jsonb not null,
  is_public  boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table if not exists public.promotions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  message    text not null check (length(btrim(message)) between 3 and 160),
  href       text check (href is null or href ~ '^/'),
  link_label text,
  starts_at  timestamptz,
  ends_at    timestamptz,
  is_active  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

drop trigger if exists promotions_set_updated_at on public.promotions;
create trigger promotions_set_updated_at
  before update on public.promotions
  for each row execute function public.set_updated_at();

-- RLS + grants
alter table public.site_settings enable row level security;
alter table public.promotions enable row level security;

revoke all on table public.site_settings, public.promotions from public, anon, authenticated;
grant select on table public.site_settings, public.promotions to anon;
grant select, insert, update, delete on table public.site_settings, public.promotions
  to authenticated; -- RLS: admins only for writes
grant all on table public.site_settings, public.promotions to service_role;

drop policy if exists "site_settings: public read public keys" on public.site_settings;
create policy "site_settings: public read public keys"
  on public.site_settings for select
  to anon, authenticated
  using (is_public or (select public.is_admin()));

drop policy if exists "site_settings: admins write" on public.site_settings;
create policy "site_settings: admins write"
  on public.site_settings for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Pages are prerendered, so date windows are re-checked in app code too.
drop policy if exists "promotions: public read active" on public.promotions;
create policy "promotions: public read active"
  on public.promotions for select
  to anon, authenticated
  using (is_active or (select public.is_admin()));

drop policy if exists "promotions: admins write" on public.promotions;
create policy "promotions: admins write"
  on public.promotions for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Verification
select ops.assert_rls(array['site_settings', 'promotions']);
select ops.assert_grant(t, 'anon', array['SELECT']) from unnest(array['site_settings', 'promotions']) t;
select ops.assert_no_grant(t, 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'])
  from unnest(array['site_settings', 'promotions']) t;
select ops.assert_grant(t, 'authenticated', array['SELECT', 'INSERT', 'UPDATE', 'DELETE'])
  from unnest(array['site_settings', 'promotions']) t;

insert into public._schema_scripts (number, name)
values (6, 'script_006_site_settings_and_promotions')
on conflict do nothing;

commit;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('site_settings', 'promotions')
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;
