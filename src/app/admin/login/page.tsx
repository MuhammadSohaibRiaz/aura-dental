import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { LogoImage } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-[var(--radius-card)] border border-steel-200 bg-white p-6 shadow-[var(--shadow-card)]">
        <LogoImage variant="wordmark" className="h-14" preload />
        <h1 className="mt-5 text-xl font-bold">{siteConfig.name} admin</h1>
        <p className="mt-1 text-sm text-steel-600">Sign in with your admin email and password.</p>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
