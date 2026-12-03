/** Small shared building blocks for the admin portal (server- and client-safe). */
import Link from "next/link";

export const inputCls =
  "mt-1 h-10 w-full rounded-lg border border-steel-300 bg-white px-3 text-sm focus:border-accent-600 focus:outline-none aria-[invalid=true]:border-deal";
export const textareaCls =
  "mt-1 w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-sm focus:border-accent-600 focus:outline-none";
export const btnPrimary =
  "inline-flex h-10 items-center justify-center rounded-full bg-accent-700 px-5 text-sm font-semibold text-white hover:bg-accent-800 disabled:opacity-60";
export const btnSecondary =
  "inline-flex h-10 items-center justify-center rounded-full border border-steel-300 bg-white px-5 text-sm font-semibold text-steel-800 hover:border-accent-700 disabled:opacity-60";
export const btnDanger =
  "inline-flex h-10 items-center justify-center rounded-full border border-red-200 bg-white px-5 text-sm font-semibold text-deal hover:bg-red-50 disabled:opacity-60";
export const btnSmall =
  "inline-flex h-8 items-center justify-center rounded-full border border-steel-300 bg-white px-3 text-xs font-semibold text-steel-800 hover:border-accent-700 disabled:opacity-50";

export function AdminHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back ? (
          <Link href={back.href} className="text-sm text-steel-600 hover:text-accent-700">
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-sm text-steel-600">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[var(--radius-card)] border border-steel-200 bg-white p-4 sm:p-5 ${className}`}
    >
      {title ? <h2 className="text-base font-semibold text-steel-900">{title}</h2> : null}
      {description ? <p className="mt-0.5 text-sm text-steel-600">{description}</p> : null}
      <div className={title ? "mt-4" : undefined}>{children}</div>
    </section>
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "good" | "warn" | "bad" | "accent";
  children: React.ReactNode;
}) {
  const cls = {
    neutral: "bg-steel-100 text-steel-700",
    good: "bg-emerald-50 text-emerald-800",
    warn: "bg-amber-50 text-amber-800",
    bad: "bg-red-50 text-red-800",
    accent: "bg-accent-50 text-accent-800",
  }[tone];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}
    >
      {children}
    </span>
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: "good" | "bad" | "info";
  children: React.ReactNode;
}) {
  const cls = {
    good: "border-emerald-200 bg-emerald-50 text-emerald-900",
    bad: "border-red-200 bg-red-50 text-red-900",
    info: "border-steel-200 bg-steel-50 text-steel-800",
  }[tone];
  return (
    <p
      role={tone === "bad" ? "alert" : "status"}
      className={`rounded-lg border px-3 py-2 text-sm ${cls}`}
    >
      {children}
    </p>
  );
}

/** "12 / 60" counter that turns amber outside the ideal range. */
export function CharCount({ value, min, max }: { value: string; min?: number; max: number }) {
  const n = value.length;
  const bad = n > max || (min !== undefined && n > 0 && n < min);
  return (
    <span className={`text-xs ${bad ? "font-semibold text-amber-700" : "text-steel-500"}`}>
      {n}
      {min !== undefined ? ` (ideal ${min}–${max})` : ` / ${max}`}
    </span>
  );
}
