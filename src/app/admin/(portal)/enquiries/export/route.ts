import { NextResponse } from "next/server";
import { fetchAllRows } from "@/lib/admin/data";
import { getServerClient } from "@/lib/supabase/server";

/**
 * GET /admin/enquiries/export — all enquiries as CSV (UTF-8 with BOM so Excel
 * opens it correctly). Admin only: verified here, not just in the Proxy.
 */
export async function GET(request: Request) {
  const supabase = await getServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: isAdmin } = user ? await supabase.rpc("is_admin") : { data: false };
  if (!user || !isAdmin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const rows = await fetchAllRows((from, to) =>
    supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, to),
  );

  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    // Neutralise spreadsheet formulas (CSV injection) and quote when needed.
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const header = [
    "ref",
    "created_at_myt",
    "status",
    "channel",
    "name",
    "clinic",
    "city",
    "state",
    "phone",
    "email",
    "items",
    "subtotal_myr",
    "notes",
    "utm_source",
    "utm_campaign",
    "landing",
  ];
  const lines = rows.map((e) => {
    const items = (Array.isArray(e.items) ? e.items : []) as {
      qty?: number;
      name?: string;
      variant?: string | null;
      sku?: string;
    }[];
    const attr = (e.attribution ?? {}) as Record<string, string>;
    return [
      e.id.slice(0, 8).toUpperCase(),
      new Date(e.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kuala_Lumpur" }),
      e.status,
      e.channel,
      e.customer_name,
      e.clinic_name,
      e.city,
      e.state,
      e.phone,
      e.email,
      items
        .map((i) => `${i.qty} x ${i.name}${i.variant ? `, ${i.variant}` : ""} (${i.sku})`)
        .join("; "),
      e.subtotal,
      e.notes,
      attr.utm_source,
      attr.utm_campaign,
      attr.landing,
    ]
      .map(esc)
      .join(",");
  });

  const csv = "﻿" + [header.join(","), ...lines].join("\r\n") + "\r\n";
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="enquiries-${stamp}.csv"`,
      "cache-control": "private, no-store",
    },
  });
}
