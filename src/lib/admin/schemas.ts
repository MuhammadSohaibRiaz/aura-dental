import { z } from "zod";

/** "" | null → null; "49.5" → 49.5 (2 dp). Ringgit as entered in the admin. */
export const money = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(String(v).replace(/,/g, ""))),
  z
    .number()
    .nonnegative("Must be 0 or more")
    .max(9_999_999)
    .multipleOf(0.01, "Max 2 decimals")
    .nullable(),
);

const text = (max: number) =>
  z.preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().max(max));
const optText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v),
    z.string().max(max).nullable(),
  );
const list = z.array(z.string().trim().min(1).max(300)).max(40);

export const slug = z
  .string()
  .trim()
  .min(2, "Slug is too short")
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

export const stock = z.enum(["in_stock", "low", "preorder", "out"]);

export const faq = z.object({
  question: text(300).pipe(z.string().min(5, "Question is too short")),
  answer: text(2000).pipe(z.string().min(5, "Answer is too short")),
});

const priceOrder = <T extends { price: number | null; compareAtPrice: number | null }>(v: T) =>
  v.compareAtPrice === null || v.price === null || v.compareAtPrice > v.price;

export const variantSchema = z
  .object({
    id: z.uuid().optional(),
    label: text(80).pipe(z.string().min(1, "Option label is required")),
    sku: text(64).pipe(z.string().min(1, "Option SKU is required")),
    price: money,
    compareAtPrice: money,
    stock,
  })
  .refine(priceOrder, { path: ["compareAtPrice"], message: "Compare-at must be above the price" });

export const tierSchema = z.object({
  minQty: z.coerce.number().int().min(2, "Tiers start at 2"),
  price: money.pipe(z.number({ message: "Tier price is required" })),
  variantId: z.uuid().nullable(),
});

export const productSchema = z
  .object({
    id: z.uuid().optional(),
    name: text(160).pipe(z.string().min(2, "Name is required")),
    shortName: optText(80),
    slug,
    sku: text(64).pipe(z.string().min(1, "SKU is required")),
    pattern: optText(80),
    categoryId: z.uuid("Choose a category"),
    subcategoryId: z.uuid().nullable(),
    price: money,
    compareAtPrice: money,
    stock,
    material: optText(120),
    finish: optText(120),
    size: optText(120),
    shortDescription: optText(300),
    description: optText(5000),
    uses: list,
    features: list,
    careInstructions: optText(2000),
    faqs: z.array(faq).max(10),
    relatedSlugs: z.array(slug).max(12),
    synonyms: list,
    metaTitle: optText(70),
    metaDescription: optText(170),
    isFeatured: z.boolean(),
    isDeal: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: z.coerce.number().int().min(-9999).max(99999),
    variants: z.array(variantSchema).max(50),
    tiers: z.array(tierSchema).max(20),
  })
  .refine(priceOrder, { path: ["compareAtPrice"], message: "Compare-at must be above the price" })
  .refine((p) => new Set(p.variants.map((v) => v.sku)).size === p.variants.length, {
    path: ["variants"],
    message: "Each option needs its own SKU",
  });

export type ProductPayload = z.input<typeof productSchema>;
export type ProductData = z.output<typeof productSchema>;

/** First Zod issue as a readable sentence: "Variants › 2 › SKU: Option SKU is required". */
export function zodMessage(error: z.ZodError): string {
  const i = error.issues[0];
  if (!i) return "Invalid data";
  const where = i.path
    .map((p) =>
      typeof p === "number"
        ? String(p + 1)
        : String(p)
            .replace(/([A-Z])/g, " $1")
            .toLowerCase(),
    )
    .join(" › ");
  return where ? `${where}: ${i.message}` : i.message;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}
