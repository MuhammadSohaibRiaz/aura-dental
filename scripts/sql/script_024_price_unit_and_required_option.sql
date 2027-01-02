-- =============================================================================
-- script_024_price_unit_and_required_option.sql
-- Number:       024
-- Title:        What a price is for, and options that must be chosen
-- Purpose:      products.price_unit is the text after the price: 'each' shows
--               "RM 12.00 each", 'set' shows "RM 580.00 per set", empty shows
--               only the price.
--               products.option_required = true means no option is chosen for
--               the customer; they must pick one before adding to the cart.
-- Depends on:   023
-- Re-runnable:  yes. Existing products do not change (no unit, not required).
--
-- ROLLBACK:
--   alter table public.products drop column price_unit, drop column option_required;
--   delete from public._schema_scripts where number = 24;
-- =============================================================================

begin;

do $$
begin
  if not exists (select 1 from public._schema_scripts where number = 23) then
    raise exception 'script_024 requires script_023 to be applied first';
  end if;
end;
$$;

alter table public.products
  add column if not exists price_unit text,
  add column if not exists option_required boolean not null default false;

alter table public.products drop constraint if exists products_price_unit_check;
alter table public.products add constraint products_price_unit_check
  check (price_unit is null or price_unit in ('each', 'set'));

-- Verification
select ops.assert_rls(array['products']);
select ops.assert_no_grant('products', 'anon', array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']);

insert into public._schema_scripts (number, name)
values (24, 'script_024_price_unit_and_required_option')
on conflict do nothing;

commit;

-- Expect 2 rows: option_required (boolean) and price_unit (text).
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'products'
  and column_name in ('price_unit', 'option_required')
order by column_name;
