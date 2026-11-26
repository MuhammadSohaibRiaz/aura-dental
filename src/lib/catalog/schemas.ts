import { z } from "zod";

/**
 * Zod schemas for admin forms and the catalogue import (Phase 4b).
 * Prices are entered in ringgit (e.g. 49.5) and stored as numeric(10,2).
 */

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const ringgit = z.coerce.number().nonnegative().max(99_999_999).multipleOf(0.01);
const optionalText = z.string().trim().max(5000).optional().nullable();
const stringList = z.array(z.string().trim().min(1).max(200)).max(50).default([]);

export const stockStatusSchema = z.enum(["in_stock", "low", "preorder", "out"]);

export const faqSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(2000),
});

export const productInputSchema = z
  .object({
    slug: slugSchema,
    sku: z.string().trim().min(1).max(64),
    name: z.string().trim().min(2).max(160),
    shortName: z.string().trim().max(80).optional().nullable(),
    pattern: z.string().trim().max(80).optional().nullable(),
    categoryId: z.uuid(),
    subcategoryId: z.uuid().optional().nullable(),
    price: ringgit.optional().nullable(),
    compareAtPrice: ringgit.optional().nullable(),
    stock: stockStatusSchema.default("in_stock"),
    material: z.string().trim().max(120).optional().nullable(),
    finish: z.string().trim().max(120).optional().nullable(),
    size: z.string().trim().max(120).optional().nullable(),
    shortDescription: z.string().trim().max(300).optional().nullable(),
    description: optionalText,
    uses: stringList,
    features: stringList,
    careInstructions: optionalText,
    faqs: z.array(faqSchema).max(10).default([]),
    relatedSlugs: z.array(slugSchema).max(12).default([]),
    synonyms: stringList,
    metaTitle: z.string().trim().max(70).optional().nullable(),
    metaDescription: z.string().trim().max(170).optional().nullable(),
    isFeatured: z.boolean().default(false),
    isDeal: z.boolean().default(false),
    isPublished: z.boolean().default(false),
  })
  .refine((p) => p.compareAtPrice == null || p.price == null || p.compareAtPrice > p.price, {
    path: ["compareAtPrice"],
    message: "Compare-at price must be higher than the price",
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(80),
  parentId: z.uuid().optional().nullable(),
  intro: optionalText,
  buyingGuide: optionalText,
  faqs: z.array(faqSchema).max(10).default([]),
  metaTitle: z.string().trim().max(70).optional().nullable(),
  metaDescription: z.string().trim().max(170).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

/** Body accepted by POST /api/revalidate. */
export const revalidateBodySchema = z.object({
  tags: z
    .array(z.enum(["catalog", "settings", "redirects"]))
    .min(1)
    .optional(),
});
