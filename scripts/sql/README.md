# Database scripts (Supabase)

Every database change is a numbered SQL script in this folder, run **by hand, in order**, in the Supabase SQL Editor. Never edit a script after it has been applied; write a new, higher-numbered one instead.

## How to run a script

1. Open Supabase → your project → **SQL Editor** → **New query**.
2. Open the next `pending` file below, copy its **whole** contents, paste, and click **Run**.
3. The script stops with a clear error and changes nothing if:
   - the previous script hasn't been applied,
   - a grant or RLS check fails,
   - a placeholder hasn't been filled in.
4. The result panel shows the grants or rows the script created. Check them against the "Verify" column.
5. Confirm it was recorded:

   ```sql
   select * from _schema_scripts order by number;
   ```

6. Change the script's status below from `pending` to `applied`, and tell Claude.

## Project settings these scripts assume

- **Data API:** on.
- **Grant API access to new tables automatically:** off. So every script grants exactly what is needed, explicitly.
- **Enable RLS on new tables automatically:** on. Every script still runs `enable row level security` and creates its own policies.
- `anon` never gets anything on `_schema_scripts` or `admin_users`.
- Each script checks its grants via `information_schema.role_table_grants` before recording itself.
- Every table has a `uuid` primary key, so there are no sequences to grant.

## Scripts

