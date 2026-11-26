import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { revalidateBodySchema } from "@/lib/catalog/schemas";
import { ALL_CACHE_TAGS } from "@/lib/catalog/tags";

/**
 * POST /api/revalidate
 * Header: Authorization: Bearer <REVALIDATE_SECRET>
 * Body (optional): { "tags": ["catalog" | "settings" | "redirects"] } — default: all.
 *
 * Called after every admin save. Marks cached data stale; pages refresh on
 * their next visit while the previous version keeps serving.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");

  if (!secret || !safeEqual(given, secret)) {
    return Response.json({ ok: false, error: "Unauthorised" }, { status: 401 });
  }

  let body: unknown = {};
  try {
    const text = await request.text();
    body = text ? JSON.parse(text) : {};
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = revalidateBodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }

  const tags = parsed.data.tags ?? ALL_CACHE_TAGS;
  for (const tag of tags) revalidateTag(tag, "max");

  return Response.json({ ok: true, revalidated: tags });
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
