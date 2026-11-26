-- =============================================================================
-- script_008_enquiries.sql
-- Number:       008
-- Title:        Enquiries (lead log)
-- Purpose:      Cart submissions are saved here just before WhatsApp/email
--               opens. anon may INSERT only (cannot read anything back).
--               Admins read/update (status) and export to CSV.
--               Collect the minimum personal data needed (PDPA).
-- Depends on:   007
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK:
--   drop table if exists public.enquiries cascade;
--   delete from public._schema_scripts where number = 8;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 7) then
    raise exception 'script_008 requires script_007 to be applied first';
  end if;
end;
$$;

create table if not exists public.enquiries (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  channel        text not null check (channel in ('whatsapp', 'email')),
  customer_name  text not null check (length(btrim(customer_name)) between 2 and 120),
  clinic_name    text check (clinic_name is null or length(clinic_name) <= 160),
  city           text check (city is null or length(city) <= 80),
  state          text check (state is null or length(state) <= 80),
  phone          text check (phone is null or length(phone) <= 32),
  email          text check (email is null or length(email) <= 160),
  notes          text check (notes is null or length(notes) <= 2000),
  -- [{ kind, id, sku, name, variant, qty, unit_price, line_total }]
  items          jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 200),
  subtotal       numeric(12, 2) check (subtotal is null or subtotal >= 0),
  currency       text not null default 'MYR' check (currency = 'MYR'),
  -- utm_source / utm_campaign / landing page, if present
  attribution    jsonb not null default '{}'::jsonb check (jsonb_typeof(attribution) = 'object'),
  status         text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'won', 'lost', 'spam'))
);

create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

-- RLS + grants
alter table public.enquiries enable row level security;
revoke all on table public.enquiries from public, anon, authenticated;
grant insert on table public.enquiries to anon;
grant select, insert, update, delete on table public.enquiries to authenticated; -- RLS: admins only except insert
grant all on table public.enquiries to service_role;

drop policy if exists "enquiries: anyone can submit" on public.enquiries;
create policy "enquiries: anyone can submit"
  on public.enquiries for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists "enquiries: admins read" on public.enquiries;
create policy "enquiries: admins read"
  on public.enquiries for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "enquiries: admins update" on public.enquiries;
create policy "enquiries: admins update"
  on public.enquiries for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "enquiries: admins delete" on public.enquiries;
create policy "enquiries: admins delete"
  on public.enquiries for delete
  to authenticated
  using ((select public.is_admin()));

-- Verification
select ops.assert_rls(array['enquiries']);
select ops.assert_grant('enquiries', 'anon', array['INSERT']);
select ops.assert_no_grant('enquiries', 'anon', array['SELECT', 'UPDATE', 'DELETE', 'TRUNCATE']);
select ops.assert_grant('enquiries', 'authenticated', array['SELECT', 'INSERT', 'UPDATE', 'DELETE']);

insert into public._schema_scripts (number, name)
values (8, 'script_008_enquiries')
on conflict do nothing;

commit;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'enquiries'
  and grantee in ('anon', 'authenticated', 'service_role')
order by grantee, privilege_type;
