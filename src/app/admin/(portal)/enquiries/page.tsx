import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryRowActions } from "@/components/admin/enquiry-row-actions";
import { AdminHeader, btnSecondary } from "@/components/admin/ui";
import { whatsappUrl } from "@/config/site";
import { requireAdmin } from "@/lib/admin/auth";
import { formatSen, toSen } from "@/lib/utils/money";

export const metadata: Metadata = { title: "Enquiries" };

const PAGE = 50;

type Item = { name?: string; sku?: string; variant?: string | null; qty?: number };

export default async function EnquiriesPage(props: PageProps<"/admin/enquiries">) {
  const sp = await props.searchParams;
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : 1) || 1);
  const status = typeof sp.status === "string" ? sp.status : "";

  const { supabase } = await requireAdmin();
  let query = supabase
    .from("enquiries")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (status) query = query.eq("status", status as "new");
  const { data: rows, count, error } = await query;
  if (error) throw new Error(error.message);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));

  return (
    <>
      <AdminHeader
        title="Enquiries"
        description="Every cart sent to WhatsApp or email is logged here before it opens. Use the status to track follow-up."
        actions={
          <a href="/admin/enquiries/export" className={btnSecondary}>
            Download CSV
          </a>
        }
      />
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2 text-sm">
        {["", "new", "contacted", "quoted", "won", "lost", "spam"].map((s) => (
          <Link
            key={s || "all"}
            href={s ? `/admin/enquiries?status=${s}` : "/admin/enquiries"}
            aria-current={s === status ? "page" : undefined}
            className="rounded-full border border-steel-300 bg-white px-3 py-1 aria-[current=page]:border-accent-700 aria-[current=page]:bg-accent-50 aria-[current=page]:font-semibold"
          >
            {s || "All"}
          </Link>
        ))}
      </nav>

      <ul className="space-y-3">
        {(rows ?? []).map((e) => {
          const items = (Array.isArray(e.items) ? e.items : []) as Item[];
          const subtotal = toSen(e.subtotal);
          const phone = (e.phone ?? "").replace(/\D/g, "").replace(/^0/, "60");
          return (
            <li
              key={e.id}
              className="rounded-[var(--radius-card)] border border-steel-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {e.customer_name}
                    {e.clinic_name ? (
                      <span className="font-normal text-steel-600"> · {e.clinic_name}</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-steel-500">
                    Ref {e.id.slice(0, 8).toUpperCase()} ·{" "}
                    {new Date(e.created_at).toLocaleString("en-MY", {
                      timeZone: "Asia/Kuala_Lumpur",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    · via {e.channel} · {[e.city, e.state].filter(Boolean).join(", ")}
                  </p>
                </div>
                <EnquiryRowActions id={e.id} status={e.status} />
              </div>
              <ul className="mt-2 text-sm text-steel-700">
                {items.map((i, n) => (
                  <li key={n}>
                    {i.qty} × {i.name}
                    {i.variant ? `, ${i.variant}` : ""}{" "}
                    <span className="text-steel-500">({i.sku})</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-semibold">
                  {subtotal ? formatSen(subtotal) : "Prices on request"}
                </span>
                {phone ? (
                  <a
                    href={whatsappUrl(
                      `Hi ${e.customer_name}, thank you for your order enquiry (Ref ${e.id.slice(0, 8).toUpperCase()}).`,
                      phone,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-whatsapp hover:underline"
                  >
                    WhatsApp {e.phone}
                  </a>
                ) : null}
                {e.email ? (
                  <a href={`mailto:${e.email}`} className="text-accent-700 hover:underline">
                    {e.email}
                  </a>
                ) : null}
                {Object.keys((e.attribution as Record<string, string>) ?? {}).length ? (
                  <span className="text-xs text-steel-500">
                    Source:{" "}
                    {Object.entries(e.attribution as Record<string, string>)
                      .filter(([k]) => k !== "landing")
                      .map(([k, v]) => `${k}=${v}`)
                      .join(" · ") || (e.attribution as Record<string, string>).landing}
                  </span>
                ) : null}
              </div>
              {e.notes ? (
                <p className="mt-2 rounded bg-steel-50 p-2 text-sm text-steel-700">{e.notes}</p>
              ) : null}
            </li>
          );
        })}
        {!rows?.length ? (
          <li className="rounded-[var(--radius-card)] border border-dashed border-steel-300 p-8 text-center text-steel-600">
            No enquiries{status ? ` with status “${status}”` : ""}.
          </li>
        ) : null}
      </ul>

      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-center gap-3 text-sm">
          {page > 1 ? (
            <Link
              className={btnSecondary}
              href={`/admin/enquiries?${new URLSearchParams({ ...(status ? { status } : {}), page: String(page - 1) })}`}
            >
              Previous
            </Link>
          ) : null}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link
              className={btnSecondary}
              href={`/admin/enquiries?${new URLSearchParams({ ...(status ? { status } : {}), page: String(page + 1) })}`}
            >
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
