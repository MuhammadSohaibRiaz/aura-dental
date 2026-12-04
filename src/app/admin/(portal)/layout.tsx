import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavList } from "@/components/admin/admin-nav";
import { LogoImage } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";
import { signOut } from "@/lib/admin/session-actions";

/**
 * Admin shell. The nav is static; page bodies read the session (cookies) and
 * therefore render per request inside the Suspense boundary.
 */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 lg:flex lg:gap-8 lg:py-8">
      <aside className="lg:w-52 lg:shrink-0">
        <div className="mb-3 flex items-center justify-between lg:mb-6 lg:block">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2"
            aria-label={`${siteConfig.name} admin`}
          >
            <LogoImage variant="wordmark" className="h-10" />
            <span className="text-sm font-medium text-steel-500">admin</span>
          </Link>
          <div className="flex items-center gap-3 text-sm lg:mt-1">
            <Link href="/" target="_blank" className="text-accent-700 hover:underline">
              View site ↗
            </Link>
            <form action={signOut} className="lg:hidden">
              <button type="submit" className="text-steel-600 underline">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <Suspense fallback={<AdminNavList pathname={null} />}>
          <AdminNav />
        </Suspense>
      </aside>
      <main className="mt-4 min-w-0 flex-1 lg:mt-0">
        <Suspense fallback={<p className="text-steel-600">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
