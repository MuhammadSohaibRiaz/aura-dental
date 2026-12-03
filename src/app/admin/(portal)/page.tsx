import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { listProducts, missingPrice, needsPhoto } from "@/lib/admin/data";
import { formatSen, toSen } from "@/lib/utils/money";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();
  const [products, { data: enquiries }, { count: newCount }] = await Promise.all([
    listProducts(supabase),
    supabase
      .from("enquiries")
      .select("id, created_at, customer_name, clinic_name, city, state, items, subtotal, status")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);

  const stats: { label: string; value: number; href: string; tone?: "warn" }[] = [
    { label: "Products", value: products.length, href: "/admin/products" },
    {
      label: "Published",
      value: products.filter((p) => p.is_published).length,
      href: "/admin/products?status=published",
    },
    {
      label: "Drafts",
      value: products.filter((p) => !p.is_published).length,
      href: "/admin/products?status=draft",
    },
    {
      label: "Out of stock",
      value: products.filter((p) => p.stock === "out").length,
      href: "/admin/products?status=out",
      tone: "warn",
    },
    {
      label: "Need a photo",
      value: products.filter(needsPhoto).length,
      href: "/admin/products?status=needs-photo",
      tone: "warn",
    },
    {
      label: "Missing price",
      value: products.filter(missingPrice).length,
      href: "/admin/products?status=no-price",
      tone: "warn",
    },
  ];

  return (
    <>
      <AdminHeader title="Dashboard" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <li key={s.label}>
            <Link
              href={s.href}
              className="block rounded-[var(--radius-card)] border border-steel-200 bg-white p-4 hover:border-accent-600"
            >
              <span
                className={`block text-2xl font-bold ${s.tone === "warn" && s.value > 0 ? "text-amber-700" : "text-steel-900"}`}
              >
                {s.value}
              </span>
              <span className="text-sm text-steel-600">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-5 lg:grid-cols-[2fr_1fr]">
        <Card title="Latest enquiries" description={`${newCount ?? 0} new (not yet contacted).`}>
          {enquiries?.length ? (
            <ul className="divide-y divide-steel-100">
              {enquiries.map((e) => {
                const items = Array.isArray(e.items) ? e.items.length : 0;
                const subtotal = toSen(e.subtotal);
                return (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                  >
                    <span>
                      <span className="font-semibold">{e.customer_name}</span>
                      {e.clinic_name ? (
                        <span className="text-steel-600"> · {e.clinic_name}</span>
                      ) : null}
                      <span className="block text-xs text-steel-500">
                        {new Date(e.created_at).toLocaleString("en-MY", {
                          timeZone: "Asia/Kuala_Lumpur",
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {" · "}
                        {[e.city, e.state].filter(Boolean).join(", ")} · {items} line
                        {items === 1 ? "" : "s"}
                        {subtotal ? ` · ${formatSen(subtotal)}` : ""}
                      </span>
                    </span>
                    <Badge tone={e.status === "new" ? "accent" : "neutral"}>{e.status}</Badge>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-steel-600">No enquiries yet.</p>
          )}
          <Link
            href="/admin/enquiries"
            className="mt-3 inline-block text-sm font-semibold text-accent-700 hover:underline"
          >
            All enquiries →
          </Link>
        </Card>

        <Card title="Quick links">
          <ul className="space-y-2 text-sm">
            <li>
              <Link className="text-accent-700 hover:underline" href="/admin/products/new">
                Add a product
              </Link>
            </li>
            <li>
              <Link className="text-accent-700 hover:underline" href="/admin/quick-edit">
                Update prices &amp; stock
              </Link>
            </li>
            <li>
              <Link
                className="text-accent-700 hover:underline"
                href="/admin/products?status=needs-photo"
              >
                Products that need a photo
              </Link>
            </li>
            <li>
              <Link className="text-accent-700 hover:underline" href="/admin/promotions">
                Change the promo bar
              </Link>
            </li>
            <li>
              <Link className="text-accent-700 hover:underline" href="/admin/enquiries/export">
                Download enquiries (CSV)
              </Link>
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}
