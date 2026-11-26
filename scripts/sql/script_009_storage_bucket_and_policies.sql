-- =============================================================================
-- script_009_storage_bucket_and_policies.sql
-- Number:       009
-- Title:        Storage bucket `product-images` + admin-only upload policies
-- Purpose:      Public bucket (files served by public URL, cached by next/image).
--               Paths: products/<product-slug>/<file>.webp and
--                      kits/<kit-slug>/<file>.webp
--               Only allow-listed admins may upload, replace or delete.
--               No public SELECT policy, so the bucket cannot be listed via
--               the API; public URLs still work because the bucket is public.
-- Depends on:   008
-- Re-runnable:  yes (idempotent)
--
-- ROLLBACK (empty the bucket in the dashboard first):
--   drop policy if exists "product-images: admins read"   on storage.objects;
--   drop policy if exists "product-images: admins insert" on storage.objects;
--   drop policy if exists "product-images: admins update" on storage.objects;
--   drop policy if exists "product-images: admins delete" on storage.objects;
--   delete from storage.buckets where id = 'product-images';
--   delete from public._schema_scripts where number = 9;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 8) then
    raise exception 'script_009 requires script_008 to be applied first';
  end if;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB; uploads are converted to WebP <= 1600 px before upload
  array['image/webp', 'image/jpeg', 'image/png', 'image/avif']
)
on conflict (id) do nothing;

-- Admins can list/read objects (needed by the admin image manager).
drop policy if exists "product-images: admins read" on storage.objects;
create policy "product-images: admins read"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "product-images: admins insert" on storage.objects;
create policy "product-images: admins insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (select public.is_admin())
    and (storage.foldername(name))[1] in ('products', 'kits')
  );

drop policy if exists "product-images: admins update" on storage.objects;
create policy "product-images: admins update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (
    bucket_id = 'product-images'
    and (select public.is_admin())
    and (storage.foldername(name))[1] in ('products', 'kits')
  );

drop policy if exists "product-images: admins delete" on storage.objects;
create policy "product-images: admins delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

-- Verification
do $$
declare
  n int;
begin
  if not exists (select 1 from storage.buckets where id = 'product-images' and public) then
    raise exception 'Bucket product-images is missing or not public';
  end if;
  select count(*) into n from pg_policies
  where schemaname = 'storage' and tablename = 'objects' and policyname like 'product-images: admins %';
  if n <> 4 then
    raise exception 'Expected 4 product-images policies on storage.objects, found %', n;
  end if;
end;
$$;

insert into public._schema_scripts (number, name)
values (9, 'script_009_storage_bucket_and_policies')
on conflict do nothing;

commit;

select policyname, cmd, roles
from pg_policies
where schemaname = 'storage' and tablename = 'objects' and policyname like 'product-images:%'
order by policyname;
