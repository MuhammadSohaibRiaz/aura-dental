import { z } from "zod";

import { MALAYSIAN_STATES } from "./customer-fields";

export { MALAYSIAN_STATES, emptyCustomer, type CustomerDraft } from "./customer-fields";

/** Malaysian numbers: 01x-xxxxxxx, +601x…, 03-xxxxxxxx. Spaces, dashes and brackets allowed. */
const phoneRe = /^(\+?6?0)\d{8,10}$/;

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  clinic: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().min(2, "Please enter your city or town").max(80),
  state: z.enum(MALAYSIAN_STATES, { message: "Please choose your state" }),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s\-()]/g, ""))
    .refine((v) => phoneRe.test(v), "Please enter a Malaysian phone number, e.g. 012-345 6789"),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default("")
    .refine((v) => v === "" || z.email().safeParse(v).success, "Please check the email address"),
  notes: z.string().trim().max(1000).optional().default(""),
});

export type Customer = z.infer<typeof customerSchema>;
