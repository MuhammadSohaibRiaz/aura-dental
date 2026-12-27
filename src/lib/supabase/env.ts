/** Supabase connection settings (public values only; safe in any bundle). */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False in CI / fresh clones without .env.local: the catalogue then renders empty. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const PRODUCT_IMAGES_BUCKET = "product-images";

/** Public URL of an object in the product-images bucket. */
export function storagePublicUrl(path: string): string {
  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

/** Pictures shipped with the site: public/popular-products/<file>. */
const SITE_IMAGE_PREFIX = "popular-products/";

/**
 * URL for a product_images.storage_path: a file in /public (site-relative) or a
 * Storage upload (absolute). Site files carry a version that changes whenever a
 * picture is replaced, so nobody keeps seeing the old one (next.config.ts).
 */
export function imageSrc(path: string): string {
  if (!path.startsWith(SITE_IMAGE_PREFIX)) return storagePublicUrl(path);
  const version = process.env.NEXT_PUBLIC_SITE_IMAGES_VERSION;
  return `/${path}${version ? `?v=${version}` : ""}`;
}
