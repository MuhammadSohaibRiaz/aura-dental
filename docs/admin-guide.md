# Admin portal guide

Sign in at **/admin** with the email and password of a Supabase Auth user whose email is in `admin_users` (script 012). Works on a phone.

| Screen                                  | What it does                                                                                                                                                                                                                                                                |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard**                           | Counts: products, published, drafts, out of stock, need a photo, missing price. Latest enquiries.                                                                                                                                                                           |
| **Products**                            | Search by name, SKU or figure number. Filter by category or status. Publish or unpublish from the list. **New product**, edit, **Duplicate**, **Delete**.                                                                                                                   |
| **Product editor**                      | Basics (name, slug, SKU, pattern, category, published, featured, deal), price, compare-at and stock, options (variants), bulk tiers, description (word counter), uses, features, care, synonyms, related products, FAQs, and SEO (character counters and a Google preview). |
| **Photos** (on the product or kit page) | Add photos from a phone or computer. They are converted to WebP (max 1600 px, camera data removed) and uploaded. Set alt text, reorder by dragging or with the arrows (first photo = main image), or delete.                                                                |
| **Prices & stock**                      | One table for price, compare-at, stock and live status across all products. Only changed rows are saved.                                                                                                                                                                    |
| **Categories**                          | Name, URL, parent (subcategory), intro, buying guide, FAQs and SEO for each category.                                                                                                                                                                                       |
| **Kits**                                | Products with quantities (and options), bundle price, photos.                                                                                                                                                                                                               |
| **Enquiries**                           | Every cart sent to WhatsApp or email: items, details, ad source, and a WhatsApp reply link. Set the status (new → contacted → quoted → won/lost/spam). **Download CSV**.                                                                                                    |
| **Promotions**                          | Messages for the promo bar, with optional start and end dates (Malaysia time). The newest active one wins.                                                                                                                                                                  |
| **Redirects**                           | 301s from old addresses. Added automatically on renames and deletes; manual ones are possible.                                                                                                                                                                              |
| **Settings**                            | WhatsApp number override (no code change needed), default promo bar on or off, and a read-only view of the details in `src/config/site.ts`.                                                                                                                                 |

## How changes reach the website

- Every save refreshes the public site immediately, on the next page view.
- **Unpublished** products and kits are invisible on the site but stay in the admin.
- **Changing a product's or category's URL slug** adds a permanent redirect from the old address, so ads, links and Google results keep working. **Deleting a product** redirects its address to its category.
- Prices are in RM; an empty price shows "Request quote". A compare-at price must be higher than the price and shows a strikethrough with % off.

## Good practice

- Describe the instrument, not treatment outcomes. Don't add certifications, steel grades or claims you can't document.
- Photos: the product on a pure white background, at least 1600 px, the same angle within a category.
- Aim for a 120–300 word description and a meta description of 140–160 characters.

## Security

- Only emails listed in `admin_users` can sign in. To add one, create the user in Supabase → Authentication → Users, then add the email with a new SQL script (ask your developer).
- Every page and every save re-checks the login and the allowlist on the server. The database's row-level security enforces the same rule again.
- Forgotten password: reset it in Supabase → Authentication → Users.