| #   | File                                                  | Purpose                                                                                                                                                                                                                     | Verify (result panel)                                                    | Status              |
| --- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------- |
| 001 | `script_001_extensions_and_helpers.sql`               | `_schema_scripts` tracking table, private `ops` helper schema, `set_updated_at()` trigger                                                                                                                                   | No rows (no API grants on the tracking table)                            | applied             |
| 002 | `script_002_admin_users.sql`                          | `admin_users` email allowlist + `is_admin()`                                                                                                                                                                                | No rows (no API grants on `admin_users`)                                 | applied             |
| 003 | `script_003_categories.sql`                           | `categories` (with subcategories) + RLS                                                                                                                                                                                     | anon: SELECT · authenticated: SELECT/INSERT/UPDATE/DELETE · service_role | applied             |
| 004 | `script_004_products.sql`                             | `products`, `product_variants`, `product_images`, `bulk_price_tiers` + RLS                                                                                                                                                  | Same pattern for all 4 tables                                            | applied             |
| 005 | `script_005_kits.sql`                                 | `kits`, `kit_items`, `kit_images` + RLS                                                                                                                                                                                     | Same pattern for all 3 tables                                            | applied             |
| 006 | `script_006_site_settings_and_promotions.sql`         | `site_settings`, `promotions` + RLS                                                                                                                                                                                         | Same pattern for both tables                                             | applied             |
| 007 | `script_007_redirects.sql`                            | `redirects` (slug renames → 301, chain collapsing) + RLS                                                                                                                                                                    | Same pattern                                                             | applied             |
| 008 | `script_008_enquiries.sql`                            | `enquiries` lead log: anon INSERT only, admins read                                                                                                                                                                         | anon: **INSERT only** · authenticated: all four · service_role           | applied             |
| 009 | `script_009_storage_bucket_and_policies.sql`          | Public `product-images` bucket + admin-only upload/update/delete policies                                                                                                                                                   | 4 policies named `product-images: admins …`                              | applied             |
| 010 | `script_010_seed_categories.sql`                      | Seed 25 categories (aligned with the PDF catalogue)                                                                                                                                                                         | 25 categories listed                                                     | applied             |
| 011 | `script_011_seed_products_and_kits.sql`               | Seed 24 products (6 categories × 4), 6 variants, 2 kits; prices empty ("Request quote")                                                                                                                                     | 6 categories × 4 products                                                | applied             |
| 012 | `script_012_seed_admin_users.sql`                     | First admin email(s). **Edit the placeholder email before running.**                                                                                                                                                        | Your admin email listed                                                  | applied             |
| 013 | `script_013_seed_admin_users_2.sql`                   | Additional admin email(s). **Edit the placeholder email before running.**                                                                                                                                                   | Your admin emails listed                                                 | applied             |
| 014 | `script_014_content_category_copy.sql`                | Category intros (150–250 words), short buying guides and 3–6 FAQs for all 25 categories. Fills **empty fields only**; admin edits are kept. Generated by `npm run content:category-sql` from `content/category-copy/*.json` | Every category shows `intro_words` ≥ 150 and `faqs` ≥ 3                  | applied             |
| 015 | `script_015_site_images_and_temporary_redirects.sql`  | Lets product images point at files shipped with the site (`popular-products/<file>`) and allows temporary (307) redirects                                                                                                   | See the script header                                                    | applied             |
| 016 | `script_016_seed_popular_products.sql`                | Category "Sets & Kits" and the 9 popular products with prices, pictures and 3 examination set sizes                                                                                                                         | 9 products with prices                                                   | applied             |
| 017 | `script_017_retire_old_catalogue.sql`                 | Hides the 24 old products and 2 kits, deletes only the `coupland` test product, adds temporary redirects, rewrites the copy of 7 categories. Refuses a second run                                                           | 9 published products, 0 published kits                                   | applied             |
| 018 | `script_018_product_options.sql`                      | Named options (`products.option_names`, e.g. Size + Head) and a picture per option (`product_variants.image_path`)                                                                                                          | 2 rows: `option_names`, `image_path`                                     | applied 29 Dec 2026 |
| 019 | `script_019_seed_eight_products.sql`                  | 8 new products with prices, options and pictures. Refuses a second run and stops if any other product would change                                                                                                          | 17 published products                                                    | applied 29 Dec 2026 |
| 020 | `script_020_content_reopened_categories.sql`          | New texts for Implantology Instruments and Elevators & Luxators                                                                                                                                                             | 2 rows with 2 and 1 products                                             | applied 29 Dec 2026 |
| 021 | `script_021_content_step_plier_and_forceps_photo.sql` | Step Plier becomes "Step Plier TC"; box photo added second on the adult forceps set                                                                                                                                         | 2 rows: forceps set with 2 photos, Step Plier TC with 1                  | applied 29 Dec 2026 |
| 022 | `script_022_seed_three_root_elevators.sql`            | Coupland, Cryer and Warwick James root elevators, RM 45 each                                                                                                                                                                | 4 rows: the products in Elevators & Luxators                             | applied 29 Dec 2026 |
| 023 | `script_023_content_rename_coupland_to_luxator.sql`   | Coupland Root Elevator becomes Luxator, with a permanent redirect from the old address                                                                                                                                      | 1 row: Luxator, 45.00, in_stock, redirect 301                            | applied 30 Dec 2026 |
| 024 | `script_024_price_unit_and_required_option.sql`       | `products.price_unit` ("each" / "per set" after the price) and `products.option_required` (customer must choose an option)                                                                                                  | 2 rows: `option_required`, `price_unit`                                  | applied 3 Jan 2027  |
| 025 | `script_025_seed_twenty_products.sql`                 | 20 new products with prices, options and pictures. Refuses a second run and stops if any other product would change                                                                                                         | 20 rows, `total_on_site` = 40                                            | applied 3 Jan 2027  |
| 026 | `script_026_content_nine_reopened_categories.sql`     | New texts for 9 categories that have products again; 3 shorter names                                                                                                                                                        | 9 rows, each `true` with 1 product                                       | applied 3 Jan 2027  |

## Other files

- `_full_schema_snapshot.sql` is a readable snapshot of the whole schema, for reference only. **Do not run it.** It is regenerated whenever a script is added.

## Notes

- **Seeds only insert.** They use `on conflict do nothing`, so re-running them never overwrites rows you have edited.
- **Rollback:** each script's header has a `-- ROLLBACK:` section.
- **Testing:** all scripts are tested locally before delivery (in PGlite, with stand-ins for Supabase's `auth` and `storage` schemas). The tests cover:
  - running everything twice
  - the out-of-order guard
  - RLS as anon, as a non-admin and as an admin
  - storage folder rules
  - redirect chain collapsing
