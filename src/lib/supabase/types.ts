/**
 * Database types for Supabase — HAND-WRITTEN.
 *
 * Mirrors scripts/sql/script_001 … script_012. Keep in sync with every new
 * script. Once SUPABASE_ACCESS_TOKEN is available you can replace this file with:
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
 * (same shape, so nothing else needs to change).
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type StockStatus = "in_stock" | "low" | "preorder" | "out";

type Rel<FK extends string, Col extends string, Ref extends string> = {
  foreignKeyName: FK;
  columns: [Col];
  isOneToOne: false;
  referencedRelation: Ref;
  referencedColumns: ["id"];
};

/** Insert = Row with defaulted/nullable columns optional. */
type InsertOf<Row, Required extends keyof Row> = Pick<Row, Required> & Partial<Omit<Row, Required>>;

type Table<Row, Required extends keyof Row, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: InsertOf<Row, Required>;
  Update: Partial<Row>;
  Relationships: Relationships;
};

export type CategoryRow = {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
  short_name: string | null;
  intro: string | null;
  buying_guide: string | null;
  faqs: Json;
  meta_title: string | null;
  meta_description: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductRow = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  short_name: string | null;
  pattern: string | null;
  category_id: string;
  subcategory_id: string | null;
  brand_mark: string;
  /** numeric(10,2) — PostgREST returns numbers. */
  price: number | null;
  compare_at_price: number | null;
  currency: string;
  stock: StockStatus;
  material: string | null;
  finish: string | null;
  size: string | null;
  short_description: string | null;
  description: string | null;
  uses: string[];
  features: string[];
  care_instructions: string | null;
  faqs: Json;
  related_slugs: string[];
  synonyms: string[];
  meta_title: string | null;
  meta_description: string | null;
  is_featured: boolean;
  is_deal: boolean;
  is_published: boolean;
  sort_order: number;
  source_ref: string | null;
  /** Script 018. */
  option_names: string[];
  /** Script 024: text after the price ("each", "per set"); null = none. */
  price_unit: "each" | "set" | null;
  /** Script 024: no option is preselected; the customer has to choose one. */
  option_required: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductVariantRow = {
  id: string;
  product_id: string;
  label: string;
  sku: string;
  price: number | null;
  compare_at_price: number | null;
  stock: StockStatus;
  sort_order: number;
  /** Script 018: storage_path of one of the product's images. */
  image_path: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductImageRow = {
  id: string;
  product_id: string;
  storage_path: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
};

export type BulkPriceTierRow = {
  id: string;
  product_id: string;
  variant_id: string | null;
  min_qty: number;
  price: number;
  created_at: string;
};

export type KitRow = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  short_description: string | null;
  description: string | null;
  price: number | null;
  compare_at_price: number | null;
  currency: string;
  stock: StockStatus;
  category_id: string | null;
  faqs: Json;
  meta_title: string | null;
  meta_description: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type KitItemRow = {
  id: string;
  kit_id: string;
  product_id: string;
  variant_id: string | null;
  qty: number;
  sort_order: number;
};

export type KitImageRow = {
  id: string;
  kit_id: string;
  storage_path: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
};

export type SiteSettingRow = {
  key: string;
  value: Json;
  is_public: boolean;
  updated_at: string;
};

export type PromotionRow = {
  id: string;
  name: string;
  message: string;
  href: string | null;
  link_label: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type RedirectRow = {
  id: string;
  from_path: string;
  to_path: string;
  status_code: 301 | 307 | 308;
  created_at: string;
};

export type EnquiryRow = {
  id: string;
  created_at: string;
  channel: "whatsapp" | "email";
  customer_name: string;
  clinic_name: string | null;
  city: string | null;
  state: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
  items: Json;
  subtotal: number | null;
  currency: string;
  attribution: Json;
  status: "new" | "contacted" | "quoted" | "won" | "lost" | "spam";
};

export type Database = {
  public: {
    Tables: {
      categories: Table<
        CategoryRow,
        "slug" | "name",
        [Rel<"categories_parent_id_fkey", "parent_id", "categories">]
      >;
      products: Table<
        ProductRow,
        "slug" | "sku" | "name" | "category_id",
        [
          Rel<"products_category_id_fkey", "category_id", "categories">,
          Rel<"products_subcategory_id_fkey", "subcategory_id", "categories">,
        ]
      >;
      product_variants: Table<
        ProductVariantRow,
        "product_id" | "label" | "sku",
        [Rel<"product_variants_product_id_fkey", "product_id", "products">]
      >;
      product_images: Table<
        ProductImageRow,
        "product_id" | "storage_path" | "alt",
        [Rel<"product_images_product_id_fkey", "product_id", "products">]
      >;
      bulk_price_tiers: Table<
        BulkPriceTierRow,
        "product_id" | "min_qty" | "price",
        [
          Rel<"bulk_price_tiers_product_id_fkey", "product_id", "products">,
          Rel<"bulk_price_tiers_variant_id_fkey", "variant_id", "product_variants">,
        ]
      >;
      kits: Table<
        KitRow,
        "slug" | "sku" | "name",
        [Rel<"kits_category_id_fkey", "category_id", "categories">]
      >;
      kit_items: Table<
        KitItemRow,
        "kit_id" | "product_id",
        [
          Rel<"kit_items_kit_id_fkey", "kit_id", "kits">,
          Rel<"kit_items_product_id_fkey", "product_id", "products">,
          Rel<"kit_items_variant_id_fkey", "variant_id", "product_variants">,
        ]
      >;
      kit_images: Table<
        KitImageRow,
        "kit_id" | "storage_path" | "alt",
        [Rel<"kit_images_kit_id_fkey", "kit_id", "kits">]
      >;
      site_settings: Table<SiteSettingRow, "key" | "value">;
      promotions: Table<PromotionRow, "name" | "message">;
      redirects: Table<RedirectRow, "from_path" | "to_path">;
      enquiries: Table<EnquiryRow, "channel" | "customer_name" | "items">;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: { stock_status: StockStatus };
    CompositeTypes: { [_ in never]: never };
  };
};
