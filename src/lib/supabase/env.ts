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
